// ─────────────────────────────────────────────────────────────────────────────
// Kundennotizen — Datenzugriff der Oberfläche (Browser-Seite).
//
// Gleiches Muster wie moduleNativ/vertraege/datenquelle.js: Suite-Bearer aus
// dem localStorage plus `credentials: 'include'`, weil die EasyFin-API den
// Token stateful gegen das sessionId-Cookie prüft (sitzung.server.js).
// ─────────────────────────────────────────────────────────────────────────────

const BASIS = '/api/kunden/notizen';

const LOGIN_HINWEIS = 'Nicht angemeldet — bitte in der Suite einloggen.';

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
    const text = antwort.status === 401 ? LOGIN_HINWEIS : (daten?.error ?? 'Unbekannter Fehler');
    throw new Error(text);
  }

  return daten;
}

/** Notizen eines Kunden laden → { notizen, ameiseLink }. */
export function notizenLaden(externeKundeId) {
  return ruf(`${BASIS}?externeKundeId=${encodeURIComponent(externeKundeId)}`);
}

/** Notiz anlegen → { notiz }. */
export function notizAnlegen(externeKundeId, { typ, text }) {
  return ruf(BASIS, { method: 'POST', body: { externeKundeId, typ, text } });
}

/** Notiz löschen (Soft-Delete) → { geloescht: true }. */
export function notizLoeschen(id) {
  return ruf(`${BASIS}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}
