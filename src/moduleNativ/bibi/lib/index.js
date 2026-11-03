// ─────────────────────────────────────────────────────────────────────────────
// Bibi (EasyWissen) — Logik-Schicht des nativen Suite-Moduls.
// Sammel-Re-Export; die UI importiert ausschließlich von hier bzw. aus
// './lib/datenquelle' — so bleibt der Umzug einzelner Dateien folgenlos.
//
// Herkunft: easyhypo lib/bibi/*.ts, 1:1 nach JavaScript portiert
// (Typen entfernt, Logik und deutsche Kommentare unverändert).
//
// NICHT hier re-exportiert: extractVertriebsinfo.server.js — läuft nur
// serverseitig (ANTHROPIC_API_KEY) und darf nicht ins Client-Bundle geraten.
// Direkt importieren: `from '@/moduleNativ/bibi/lib/extractVertriebsinfo.server'`.
// ─────────────────────────────────────────────────────────────────────────────

/* Grundschuld-Kapitalisierung (Beleihungs-/ZVG-Betrachtung) */
export {
  GS_KAPITALISIERUNG_DEFAULT,
  GS_KAPITALISIERUNG_BANKEN,
  gsKapitalisierungFuer,
  gsKapitalisierterBetrag
} from './gsKapitalisierung';

/* Zwangsvollstreckung: Heilung je Verfahrensstufe + Begriffserklärungen */
export {
  ZV_STUFEN,
  ZV_HEILUNG,
  ZV_ERKLAERUNG,
  zvHeilungFuer,
  zvErklaerungFuer
} from './vollstreckungHeilung';

/* Logo-Lookup per Anbietername */
export { LOGO_DOMAINS, domainFuerName } from './logoDomains';

/* Darlehensgeber-Verzeichnis (494 Banken / 773 Kontakte, EP2-Auszug 23.07.2026) */
export { DARLEHENSGEBER_KONTAKTE } from './darlehensgeberKontakte';
export {
  alleDarlehensgeber,
  darlehensgeberOptionen,
  darlehensgeberFinden,
  darlehensgeberSuche,
  kontakteFuer,
  anfrageModus,
  extraFelderFuer,
  verzeichnisKennzahlen
} from './darlehensgeber';

/* „Darlehensdaten anfragen" — rechtsnahe/kundengerichtete Texte (jur. Freigabe offen) */
export {
  ANFRAGE_TITEL,
  ANFRAGE_UNTERTITEL,
  EINWILLIGUNG_BESTAETIGUNG,
  HINWEIS_PLATZHALTER,
  HINWEIS_NICHT_UNTERSTUETZT,
  TOAST_NICHT_UNTERSTUETZT,
  toastKeineEmail,
  toastDirektabruf,
  anfrageBetreff,
  anfrageBody,
  anfrageMailto,
  einwilligungHtml
} from './darlehensAnfrageTexte';

/* Spezialfinanzierungen „Wer macht was?" */
export {
  SPEZIALFIN_KATALOG,
  SPEZIALFIN_STAND,
  SPEZIALFIN_QUELLE,
  SPEZIALFIN_HINWEIS,
  SPEZIALFIN_KATEGORIEN,
  kategorieFuerKey,
  kategorienFuerSuche,
  bankenFuerKategorie,
  eindeutigeBanken,
  kategorienFuerBank,
  kategorieFuerBankname,
  hinweisText
} from './spezialfinanzierungen';

/* Datenzugriff (easyhypo als Daten-Service über /api/bibi/…) */
export * as datenquelle from './datenquelle';
