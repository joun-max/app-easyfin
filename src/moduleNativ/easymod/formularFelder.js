// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Aufbau des Tarifformulars.
//
// Beschriftungen, Platzhalter, Hilfetexte, Schrittweiten und Feldreihenfolge
// sind aus dem Formular-Markup des Originals übernommen
// (easyhypo/public/easymod.html, Z. 560–800 sowie renderAdminForm() Z. 1421–1500).
//
// Warum eine Tabelle statt handgeschriebener Felder: das Original pflegte die
// gleichen Felder an DREI Stellen (Markup, fillForm, collectTariffFromForm) —
// eine Quelle spart genau die Fehler, die dort entstehen konnten.
//
// ZUSCHNITT 06.08.2026 (Martin): „um die Felder kürzen die nicht notwendig sind
// für ein Modernisierungsdarlehen, dafür aber die Felder hinzufügen die relevant
// sind" — dazu die Entscheidung, Bauspar-Kombikredit und Bausparvertrag
// komplett zu entfernen. Weggefallen sind deshalb:
//   · die Blöcke ④a Sparphase, ④b Vorfinanzierung, ④c Bauspardarlehensphase,
//   · aus ③ Beträge: Max. Beleihungsauslauf (kein Grundpfandrecht),
//   · aus ⑥ Erweitert: Grundschuldkosten, Bewertung, Notar (fallen bei einem
//     Blankodarlehen nicht an) sowie VL/Wohnungsbauprämie/Wohn-Riester,
//     Scoring-Methode und Ziel-Bewertungszahl (reine Bauspar-Merkmale).
// Neu ist der Block ④ Maßnahmen & Nachweise.
//
// Jede Feld-Id MUSS in FELD_DEFS (./konstanten) stehen — sonst zeigt die Maske
// ein Feld an, das normalisiereTarif() beim Speichern verwirft.
// ─────────────────────────────────────────────────────────────────────────────

/** Feldtypen: 'zahl' | 'text' | 'mehrzeilig' | 'auswahl' | 'anbieter' | 'mehrfach' | 'janein'. */

/** ③ Beträge & Auszahlung. */
export const BLOCK_BETRAEGE = {
  id: 'betraege',
  titel: '③ Beträge & Auszahlung',
  spalten: 4,
  felder: [
    { id: 'minAmount', label: 'Betrag ab (EUR)', typ: 'zahl', schritt: 100 },
    { id: 'maxAmount', label: 'Betrag bis (EUR)', typ: 'zahl', schritt: 100 },
    { id: 'disbursementDays', label: 'Auszahlung in Tagen', typ: 'zahl', schritt: 1 },
    { id: 'payoutPercent', label: 'Auszahlungsquote (%)', typ: 'zahl', schritt: 0.01 },
    { id: 'maxBlankoAmount', label: 'Max. Blanko (EUR)', typ: 'zahl', schritt: 100 },
    { id: 'minApplicantAge', label: 'Mindestalter', typ: 'zahl', schritt: 1, min: 18 },
    { id: 'maxApplicantAge', label: 'Maximalalter', typ: 'zahl', schritt: 1, min: 18 }
  ]
};

/**
 * ④ Maßnahmen & Nachweise — an die Stelle der Objekt-/Grundbuchfelder getreten.
 *
 * Ein Modernisierungsdarlehen ohne Grundschuld fragt nicht, wie das Objekt
 * bewertet ist, sondern WAS gebaut wird und wie es nachgewiesen wird.
 */
export const BLOCK_MASSNAHMEN = {
  id: 'massnahmen',
  titel: '④ Maßnahmen & Nachweise',
  spalten: 2,
  felder: [
    {
      id: 'allowedMeasures',
      label: 'Finanzierbare Maßnahmenarten',
      typ: 'mehrfach',
      optionenAus: 'massnahmen',
      breit: true,
      hinweis: 'Nichts angehakt = Tarif finanziert jede Maßnahmenart'
    },
    {
      id: 'eigenleistungMaxProzent',
      label: 'Eigenleistung anrechenbar bis (%)',
      typ: 'zahl',
      schritt: 1,
      min: 0,
      max: 100,
      hinweis: '0 = keine Begrenzung der Muskelhypothek'
    },
    {
      id: 'kfwCombinable',
      label: 'Mit KfW-/BAFA-Förderung kombinierbar',
      typ: 'janein'
    },
    { id: 'proofRequired', label: 'Verwendungsnachweis erforderlich', typ: 'janein' },
    {
      id: 'proofDeadlineMonths',
      label: 'Nachweisfrist (Monate nach Auszahlung)',
      typ: 'zahl',
      schritt: 1,
      min: 0,
      hinweis: '0 = keine Frist gepflegt'
    }
  ]
};

