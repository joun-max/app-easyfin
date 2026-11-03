// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „ereignisse" — einziger Datenzugriffspunkt der Oberfläche.
//
// Genau eine Route, nur GET: /api/bibi/ereignisse. Das Protokoll entsteht als
// Nebenwirkung der Kartei-Schreibrouten; von hier wird nie geschrieben.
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

/**
 * Protokoll laden.
 *
 * @param {{typ?: string, text?: string, seit?: string, limit?: number,
 *          statistik?: boolean}} [p]
 * @returns {Promise<{data: object[], anzahl: number, statistik?: object}>}
 */
export async function ereignisseLaden({ typ, text, seit, limit = 300, statistik = true } = {}) {
  const token = suiteToken();
  const frage = new URLSearchParams({ limit: String(limit) });
  if (typ) frage.set('typ', typ);
  if (text) frage.set('text', text);
  if (seit) frage.set('seit', seit);
  if (statistik) frage.set('statistik', '1');

  const antwort = await fetch(`/api/bibi/ereignisse?${frage.toString()}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  const roh = await antwort.text();
  let daten = {};
  try {
    daten = roh ? JSON.parse(roh) : {};
  } catch {
    daten = {};
  }
  if (!antwort.ok) {
    throw new Error(daten.error || `Ereignisse konnten nicht geladen werden (${antwort.status}).`);
  }

  return daten;
}
