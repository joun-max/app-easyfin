/**
 * Katalog aller Finanzierungsbausteine aus der Europace-2-Kundenangaben-API
 * (BaufiSmart), datengetrieben statt if/else-Kette.
 *
 * Quelle Vollkatalog (verifiziert 30.07.2026):
 *   https://raw.githubusercontent.com/europace/baufismart-kundenangaben-api/master/kundenangaben-openapi.json
 *   Schema `Finanzierungsbedarf.finanzierungsbausteine`, maxItems 5,
 *   discriminator `Finanzierungsbaustein.@type` → 9 Bausteintypen.
 *
 * Quelle Backend-Akzeptanz (Shiv, verifiziert 30.07.2026):
 *   C:/dev/easyhypo-cowork/public/easyfin-openapi.json
 *   `FinancingModules.discriminator.mapping` → 7 der 9 Typen
 *   `KfwProgram.discriminator.mapping`      → 6 der 16 KfW-Programme
 *
 * `backendOffen: true` heißt: EP2 kennt den Typ, das easyfin-Backend NICHT.
 * Solche Einträge werden im „+"-Menü ausgegraut angeboten und sind NICHT
 * anlegbar — ein PATCH /loan-applications/{id}/save würde sie je nach
 * Validierungsstrenge verwerfen oder mit 400 abweisen (Feldnamen-Rückübersetzung
 * englisch → EP2-deutsch passiert allein im Backend-Export BAUFI_SMART).
 *
 * WICHTIG — Datenpfade:
 *   `felder[].pfad` ist RELATIV zum Baustein-Objekt, also relativ zu
 *   `applicantData.financeRequirement.financingModules[index]`. Die Pfade sind
 *   exakt die heute schon gespeicherten (englischen) Feldnamen des
 *   easyfin-Backends — hier wird NICHTS umbenannt, nur beschrieben.
 *
 * Feldtypen: 'betrag' (€) | 'prozent' (%) | 'zahl' (Einheit über `einheit`)
 *            | 'datum' (ISO yyyy-mm-dd) | 'text' | 'select' (`optionen`)
 *
 * Bewusst KEINE Imports aus '@/...' und kein JSX in dieser Datei: sie wird
 * auch von scripts/bausteineAssertions.mjs direkt mit node geladen.
 */

/** @type {'ANNUITAETENDARLEHEN'} EP2-@type-Konstanten, 1:1 wie im Backend-Schema. */
export const BausteinTyp = {
  ANNUITAETENDARLEHEN: 'ANNUITAETENDARLEHEN',
  FORWARDDARLEHEN: 'FORWARDDARLEHEN',
  PRIVATDARLEHEN: 'PRIVATDARLEHEN',
  VARIABLES_DARLEHEN: 'VARIABLES_DARLEHEN',
  BAUSPARDARLEHEN: 'BAUSPARDARLEHEN',
  ZWISCHENFINANZIERUNG: 'ZWISCHENFINANZIERUNG',
  KFW_DARLEHEN: 'KFW_DARLEHEN',
  KONSTANTDARLEHEN: 'KONSTANTDARLEHEN',
  REGIONAL_FOERDER_DARLEHEN: 'REGIONAL_FOERDER_DARLEHEN'
};

/** Maximale Anzahl Bausteine je Fall — Schema-Recht (EP2 und Backend: maxItems 5). */
export const MAX_BAUSTEINE = 5;

const FELD_DARLEHENSBETRAG = { pfad: 'loanAmount', label: 'Darlehensbetrag', typ: 'betrag' };
const FELD_PROVISION = {
  pfad: 'provision',
  label: 'Provision',
  typ: 'prozent',
  nurMitProvision: true
};
/**
 * Auswahlfelder statt Freitext (Martin 31.07.2026: „die auswahloptionen in
 * den Finanzierungsvorschlägen als Dropdown anbieten"). Gespeichert wird
 * unverändert die ZAHL (EP2-Export/parseFloat); ein Bestandswert außerhalb
 * der Liste bleibt wählbar (Zusatz-Option in BausteinInlineFelder).
 */
