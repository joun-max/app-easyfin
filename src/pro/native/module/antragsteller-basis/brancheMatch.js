// ─────────────────────────────────────────────────────────────────────────────
// BrancheMatch — deterministische Zuordnung Beruf → Branche.
//
// MARTINS AUFTRAG (04.08., wörtlich): „bitte immer die Brache per AI matchen"
// (Screenshot: Beruf „Dolmetscher" erfasst, Branche leer geblieben).
//
// Stufe 1 der 3-Stufen-Logik (Katalog → gelerntes Bibi-Wissen → KI), analog
// zum Muster in src/pages/api/easydocs/unterlagen-match.js. Diese Datei ist
// BEWUSST IMPORTFREI, damit sowohl die API-Route (src/pages/api/pro/
// branche-match.js) als auch das Assertions-Skript (scripts/
// brancheMatchAssertions.mjs, per `node` ohne Build) sie direkt laden können.
//
// Zielwerte MÜSSEN 1:1 aus der Whitelist stammen — BRANCHE_OPTIONEN in
// src/pro/nativ/antragstellerFelder.js (~Z.60-71):
//   HANDEL, GESUNDHEIT, IT, BAU, OEFFENTLICHER_DIENST, INDUSTRIE,
//   DIENSTLEISTUNG, IMMOBILIEN, FINANZEN, BILDUNG
// Die Whitelist kennt weder Gastgewerbe noch Verkehr/Logistik noch Land-/
// Forstwirtschaft als eigene Werte — solche Berufe werden auf den fachlich
// nächstliegenden Whitelist-Wert gezogen (Gastro/Fahrer/Spedition →
// DIENSTLEISTUNG, Landwirtschaft → INDUSTRIE als „Urproduktion" o. Ä.), nie
// auf einen erfundenen Wert. Das Assertions-Skript prüft das per
// Quelltext-Grep gegen antragstellerFelder.js gegen.
//
// Reihenfolge ist BEABSICHTIGT: spezifischere/zusammengesetzte Stichwörter
// (z. B. „bank", „steuerberater") stehen VOR generischen Stichwörtern
// (z. B. „berater", „kaufmann"), damit z. B. „Bankkaufmann" auf FINANZEN
// trifft statt auf HANDEL. matcheBranche() nimmt den ERSTEN Treffer.
// ─────────────────────────────────────────────────────────────────────────────

