// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „wissen" — einziger Datenzugriffspunkt der Oberfläche.
//
// Genau eine Route: GET /api/bibi/wissen (Suche + Statistik). Geschrieben wird
// von hier NICHT — Wissen entsteht in den Lernstrecken (EasyDocs-Auslese,
// Mail-Ingest, Dokumentenauslese, Agentenläufe) und läuft dort immer durch
// wissenSpeichern(), damit Versionierung und Idempotenz erhalten bleiben.
//
// Auth-Muster wie feed/datenquelle.js: Bearer aus dem localStorage plus
// credentials:'include', weil die Route den Sitzungs-Cookie an validate-token
// weiterreicht.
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

async function holen(frage) {
  const token = suiteToken();
  const antwort = await fetch(`/api/bibi/wissen?${frage.toString()}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  const text = await antwort.text();
  let daten = {};
  try {
    daten = text ? JSON.parse(text) : {};
  } catch {
    daten = {};
  }
  if (!antwort.ok) {
    throw new Error(daten.error || `Wissen konnte nicht geladen werden (${antwort.status}).`);
  }

  return daten;
}

/**
 * Wissenseinträge suchen.
 *
 * `nurAktuell` lässt die Route nur den jeweils jüngsten Stand einer Kette
 * liefern (Einträge werden nie überschrieben, ein neuer Stand ist ein neues
 * Dokument). Für die Oberfläche ist das der Normalfall — die Historie
 * interessiert erst im Detail.
 *
 * @param {{text?: string, kategorie?: string, typ?: string, bankId?: string,
 *          anbieter?: string, limit?: number, nurAktuell?: boolean}} [p]
 * @returns {Promise<{data: object[], anzahl: number}>}
 */
export async function wissenSuchen({
  text,
  kategorie,
  typ,
  bankId,
  anbieter,
  limit = 200,
  nurAktuell = true
} = {}) {
  const frage = new URLSearchParams();
  if (text) frage.set('text', text);
  if (kategorie) frage.set('kategorie', kategorie);
  if (typ) frage.set('typ', typ);
  if (bankId) frage.set('bankId', bankId);
  if (anbieter) frage.set('anbieter', anbieter);
  frage.set('limit', String(limit));
  frage.set('nurAktuell', nurAktuell ? '1' : '0');

  return holen(frage);
}

/** Bestandszählung je Typ (für die Kopfzeile des Bereichs). */
export async function wissenStatistik() {
  const frage = new URLSearchParams({ limit: '1', statistik: '1' });
  const daten = await holen(frage);

  return daten.statistik || {};
}

/**
 * Einen Eintrag mit seinem `daten`-Feld nachladen (Detailansicht).
 * Die Trefferliste liefert `daten` bewusst nicht mit — bei 4.560 Einträgen
 * wäre die Antwort sonst um ein Vielfaches größer.
 */
export async function wissenDetail(schluessel) {
  const frage = new URLSearchParams({ schluessel, mitDaten: '1', limit: '20', nurAktuell: '0' });

  return holen(frage);
}
