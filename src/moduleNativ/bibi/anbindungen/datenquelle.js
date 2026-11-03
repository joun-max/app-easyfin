// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „Anbindungen" — Datenzugriff.
//
// Eine Route: /api/bibi/anbindungen (GET Liste, POST import/aktualisieren/
// anlegen). Muster wie gewerbe/datenquelle.js: Bearer aus localStorage,
// credentials include (die Route validiert stateful mit sessionId-Cookie).
// ─────────────────────────────────────────────────────────────────────────────

/** Bearer-Token des eingeloggten Suite-Nutzers (Muster: feed/datenquelle.js). */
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

async function anfrage(methode, body, frage) {
  const token = suiteToken();
  const antwort = await fetch(`/api/bibi/anbindungen${frage ? `?${frage}` : ''}`, {
    method: methode,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const roh = await antwort.text();
  let daten = {};
  try {
    daten = roh ? JSON.parse(roh) : {};
  } catch {
    daten = {};
  }
  if (!antwort.ok) throw new Error(daten.error || `Anbindungen: Fehler ${antwort.status}.`);

  return daten;
}

/** Liste einer Strecke laden. @param {'versicherer'|'energie'} art */
export function anbindungenLaden(art) {
  return anfrage('GET', null, `art=${encodeURIComponent(art)}`);
}

/** Alle Katalogeinträge ohne Datensatz als Status „offen" anlegen. */
export function katalogImportieren(art) {
  return anfrage('POST', { aktion: 'import', art });
}

/** Einzelnen Anbindungsstand ändern (Feld-Whitelist serverseitig). */
export function anbindungAktualisieren(id, werte) {
  return anfrage('POST', { aktion: 'aktualisieren', id, werte });
}

/** Einzelnes Haus anlegen (falls nicht im Katalog). */
export function anbindungAnlegen(art, gesellschaft) {
  return anfrage('POST', { aktion: 'anlegen', art, gesellschaft });
}

/** Selbstpflege-Link fürs Partnerportal erzeugen (30 Tage, ersetzt alte Links). */
export function portalLinkErzeugen(id) {
  return anfrage('POST', { aktion: 'portal-link', id });
}
