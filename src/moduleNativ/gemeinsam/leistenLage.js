// ─────────────────────────────────────────────────────────────────────────────
// ERZEUGT — nicht von Hand pflegen. Neu messen mit:
//   node scripts/leistenLage.mjs
//
// Lage der GEMALTEN Glasleiste je Bandgrafik, als Anteil der Bildhoehe
// (oben = Oberkante, hoehe = Dicke, links = Abstand der linken Leistenkante
// vom Bildrand). Der ModulKopf legt seine Werkzeugzeile genau dorthin und
// verzichtet dann auf einen eigenen Glasgrund — sonst laege eine zweite
// Leiste ueber der gemalten.
//
// Alle drei Werte zaehlen in BILDHOEHEN, auch der waagerechte: das Band haengt
// das Bild hoehenfuellend ein, also ist links × Bandhoehe der Pixelabstand.
//
// Module ohne Eintrag tragen keine gemalte Leiste; fuer sie zeichnet der Kopf
// seine eigene Glasleiste wie bisher.
// ─────────────────────────────────────────────────────────────────────────────

/** @type {Record<string, {oben: number, hoehe: number, links: number}>} */
export const LEISTEN_LAGE = {
  'vertraege': { oben: 0.7188, hoehe: 0.2222, links: 0.3469 }
};

/** Lage der gemalten Leiste oder null, wenn der Banner keine traegt. */
export function leistenLage(modul) {
  return LEISTEN_LAGE[modul] ?? null;
}