const jahreOptionen = (werte) => werte.map((j) => ({ wert: j, label: `${j} Jahre` }));

const FELD_ZINSBINDUNG = {
  pfad: 'annuityDetails.fixedInterestInyears',
  label: 'Zinsbindung',
  typ: 'select',
  optionen: jahreOptionen([5, 8, 10, 12, 15, 20, 25, 30])
};
const FELD_TILGUNGSSATZ = {
  pfad: 'annuityDetails.repaymentRequest.RepaymentRateInPercent',
  label: 'Tilgungssatz',
  typ: 'prozent'
};
const FELD_SONDERTILGUNG = {
  pfad: 'annuityDetails.specialRepaymentAnnual',
  label: 'Sondertilgung',
  typ: 'prozent'
};
const FELD_AUSZAHLUNG = {
  pfad: 'annuityDetails.payoutDate',
  label: 'Auszahlungszeitpunkt',
  typ: 'datum'
};
const FELD_BEREITSTELLUNGSFREI = {
  pfad: 'interestFreePeriodInmonths',
  label: 'Bereitstellungszinsfreie Zeit',
  typ: 'select',
  optionen: [0, 1, 2, 3, 4, 6, 9, 12, 15, 18, 24].map((m) => ({
    wert: m,
    label: `${m} Monate`
  }))
};

/** Felder der 6 backend-akzeptierten KfW-Programme (Laufzeit/Zinsbindung/Tilgungsfrei). */
const KFW_FELDER = [
  FELD_DARLEHENSBETRAG,
  {
    pfad: 'program.termInyears',
    label: 'Laufzeit',
    typ: 'select',
    // KfW-übliche Gesamtlaufzeiten (Programme 124/261/…): 4–35 Jahre.
    optionen: jahreOptionen([4, 5, 10, 15, 20, 25, 30, 35])
  },
  {
    pfad: 'program.fixedInterestInyears',
    label: 'Zinsbindung',
    typ: 'select',
    optionen: jahreOptionen([5, 10])
  },
  {
    pfad: 'program.repaymentFreeStartupYears',
    label: 'Tilgungsfreie Anlaufjahre',
    typ: 'select',
    optionen: jahreOptionen([1, 2, 3, 4, 5])
  },
  {
    pfad: 'repaymentRequest.RepaymentRateInPercent',
    label: 'Tilgungssatz',
    typ: 'prozent'
  }
];

/**
 * Ein KfW-Programm-Eintrag. `editorKey` ist der Pseudo-Router-Key aus dem
 * `components`-Array in FinanceRequest.jsx (nur für backend-akzeptierte
 * Programme vorhanden — für die übrigen existiert kein Vollformular).
 */
const kfw = (
  nummer,
  label,
  { backendOffen = true, editorKey = null, felder = KFW_FELDER } = {}
) => ({
  id: `KFW_PROGRAMM_${nummer}`,
  atType: BausteinTyp.KFW_DARLEHEN,
  programAtType: `KFW_PROGRAMM_${nummer}`,
  gruppe: 'KfW',
  label,
  backendOffen,
  editorKey,
  felder
});

/**
 * Vollkatalog: 9 EP2-Bausteintypen, KfW aufgeschlüsselt in 16 Programme.
 * Reihenfolge = Menü-Reihenfolge (Nicht-KfW zuerst, danach die KfW-Gruppe).
 */
