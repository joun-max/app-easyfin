// ─────────────────────────────────────────────────────────────────────────────
// Social-Media-Daten eines Kunden — EIN Fetch-Ort für alle Verbraucher
// (CustomerMenu-Zähler + Kopf-Avatar, KontaktLeiste-Badges, Social-Reiter).
//
// Die Daten liegen NICHT in der EasyFin-API (geschlossenes Schema), sondern
// kommen aus der Direkt-Route /api/kunden/social. Damit ein Reiterwechsel in
// der Kundenakte (jeder Reiter = eigene Page, CustomerMenu remountet) keine
// Fetch-Kaskade auslöst, gibt es hier einen Modul-Cache je Kunde plus ein
// Änderungs-Event: die Social-Seite speichert → Menü/Leiste ziehen ohne
// eigenen Roundtrip nach.
// ─────────────────────────────────────────────────────────────────────────────
import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';

/** Cache-Haltbarkeit: Reiterwechsel trifft den Cache, F5 lädt frisch. */
const CACHE_MS = 60_000;
const EVENT = 'easyfin:kunde-social';

/** @type {Map<string, {daten: object, ts: number}>} */
const cache = new Map();

/** Leerer Stand — auch die Fehler-Antwort, damit Verbraucher nie null prüfen. */
export const SOCIAL_LEER = {
  socialLinks: [],
  profilePicture: '',
  profilePictureQuelle: '',
  profilePictureAm: ''
};

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

function kopfzeilen() {
  const token = suiteToken();

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function merken(kundeId, daten) {
  cache.set(String(kundeId), { daten, ts: Date.now() });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { kundeId: String(kundeId), daten } }));
  }

  return daten;
}

/**
 * Social-Stand eines Kunden laden (Cache-first). Fehler liefern SOCIAL_LEER —
 * Menü und Leiste sollen bei API-Schluckauf leer aussehen, nicht rot.
 *
 * @param {string} kundeId user_profile._id
 * @param {{frisch?: boolean}} [opts]
 */
export async function kundeSocialLaden(kundeId, opts = {}) {
  const id = String(kundeId ?? '').trim();
  if (!id) return SOCIAL_LEER;
  const alt = cache.get(id);
  if (!opts.frisch && alt && Date.now() - alt.ts < CACHE_MS) return alt.daten;
  try {
   
    const antwort = await fetch(`${configs.api}/customers/${encodeURIComponent(id)}/social`, {
      credentials: 'include',
      headers: {
        'Contanet-Type': 'application/json',
      }
    });
   
    if (!antwort.ok) return alt?.daten ?? SOCIAL_LEER;
    const daten = await antwort.json();

    return merken(id, { ...SOCIAL_LEER, ...daten });
  } catch {
    return alt?.daten ?? SOCIAL_LEER;
  }
}

/**
 * Social-Stand speichern (PATCH). Wirft bei Fehler mit der Server-Meldung —
 * die Social-Seite zeigt sie als Toast. Erfolg aktualisiert den Cache und
 * benachrichtigt Menü/Leiste über das Event.
 *
 * @param {string} kundeId
 * @param {{socialLinks?: Array, profilePicture?: string, profilePictureQuelle?: string}} body
 */
export async function kundeSocialSpeichern(kundeId, body) {
  const id = String(kundeId ?? '').trim();
  const antwort = await fetch(`${configs.api}/customers/${kundeId}/social`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ social: body?.socialLinks || [] })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) {
    throw new Error(daten?.error || `Speichern fehlgeschlagen (${antwort.status})`);
  }

  return merken(id, { ...SOCIAL_LEER, ...daten });
}

/**
 * Profilbild-KANDIDAT laden (Gravatar oder og:image eines Profils) — nur
 * Vorschau, Übernahme läuft über kundeSocialSpeichern.
 *
 * @param {string} kundeId
 * @param {{quelle?: 'gravatar', url?: string}} body
 * @returns {Promise<{gefunden: boolean, quelle?: string, dataUrl?: string, hinweis?: string}>}
 */
export async function avatarQuelleLaden(kundeId, body) {
  const antwort = await fetch('/api/kunden/avatar-quelle', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(),
    body: JSON.stringify({ kundeId: String(kundeId ?? '').trim(), ...body })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) throw new Error(daten?.error || `Abruf fehlgeschlagen (${antwort.status})`);

  return daten;
}

