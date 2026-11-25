// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Datenzugriff der Checklisten-Oberfläche (Browser-Seite).
//
// Spricht ausschließlich eigene /api/*-Routen an. Mitgeschickt werden
//   • der Suite-Bearer aus dem localStorage (`accessToken`) und
//   • die Cookies (credentials: 'include') — die EasyFin-App-API prüft
//     stateful, der sessionId-Cookie muss mitlaufen (siehe suiteAuth.server.js).
//
// Gleiche Bauart wie src/moduleNativ/antragsturbo/datenquelle.js.
// ─────────────────────────────────────────────────────────────────────────────

import configs from "@/configs/config";

const LOGIN_HINWEIS = 'Nicht angemeldet — bitte in der Suite einloggen.';

/** Bearer-Token des eingeloggten Suite-Nutzers (nur im Browser vorhanden). */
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

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    p.set(k, String(v));
  });
  const s = p.toString();

  return s ? `?${s}` : '';
}

async function ruf(pfad, { method = 'GET', body } = {}) {
  const token = suiteToken();
  const antwort = await fetch(pfad, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const daten = await antwort.json().catch(() => ({}));
  if (antwort.status === 401) throw new Error(daten?.error || LOGIN_HINWEIS);
  if (!antwort.ok) {
    const fehler = new Error(daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    // Kurzschlüssel der Ursache (server/kiFehler.js): 'ratenlimit', 'zeit', …
    fehler.grund = daten?.grund || '';
    throw fehler;
  }

  return daten;
}

/**
 * Zusammengeführte Checkliste eines Vorgangs.
 * @param {string} fallId Loan-Application-Id (EasyDocs-Route /easydocs/[id])
 * @param {string} [bank] Angebots-Id, produktAnbieterId oder Bankname
 */
export function checklisteLaden(fallId, bank) {
  return ruf(`${configs.apiV}/api/easydocs/checkliste${qs({ fallId, bank })}`);
}

/**
 * Interview-Ergebnis auswerten und nach Bibi lernen lassen.
 * Antwort enthält `speicherPfad`/`speicherWert` für die Speicherpipeline
 * des Falls (PATCH /loan-applications/:id/save).
 */
export function interviewAuswerten(fallId, interview) {
  return ruf(`${configs.apiV}/api/easydocs/checkliste`, {
    method: 'POST',
    body: { fallId, aktion: 'interview', interview }
  });
}

/**
 * Bank-Wortlaute ohne Katalogtreffer einer Katalogkategorie zuordnen lassen
 * (Katalog → gelerntes Bibi-Wissen → KI-Vorschlag) und das Ergebnis lernen.
 *
 * @param {string} fallId
 * @param {{angebotId?:string, bankName?:string,
 *          positionen: Array<{name:string, code?:string}>}} nutzlast
 */
export function unterlagenZuordnen(fallId, nutzlast) {
  return ruf('/api/easydocs/unterlagen-match', {
    method: 'POST',
    body: { fallId, ...nutzlast }
  });
}

/**
 * KI-Auslesung EINES Dokuments (Martin 06.08.2026) — „alle auslesen" ruft
 * diese Funktion je Dokument in Schleife auf (Fortschritt je Dokument,
 * Lambda bleibt unter dem Timeout).
 *
 * @param {string} fallId
 * @param {{name: string, seiten: string[]}} dokument Seiten-URLs des Slots
 */
export function kiAuslesen(fallId, dokument) {
  return mitWiederholung(() =>
    ruf('/api/easydocs/ki-auslesen', {
      method: 'POST',
      body: { fallId, dokument }
    })
  );
}

/** Vorübergehende KI-Fehler, bei denen ein zweiter Versuch sinnvoll ist. */
const VORUEBERGEHEND = new Set(['ratenlimit', 'ueberlastet', 'zeit', 'verbindung', 'unbekannt']);
const WARTEZEITEN_MS = [5000, 20000];

/**
 * KI-Aufruf bei vorübergehenden Fehlern (Ratenlimit, Überlastung, Zeit,
 * Verbindung) bis zu zweimal wiederholen — „Alle auslesen" läuft über viele
 * Dokumente in Folge; ein kurzer Aussetzer soll nicht sieben Positionen rot
 * färben (Martins Befund 01.10.2026). Fachliche Ablehnungen (Dateiformat,
 * zu groß, Schlüssel) werden NICHT wiederholt.
 */
async function mitWiederholung(aufruf) {
  let letzter;
  for (let versuch = 0; versuch <= WARTEZEITEN_MS.length; versuch += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      return await aufruf();
    } catch (fehler) {
      letzter = fehler;
      const status = Number(fehler?.status) || 0;
      const grund = String(fehler?.grund || '');
      const voruebergehend =
        VORUEBERGEHEND.has(grund) ||
        status === 429 ||
        status === 502 ||
        status === 503 ||
        status === 504;
      if (!voruebergehend || versuch === WARTEZEITEN_MS.length) throw fehler;
      // eslint-disable-next-line no-await-in-loop
      await new Promise((ok) => setTimeout(ok, WARTEZEITEN_MS[versuch]));
    }
  }
  throw letzter;
}

/**
 * Schnelle Typbestimmung EINES Eingangskorb-Dokuments (Bibi-Wissen → Haiku,
 * bei Unsicherheit ein Sonnet-Zweitlauf). Nur Bestimmung — die Zuordnung
 * plant moduleNativ/easydocs/schnellZuordnung.js.
 *
 * @param {string} fallId
 * @param {{id:string, name:string, groesse:number, url:string}} dokument
 * @param {Array<{applicant:string, name:string}>} antragsteller
 * @param {string[]} [objekte] Namen der Objekt-Sektionen (für den Objektbezug)
 */
export function schnellZuordnen(fallId, dokument, antragsteller, objekte) {
  return mitWiederholung(() =>
    ruf('/api/easydocs/schnell-zuordnen', {
      method: 'POST',
      body: { fallId, dokument, antragsteller, objekte: objekte ?? [] }
    })
  );
}

/**
 * EP2-Dokumente SERVERSEITIG übernehmen (Martin 24.08.2026, Freigabe „so machen
 * wir es"). Der Server holt die Bytes bei Europace und legt sie direkt im
 * Speicher ab — der Browser wartet nur noch auf das Ergebnis, statt jedes
 * Dokument selbst durchzureichen.
 *
 * @param {string} caseId
 * @param {{dokumente:Array, ziel?:string, companyId:string}} nutzlast
 */
export function ep2ServerImport(caseId, nutzlast) {
  return ruf(`/api/easydocs/ep2-import/${encodeURIComponent(caseId)}/uebernehmen`, {
    method: 'POST',
    body: nutzlast
  });
}

/**
 * Eine VON HAND getroffene Zuordnung lernen (Martin 24.08.2026: „wenn ich etwas
 * manuell zusortiere, dann muss sich die KI für das nächste mal merken welches
 * dokument es gewesen ist"). Der Satz wird als 'manuell' abgelegt und schlägt
 * damit spätere KI-Analysen desselben Dokuments.
 *
 * @param {{fallId:string, dokument:{name:string, groesse?:number},
 *          presetId:string, applicant?:string, objekt?:string}} nutzlast
 */
export function zuordnungMerken(nutzlast) {
  return ruf('/api/easydocs/zuordnung-merken', { method: 'POST', body: nutzlast });
}

/**
 * Kundenakte-Hälfte des Immobilien-Dokumenten-Automatismus: erkannte
 * Grundbuchauszüge/SZE an die Kundenobjekte der Objekt-Zentrale hängen
 * (Einträge aus planeImmoAblage().kundenakte, moduleNativ/easydocs/
 * immoDokumente.js). Die Pro-Hälfte speichert der Auslese-Button selbst.
 *
 * @param {Array} eintraege
 */
export function immoUnterlagenAblegen(eintraege) {
  return ruf('/api/vertraege/kundenobjekt-unterlagen', {
    method: 'POST',
    body: { eintraege }
  });
}

/** Produktanbieter-Kartei für die Freitextsuche in der Bank-Auswahl. */
export async function bibiBankenLaden() {
  const daten = await ruf(`${configs.api}/bibi/banken`);

  return Array.isArray(daten?.banken) ? daten.banken : [];
}