export const BAUSTEIN_KATALOG = [
  {
    id: 'ANNUITAETENDARLEHEN',
    atType: BausteinTyp.ANNUITAETENDARLEHEN,
    label: 'Annuitätendarlehen',
    backendOffen: false,
    editorKey: 'AnnuityLoan',
    felder: [
      FELD_DARLEHENSBETRAG,
      FELD_ZINSBINDUNG,
      FELD_TILGUNGSSATZ,
      FELD_SONDERTILGUNG,
      FELD_AUSZAHLUNG,
      FELD_BEREITSTELLUNGSFREI,
      FELD_PROVISION
    ]
  },
  {
    id: 'FORWARDDARLEHEN',
    atType: BausteinTyp.FORWARDDARLEHEN,
    label: 'Forwarddarlehen',
    backendOffen: false,
    editorKey: 'ForwardLoan',
    // Kein `interestFreePeriodInmonths`: EP2 kennt
    // `bereitstellungszinsfreieZeitInMonaten` nur am Annuitätendarlehen.
    felder: [
      FELD_DARLEHENSBETRAG,
      FELD_ZINSBINDUNG,
      FELD_TILGUNGSSATZ,
      FELD_SONDERTILGUNG,
      FELD_AUSZAHLUNG,
      FELD_PROVISION
    ]
  },
  {
    id: 'PRIVATDARLEHEN',
    atType: BausteinTyp.PRIVATDARLEHEN,
    label: 'Privatdarlehen',
    backendOffen: false,
    editorKey: 'PersonalLoan',
    felder: [
      FELD_DARLEHENSBETRAG,
      // EP2: laufzeitInMonaten — das Feld heißt Monate und wird hier auch so
      // beschriftet (der Stift-Dialog labelt es fälschlich mit „Jahren").
      {
        pfad: 'termInMonths',
        label: 'Laufzeit',
        typ: 'zahl',
        einheit: 'Monate',
        dezimalstellen: 0
      },
      FELD_PROVISION
    ]
  },
  {
    id: 'VARIABLES_DARLEHEN',
    atType: BausteinTyp.VARIABLES_DARLEHEN,
    label: 'Variables Darlehen',
    backendOffen: false,
    editorKey: 'VariableLoan',
    // Tilgungswunsch liegt hier auf Baustein-Ebene, nicht in annuityDetails.
    // Volltilger ist bei VariablesDarlehen in EP2 nicht erlaubt.
    felder: [
      FELD_DARLEHENSBETRAG,
      { pfad: 'repaymentRequest.RepaymentRateInPercent', label: 'Tilgungssatz', typ: 'prozent' },
      FELD_PROVISION
    ]
  },
  {
    id: 'BAUSPARDARLEHEN',
    atType: BausteinTyp.BAUSPARDARLEHEN,
    label: 'Bauspardarlehen',
    backendOffen: false,
    editorKey: 'BuildingSocityLoan',
    // KEIN Darlehensbetrag (EP2: Bauspardarlehen hat keinen darlehensbetrag).
    // Tarifliste (>500 Tarife), Wunschparameter und Sonderzahlungen bleiben dem
    // Stift-Dialog vorbehalten.
    felder: [
      {
        pfad: 'closingFeeMode',
        label: 'Abschlussgebühr',
        typ: 'select',
        optionen: [
          { wert: 'SOFORTZAHLUNG', label: 'Sofortzahlung' },
          { wert: 'VERRECHNUNG', label: 'Verrechnung' }
        ]
      },
      {
        pfad: 'use',
        label: 'Verwendung',
        typ: 'select',
        optionen: [
          { wert: 'FREI_BESPAREN', label: 'frei besparen' },
          { wert: 'ABTRETEN', label: 'abtreten' }
        ]
      }
    ]
  },
  {
    id: 'ZWISCHENFINANZIERUNG',
    atType: BausteinTyp.ZWISCHENFINANZIERUNG,
    label: 'Zwischenfinanzierung',
    backendOffen: false,
    editorKey: 'BridgeFinancing',
    felder: [
      FELD_DARLEHENSBETRAG,
      {
        pfad: 'maximumRunningTimeinMonths',
        label: 'Maximale Laufzeit',
        typ: 'zahl',
        einheit: 'Monate',
        dezimalstellen: 0
      },
      {
        pfad: 'IntendedUse',
        label: 'Verwendungszweck',
        typ: 'select',
        optionen: [
          {
            wert: 'VORFINANZIERUNG_OEFFENTLICHER_MITTEL',
            label: 'Vorfinanzierung öffentlicher Mittel'
          },
          { wert: 'VERKAUF_EINES_ANDEREN_OBJEKTS', label: 'Verkauf eines anderen Objekts' },
          { wert: 'SONSTIGE_VERWENDUNG', label: 'Sonstige Verwendung' }
        ]
      },
      { pfad: 'detailsUse', label: 'Details zur Verwendung', typ: 'text' },
      FELD_PROVISION
    ]
  },

  /* ── KfW: 6 backend-akzeptierte Programme ─────────────────────────────── */
  kfw('124', 'KfW Selbstgenutztes Eigentum (124)', {
    backendOffen: false,
    editorKey: 'Creating home ownership'
  }),
  kfw('261_SANIERUNG', 'KfW Sanierung oder Kauf saniertes Eigenheim (261)', {
    backendOffen: false,
    editorKey: 'Energy-efficient construction and renovation'
  }),
  kfw('297', 'KfW Wohngebäude – private Selbstnutzung (297)', {
    backendOffen: false,
    editorKey: 'Kfw-297'
  }),
  kfw('298', 'KfW Wohngebäude – Kapitalanleger / Vermietung (298)', {
    backendOffen: false,
    editorKey: 'Kfw-298'
  }),
  kfw('300', 'KfW Wohneigentum für Familien (300)', {
    backendOffen: false,
    editorKey: 'Kfw-300'
  }),
  kfw('159', 'KfW Altersgerecht Umbauen (159)', {
    backendOffen: false,
    editorKey: 'Kfw-159'
  }),

  /* ── KfW: in EP2 vorhanden, im easyfin-Backend NICHT (backend-offen) ──── */
  kfw('308', 'KfW Jung kauft Alt (308)'),
  kfw('358', 'KfW BEG Ergänzungskredit Plus (358)'),
  kfw('359', 'KfW BEG Ergänzungskredit (359)'),
  kfw('261_NEUBAU', 'KfW Klimafreundlicher Neubau (261)'),
  kfw('296', 'KfW Klimafreundlicher Neubau – Wohngebäude (296)'),
  kfw('262', 'KfW Einzelmaßnahmen Sanierung (262)'),
  kfw('151', 'KfW Energieeffizient Sanieren – Kredit (151)'),
  kfw('152', 'KfW Energieeffizient Sanieren – Einzelmaßnahmen (152)'),
  kfw('153', 'KfW Energieeffizient Bauen (153)'),
  kfw('167', 'KfW Energieeffizient Sanieren – Ergänzungskredit (167)', {
    felder: [
      FELD_DARLEHENSBETRAG,
      {
        pfad: 'program.laufzeitUndZinsbindungInJahren',
        label: 'Laufzeit und Zinsbindung',
        typ: 'zahl',
        einheit: 'Jahre',
        dezimalstellen: 0
      },
      {
        pfad: 'program.repaymentFreeStartupYears',
        label: 'Tilgungsfreie Anlaufjahre',
        typ: 'zahl',
        einheit: 'Jahre',
        dezimalstellen: 0
      }
    ]
  }),

  /* ── EP2-Bausteintypen, die das easyfin-Backend gar nicht kennt ───────── */
  {
    id: 'KONSTANTDARLEHEN',
    atType: BausteinTyp.KONSTANTDARLEHEN,
    label: 'Konstantdarlehen',
    backendOffen: true,
    editorKey: null,
    // EP2 Konstantdarlehen: darlehensbetrag, rate, auszahlungszeitpunkt,
    // bereitstellungszinsfreieZeitInMonaten, provision, referenzId.
    // ACHTUNG: financing-modules/constant-loan/index.jsx ist NICHT dieser Typ
    // (es ist ein toter Klon von variable-loan und schreibt VARIABLES_DARLEHEN).
    felder: [
      FELD_DARLEHENSBETRAG,
      { pfad: 'rate', label: 'Rate', typ: 'betrag' },
      { pfad: 'payoutDate', label: 'Auszahlungszeitpunkt', typ: 'datum' },
      FELD_BEREITSTELLUNGSFREI,
      FELD_PROVISION
    ]
  },
  {
    id: 'REGIONAL_FOERDER_DARLEHEN',
    atType: BausteinTyp.REGIONAL_FOERDER_DARLEHEN,
    label: 'Regionales Förderdarlehen (L-Bank / NRW.BANK / IB.SH)',
    backendOffen: true,
    editorKey: null,
    /** 10 EP2-Programm-Untertypen — Doku für die Backend-Erweiterung. */
    programme: [
      'L_BANK_KOMBI_DARLEHEN_WOHNEN',
      'L_BANK_WOHNEN_MIT_KIND',
      'L_BANK_WOHNEN_MIT_ZUKUNFT',
      'NRW_BANK_WOHNEIGENTUM',
      'NRW_BANK_GEBAEUDESANIERUNG',
      'NRW_BANK_NACHHALTIG_WOHNEN',
      'IBSH_IMMOEIGENTUM',
      'IBSH_IMMOFIX',
      'IBSH_IMMOFLEX',
      'IBSH_IMMOKONSTANT'
    ],
    felder: [
      FELD_DARLEHENSBETRAG,
      {
        pfad: 'program.termInyears',
        label: 'Laufzeit',
        typ: 'zahl',
        einheit: 'Jahre',
        dezimalstellen: 0
      },
      {
        pfad: 'program.fixedInterestInyears',
        label: 'Zinsbindung',
        typ: 'zahl',
        einheit: 'Jahre',
        dezimalstellen: 0
      },
      {
        pfad: 'program.repaymentFreeStartupYears',
        label: 'Tilgungsfreie Anlaufjahre',
        typ: 'zahl',
        einheit: 'Jahre',
        dezimalstellen: 0
      }
    ]
  }
];

