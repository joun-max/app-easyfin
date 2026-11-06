// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Onboarding-Interview: Fragenkatalog-Konstanten + Ableitungslogik.
//
// 1:1-Port aus easyhypo/components/gesamtsoftware.jsx:
//   • RULES              (dort Z. 4745–4969)
//   • generateChecklist  (dort Z. 4971–4983)
//   • SECTION_LABELS     (dort Z. 5039–5044)
//   • STEPS              (dort Z. 5046)
//   • Start-State        (dort Z. 5052–5058)
//
// Die deutschen Dokumentnamen sind WÖRTLICH übernommen — sie sind der
// Match-Schlüssel gegen den EasyDocs-Katalog (src/data/catalog.js). Wer hier
// eine Bezeichnung „schöner" macht, zerschießt den Abgleich.
//
// Reine Datei OHNE I/O und ohne mongoose: wird sowohl von der API-Route
// (src/pages/api/easydocs/checkliste.js) als auch von der Browser-Komponente
// (OnboardingInterview.jsx) importiert.
//
// Bekannte Lücken des Originals, bewusst NICHT stillschweigend repariert
// (sonst wäre es kein 1:1-Port — sie stehen als offene Punkte im Bericht):
//   • sonder.grundbuchLasten wird abgefragt, hat aber KEINE Regel.
//   • Eigenkapital-Quelle 'erspartes' hat keine eigene Regel.
//   • b-hausfrau ist absichtlich leer (nur Basis-Items).
// ─────────────────────────────────────────────────────────────────────────────

/** Sektionsnamen der Checkliste → Anzeige-Label (Original SECTION_LABELS). */
export const SECTION_LABELS = {
  antragsteller: 'Antragsteller',
  immobilien: 'Immobilie',
  vorhaben: 'Vorhaben',
  business: 'Business'
};

/** Reihenfolge der Interview-Schritte (Original STEPS). */
export const STEPS = ['Vorgang', 'Beschäftigung', 'Immobilie', 'Förderung', 'Sonderfälle'];

/** Beschäftigungsarten, die als selbstständig gelten (Original-Listen). */
export const SELBSTSTAENDIG = ['freiberufler', 'gewerbe', 'gmbh'];