/**
 * Konditionsblock des Blankodarlehens.
 *
 * Hieß bis 06.08.2026 „Legacy Sofortkredit" und wurde nur bei
 * productType='direct' gezeigt — seit dem Zuschnitt ist das der EINZIGE
 * Produkttyp und damit der Hauptblock des Moduls. Die Feld-Ids bleiben
 * unverändert (blanko*), damit Bestandsdatensätze weiter passen.
 */
export const BLOCK_KONDITIONEN = {
  id: 'konditionen',
  titel: '⑤ Konditionen Blankodarlehen',
  spalten: 4,
  felder: [
    { id: 'blankoNominalRate', label: 'Sollzins (% p.a.)', typ: 'zahl', schritt: 0.01 },
    { id: 'blankoEffectiveRate', label: 'Effektivzins (% p.a.)', typ: 'zahl', schritt: 0.01 },
    { id: 'minDirectTerm', label: 'Laufzeit ab (Monate)', typ: 'zahl', schritt: 1, min: 1 },
    { id: 'maxDirectTerm', label: 'Laufzeit bis (Monate)', typ: 'zahl', schritt: 1, min: 1 },
    { id: 'blankoProvisionPercent', label: 'Provision (%)', typ: 'zahl', schritt: 0.01 },
    { id: 'blankoProcessingFee', label: 'Einmalige Gebühr (EUR)', typ: 'zahl', schritt: 0.01 },
    { id: 'blankoMonthlyFee', label: 'Monatliche Gebühr (EUR)', typ: 'zahl', schritt: 0.01 },
    { id: 'blankoFinalInstallment', label: 'Schlussrate (EUR)', typ: 'zahl', schritt: 0.01 },
    {
      id: 'blankoMonthlyPaymentOverride',
      label: 'Mtl. Rate Override (EUR)',
      typ: 'zahl',
      schritt: 0.01
    },
    {
      id: 'blankoSpecialRepayment',
      label: 'Sondertilgung / Besonderheit',
      typ: 'text',
      breit: true,
      platzhalter: 'z. B. jederzeit kostenfrei bis 5 % p. a.'
    }
  ]
};

/** ⑥ Erweiterte Tarifmerkmale (eingeklappt). */
export const BLOCK_ERWEITERT = {
  id: 'erweitert',
  titel: '⑥ Erweiterte Tarifmerkmale (Flexoptionen, Förderung, Dokumente)',
  spalten: 3,
  felder: [
    {
      id: 'specialRepaymentPercent',
      label: 'Sondertilgung max. (% p.a.)',
      typ: 'zahl',
      schritt: 0.01
    },
    { id: 'ratePauseMonths', label: 'Ratenpause max. (Monate)', typ: 'zahl', schritt: 1 },
    {
      id: 'rateChangeOption',
      label: 'Ratenwechsel / Flexoption',
      typ: 'text',
      platzhalter: 'z. B. 1x jährlich kostenfrei'
    },
    {
      id: 'ecoBonusLabel',
      label: 'Energie-/Förderbonus',
      typ: 'text',
      platzhalter: 'z. B. Bonus bei energetischer Modernisierung'
    },
    {
      id: 'documentChecklist',
      label: 'Dokumentenliste / Nachweise',
      typ: 'mehrzeilig',
      breit: true,
      platzhalter: 'z. B. Einkommensnachweise, Handwerkerangebote, Rechnungen'
    },
    {
      id: 'subsidyInfo',
      label: 'Förderhinweis',
      typ: 'mehrzeilig',
      breit: true,
      platzhalter: 'z. B. KfW 458, BEG EM, Landesprogramme'
    },
    {
      id: 'salesChannelInfo',
      label: 'Vertriebs-/Provisionshinweis (intern)',
      typ: 'mehrzeilig',
      breit: true,
      platzhalter: 'Interne Notiz für Vertrieb / Beratung'
    }
  ]
};
