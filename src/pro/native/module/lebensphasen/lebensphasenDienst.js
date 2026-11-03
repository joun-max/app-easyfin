// ─────────────────────────────────────────────────────────────────────────────
// lebensphasen · BANK-LOGIK-DIENST — Client-Zugriffe der Prüflogik.
//
// EINZIGE Stelle im Browser, die für dieses Modul
//   /api/antragsturbo/bank-regeln?kriterium=Lebensphasenplanung  (lesen)
//   /api/antragsturbo/bank-regeln  POST typ 'lebensphasenLogik'  (pflegen)
//   /api/bibi/banken?q=…                                         (Autocomplete)
// ruft. 1:1-Vorbild: einkommen-kalkulatoren/bankLogikDienste.js.
//
// AUTH: alle Routen hängen an der Suite-Kette (Bearer gegen die EasyFin-API PLUS
// sessionId-Cookie, sonst 401 AUTH_FAILED). Deshalb Authorization-Header aus
// localStorage.accessToken UND credentials:'include'.
//
// „Best effort": schlägt ein Aufruf fehl (kein Login, kein Bibi-Konto), rechnet
// das Modul mit der offen ausgewiesenen Standard-Näherung weiter — die Akte wird
// nie blockiert. Kein Zustand, kein React.
// ─────────────────────────────────────────────────────────────────────────────
import {
  LEBENSPHASEN_KRITERIUM,
  LEBENSPHASEN_TYP,
  parseLebensphasenLogik
} from '@/moduleNativ/antragsturbo/lebensphasenLogik';

/** Bearer des eingeloggten Suite-Nutzers. */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

function kopfzeilen(mitKoerper = false) {
  const token = suiteToken();

  return {
    Accept: 'application/json',
    ...(mitKoerper ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function auswerten(antwort) {
  const roh = await antwort.text();
  let daten = null;
  try {
    daten = roh ? JSON.parse(roh) : null;
  } catch {
    daten = null;
  }
  if (!antwort.ok) {
    const fehler = new Error(daten?.error || daten?.hint || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    fehler.felder = Array.isArray(daten?.fehler) ? daten.fehler : [];
    throw fehler;
  }

  return daten;
}

/**
 * Alle gepflegten Prüflogiken zur Lebensphasenplanung (Mandant + firmenweit).
 * Die GET-Route ist generisch (kriterium-Parameter); `wert` wird deshalb HIER
 * geparst — unlesbare Regeln fallen weg statt das Dropdown zu verstopfen.
 *
 * @returns {Promise<Array<{regelId,bankId,bankName,global,stand,autor,wert}>>}
 */
export async function lebensphasenLogikenLaden() {
  const antwort = await fetch(
    `/api/antragsturbo/bank-regeln?kriterium=${encodeURIComponent(LEBENSPHASEN_KRITERIUM)}`,
    { method: 'GET', credentials: 'include', headers: kopfzeilen() }
  );

  const daten = await auswerten(antwort);

  return (Array.isArray(daten?.data) ? daten.data : [])
    .map((r) => ({ ...r, wert: parseLebensphasenLogik(r?.wert) }))
    .filter((r) => !!r.wert);
}

/**
 * Prüflogik einer Bank anlegen oder aktualisieren.
 *
 * @param {{bankId:string, regelId?:string, wert:object}} eingabe
 * @returns {Promise<{regel:object|null, hinweise:string[]}>}
 */
export async function lebensphasenLogikSpeichern({ bankId, regelId, wert }) {
  const antwort = await fetch('/api/antragsturbo/bank-regeln', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(true),
    body: JSON.stringify({
      typ: LEBENSPHASEN_TYP,
      bankId,
      ...(regelId ? { regelId } : {}),
      wert
    })
  });

  const daten = await auswerten(antwort);

  return { regel: daten?.data ?? null, hinweise: daten?.hinweise ?? [] };
}

/** Banken der Bibi-Kartei zur Tipp-Suche (Autocomplete im Pflege-Dialog). */
export async function lebensphasenBankenSuchen(text) {
  const q = String(text ?? '').trim();
  if (q.length < 2) return [];

  const antwort = await fetch(`/api/bibi/banken?q=${encodeURIComponent(q)}&limit=25`, {
    method: 'GET',
    credentials: 'include',
    headers: kopfzeilen()
  });

  const daten = await auswerten(antwort);

  return Array.isArray(daten?.banken) ? daten.banken : [];
}
