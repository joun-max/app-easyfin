// ─────────────────────────────────────────────────────────────────────────────
// Browser-Client für den EasyFin Companion (lokaler Multi-Profil-Browser für
// Europace2, C:\dev\easyfin-companion) — Port von easyhypo lib/companion/client.ts.
//
// Der Companion lauscht nur auf 127.0.0.1:47831. Chrome erlaubt den Zugriff von
// einer HTTPS-Seite darauf, weil der Companion `Access-Control-Allow-Private-
// Network` setzt und die Suite-Origin in seiner CORS-Liste steht; Firefox
// blockiert HTTPS→HTTP grundsätzlich — dort greift der Deep-Link easyfin://.
//
// Token: liegt NUR im localStorage dieses Browsers (Kopplung über
// /api/companion/pair/* oder manuell aus dem Companion-Tray). Der Server kennt
// nur den Hash.
// ─────────────────────────────────────────────────────────────────────────────
import { suiteAbruf } from '@/moduleNativ/dashboard/suiteAbruf';
import { EuropaceLogin } from '@/services/api/private/Intigrations';
import { anmeldeUrlAus } from '@/views/components/templates/ep2SprungLogik';

import { plakettenAusIntegrationen, profilVorlage, profilZurPlakette } from './plaketten';

export const COMPANION_BASIS = 'http://127.0.0.1:47831';
const TOKEN_SCHLUESSEL = 'easyfin.companionToken';
const HEALTH_TIMEOUT_MS = 2000;
const AUFRUF_TIMEOUT_MS = 8000;

export class CompanionFehler extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = 'CompanionFehler';
    this.code = code;
    this.status = status;
  }
}

export function companionToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_SCHLUESSEL);
  } catch {
    return null; // Speicher blockiert
  }
}

export function companionTokenSetzen(token) {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.localStorage.setItem(TOKEN_SCHLUESSEL, token);
    else window.localStorage.removeItem(TOKEN_SCHLUESSEL);
  } catch {
    /* Speicher blockiert — dann bleibt nur der Deep-Link */
  }
}

async function aufruf(pfad, init = {}, timeoutMs = AUFRUF_TIMEOUT_MS) {
  const token = companionToken();
  let antwort;
  try {
    antwort = await fetch(`${COMPANION_BASIS}${pfad}`, {
      ...init,
      headers: {
        // Nur mit Inhalt als JSON kennzeichnen — Fastify lehnt einen leeren Body mit
        // application/json ab ("Body cannot be empty"), z. B. bei POST /fenster/kacheln.
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'X-EasyFin-Token': token } : {}),
        ...(init.headers ?? {})
      },
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch {
    // Erwarteter Fall: Companion läuft nicht oder der Browser blockiert die Anfrage.
    throw new CompanionFehler('COMPANION_OFFLINE', 'Companion ist nicht erreichbar.');
  }
  const text = await antwort.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = {};
  }
  if (!antwort.ok) {
    throw new CompanionFehler(
      String(body.code ?? 'HTTP_ERROR'),
      String(body.message ?? body.error ?? `HTTP ${antwort.status}`),
      antwort.status
    );
  }

  return body;
}

/** Läuft der Companion? Wirft nie — „nicht installiert" ist der Normalfall. */
export async function companionPruefen() {
  try {
    return await aufruf('/health', {}, HEALTH_TIMEOUT_MS);
  } catch {
    return null;
  }
}

/**
 * Diagnose für die Einstellungen: läuft der Companion, und blockiert nur der Browser?
 * Ein no-cors-Aufruf kommt auch ohne CORS-Freigabe durch (opake Antwort) — schlägt
 * nur er fehl, ist auf 127.0.0.1:47831 nichts erreichbar (Companion aus) oder Chrome
 * verweigert den Zugriff aufs lokale Netzwerk (Website-Einstellung).
 * @returns {Promise<{health: object|null, erreichbar: boolean, grund: string}>}
 */
export async function companionDiagnose() {
  const health = await companionPruefen();
  if (health) return { health, erreichbar: true, grund: '' };
  let erreichbar = false;
  try {
    await fetch(`${COMPANION_BASIS}/health`, {
      mode: 'no-cors',
      cache: 'no-store',
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS)
    });
    erreichbar = true;
  } catch {
    erreichbar = false;
  }
  const origin = typeof window === 'undefined' ? '' : window.location.origin;

  return {
    health: null,
    erreichbar,
    grund: erreichbar
      ? `Der Companion läuft, aber der Browser blockiert den Zugriff von ${origin} (CORS). Diese Adresse muss im Companion freigegeben sein (Einstellung easyfin.origin, EASYFIN_ALLOWED_ORIGINS oder Standardliste) — danach Companion neu starten.`
      : 'Auf 127.0.0.1:47831 antwortet nichts. Entweder läuft der Companion nicht (Tray-Symbol prüfen, ggf. hinter dem Pfeil „ausgeblendete Symbole"), oder Chrome verweigert den Zugriff aufs lokale Netzwerk — Schloss-Symbol in der Adressleiste → Website-Einstellungen → „Zugriff auf lokales Netzwerk" erlauben.'
  };
}

