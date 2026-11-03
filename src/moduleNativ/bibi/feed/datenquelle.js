// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „feed" — einziger Datenzugriffspunkt der Oberfläche.
//
// Nur EINE Route, nur GET: /api/bibi/feed. Der Feed ist reine Anzeige.
//
// Die drei Läufe werden NICHT von hier aus gestartet — dafür ruft die
// Wächter-Zentrale die vorhandenen Exporte aus
// src/services/bibiKonditionsWaechter.js (fuehreKonditionslaufAus,
// fuehreOpportunitylaufAus, fuehreWertlaufAus). So gibt es weiterhin genau einen
// Ort, an dem die Lauf-Semantik (insbesondere „Wertlauf nur Vorschau") festgelegt
// ist.
// ─────────────────────────────────────────────────────────────────────────────

/** Bearer-Token des eingeloggten Suite-Nutzers (Muster: avatar/datenquelle.js). */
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

/**
 * Feed laden.
 *
 * @param {{zeitraum?: string, limit?: number}} [p]
 * @returns {Promise<object>} Antwort der Route
 * @throws {Error} bei HTTP-Fehler (Text aus dem `error`-Feld der Route)
 */
export async function feedLaden({ zeitraum = '7t', limit } = {}) {
  const token = suiteToken();
  const frage = new URLSearchParams({ zeitraum });
  if (limit) frage.set('limit', String(limit));

  const antwort = await fetch(`/api/bibi/feed?${frage.toString()}`, {
    method: 'GET',
    // Die Route reicht den Cookie an die App-API weiter (validate-token ist
    // stateful) — deshalb muss der Browser ihn mitschicken.
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  const daten = await antwort.json().catch(() => null);
  if (!antwort.ok) throw new Error(daten?.error || `HTTP ${antwort.status}`);

  return daten ?? {};
}

// Der Bilanzanalyse-Lauf wird NICHT von hier gerufen: er gehört fachlich zum
// Analysen-Bereich und liegt deshalb als bilanzLaufStarten() in
// ../analysen/datenquelle.js (aufgerufen aus dem Finanzstärke-Reiter). Eine
// zweite Fassung derselben Route hier wäre der bekannte Doppel-Schreibweg-Fehler
// in kleinerer Ausführung.
