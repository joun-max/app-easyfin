// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Kriterien-Anfrage + Gespräch — Datenzugang der Oberfläche (Browser).
// Muster: ../banken/datenquelle.js (Bearer aus localStorage + Sitzungs-Cookie).
// ─────────────────────────────────────────────────────────────────────────────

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
  if (!antwort.ok) {
    const fehler = new Error(daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return daten;
}

const ANFRAGE = '/api/bibi/kriterienanfrage';
const post = (aktion, body) => ruf(`${ANFRAGE}?aktion=${aktion}`, { method: 'POST', body });

export const anfragenLaden = () => ruf(ANFRAGE);
export const kandidatenLaden = () => ruf(`${ANFRAGE}?sicht=kandidaten`);
export const entwuerfeAnlegen = (auswahl) => post('entwuerfe', { auswahl });
export const entwurfAendern = (id, aenderung) => post('aendern', { id, ...aenderung });
export const freigeben = (ids) => post('freigeben', { ids });
export const abgleichen = () => post('abgleichen', {});
export const abbrechen = (ids) => post('abbrechen', { ids });
export const alsBeantwortet = (id, notiz) => post('beantwortet', { id, notiz });

const GESPRAECH = '/api/bibi/gespraech';
const gPost = (aktion, body) => ruf(`${GESPRAECH}?aktion=${aktion}`, { method: 'POST', body });

export const gespraecheLaden = (bankId) => ruf(`${GESPRAECH}?bankId=${encodeURIComponent(bankId)}`);
export const gespraechStarten = (bankId, partner) => gPost('starten', { bankId, partner });
export const antwortSenden = (id, key, antwort, einordnung) =>
  gPost('antwort', { id, key, antwort, einordnung });
export const frageUeberspringen = (id, key) => gPost('ueberspringen', { id, key });
export const frageWiederOeffnen = (id, key) => gPost('wiederoeffnen', { id, key });
export const notizSenden = (id, text) => gPost('notiz', { id, text });
export const gespraechAbschliessen = (id) => gPost('abschliessen', { id });
