// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — alle rechtsnahen, kunden- und partnergerichteten Texte.
//
// WÖRTLICH aus dem Original (easyhypo/public/bibi-modul.html bzw.
// pages/api/bibi/kriterien-anfrage.ts) übernommen. Zentral abgelegt, damit
// eine juristische Freigabe an EINER Stelle greift und Textänderungen nicht
// über die Oberfläche verstreut nachgezogen werden müssen.
//
// ⚑ JURISTISCHE FREIGABE OFFEN — die Texte sind fachlich, aber nicht
//   anwaltlich geprüft. Nichts davon ist Rechts-, Anlage- oder
//   Bonitätsberatung; das sagen die Texte selbst und das muss so bleiben.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Pflicht-Vorbehalt unter JEDER Finanzstärke-Einschätzung und im Erfassungs-
 * modal. Darf nicht gekürzt, eingeklappt oder ausgeblendet werden.
 * Original: bibi-modul.html, Konstante CAVEAT_TEXT.
 */
export const CAVEAT_TEXT =
  'Abschlüsse/Berichte sind rückwärtsgerichtet (oft 6–18 Monate alt) und aggregiert; ' +
  'sie zeigen die strukturelle Kapazität/Stabilität, nicht die aktuelle Einzelfall-Politik. ' +
  'Bei Wesentlichkeit mit dem Partner verifizieren. Keine Anlage- oder Bonitätsberatung im ' +
  'aufsichtsrechtlichen Sinn.';

/** Überschrift der Caveat-Box (Original: „⚠ Caveat (zwingend)"). */
export const CAVEAT_TITEL = '⚠ Caveat (zwingend)';

/**
 * Fußzeile des Regulierungs-Reiters. `stand` = Recherche-Stand des Katalogs
 * (TT.MM.JJJJ), '–' wenn unbekannt.
 * @param {string} stand
 * @returns {string}
 */
export function regulierungDisclaimer(stand) {
  return (
    'Redaktioneller Überblick für die interne Beratungspraxis – keine Rechtsberatung. ' +
    'KI-gestützt recherchiert und gegen offizielle Quellen geprüft (Stand ' +
    (stand || '–') +
    '); maßgeblich sind allein die verlinkten Originalquellen.'
  );
}

/**
 * Lizenzfußzeile unter einem amtlichen Normtext.
 * @param {string} gesetzStand Fassungsangabe des Gesetzes (kann leer sein)
 * @returns {string}
 */
export function normtextLizenz(gesetzStand) {
  return (
    'Amtlicher Wortlaut 1:1' +
    (gesetzStand ? ` (${gesetzStand})` : '') +
    ' · nicht amtlich verbindlich · '
  );
}

/** Platzhalter, wenn eine Norm im Gesetz weggefallen ist. */
export const NORM_WEGGEFALLEN = '(weggefallen)';

/** Fallback-Zeile, wenn eine referenzierte Norm lokal nicht vorliegt. */
export function normtextFehlt(ref) {
  return `${ref} — Normtext nicht lokal vorhanden`;
}

/* ── Spezialfinanzierungen ───────────────────────────────────────────────── */

/**
 * Kundenschutzrelevanter Vorbehalt des Spezialfinanzierungs-Katalogs.
 * Kommt aus den Katalogdaten selbst (spezialfinanzierungenDaten.json → hinweis)
 * und wird dort gepflegt; hier nur der Titel der Hinweisbox.
 */
export const SPEZIALFIN_TITEL = 'Spezialfinanzierungen — Wer macht was?';

export const SPEZIALFIN_UNTERTITEL =
  'Kundenart / Objektart suchen (z. B. „Kapitalanleger", „Pflegeimmobilien", „Schweizer") ' +
  '→ passende Institute. Stand ';

/* ── Kriterien-Abfrage per Mail (ENTWURF — Versand ausschließlich manuell) ── */

/**
 * Betreff des Mail-Entwurfs an einen Produktanbieter.
 * Original: easyhypo/pages/api/bibi/kriterien-anfrage.ts.
 * @param {string} bankName
 */
export function anfrageBetreff(bankName) {
  return `Rückfrage Finanzierungskriterien – ${bankName}`;
}

/**
 * Mailtext des Entwurfs. `liste` = eine Zeile je offenem Kriterium in der Form
 * „  • <Name> (<Bereich>)".
 *
 * ⚑ Absenderangabe „Martin Petter / Kredithaus24 / EasyFin" steht wörtlich im
 *   Original. Bei mandantenfähigem Betrieb muss sie aus dem Profil kommen —
 *   offener Punkt.
 * @param {string} liste
 * @returns {string}
 */
export function anfrageInhalt(liste) {
  return `Sehr geehrte Damen und Herren,

für die Zusammenarbeit in der Baufinanzierungsvermittlung pflegen wir die Annahme- und Finanzierungskriterien unserer Produktpartner in unserer internen Wissensdatenbank. Zu folgenden Punkten liegen uns für Ihr Haus noch keine verlässlichen Angaben vor:

${liste}

Wir würden uns freuen, wenn Sie uns hierzu Ihre aktuellen Regelungen (gern als Kriterienkatalog/Herauslagekriterien-Dokument) zukommen lassen.

Mit freundlichen Grüßen
Martin Petter
Kredithaus24 / EasyFin`;
}