/**
 * Aus einem erkannten Profilbild ein Business-Portrait im EasyFin-Stil machen
 * (Google AI Studio, Route /api/kunden/avatar-stilisieren). Reine VORSCHAU —
 * gespeichert wird erst über kundeSocialSpeichern.
 *
 * Die Route antwortet auch bei Fehlschlägen mit 200 und `erzeugt: false` plus
 * Hinweis: eine nicht erzeugte Stil-Variante darf die Bildübernahme nie
 * blockieren.
 *
 * @param {string} kundeId
 * @param {string} dataUrl Ausgangsbild als data:image-URL
 * @returns {Promise<{erzeugt: boolean, dataUrl?: string, quelle?: string, hinweis?: string}>}
 */
export async function avatarStilisieren(kundeId, dataUrl) {
  const antwort = await fetch('/api/kunden/avatar-stilisieren', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(),
    body: JSON.stringify({ kundeId: String(kundeId ?? '').trim(), dataUrl })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok)
    throw new Error(daten?.error || `Bilddienst nicht erreichbar (${antwort.status})`);

  return daten;
}

/**
 * Stufe 2: Profile automatisch suchen lassen (Google-Suche über die Route
 * /api/kunden/profile-suchen). Liefert GEPRÜFTE Vorschläge mit Beleg — das
 * Verknüpfen bleibt der Klick des Vermittlers.
 *
 * Antwortet auch bei Fehlschlägen mit 200 und `hinweis`, damit die manuelle
 * Suche der Stufe 1 nie durch einen Dienstausfall blockiert wird.
 *
 * @param {string} kundeId
 * @returns {Promise<{vorschlaege: Array, gesucht: string[], hinweis?: string}>}
 */
export async function profileSuchen(kundeId) {
  const antwort = await fetch('/api/kunden/profile-suchen', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(),
    body: JSON.stringify({ kundeId: String(kundeId ?? '').trim() })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) throw new Error(daten?.error || `Suche fehlgeschlagen (${antwort.status})`);

  return daten;
}

/**
 * Suchvorschlag dauerhaft ablehnen — er erscheint in keiner Suche mehr.
 *
 * @param {string} kundeId
 * @param {string} url abgelehnte Profil-URL
 */
export async function vorschlagAblehnen(kundeId, url) {
  const antwort = await fetch('/api/kunden/social', {
    method: 'PATCH',
    credentials: 'include',
    headers: kopfzeilen(),
    body: JSON.stringify({ kundeId: String(kundeId ?? '').trim(), ablehnen: url })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) throw new Error(daten?.error || `Ablehnen fehlgeschlagen (${antwort.status})`);

  return daten;
}

/**
 * Stufe 3: Profilbild dieses Kunden JETZT gegen die Quelle abgleichen.
 * Der Sammellauf derselben Route (`{ lauf: true }`) wird nicht aus der
 * Kundenakte angestossen — er gehört in einen bewussten Wartungslauf.
 *
 * @param {string} kundeId
 * @returns {Promise<{geprueft:number, aktualisiert:number, ergebnisse:Array}>}
 */
export async function bildAbgleichen(kundeId) {
  const antwort = await fetch('/api/kunden/bild-abgleich', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(),
    body: JSON.stringify({ kundeId: String(kundeId ?? '').trim() })
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) throw new Error(daten?.error || `Abgleich fehlgeschlagen (${antwort.status})`);

  return daten;
}

/**
 * Auf Social-Änderungen EINES Kunden hören (CustomerMenu/KontaktLeiste).
 * Liefert die Abmeldefunktion für den Effect-Cleanup.
 *
 * @param {string} kundeId
 * @param {(daten: object) => void} cb
 */
export function socialAbonnieren(kundeId, cb) {
  if (typeof window === 'undefined') return () => {};
  const id = String(kundeId ?? '').trim();
  const hoerer = (e) => {
    if (e?.detail?.kundeId === id) cb(e.detail.daten);
  };
  window.addEventListener(EVENT, hoerer);

  return () => window.removeEventListener(EVENT, hoerer);
}
