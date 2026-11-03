// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Auswahl und Deckelung der Wissenstreffer.
//
// REINE FUNKTIONEN, KEIN I/O. Ausgelagert aus wissenskontext.server.js, damit
// die Deckelungsregel ohne Datenbank prüfbar ist (scripts/bibiFeedAssertions.mjs).
//
// PROBLEM, das hier gelöst wird: Der erste Stand nahm die 5 bestbewerteten
// Volltexttreffer à 1500 Zeichen. Seit dieser Woche liegen die Massenbestände
// (kondition · erkenntnis · produktregel · kontakt · dokument · firma ·
// kriterium) in derselben Collection — 5 Plätze nach Score gingen praktisch
// immer an denselben Typ, und die übrigen Typen waren für das Modell unsichtbar.
//
// REGEL: erst je Typ deckeln (MAX_JE_TYP), dann gesamt (MAX_EINTRAEGE). Das
// Zeichenbudget wird DYNAMISCH auf die tatsächlich gewählten Einträge verteilt,
// statt jedem Eintrag eine feste Länge zu geben — wenige Treffer bekommen
// dadurch mehr Text, viele Treffer bleiben zusammen im Budget.
// ─────────────────────────────────────────────────────────────────────────────

/** Höchstzahl der Einträge im Prompt. */
export const MAX_EINTRAEGE = 18;

/** Höchstzahl je Wissenstyp — verhindert, dass ein Typ alle Plätze belegt. */
export const MAX_JE_TYP = 4;

/** Gesamtbudget für die Lesetexte aller gewählten Einträge. */
export const ZEICHEN_BUDGET = 22000;

/** Untere/obere Grenze der Zeichen je Eintrag. */
export const ZEICHEN_MIN = 400;
export const ZEICHEN_MAX = 2000;

/**
 * Treffer je Typ deckeln und auf MAX_EINTRAEGE kürzen.
 *
 * Die Eingangsreihenfolge bleibt erhalten (sie entspricht der Reihenfolge der
 * Fragebegriffe: der erste Begriff der Frage liefert die ersten Treffer).
 *
 * @param {object[]} treffer Dokumente aus wissenSuchen()
 * @param {{maxJeTyp?:number, maxGesamt?:number}} [grenzen]
 * @returns {object[]}
 */
export function balanciereTypen(treffer, grenzen = {}) {
  const maxJeTyp = Number(grenzen.maxJeTyp) > 0 ? Number(grenzen.maxJeTyp) : MAX_JE_TYP;
  const maxGesamt = Number(grenzen.maxGesamt) > 0 ? Number(grenzen.maxGesamt) : MAX_EINTRAEGE;

  const jeTyp = new Map();
  const behalten = [];

  for (const e of Array.isArray(treffer) ? treffer : []) {
    if (behalten.length >= maxGesamt) break;
    const typ = String(e?.typ ?? '').trim() || 'sonstiges';
    const bisher = jeTyp.get(typ) ?? 0;
    if (bisher >= maxJeTyp) continue;
    jeTyp.set(typ, bisher + 1);
    behalten.push(e);
  }

  return behalten;
}

/**
 * Zeichen je Eintrag aus dem Gesamtbudget.
 *
 * @param {number} anzahl Anzahl gewählter Einträge
 * @returns {number}
 */
export function zeichenJeEintrag(anzahl) {
  const n = Number(anzahl);
  if (!Number.isFinite(n) || n <= 0) return ZEICHEN_MAX;

  return Math.min(ZEICHEN_MAX, Math.max(ZEICHEN_MIN, Math.floor(ZEICHEN_BUDGET / n)));
}

/**
 * Wie viele verschiedene Typen in der Auswahl vertreten sind — Nachweis, dass
 * die Balancierung wirkt (wird in den Assertions geprüft).
 *
 * @param {object[]} auswahl
 * @returns {string[]}
 */
export function typenIn(auswahl) {
  return [
    ...new Set(
      (Array.isArray(auswahl) ? auswahl : []).map((e) => String(e?.typ ?? '').trim() || 'sonstiges')
    )
  ];
}