/** Leerer Interview-Stand (Original-Start-State, Z. 5052–5058). */
export function leererInterviewStand() {
  return {
    vorgang: { typ: null, atAnzahl: 1, beziehung: null, bauart: null },
    antragsteller: [
      {
        name: 'Antragsteller 1',
        beschaeftigung: null,
        selbststaendigSeit: null,
        staatsangehoerigkeit: null
      }
    ],
    immobilie: {
      typ: null,
      nutzung: null,
      mietvertrag: null,
      erstbezug: null,
      kaufpreisKonstellation: 'normal'
    },
    finanzierung: { kfw: 'nein', bauspar: false, abloesung: false, eigenkapital: [] },
    sonder: {
      ehevertrag: false,
      scheidung: false,
      unterhalt: false,
      erbschaft: false,
      schenkung: false,
      pflegschaft: false,
      insolvenz: false,
      grundbuchLasten: false,
      bestehendeImmobilien: false
    }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Fragenkatalog — Optionen wörtlich wie im Original
   ═══════════════════════════════════════════════════════════════════════════ */

export const VORGANG_TYPEN = [
  ['kauf', 'Kauf Bestandsimmobilie', '🏠'],
  ['neubau', 'Neubau', '🏗️'],
  ['anschluss', 'Anschlussfinanzierung', '🔄'],
  ['modernisierung', 'Modernisierung', '🔧'],
  ['forward', 'Forward-Darlehen', '📅'],
  ['kapital', 'Kapitalbeschaffung', '💰']
];

export const BAUARTEN = [
  ['traeger', 'Bauträger / schlüsselfertig', 'Kauf vom Bauträger'],
  ['eigenregie', 'Eigenregie', 'Bau mit Architekt / einzelnen Gewerken']
];

export const BEZIEHUNGEN = [
  ['verheiratet', 'Verheiratet'],
  ['partnerschaft', 'Eingetragene Partnerschaft'],
  ['lebensgemeinschaft', 'Lebensgemeinschaft'],
  ['getrennt', 'Getrennt, gemeinsam haftend']
];

export const BESCHAEFTIGUNGEN = [
  ['angestellt', 'Angestellt'],
  ['beamter', 'Beamter'],
  ['freiberufler', 'Selbstständig (Freiberufler)'],
  ['gewerbe', 'Selbstständig (Gewerbe)'],
  ['gmbh', 'GmbH-Gesellschafter'],
  ['elternzeit', 'Elternzeit'],
  ['hausfrau', 'Hausfrau / Hausmann'],
  ['sonstiges', 'Rentner / Sonstiges']
];

export const SELBSTSTAENDIG_SEIT = [
  ['<2j', 'Unter 2 Jahre'],
  ['2-3j', '2–3 Jahre'],
  ['>3j', 'Über 3 Jahre']
];

export const STAATSANGEHOERIGKEITEN = [
  ['de', 'Deutsch'],
  ['eu', 'EU / EWR / Schweiz'],
  ['drittstaat', 'Drittstaat']
];

export const IMMOBILIEN_TYPEN = [
  ['efh', 'Einfamilienhaus'],
  ['dhh', 'Doppelhaushälfte'],
  ['rh', 'Reihenhaus'],
  ['etw', 'Eigentumswohnung'],
  ['mfh', 'Mehrfamilienhaus'],
  ['grundstueck', 'Grundstück'],
  ['erbbau', 'Erbbaurecht']
];

export const NUTZUNGSARTEN = [
  ['eigen', 'Eigennutzung'],
  ['miete', 'Vermietung'],
  ['gemischt', 'Gemischt']
];

export const KAUFPREIS_KONSTELLATIONEN = [
  ['normal', 'Normaler Marktkauf', 'Kaufpreis entspricht dem Verkehrswert'],
  ['familienverkauf', 'Familienverkauf', 'Verkauf zwischen Verwandten'],
  [
    'vorteilskaufpreis',
    'Vorteilskaufpreis',
    'Kaufpreis unter Wert, z. B. nach Wertsteigerung durch Umbau / Wohnflächengenehmigung'
  ]
];

export const KFW_OPTIONEN = [
  ['alle', 'Ja, alle Programme'],
  ['energie', 'Nur Energie-Effizienz'],
  ['wohnen', 'Nur Wohneigentum'],
  ['nein', 'Keine KfW']
];

export const EIGENKAPITAL_QUELLEN = [
  ['erspartes', 'Erspartes / Guthaben'],
  ['schenkung', 'Schenkung'],
  ['bauspar', 'Bausparvertrag'],
  ['verkauf', 'Verkauf anderer Immobilie'],
  ['versicherung', 'Versicherung / Altersvorsorge']
];

export const SONDERFAELLE = [
  [
    'bestehendeImmobilien',
    'Bestehende Immobilien im Eigentum (z. B. vermietet) — Steuererklärungspflicht'
  ],
  ['ehevertrag', 'Ehevertrag vorhanden'],
  ['scheidung', 'Scheidung erfolgt oder laufend'],
  ['unterhalt', 'Unterhaltspflicht besteht'],
  ['erbschaft', 'Erbschaft beteiligt'],
  ['schenkung', 'Schenkung beteiligt'],
  ['pflegschaft', 'Pflegschaft oder Vollmacht nötig'],
  ['insolvenz', 'Insolvenz in den letzten 10 Jahren'],
  ['grundbuchLasten', 'Grundbuch-Lasten bekannt (Abt. II)']
];

/* ═══════════════════════════════════════════════════════════════════════════
   Regelwerk (Original RULES, unveränderte Reihenfolge und Wortlaute)
   ═══════════════════════════════════════════════════════════════════════════ */

export const RULES = [
  // ── Immobilie immer (sobald Objekt gewählt) ──
  {
    id: 'immo-immer',
    cond: (s) => !!s.immobilie.typ,
    items: [
      { section: 'immobilien', name: 'Wohngebäudeversicherung' },
      { section: 'immobilien', name: 'Bauzeichnungen, Ansichten, Schnitte' }
    ]
  },

  // ── Basis (immer) ──
  {
    id: 'basis',
    cond: () => true,
    items: [
      { section: 'antragsteller', name: 'Ausweisdokument, Reisepass' },
      { section: 'antragsteller', name: 'Selbstauskunft, Schufa' },
      { section: 'antragsteller', name: 'Kontoauszug, Finanzstatus, Eigenkapital' }
    ]
  },

  // ── Vorgangstyp ──
  {
    id: 'v-kauf',
    cond: (s) => s.vorgang.typ === 'kauf',
    items: [
      { section: 'immobilien', name: 'Exposé' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' },
      { section: 'immobilien', name: 'Energieausweis' },
      { section: 'immobilien', name: 'Objektfotos' }
    ]
  },
  // Notarieller Kaufvertrag NUR bei Familienverkauf oder Vorteilskaufpreis
  // (die Bank prüft dann die Werthaltigkeit).
  {
    id: 'v-kaufvertrag-sonder',
    cond: (s) =>
      s.vorgang.typ === 'kauf' &&
      ['familienverkauf', 'vorteilskaufpreis'].includes(s.immobilie.kaufpreisKonstellation),
    items: [
      { section: 'immobilien', name: 'Notarieller Immobilien-Kaufvertrag' },
      { section: 'immobilien', name: 'Wertgutachten' }
    ]
  },
  {
    id: 'v-neubau',
    cond: (s) => s.vorgang.typ === 'neubau',
    items: [
      { section: 'immobilien', name: 'Bauantrag, Bauanzeige' },
      { section: 'immobilien', name: 'Baugenehmigung' },
      { section: 'immobilien', name: 'Baubeschreibung' },
      { section: 'immobilien', name: 'Werkvertrag, Bauvertrag' },
      { section: 'immobilien', name: 'Bauplan, Grundriss' },
      { section: 'immobilien', name: 'Bauwerksberechnungen, Wohnfläche' },
      { section: 'immobilien', name: 'Kostenaufstellung' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' },
      { section: 'vorhaben', name: 'Zahlungsabruf und Baufortschritt' }
    ]
  },
  {
    id: 'v-anschluss',
    cond: (s) => s.vorgang.typ === 'anschluss',
    items: [
      { section: 'vorhaben', name: 'Ablöseschreiben, Saldenmitteilung' },
      { section: 'vorhaben', name: 'Immobiliendarlehens-Antrag oder -Vertrag' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' }
    ]
  },
  {
    id: 'v-modern',
    cond: (s) => s.vorgang.typ === 'modernisierung',
    items: [
      { section: 'immobilien', name: 'Kostenaufstellung' },
      { section: 'immobilien', name: 'Bauplan, Grundriss' }
    ]
  },
  {
    id: 'v-forward',
    cond: (s) => s.vorgang.typ === 'forward',
    items: [{ section: 'vorhaben', name: 'Ablöseschreiben, Saldenmitteilung' }]
  },
  {
    id: 'v-kapital',
    cond: (s) => s.vorgang.typ === 'kapital',
    items: [
      { section: 'vorhaben', name: 'Ablöseschreiben, Saldenmitteilung' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' },
      { section: 'immobilien', name: 'Wertindikation' }
    ]
  },

  // ── Neubau-Bauart: Bauträger vs. Eigenregie ──
  {
    id: 'v-neubau-traeger',
    cond: (s) => s.vorgang.typ === 'neubau' && s.vorgang.bauart === 'traeger',
    items: [
      { section: 'immobilien', name: 'Notarieller Immobilien-Kaufvertrag' },
      { section: 'immobilien', name: 'Freistellungsvereinbarung Bauträger' },
      { section: 'vorhaben', name: 'Zahlungsplan' }
    ]
  },
  {
    id: 'v-neubau-eigen',
    cond: (s) => s.vorgang.typ === 'neubau' && s.vorgang.bauart === 'eigenregie',
    items: [
      { section: 'immobilien', name: 'Werkvertrag, Bauvertrag' },
      { section: 'immobilien', name: 'Baurechtliche Auskunft' },
      { section: 'immobilien', name: 'Flurkarte, Lageplan' }
    ]
  },

  // ── Modernisierung: Maßnahmen-Nachweise ──
  {
    id: 'v-modern-detail',
    cond: (s) => s.vorgang.typ === 'modernisierung',
    items: [{ section: 'immobilien', name: 'Werkvertrag, Bauvertrag' }]
  },

  // ── Eigenkapital-Herkunft ──
  {
    id: 'ek-schenkung',
    cond: (s) => (s.finanzierung.eigenkapital || []).includes('schenkung'),
    items: [
      { section: 'antragsteller', name: 'Zustimmungserklärung' },
      { section: 'antragsteller', name: 'Vermögensübersicht' }
    ]
  },
  {
    id: 'ek-bauspar',
    cond: (s) => (s.finanzierung.eigenkapital || []).includes('bauspar'),
    items: [
      { section: 'vorhaben', name: 'Bestehender Bausparvertrag' },
      { section: 'antragsteller', name: 'Jahreskontoauszug zum Bausparvertrag' }
    ]
  },
  {
    id: 'ek-verkauf',
    cond: (s) => (s.finanzierung.eigenkapital || []).includes('verkauf'),
    items: [
      { section: 'immobilien', name: 'Notarieller Immobilien-Kaufvertrag' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' }
    ]
  },
  {
    id: 'ek-versicherung',
    cond: (s) => (s.finanzierung.eigenkapital || []).includes('versicherung'),
    items: [{ section: 'antragsteller', name: 'Private oder betriebliche Altersvorsorge' }]
  },

  // ── Aufenthaltstitel bei Nicht-EU-Staatsangehörigkeit ──
  {
    id: 'aufenthaltstitel',
    cond: (s) => s.antragsteller.some((a) => a.staatsangehoerigkeit === 'drittstaat'),
    items: [
      { section: 'antragsteller', name: 'Anmeldebestätigung Meldeamt' },
      { section: 'antragsteller', name: 'Aufenthaltstitel / Niederlassungserlaubnis' }
    ]
  },

  // ── Elternzeit ──
  {
    id: 'b-elternzeit',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'elternzeit'),
    items: [
      { section: 'antragsteller', name: 'Elterngeldbescheid' },
      { section: 'antragsteller', name: 'Lohn/Gehaltsabrechnung' },
      { section: 'antragsteller', name: 'Arbeitgeber Unterlagen' }
    ]
  },

  // ── Vermietung: Mieteinnahmen-Nachweis ──
  {
    id: 'n-miete-einnahmen',
    cond: (s) => s.immobilie.nutzung === 'miete',
    items: [{ section: 'antragsteller', name: 'Sonstige Einnahmen' }]
  },

  // ── Beschäftigung pro AT ──
  {
    id: 'b-angestellt',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'angestellt'),
    items: [
      { section: 'antragsteller', name: 'Lohn/Gehaltsabrechnung' },
      { section: 'antragsteller', name: 'Lohnsteuerbescheinigung' },
      { section: 'antragsteller', name: 'Arbeitgeber Unterlagen' }
    ]
  },
  {
    id: 'b-freiberufler',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'freiberufler'),
    items: [
      { section: 'business', name: 'Einnahmenüberschussrechnung (EÜR)' },
      { section: 'business', name: 'Betriebswirtschaftliche Auswertung (BWA)' },
      { section: 'business', name: 'Bankenspiegel' }
    ]
  },
  {
    id: 'b-gewerbe',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'gewerbe'),
    items: [
      { section: 'business', name: 'Jahresabschluss' },
      { section: 'business', name: 'Betriebswirtschaftliche Auswertung (BWA)' },
      { section: 'business', name: 'Summen- und Saldenliste (SuSa)' },
      { section: 'business', name: 'Bankenspiegel' },
      { section: 'business', name: 'Gewerbe- / Kammeranmeldung oder alternativer Nachweis' }
    ]
  },
  {
    id: 'b-gmbh',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'gmbh'),
    items: [
      { section: 'business', name: 'Jahresabschluss' },
      { section: 'business', name: 'Betriebswirtschaftliche Auswertung (BWA)' },
      { section: 'business', name: 'Handelsregisterauszug' },
      { section: 'business', name: 'Gesellschaftsvertrag' },
      { section: 'business', name: 'Gesellschafterliste' }
    ]
  },
  {
    id: 'b-beamter',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'beamter'),
    items: [
      { section: 'antragsteller', name: 'Lohn/Gehaltsabrechnung' },
      { section: 'antragsteller', name: 'Lohnsteuerbescheinigung' }
    ]
  },
  // Hausfrau/Hausmann: kein Erwerbseinkommen → nur Basis-Items (Ausweis, Schufa,
  // Kontoauszug). ESt-Bescheid nur, falls bestehende Immobilien angekreuzt sind
  // (siehe est-bescheid).
  {
    id: 'b-hausfrau',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'hausfrau'),
    items: []
  },
  {
    id: 'b-rentner',
    cond: (s) => s.antragsteller.some((a) => a.beschaeftigung === 'sonstiges'),
    items: [
      { section: 'antragsteller', name: 'Rentenbescheid' },
      { section: 'antragsteller', name: 'Renteninformation' }
    ]
  },
  // Einkommensteuerbescheid nur bei Steuererklärungspflicht:
  // Selbstständigkeit ODER bestehende Immobilien.
  {
    id: 'est-bescheid',
    cond: (s) =>
      s.antragsteller.some((a) => SELBSTSTAENDIG.includes(a.beschaeftigung)) ||
      s.sonder.bestehendeImmobilien,
    items: [
      { section: 'antragsteller', name: 'Einkommensteuerbescheid' },
      { section: 'antragsteller', name: 'Einkommensteuer' }
    ]
  },
  // Selbstständig < 2 Jahre → zusätzliche Nachweise
  {
    id: 'b-jung-selbststaendig',
    cond: (s) =>
      s.antragsteller.some(
        (a) => SELBSTSTAENDIG.includes(a.beschaeftigung) && a.selbststaendigSeit === '<2j'
      ),
    items: [
      { section: 'business', name: 'Business Plan' },
      { section: 'business', name: 'Liquiditätsplanung' }
    ]
  },

  // ── Immobilientyp ──
  {
    id: 'i-haus',
    cond: (s) => ['efh', 'dhh', 'rh'].includes(s.immobilie.typ),
    items: [
      { section: 'immobilien', name: 'Flurkarte, Lageplan' },
      { section: 'immobilien', name: 'Bauwerksberechnungen, Wohnfläche' }
    ]
  },
  {
    id: 'i-etw',
    cond: (s) => s.immobilie.typ === 'etw',
    items: [
      { section: 'immobilien', name: 'Notarielle Teilungserklärung' },
      { section: 'immobilien', name: 'Abgeschlossenheitsbescheinigung' }
    ]
  },
  {
    id: 'i-mfh',
    cond: (s) => s.immobilie.typ === 'mfh',
    items: [
      { section: 'immobilien', name: 'Mietvertrag' },
      { section: 'immobilien', name: 'Bauwerksberechnungen, Wohnfläche' }
    ]
  },
  {
    id: 'i-grundstueck',
    cond: (s) => s.immobilie.typ === 'grundstueck',
    items: [
      { section: 'immobilien', name: 'Flurkarte, Lageplan' },
      { section: 'immobilien', name: 'Baulastenverzeichnis' },
      { section: 'immobilien', name: 'Baurechtliche Auskunft' },
      { section: 'immobilien', name: 'Erschließungsnachweis' }
    ]
  },
  {
    id: 'i-erbbau',
    cond: (s) => s.immobilie.typ === 'erbbau',
    items: [
      { section: 'immobilien', name: 'Erbbaurechtsvertrag' },
      { section: 'immobilien', name: 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)' }
    ]
  },

  // ── Nutzung ──
  {
    id: 'n-miete-vertrag',
    cond: (s) => s.immobilie.nutzung === 'miete' && s.immobilie.mietvertrag === true,
    items: [{ section: 'immobilien', name: 'Mietvertrag' }]
  },
  {
    id: 'n-gemischt',
    cond: (s) => s.immobilie.nutzung === 'gemischt',
    items: [{ section: 'immobilien', name: 'Bauwerksberechnungen, Wohnfläche' }]
  },

  // ── Förderung ──
  {
    id: 'f-kfw',
    cond: (s) => s.finanzierung.kfw && s.finanzierung.kfw !== 'nein',
    items: [
      { section: 'vorhaben', name: 'KfW Antrag' },
      { section: 'vorhaben', name: 'KfW Bestätigung zum Antrag (online)' },
      { section: 'vorhaben', name: 'KfW Bestätigung nach Durchführung' }
    ]
  },
  {
    id: 'f-kfw-energie',
    cond: (s) => s.finanzierung.kfw === 'energie' || s.finanzierung.kfw === 'alle',
    items: [{ section: 'immobilien', name: 'Energieausweis' }]
  },
  {
    id: 'f-bauspar',
    cond: (s) => s.finanzierung.bauspar === true,
    items: [
      { section: 'vorhaben', name: 'Bestehender Bausparvertrag' },
      { section: 'antragsteller', name: 'Jahreskontoauszug zum Bausparvertrag' }
    ]
  },
  {
    id: 'f-abloesung',
    cond: (s) => s.finanzierung.abloesung === true,
    items: [{ section: 'vorhaben', name: 'Ablöseschreiben, Saldenmitteilung' }]
  },

  // ── Sonderkonstellationen ──
  {
    id: 's-ehevertrag',
    cond: (s) => s.sonder.ehevertrag,
    items: [{ section: 'antragsteller', name: 'Ehevertrag' }]
  },
  {
    id: 's-scheidung',
    cond: (s) => s.sonder.scheidung,
    items: [
      { section: 'antragsteller', name: 'Scheidungsbeschluss' },
      { section: 'antragsteller', name: 'Scheidungsfolgevereinbarung' }
    ]
  },
  {
    id: 's-unterhalt',
    cond: (s) => s.sonder.unterhalt,
    items: [{ section: 'antragsteller', name: 'Unterhaltsnachweis' }]
  },
  {
    id: 's-erbschaft',
    cond: (s) => s.sonder.erbschaft,
    items: [{ section: 'immobilien', name: 'Zustimmungserklärung' }]
  },
  {
    id: 's-schenkung',
    cond: (s) => s.sonder.schenkung,
    items: [{ section: 'immobilien', name: 'Notarieller Immobilien-Kaufvertrag' }]
  },
  {
    id: 's-pflegschaft',
    cond: (s) => s.sonder.pflegschaft,
    items: [{ section: 'immobilien', name: 'Zustimmungserklärung' }]
  },
  {
    id: 's-insolvenz',
    cond: (s) => s.sonder.insolvenz,
    items: [{ section: 'antragsteller', name: 'Kündigung, Forderung' }]
  }
];