/**
 * Kopplung ohne Tippen: Die Suite reicht den Code direkt an den Companion, der
 * ruft damit diese Suite (Origin der Seite) zurück und koppelt sich. Braucht kein
 * Token — der Code ist das Geheimnis. Ältere Companions kennen die Route nicht
 * (401/404) → der Aufrufer zeigt dann den Code für den Handweg.
 */
export async function kopplungImCompanionAnstossen(code) {
  return aufruf('/pairing/aus-suite', { method: 'POST', body: JSON.stringify({ code }) }, 15_000);
}

/** Profil abmelden: Cookies weg, Fenster zu, gesicherte Sitzung verworfen. */
export const profilAbmelden = (id) =>
  aufruf('/profiles/' + encodeURIComponent(id) + '/session/abmelden', { method: 'POST' }, 60_000);

/** Alle Profile abmelden (Martin 12.09.2026: „Abmelden von allen Profilen"). */
export async function alleProfileAbmelden() {
  const profile = await profileListe();
  const ergebnisse = [];
  for (const p of Array.isArray(profile) ? profile : []) {
    try {
      await profilAbmelden(p.id);
      ergebnisse.push({ profil: p, ok: true });
    } catch (e) {
      ergebnisse.push({ profil: p, ok: false, fehler: e?.message || String(e) });
    }
  }

  return ergebnisse;
}

/** Alle offenen Profilfenster im Raster anordnen (2 = nebeneinander, 3–4 = Vierer-Raster). */
export const fensterKacheln = () => aufruf('/fenster/kacheln', { method: 'POST' }, 15_000);

/** Companion-Fenster in den Vordergrund holen (ohne Token; nur aus erlaubten Origins). */
export async function companionFensterOeffnen() {
  return aufruf('/fenster', { method: 'POST' }, 5_000);
}

export const profileListe = () => aufruf('/profiles');

export const profilAnlegen = (eingabe) =>
  aufruf('/profiles', { method: 'POST', body: JSON.stringify(eingabe) });

/** Der Companion fragt vor dem Löschen im Tray nach — das kann dauern. */
export const profilLoeschen = (id) =>
  aufruf(`/profiles/${encodeURIComponent(id)}`, { method: 'DELETE' }, 60_000);

export const sitzungPruefen = (id, erzwingen = false) =>
  aufruf(`/profiles/${encodeURIComponent(id)}/session${erzwingen ? '?force=1' : ''}`, {}, 30_000);

/** Browserfenster des Profils öffnen — mit url direkt auf einer europace2.de-Seite. */
export const profilOeffnen = (id, url) =>
  aufruf(
    `/profiles/${encodeURIComponent(id)}/open`,
    { method: 'POST', body: JSON.stringify(url ? { url } : {}) },
    30_000
  );

export const profilSchliessen = (id) =>
  aufruf(`/profiles/${encodeURIComponent(id)}/close`, { method: 'POST' });

/** Deep-Link-Rückfall (Firefox, Firewall): easyfin://open?profile=…&url=… */
export function deepLink(profileId, url) {
  const p = new URLSearchParams({ profile: String(profileId ?? '') });
  if (url) p.set('url', url);

  return `easyfin://open?${p.toString()}`;
}

/**
 * Zustand für Menüs: null = kein Token im Browser oder Companion nicht erreichbar.
 * `kopplungUngueltig` = Companion läuft, kennt das Token aber nicht (neu koppeln).
 */
export async function companionZustand() {
  if (!companionToken()) return null;
  const health = await companionPruefen();
  if (!health) return null;
  try {
    const profile = await profileListe();

    return { health, profile: Array.isArray(profile) ? profile : [] };
  } catch (e) {
    const ungueltig = e?.code === 'UNAUTHORIZED' || e?.code === 'NOT_PAIRED' || e?.status === 401;

    return { health, profile: [], kopplungUngueltig: ungueltig };
  }
}

/**
 * Anmelde-URL für eine Plakette: Einmalpasswort der Integration holen und daraus
 * den Silent-Sign-In bauen (optional mit Rücksprung auf einen Vorgang).
 *
 * Das ist der Grund, warum im Browserprofil kein Passwort nötig ist: Europace
 * meldet den Nutzer über das Einmalpasswort der hinterlegten Integration an.
 * Leer, wenn die Integration keine Anmeldung liefert — dann öffnet der Aufrufer
 * den nackten Link und der Nutzer meldet sich einmal von Hand an.
 */
export async function anmeldeUrlHolen({ integrationId, partnerId, vorgangsnummer } = {}) {
  if (!integrationId || !partnerId) return '';
  try {
    return anmeldeUrlAus(await EuropaceLogin(integrationId), { partnerId, vorgangsnummer });
  } catch {
    return '';
  }
}

let zustandCache = null; // { bis, promise }

