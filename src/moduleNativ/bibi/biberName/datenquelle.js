// ─────────────────────────────────────────────────────────────────────────────
// Biber-Wunschname · Datenzugang der Oberfläche (Browser) — einziger Weg zum
// Endpunkt /api/bibi/name (Muster: banken/datenquelle.js).
//
// Auth wie überall im Bibi-Umfeld: Bearer aus localStorage 'accessToken' PLUS
// credentials:'include', damit der beim /auth/signin gesetzte sessionId-Cookie
// mitläuft — der Bearer allein liefe serverseitig auf 401 AUTH_FAILED.
// ─────────────────────────────────────────────────────────────────────────────

const BASIS = '/api/bibi/name';

/** Bearer-Token des eingeloggten Suite-Nutzers (nur im Browser vorhanden). */
export function suiteToken() {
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

async function ruf({ method = 'GET', body } = {}) {
  const token = suiteToken();
  const antwort = await fetch(BASIS, {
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

/** Einstellung des eingeloggten Vermittlers (oder Default + entschieden=false). */
export function einstellungLaden() {
  return ruf();
}

/** Wahl speichern — Server validiert die Vokale und setzt entschieden=true. */
export function einstellungSpeichern(vokal1, vokal2) {
  return ruf({ method: 'POST', body: { vokal1, vokal2 } });
}