/**
 * Ableitung des Interview-Stands in die Checkliste (Original generateChecklist).
 * Reine Funktion, keine Gewichtung, keine Bank-Dimension, Dedupe über `name`.
 *
 * @param {object} state Interview-Stand (Form von leererInterviewStand())
 * @returns {{antragsteller:object[], immobilien:object[], vorhaben:object[], business:object[]}}
 */
export function generateChecklist(state) {
  const sicher = vollstaendigerStand(state);
  const out = { antragsteller: [], immobilien: [], vorhaben: [], business: [] };

  RULES.forEach((rule) => {
    if (rule.cond(sicher)) {
      rule.items.forEach((item) => {
        if (!out[item.section].some((i) => i.name === item.name)) {
          out[item.section].push({ name: item.name, ruleId: rule.id });
        }
      });
    }
  });

  return out;
}

/**
 * Ergänzt fehlende Zweige eines (womöglich aus der Akte geladenen) Stands, damit
 * die Regel-Prädikate nie auf `undefined.` laufen. Verändert den Eingabewert nicht.
 */
export function vollstaendigerStand(state) {
  const leer = leererInterviewStand();
  const s = state && typeof state === 'object' ? state : {};

  const antragsteller =
    Array.isArray(s.antragsteller) && s.antragsteller.length ? s.antragsteller : leer.antragsteller;

  return {
    vorgang: { ...leer.vorgang, ...(s.vorgang ?? {}) },
    antragsteller: antragsteller.map((a, i) => ({
      name: `Antragsteller ${i + 1}`,
      beschaeftigung: null,
      selbststaendigSeit: null,
      staatsangehoerigkeit: null,
      ...(a ?? {})
    })),
    immobilie: { ...leer.immobilie, ...(s.immobilie ?? {}) },
    finanzierung: { ...leer.finanzierung, ...(s.finanzierung ?? {}) },
    sonder: { ...leer.sonder, ...(s.sonder ?? {}) }
  };
}