/**
 * Wie companionZustand(), aber je Seite nur ein Health-Check innerhalb von 20 s —
 * für Listen mit vielen Zeilen (Dashboard: acht Europace-Konten).
 */
export function companionZustandGecacht() {
  const jetzt = Date.now();
  if (zustandCache && zustandCache.bis > jetzt) return zustandCache.promise;
  const promise = companionZustand().catch(() => null);
  zustandCache = { bis: jetzt + 20_000, promise };

  return promise;
}

/** Profil zur Plakette holen oder anlegen (Name = Label, orgUnit = ep2:<Partner-ID>). */
export async function profilSicherstellen(plakette, profileBekannt) {
  const profile = Array.isArray(profileBekannt) ? profileBekannt : await profileListe();
  const vorhanden = profilZurPlakette(profile, plakette);
  if (vorhanden) return { profil: vorhanden, neu: false };

  let letzter = null;
  for (let versuch = 0; versuch < 2; versuch++) {
    try {
      const profil = await profilAnlegen(profilVorlage(plakette, versuch));

      return { profil, neu: true };
    } catch (e) {
      letzter = e;
      if (e?.code !== 'PROFILE_NAME_TAKEN') throw e;
    }
  }
  throw letzter;
}

/**
 * Vorgang im Browserprofil der Plakette öffnen — legt das Profil bei Bedarf an.
 * Wirft CompanionFehler('COMPANION_OFFLINE'), wenn der Companion nicht erreichbar ist.
 */
export async function vorgangImProfilOeffnen(
  { partnerId, label, url, integrationId, vorgangsnummer },
  profileBekannt
) {
  const { profil, neu } = await profilSicherstellen({ partnerId, label }, profileBekannt);
  // Erst anmelden, dann zum Vorgang: der Silent-Sign-In trägt den Rücksprung
  // selbst; ohne Einmalpasswort bleibt der direkte Link.
  const anmeldeUrl = await anmeldeUrlHolen({ integrationId, partnerId, vorgangsnummer });
  const ziel = anmeldeUrl || url;
  const erg = await profilOeffnen(profil.id, ziel);

  return { profil, neu, url: erg?.url ?? ziel, angemeldet: Boolean(anmeldeUrl) };
}

/** Profil einer Plakette öffnen und dabei anmelden (Einstellungen → Europace). */
export async function plaketteImProfilOeffnen(plakette, profileBekannt) {
  const { profil, neu } = await profilSicherstellen(plakette, profileBekannt);
  const anmeldeUrl = await anmeldeUrlHolen({
    integrationId: plakette?.integrationId,
    partnerId: plakette?.partnerId
  });
  const erg = await profilOeffnen(profil.id, anmeldeUrl || undefined);

  return { profil, neu, url: erg?.url ?? anmeldeUrl, angemeldet: Boolean(anmeldeUrl) };
}

/** Für jede Plakette der Organisation ein Profil sicherstellen (idempotent). */
export async function profileFuerPlakettenSicherstellen(integrationen) {
  const plaketten = plakettenAusIntegrationen(integrationen);
  const profile = await profileListe();
  const liste = Array.isArray(profile) ? [...profile] : [];
  const angelegt = [];
  const vorhanden = [];
  const fehler = [];
  for (const plakette of plaketten) {
    try {
      const r = await profilSicherstellen(plakette, liste);
      if (r.neu) {
        liste.push(r.profil);
        angelegt.push({ plakette, profil: r.profil });
      } else {
        vorhanden.push({ plakette, profil: r.profil });
      }
    } catch (e) {
      fehler.push({ plakette, fehler: e?.message || String(e) });
    }
  }

  return { angelegt, vorhanden, fehler, profile: liste };
}

// ── Kopplung über die Suite-API (Sitzung des Suite-Nutzers) ─────────────────

export const kopplungStarten = () => suiteAbruf('/api/companion/pair/start', { method: 'POST' });

/** null = noch nicht gekoppelt (Browser pollt weiter); speichert das Token bei Erfolg. */
export async function tokenAbholen() {
  try {
    const d = await suiteAbruf('/api/companion/pair/claim');
    if (d?.token) companionTokenSetzen(d.token);

    return d;
  } catch (e) {
    if (e?.status === 404) return null;
    throw e;
  }
}

export async function kopplungLoesen() {
  try {
    await suiteAbruf('/api/companion/pair', { method: 'DELETE' });
  } finally {
    companionTokenSetzen(null);
  }
}

export const kopplungStatus = () => suiteAbruf('/api/companion/status');

/** Token aus „Token manuell erzeugen" im Companion-Tray übernehmen (Server: nur Hash). */
export async function manuellesTokenSetzen(token) {
  const d = await suiteAbruf('/api/companion/status', {
    method: 'PATCH',
    body: { manuellesToken: token }
  });
  companionTokenSetzen(token);

  return d;
}

export const standardProfilMerken = (id) =>
  suiteAbruf('/api/companion/status', {
    method: 'PATCH',
    body: { standardProfilId: id ?? null }
  }).catch(() => null);