/** Warnhinweis am Mail-Entwurf (kein automatischer Versand). */
export const ANFRAGE_HINWEIS = 'ENTWURF — Versand erfolgt manuell nach Freigabe';

/* ── Oberflächentexte (unverändert aus dem Original) ─────────────────────── */

export const T = {
  /* Finanzstärke */
  finanzTitel: '📊 Finanzstärke — Jahresabschluss-Analyse',
  finanzUpload: '⬆ Bilanz hochladen (PDF)',
  finanzUploadLaeuft: 'Lädt…',
  finanzKeinApiId:
    'Dieser Anbieter ist noch nicht mit der Datenbank synchronisiert — Upload erst nach Sync möglich.',
  finanzKeineJahre:
    'Noch keine Jahresabschlüsse hinterlegt. Lade eine Bilanz hoch — die Kennzahlen werden automatisch analysiert.',
  finanzHochgeladen: 'Hochgeladen — Analyse folgt automatisch.',
  finanzJahrFrage: 'Geschäftsjahr des Jahresabschlusses?',
  manuellLeerTitel: 'Keine Finanzstärke-Analyse erfasst',
  manuellLeerZusatz: 'Jahresabschluss-Kennzahlen und Auswertung für ',
  manuellLeerZusatz2: ' hinterlegen (typgerecht).',
  manuellErfassen: 'Finanzstärke erfassen',
  manuellBearbeiten: 'Bearbeiten',
  manuellKeineKennzahlen: 'Noch keine Kennzahlen erfasst.',
  manuellBegruendung: 'Einschätzung / Begründung',
  modalTitel: '📊 Finanzstärke-Analyse erfassen / bearbeiten',

  /* Kriterien (QP) */
  qpTitel: '📋 Kriterien (Qualitypool)',
  qpFilter: 'Kriterien filtern …',
  qpKeineDaten:
    'Für diesen Anbieter liegen noch keine QP-Kriterien vor. Sie entstehen aus dem MYQ-Extraktionslauf (scripts/qp-kriterien: Extraktor → Seed).',

  /* Reverse Engineering */
  reverseTitel: '🔍 Reverse Engineering — Kriterien aus Fällen lernen',
  /**
   * Funktion statt fester Zeichenkette: der Biber heißt so, wie der Vermittler
   * ihn getauft hat (useBiberName). Wortlaut sonst unverändert.
   *
   * @param {string} [name] Wunschname; ohne Angabe der Standard 'Bibi'.
   */
  reverseUnter: (name = 'Bibi') =>
    `Europace bewertet je Fall 52 Parameter, zeigt aber nur Verletzungen. Hinweisblöcke aus EP2/Prohyp hier einfügen — ${name} lernt daraus die Annahmebereiche dieses Anbieters.`,
  reverseEingabeTitel: 'EP2-Hinweise einfügen (Erfolgsaussichten-Block)',
  reverseFallPlatzhalter: 'Fallreferenz (z. B. EP2-Vorgangsnr. oder Kürzel)',
  reverseHinweisPlatzhalter:
    'z. B.\n5 von 10 eingereichten Finanzierungen wie diese wurden beim Produktanbieter angenommen.\n• Das Baujahr des Objektes liegt außerhalb des empfohlenen Bereiches.\n• Der Beleihungsauslauf der Immobilie liegt außerhalb des üblichen Bereiches.',
  reverseErfassen: 'Beobachtungen erfassen',
  reverseKatalogTitel: 'Kriterien-Katalog (EP erweiterte Finanzierungskriterien)',
  reverseMailTitel: 'Kriterien-Abfrage per Mail (Entwurf — Versand nur manuell)',
  reverseMailErzeugen: 'Mail-Entwurf für offene Kriterien erzeugen',
  reverseMailKopieren: 'Text kopieren',
  reverseMailOeffnen: 'In Mail-Programm öffnen',

  /* Regulierung */
  regTitel: 'Bankregulierung & Rahmenbedingungen',
  regUnter:
    'EZB · BaFin · Bundesbank · EU — Regeln mit Auswirkung auf Kreditentscheidungen · Stand ',
  regSuchePlatzhalter: 'Regelung suchen (z.B. § 18a KWG)...',
  regAuswirkung: 'Auswirkung auf Kreditentscheidungen',
  regPraxis: 'Praxis-Tipp für die Beratung',
  regQuelle: 'Offizielle Quelle',
  regVolltextAus: 'Volltext ausblenden',
  regNormLaedt: 'Normtexte werden geladen …',
  regKeineTreffer: 'Keine Einträge für diese Filter.',
  regKatalogFehlt: 'Katalog noch nicht geladen – Regulierungsdaten fehlen oder sind leer.',

  /* gemeinsam */
  nichtSynchronisiert: 'Anbieter noch nicht synchronisiert.',
  laedt: 'Lädt …',
  loginNoetig: 'Nicht angemeldet — bitte in der Suite einloggen.'
};

export default T;