/**
 * Ablösung ist bei Anschluss-/Forward-Finanzierung zwingend aktiv (Original
 * `abloesungLocked` + `effState`). Die Regelauswertung läuft IMMER auf diesem
 * effektiven Stand — sonst fehlte das Ablöseschreiben, nur weil der Toggle im
 * gesperrten Zustand nicht mitgeschrieben wurde.
 */
export function effektiverStand(state) {
  const s = vollstaendigerStand(state);
  const gesperrt = s.vorgang.typ === 'anschluss' || s.vorgang.typ === 'forward';

  return {
    ...s,
    finanzierung: { ...s.finanzierung, abloesung: gesperrt ? true : s.finanzierung.abloesung }
  };
}

/** Ist die Ablösung im aktuellen Stand erzwungen? (Toggle-Sperre im Schritt 4) */
export function abloesungGesperrt(state) {
  const typ = vollstaendigerStand(state).vorgang.typ;

  return typ === 'anschluss' || typ === 'forward';
}

/**
 * Schritt-Validierung (Original `canNext`, Z. 5104–5109).
 * Schritt 3 (Förderung) und 4 (Sonderfälle) sind optional.
 */
export function schrittVollstaendig(step, state) {
  const s = vollstaendigerStand(state);

  if (step === 0) {
    return Boolean(
      s.vorgang.typ &&
      (s.vorgang.typ !== 'neubau' || s.vorgang.bauart) &&
      (s.vorgang.atAnzahl === 1 || s.vorgang.beziehung)
    );
  }
  if (step === 1) {
    return s.antragsteller.every(
      (a) =>
        a.beschaeftigung &&
        a.staatsangehoerigkeit &&
        (!SELBSTSTAENDIG.includes(a.beschaeftigung) || a.selbststaendigSeit)
    );
  }
  if (step === 2) {
    return Boolean(
      s.immobilie.typ &&
      s.immobilie.nutzung &&
      (s.immobilie.nutzung !== 'miete' || s.immobilie.mietvertrag !== null)
    );
  }

  return true;
}

/** Gesamtzahl der Positionen einer generierten Checkliste. */
export function anzahlPositionen(checklist) {
  return Object.values(checklist ?? {}).reduce((n, arr) => n + (arr?.length ?? 0), 0);
}
