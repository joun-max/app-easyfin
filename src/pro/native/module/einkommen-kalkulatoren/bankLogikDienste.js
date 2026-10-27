// ─────────────────────────────────────────────────────────────────────────────
// einkommen-kalkulatoren · Client-Zugriffe der Bank-Kalkulationslogik.
// EINZIGE Stelle im Browser, die für dieses Modul
//   /api/antragsturbo/bank-regeln   (Logiken lesen + pflegen)
//   /api/bibi/banken?q=…            (Bank-Autocomplete im Pflege-Dialog)
//   /api/bibi/wissen?typ=kriterium… (EP2-Kriterium der Bank)
// ruft.
//
// AUTH: alle drei Routen hängen an der Suite-Kette (Bearer gegen die EasyFin-API
// PLUS sessionId-Cookie, sonst 401 AUTH_FAILED). Deshalb Authorization-Header
// aus localStorage.accessToken UND credentials:'include' — Muster
// src/pro/nativ/module/auszahlungssupport/datenquelle.js:26-67.
//
// Kein Zustand, kein React: der Block entscheidet selbst, wann er lädt.
// „Best effort“: schlägt ein Aufruf fehl (kein Login, kein Bibi-Konto), bleibt
// es bei der banküblichen Näherung — die Akte wird nie blockiert.
// ─────────────────────────────────────────────────────────────────────────────
import {
  findeEp2Kriterium,
  SELBST_NETTO_KRITERIUM,
  SELBST_NETTO_TYP
} from '@/moduleNativ/antragsturbo/selbstNettoLogik';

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
  const text = await antwort.text();
  let daten = null;
  try {
    daten = text ? JSON.parse(text) : null;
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
 * Alle gepflegten Kalkulationslogiken (Mandant + firmenweit).
 *
 * @returns {Promise<Array<{regelId,bankId,bankName,global,stand,autor,wert}>>}
 */
export async function bankLogikenLaden() {
  const antwort = await fetch(
    `/api/antragsturbo/bank-regeln?kriterium=${encodeURIComponent(SELBST_NETTO_KRITERIUM)}`,
    { method: 'GET', credentials: 'include', headers: kopfzeilen() }
  );

  const daten = await auswerten(antwort);

  return Array.isArray(daten?.data) ? daten.data : [];
}

/**
 * Logik einer Bank anlegen oder aktualisieren.
 *
 * @param {{bankId:string, regelId?:string, wert:object}} eingabe
 */
export async function bankLogikSpeichern({ bankId, regelId, wert }) {
  const antwort = await fetch('/api/antragsturbo/bank-regeln', {
    method: 'POST',
    credentials: 'include',
    headers: kopfzeilen(true),
    body: JSON.stringify({
      typ: SELBST_NETTO_TYP,
      bankId,
      ...(regelId ? { regelId } : {}),
      wert
    })
  });

  const daten = await auswerten(antwort);

  return { regel: daten?.data ?? null, hinweise: daten?.hinweise ?? [] };
}

/** Banken der Bibi-Kartei zur Tipp-Suche (Autocomplete im Pflege-Dialog). */
export async function bankenSuchen(text) {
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

/**
 * EP2-Kriterium der Bank zum Ansatz selbständiger Einkünfte.
 * `mitDaten=1` ist Pflicht — ohne diesen Parameter liefert die Route den
 * `daten`-Block gar nicht (src/pages/api/bibi/wissen/index.js:98-99).
 *
 * @returns {Promise<{aussage:string,status:string,bereich:string,stand:string}|null>}
 */
export async function ep2KriteriumLaden(bankId) {
  const id = String(bankId ?? '').trim();
  if (!id) return null;

  const antwort = await fetch(
    `/api/bibi/wissen?typ=kriterium&bankId=${encodeURIComponent(id)}&mitDaten=1&nurAktuell=1&limit=5`,
    { method: 'GET', credentials: 'include', headers: kopfzeilen() }
  );

  const daten = await auswerten(antwort);
  const eintraege = Array.isArray(daten?.data) ? daten.data : [];

  for (const eintrag of eintraege) {
    const treffer = findeEp2Kriterium(eintrag?.daten?.kriterien);
    if (treffer) {
      return {
        kriterium: String(treffer.kriterium ?? ''),
        aussage: String(treffer.aussage ?? '').trim(),
        status: String(treffer.status ?? '').trim(),
        bereich: String(treffer.bereich ?? '').trim(),
        stand: String(eintrag?.stand ?? '').trim(),
        titel: String(eintrag?.titel ?? '').trim()
      };
    }
  }

  return null;
}
