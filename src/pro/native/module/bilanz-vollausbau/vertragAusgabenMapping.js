// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Vertragsbestand → „Andere Versicherungsausgaben"
//
// MARTINS AUFTRAG (verbatim): „die anderen Versicherungsausgaben müssen mit dem
// Kunden verknüpft werden. hier finden wir alle Versicherungen unter Verträge"
//
// Diese Datei ist die EINZIGE Stelle, die entscheidet, welche Vertragssparte als
// monatliche Versicherungsausgabe in die Pro-Bilanz darf und auf welche der
// SIEBEN Ausgaben-Sparten sie fällt (VERSICHERUNG_AUSGABE_FELDER in
// felderBilanzVoll.js: haftpflicht | hausrat | wohngebaeude | kfz |
// rechtsschutz | unfall | sonstig).
//
// KEINE ALIAS-IMPORTE, KEIN JSX: die Datei muss von scripts/
// vertragAusgabenAssertions.mjs mit nacktem `node` ladbar sein (dort gibt es
// keinen `@/`-Alias-Resolver). Der einzige Import ist ein RELATIVER auf
// vertragMeta.js — bewusst, denn die Zahlweisen-Tabelle darf es nur EINMAL
// geben (eine Kopie hier würde beim nächsten Katalogwechsel auseinanderlaufen).
//
// VOLLSTÄNDIGKEIT IST PFLICHT. Jeder der 80 `key`s aus
// src/moduleNativ/vertraege/sparten.js steht unten in GENAU EINER Kategorie:
// entweder in VERTRAG_ZU_AUSGABE_SPARTE (übernehmbar, mit Ziel-Sparte) oder in
// AUSGESCHLOSSENE_SPARTEN (mit Begründung). Die Assertions prüfen das — eine
// neue Sparte in sparten.js lässt den Test rot werden, statt still durchzufallen.
// Deshalb ist die Liste ausgeschrieben und NICHT über `gruppe` abgeleitet:
// die Gruppe allein trennt z. B. Krankenvoll (→ pkvBeitrag) nicht von
// Krankenzusatz (→ Ausgabe).
//
// DOPPELZÄHLUNG IST DER HAUPTFEHLER, den dieses Mapping verhindert. Die
// Ausgabensumme (bilanzRechnenVoll.js Z. 334–348) addiert bereits getrennt:
//   lvVertraege      → Leben & Vorsorge
//   bausparVertraege → Bausparen
//   pkvBeitrag       → private Kranken-VOLLversicherung
//   energieVertraege → Strom/Gas/Heizstrom
//   verbindlichkeiten/immoDarlehen → alle Finanzierungen
// Genau diese Gruppen sind hier ausgeschlossen.
// ─────────────────────────────────────────────────────────────────────────────
import { monatsbeitrag } from '../../../../moduleNativ/vertraege/vertragMeta.js';

/** Die sieben Ziel-Sparten der Ausgabenposition (Reihenfolge wie im Select). */
export const AUSGABE_SPARTEN = [
  'haftpflicht',
  'hausrat',
  'wohngebaeude',
  'kfz',
  'rechtsschutz',
  'unfall',
  'sonstig'
];

/**
 * Vertrag.sparte (Key aus sparten.js) → eine der sieben Ausgaben-Sparten.
 * Abgeleitet aus der `gruppe` des Katalogs, mit den fachlichen Ausnahmen
 * innerhalb der Gruppen „Kranken" und „Sach – Privat".
 */