export const BERUF_ZU_BRANCHE = {
  // ── Gesundheitswesen ──────────────────────────────────────────────────────
  zahnarzt: 'GESUNDHEIT',
  zahnärztin: 'GESUNDHEIT',
  zahnaerztin: 'GESUNDHEIT',
  arzthelfer: 'GESUNDHEIT',
  arzthelferin: 'GESUNDHEIT',
  ärztin: 'GESUNDHEIT',
  aerztin: 'GESUNDHEIT',
  arzt: 'GESUNDHEIT',
  krankenschwester: 'GESUNDHEIT',
  krankenpfleger: 'GESUNDHEIT',
  altenpfleger: 'GESUNDHEIT',
  altenpflegerin: 'GESUNDHEIT',
  pflegerin: 'GESUNDHEIT',
  pfleger: 'GESUNDHEIT',
  pflege: 'GESUNDHEIT',
  physiotherapeut: 'GESUNDHEIT',
  therapeut: 'GESUNDHEIT',
  apotheker: 'GESUNDHEIT',
  apothekerin: 'GESUNDHEIT',
  medizin: 'GESUNDHEIT',
  hebamme: 'GESUNDHEIT',

  // ── Bildung ────────────────────────────────────────────────────────────────
  lehrerin: 'BILDUNG',
  lehrer: 'BILDUNG',
  erzieherin: 'BILDUNG',
  erzieher: 'BILDUNG',
  dozent: 'BILDUNG',
  professor: 'BILDUNG',
  pädagog: 'BILDUNG',
  paedagog: 'BILDUNG',
  ausbilder: 'BILDUNG',

  // ── Baugewerbe/Handwerk ──────────────────────────────────────────────────
  maurer: 'BAU',
  elektriker: 'BAU',
  dachdecker: 'BAU',
  installateur: 'BAU',
  tischler: 'BAU',
  schreiner: 'BAU',
  klempner: 'BAU',
  sanitär: 'BAU',
  sanitaer: 'BAU',
  zimmerer: 'BAU',
  fliesenleger: 'BAU',
  maler: 'BAU',
  handwerk: 'BAU',

  // ── IT ─────────────────────────────────────────────────────────────────────
  informatiker: 'IT',
  informatikerin: 'IT',
  softwareentwickler: 'IT',
  entwickler: 'IT',
  programmierer: 'IT',
  programmiererin: 'IT',
  'it-': 'IT',
  softwareentwicklerin: 'IT',

  // ── Finanz-/Versicherungsdienstleistungen ──────────────────────────────────
  steuerberater: 'FINANZEN',
  steuerberaterin: 'FINANZEN',
  versicherungsmakler: 'FINANZEN',
  versicherungskaufmann: 'FINANZEN',
  versicherung: 'FINANZEN',
  bankkaufmann: 'FINANZEN',
  bankkauffrau: 'FINANZEN',
  finanzberater: 'FINANZEN',
  finanzberaterin: 'FINANZEN',
  bank: 'FINANZEN',

  // ── Immobilien ───────────────────────────────────────────────────────────
  immobilienmakler: 'IMMOBILIEN',
  immobilienverwalter: 'IMMOBILIEN',
  hausverwaltung: 'IMMOBILIEN',

  // ── Öffentlicher Dienst ─────────────────────────────────────────────────
  polizistin: 'OEFFENTLICHER_DIENST',
  polizist: 'OEFFENTLICHER_DIENST',
  polizei: 'OEFFENTLICHER_DIENST',
  beamtin: 'OEFFENTLICHER_DIENST',
  beamter: 'OEFFENTLICHER_DIENST',
  feuerwehr: 'OEFFENTLICHER_DIENST',
  zollbeamt: 'OEFFENTLICHER_DIENST',
  verwaltung: 'OEFFENTLICHER_DIENST',

  // ── Verkehr/Logistik → keine eigene Whitelist-Kategorie, nächstliegend
  //    Dienstleistung ────────────────────────────────────────────────────────
  spediteur: 'DIENSTLEISTUNG',
  logistik: 'DIENSTLEISTUNG',
  taxifahrer: 'DIENSTLEISTUNG',
  berufskraftfahrer: 'DIENSTLEISTUNG',
  fahrer: 'DIENSTLEISTUNG',

  // ── Land-/Forstwirtschaft → keine eigene Whitelist-Kategorie, nächstliegend
  //    Industrie (Urproduktion) ────────────────────────────────────────────
  landwirtin: 'INDUSTRIE',
  landwirt: 'INDUSTRIE',
  forstwirt: 'INDUSTRIE',
  förster: 'INDUSTRIE',
  foerster: 'INDUSTRIE',

  // ── Verarbeitendes Gewerbe/Industrie ─────────────────────────────────────
  ingenieurin: 'INDUSTRIE',
  ingenieur: 'INDUSTRIE',
  mechatroniker: 'INDUSTRIE',
  mechaniker: 'INDUSTRIE',
  schlosser: 'INDUSTRIE',
  monteur: 'INDUSTRIE',
  techniker: 'INDUSTRIE',
  produktion: 'INDUSTRIE',
  industrie: 'INDUSTRIE',

  // ── Handel ─────────────────────────────────────────────────────────────────
  einzelhandel: 'HANDEL',
  großhandel: 'HANDEL',
  grosshandel: 'HANDEL',
  verkäuferin: 'HANDEL',
  verkaeuferin: 'HANDEL',
  verkäufer: 'HANDEL',
  verkaeufer: 'HANDEL',
  kauffrau: 'HANDEL',
  kaufmann: 'HANDEL',
  vertrieb: 'HANDEL',
  händler: 'HANDEL',
  haendler: 'HANDEL',

  // ── Gastgewerbe → keine eigene Whitelist-Kategorie, nächstliegend
  //    Dienstleistung ────────────────────────────────────────────────────────
  gastronomie: 'DIENSTLEISTUNG',
  gastro: 'DIENSTLEISTUNG',
  kellnerin: 'DIENSTLEISTUNG',
  kellner: 'DIENSTLEISTUNG',
  köchin: 'DIENSTLEISTUNG',
  koechin: 'DIENSTLEISTUNG',
  koch: 'DIENSTLEISTUNG',
  hotel: 'DIENSTLEISTUNG',

  // ── Dienstleistung (u. a. Martins konkreter Fall: Dolmetscher) ───────────
  dolmetscherin: 'DIENSTLEISTUNG',
  dolmetscher: 'DIENSTLEISTUNG',
  übersetzerin: 'DIENSTLEISTUNG',
  uebersetzerin: 'DIENSTLEISTUNG',
  übersetzer: 'DIENSTLEISTUNG',
  uebersetzer: 'DIENSTLEISTUNG',
  friseurin: 'DIENSTLEISTUNG',
  friseur: 'DIENSTLEISTUNG',
  kosmetik: 'DIENSTLEISTUNG',
  reinigungskraft: 'DIENSTLEISTUNG',
  dienstleistung: 'DIENSTLEISTUNG'
};

/**
 * Sucht das Beruf-Stichwort (klein geschrieben, Teilstring) im Katalog.
 * Gibt `null` zurück, wenn kein Stichwort passt — es wird NICHTS geraten.
 *
 * @param {string} beruf
 * @returns {{branche: string, quelle: 'katalog', konfidenz: number} | null}
 */
export function matcheBranche(beruf) {
  const text = String(beruf ?? '')
    .toLowerCase()
    .trim();
  if (!text) return null;

  for (const [stichwort, branche] of Object.entries(BERUF_ZU_BRANCHE)) {
    if (text.includes(stichwort)) {
      return { branche, quelle: 'katalog', konfidenz: 0.9 };
    }
  }

  return null;
}