/** Anlegbar = vom easyfin-Backend akzeptiert UND mit Vollformular hinterlegt. */
export const anlegbareBausteine = () =>
  BAUSTEIN_KATALOG.filter((e) => !e.backendOffen && e.editorKey);

/** Backend-offen = in EP2 vorhanden, im easyfin-Backend-Schema nicht. */
export const backendOffeneBausteine = () => BAUSTEIN_KATALOG.filter((e) => e.backendOffen);

/**
 * Katalogeintrag zu einem gespeicherten Baustein finden.
 * KfW-Bausteine werden über `program['@type']` unterschieden; ist kein Programm
 * gesetzt, greift der erste KfW-Eintrag als Feld-Fallback (Laufzeit/Zinsbindung/
 * Tilgungsfrei sind bei allen backend-akzeptierten Programmen identisch).
 */
export function katalogEintrag(modul) {
  if (!modul) return undefined;
  const typ = modul['@type'];
  if (typ === BausteinTyp.KFW_DARLEHEN) {
    const programm = modul.program?.['@type'];

    return (
      BAUSTEIN_KATALOG.find((e) => e.programAtType && e.programAtType === programm) ??
      BAUSTEIN_KATALOG.find((e) => e.atType === BausteinTyp.KFW_DARLEHEN)
    );
  }

  return BAUSTEIN_KATALOG.find((e) => e.atType === typ && !e.programAtType);
}

/** Inline editierbare Felder eines Bausteins (Provision nur bei aktivem Schalter). */
export function bausteinFelder(modul, { provision = false } = {}) {
  const eintrag = katalogEintrag(modul);
  if (!eintrag) return [];

  return eintrag.felder.filter((f) => (f.nurMitProvision ? provision : true));
}