export const VERTRAG_ZU_AUSGABE_SPARTE = {
  // ── Kranken: nur die ZUSATZ-Deckungen (Vollversicherung → pkvBeitrag) ──────
  bkv: 'sonstig',
  krankenzusatz: 'sonstig',
  praxistagegeld: 'sonstig',
  reisekranken: 'sonstig',

  // ── Unfall & Gesundheit ───────────────────────────────────────────────────
  unfall: 'unfall',
  'dread-disease': 'unfall',
  grundfaehigkeiten: 'unfall',

  // ── Haftpflicht (gesamte Gruppe) ──────────────────────────────────────────
  privathaftpflicht: 'haftpflicht',
  'haus-grundstueckshaftpflicht': 'haftpflicht',
  berufshaftpflicht: 'haftpflicht',
  betriebshaftpflicht: 'haftpflicht',
  gewaesserschadenhaftpflicht: 'haftpflicht',
  vermoegensschadenhaftpflicht: 'haftpflicht',
  hundehaftpflicht: 'haftpflicht',
  pferdehaftpflicht: 'haftpflicht',
  jagdhaftpflicht: 'haftpflicht',

  // ── Sach – Privat: eigene Ziel-Sparten, Glasbruch bleibt „sonstig" ────────
  wohngebaeude: 'wohngebaeude',
  hausrat: 'hausrat',
  glasbruch: 'sonstig',

  // ── Sach & Gewerbe: keine eigene Ziel-Sparte → „sonstig" ──────────────────
  // Gewerbliche Deckungen sind wirtschaftlich Betriebsausgaben. Sie werden
  // NICHT automatisch ausgeschlossen, weil die Übernahme je Vertrag per
  // Kästchen bestätigt wird — die Entscheidung liegt beim Berater.
  'gebaeude-gewerblich': 'sonstig',
  bauversicherung: 'sonstig',
  inhalt: 'sonstig',
  'multirisk-gewerblich': 'sonstig',
  elektronik: 'sonstig',
  technische: 'sonstig',
  ertragsausfall: 'sonstig',
  cyber: 'sonstig',
  transport: 'sonstig',
  kaution: 'sonstig',

  // ── KFZ & Verkehr (gesamte Gruppe, Boot eingeschlossen) ───────────────────
  'kfz-pkw': 'kfz',
  'kfz-gewerbliche-pkw': 'kfz',
  'kfz-lkw': 'kfz',
  'kfz-motorraeder': 'kfz',
  'kfz-anhaenger': 'kfz',
  'kfz-traktoren': 'kfz',
  'kfz-wohnmobile': 'kfz',
  boot: 'kfz',

  // ── Rechtsschutz (gesamte Gruppe) ─────────────────────────────────────────
  rechtsschutz: 'rechtsschutz',
  'rechtsschutz-firmen': 'rechtsschutz',

  // ── Reise / Tier ──────────────────────────────────────────────────────────
  reise: 'sonstig',
  'tierleben-kranken': 'sonstig',

  // ── Sonstiges ─────────────────────────────────────────────────────────────
  kombination: 'sonstig',
  'sonst-ohne-vst': 'sonstig',
  sonstiges: 'sonstig',
  // „Unbekannt" trägt der Bestandsimport ein, wenn der AMEISE-Spartencode nicht
  // aufgelöst werden konnte. Übernehmbar, aber ausdrücklich zu prüfen.
  unbekannt: 'sonstig'
};

/**
 * Sparten, die NICHT als Versicherungsausgabe übernommen werden — je mit dem
 * Grund, der im Dialog als Hinweis dienen kann.
 */
export const AUSGESCHLOSSENE_SPARTEN = {
  // Leben & Vorsorge: läuft über proAnalyse.lvVertraege (Beitrag + Rückkaufswert)
  ausbildung: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  bav: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  berufsunfaehigkeit: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  'gebrauchte-leben': 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  kapitalleben: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  'leben-mit-buz': 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  rente: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  riesterrente: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  risikoleben: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  sterbegeld: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',
  pflegerente: 'Leben & Vorsorge — zählt über die LV-/RV-Verträge',

  // Kranken: Vollversicherung und GKV
  krankenvoll: 'Krankenvollversicherung — zählt über das PKV-Feld',
  // Der GKV-Beitrag ist bereits vom Bruttolohn abgezogen und steckt damit im
  // erfassten Nettoeinkommen. Als Ausgabe erfasst würde er doppelt belasten.
  'gesetzliche-krankenkasse': 'Gesetzliche Krankenkasse — bereits im Nettoeinkommen enthalten',

  // Finanzierung: Raten laufen über Verbindlichkeiten / Immobiliendarlehen
  baufinanzierung: 'Finanzierung — zählt über die Darlehensraten',
  bausparen: 'Bausparen — zählt über die Bausparverträge',
  kredit: 'Finanzierung — zählt über die Darlehensraten',
  anschlussfinanzierung: 'Finanzierung — zählt über die Darlehensraten',
  'forward-darlehen': 'Finanzierung — zählt über die Darlehensraten',
  modernisierungskredit: 'Finanzierung — zählt über die Darlehensraten',
  ratenkredit: 'Finanzierung — zählt über die Darlehensraten',
  privatkredit: 'Finanzierung — zählt über die Darlehensraten',
  bauspardarlehen: 'Finanzierung — zählt über die Darlehensraten',
  leasing: 'Finanzierung — zählt über die Darlehensraten',
  factoring: 'Finanzierung — zählt über die Darlehensraten',

  // Vermögen & Bank: Aktiva bzw. Sparraten, keine Versicherungsausgabe
  'investment-fonds': 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',
  depot: 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',
  beteiligung: 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',
  girokonto: 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',
  tagesgeld: 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',
  festgeld: 'Vermögen & Bank — gehört in die Aktiva, nicht in die Ausgaben',

  // Energie: läuft über proAnalyse.energieVertraege
  strom: 'Energie — zählt über die Energieverträge',
  gas: 'Energie — zählt über die Energieverträge',
  waermepumpenstrom: 'Energie — zählt über die Energieverträge',
  nachtspeicherheizung: 'Energie — zählt über die Energieverträge',
  autostrom: 'Energie — zählt über die Energieverträge'
};

/** Nur Verträge mit diesem Status sind eine laufende Belastung. */
export const UEBERNAHME_STATUS = 'aktiv';

/**
 * Darf dieser Vertrag als monatliche Versicherungsausgabe übernommen werden?
 *
 * Vier Ausschlussgründe, alle hart:
 *   1. Sparte ohne Ziel-Sparte (ausgeschlossen ODER im Katalog unbekannt —
 *      nichts raten, lieber nicht übernehmen).
 *   2. status ≠ 'aktiv' (storniert/ruhend/beantragt/mitversichert belasten nicht).
 *   3. zahlweise 'einmalig' (proJahr 0 → kein laufender Monatsaufwand).
 *   4. Kein positiver Monatsbeitrag (0 € bringt die Bilanz nicht weiter).
 */
export function istUebernehmbar(vertrag) {
  const sparte = String(vertrag?.sparte ?? '').trim();
  if (!VERTRAG_ZU_AUSGABE_SPARTE[sparte]) return false;
  if (String(vertrag?.status ?? '').trim() !== UEBERNAHME_STATUS) return false;
  if (String(vertrag?.zahlweise ?? '').trim() === 'einmalig') return false;

  return monatsbeitrag(vertrag) > 0;
}

/** Grund, warum ein Vertrag nicht übernehmbar ist ('' wenn er es ist). */
export function ausschlussGrund(vertrag) {
  const sparte = String(vertrag?.sparte ?? '').trim();
  if (AUSGESCHLOSSENE_SPARTEN[sparte]) return AUSGESCHLOSSENE_SPARTEN[sparte];
  if (!VERTRAG_ZU_AUSGABE_SPARTE[sparte]) return 'Sparte nicht im Katalog';
  if (String(vertrag?.status ?? '').trim() !== UEBERNAHME_STATUS) return 'Vertrag ist nicht aktiv';
  if (String(vertrag?.zahlweise ?? '').trim() === 'einmalig')
    return 'Einmalbeitrag — nicht laufend';
  if (!(monatsbeitrag(vertrag) > 0)) return 'Kein Beitrag erfasst';

  return '';
}

/**
 * Vertrag → Position für proAnalyse.ausgaben.sonstigeVersicherungen.
 *
 * Feldnamen EXAKT wie VERSICHERUNG_AUSGABE_FELDER (felderBilanzVoll.js
 * Z. 419–437), damit die PositionsListe die Werte anzeigen und weiter
 * bearbeiten kann: {sparte, gesellschaft, betrag, vnr}. `betrag` ist der auf
 * den Monat normalisierte Beitrag auf Cent gerundet — bilanzRechnenVoll.js
 * Z. 346 summiert genau dieses Feld, ohne weitere Umrechnung.
 *
 * `vertragId` ist der DUBLETTENSCHLÜSSEL: der Dialog blendet jeden Vertrag aus,
 * dessen Id schon in der Positionsliste steht. `herkunft: 'vertrag'` bleibt
 * lesbar für die Anzeige; die Vereinigung mit der Klassik-Erfassung
 * (klassikMatching.vereinigePositionen) behandelt jede Herkunft ≠ 'klassik'
 * unverändert als Pro-Position.
 */
export function vertragZuPosition(vertrag) {
  const id = vertrag?._id ?? vertrag?.id;

  return {
    sparte: VERTRAG_ZU_AUSGABE_SPARTE[String(vertrag?.sparte ?? '').trim()] ?? 'sonstig',
    gesellschaft: String(vertrag?.gesellschaft ?? '').trim(),
    betrag: Math.round(monatsbeitrag(vertrag) * 100) / 100,
    vnr: String(vertrag?.nummer ?? '').trim(),
    vertragId: id === undefined || id === null ? '' : String(id),
    herkunft: 'vertrag'
  };
}

/** Schon übernommene Vertrags-Ids einer Positionsliste (Dublettenschutz). */
export function uebernommeneVertragIds(positionen) {
  const raus = new Set();
  (Array.isArray(positionen) ? positionen : []).forEach((p) => {
    const id = String(p?.vertragId ?? '').trim();
    if (id) raus.add(id);
  });

  return raus;
}
