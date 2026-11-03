// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Stammdaten, Feldkatalog, Beispieltarife und rechtsnahe Texte.
//
// 1:1-Port aus easyhypo/public/easymod.html („Live-Engine v3.5“). Die großen
// Blöcke (FELD_DEFS, BEISPIEL_TARIFE, BLANKO_KATALOG) sind maschinell aus dem
// Original extrahiert und unverändert übernommen — Reihenfolge, Defaults und
// Wortlaut inklusive.
//
// ZUSCHNITT 06.08.2026 (Martin): EasyMod führt nur noch das
// Modernisierungsdarlehen ohne Grundschuld. Aus FELD_DEFS sind 37 Felder
// entfallen (Bauspar-/Kombikreditstrecke, Objektbewertung, Beleihungsauslauf,
// Grundbuch), 5 modernisierungsspezifische sind dazugekommen. Mit ihnen fielen
// EIGENTUM_OPTIONEN, EIGENTUM_KURZ und UMSCHREIBUNG_OPTIONEN weg — sie waren
// reine Auswahllisten der gestrichenen Felder.
//
// WICHTIG / juristische Freigabe offen:
// Alle Texte in TEXTE, BLANKO_KATALOG[*].hinweisText und BEISPIEL_TARIFE[*].notes
// sind WÖRTLICH aus dem Original übernommen (Modellrechnungs-Vorbehalt,
// LBS-Einreichungsregel, Schwäbisch-Hall-Produktregeln, Blanko-Vorteilstext).
// Sie dürfen NICHT umformuliert werden — die Freigabe steht aus.
//
// Die Tarifdaten in BEISPIEL_TARIFE sind ausdrücklich DEMO-Datensätze
// (demo: 'true' bzw. mit Quellenangabe im Feld notes). Produktiv kommen die
// Tarife über ./datenquelle aus der Datenbank (Collection `easymodtarifs`).
// ─────────────────────────────────────────────────────────────────────────────

/** Suite-Primärfarbe (Bauvorgabe). */
export const SUITE_PRIMAER = '#0177b3';
/** Suite-Primärfarbe dunkel (Hover/Active). */
export const SUITE_PRIMAER_DUNKEL = '#016192';

/**
 * Farben des Originals. Die Produkt-Akzente (blau/orange/grün) tragen die
 * Bedeutungsunterscheidung Kombikredit / Bausparvertrag / Sofortkredit und
 * bleiben deshalb erhalten; Rahmen, Flächen und Aktionen laufen auf der
 * Suite-Palette.
 */
export const FARBEN = {
  primaer: SUITE_PRIMAER,
  primaerDunkel: SUITE_PRIMAER_DUNKEL,
  combo: '#1565c0',
  comboDunkel: '#0d47a1',
  bauspar: '#e65100',
  direct: '#2e7d32',
  rahmen: 'var(--ef-rahmen)',
  text: 'var(--ef-tinte)',
  gedaempft: 'var(--ef-text-leise)',
  flaeche: 'var(--ef-flaeche)'
};

/** Modul-Reiter (Reihenfolge wie im Original). Admin nur über ?mode=admin. */
export const TABS = [
  { key: 'admin', label: 'Tarifpflege (Admin)', ikone: '⚙️', nurAdmin: true },
  { key: 'widget', label: 'Kundenwidget (Beratung)', ikone: '🎯', nurAdmin: false },
  { key: 'blanko', label: 'Blankodarlehen', ikone: '🏦', nurAdmin: false }
];

/**
 * Alle Bausparkassen in Deutschland (13 Institute, Stand 2026).
 * Quelle: Verband der Privaten Bausparkassen e.V. + LBS-Gruppe.
 */
export const ANBIETER = [
  'Alte Leipziger Bauspar AG',
  'Bausparkasse Mainz AG (BKM)',
  'Bausparkasse Schwäbisch Hall AG',
  'BHW Bausparkasse AG',
  'Debeka Bausparkasse AG',
  'Deutsche Bausparkasse Badenia AG',
  'LBS Hessen-Thüringen',
  'LBS NordOst',
  'LBS NordWest',
  'LBS Saar',
  'LBS Süd',
  'SIGNAL IDUNA Bauspar AG',
  'Wüstenrot Bausparkasse AG'
];

/** Gruppierung des Anbieter-Selects in der Tarifpflege (Schritt ②). */
export const ANBIETER_GRUPPEN = [
  {
    label: '🏛️ Private Bausparkassen (8)',
    eintraege: [
      'Alte Leipziger Bauspar AG',
      'Bausparkasse Mainz AG (BKM)',
      'Bausparkasse Schwäbisch Hall AG',
      'BHW Bausparkasse AG',
      'Debeka Bausparkasse AG',
      'Deutsche Bausparkasse Badenia AG',
      'SIGNAL IDUNA Bauspar AG',
      'Wüstenrot Bausparkasse AG'
    ]
  },
  {
    label: '🏢 Landesbausparkassen / LBS (5)',
    eintraege: ['LBS Hessen-Thüringen', 'LBS NordOst', 'LBS NordWest', 'LBS Saar', 'LBS Süd']
  }
];

/**
 * Produktarten. Seit dem Zuschnitt auf das Modernisierungsdarlehen
 * (Martin 06.08.2026: Bauspar-Kombikredit und Bausparvertrag „komplett raus")
 * bleibt genau eine Art übrig — die Liste steht nur noch, damit
 * normalisiereTarif() einen gültigen Wert setzen kann. Im Kundenwidget wird
 * daraus KEIN Auswahlfeld mehr.
 */
export const PRODUKTART_OPTIONEN = [{ value: 'direct', label: 'Modernisierungsdarlehen (blanko)' }];

/** Verwendungszweck im Kundenwidget („Alle“ entspricht dem Tarifwert 'beides'). */
export const ZWECK_OPTIONEN = [
  { value: 'modernisierung', label: 'Modernisierung' },
  { value: 'wohnwirtschaftlich', label: 'Wohnwirtschaftlich' },
  { value: 'beides', label: 'Alle' }
];

/** Verwendungszweck in der Tarifpflege (dort heißt 'beides' „Beides“). */
export const ZWECK_OPTIONEN_PFLEGE = [
  { value: 'modernisierung', label: 'Modernisierung' },
  { value: 'wohnwirtschaftlich', label: 'Wohnwirtschaftlich' },
  { value: 'beides', label: 'Beides' }
];

/** Sortierung der Trefferliste. */
export const SORTIER_OPTIONEN = [
  { value: 'totalCost', label: 'Niedrigste Gesamtkosten' },
  { value: 'startBurden', label: 'Niedrigste Startbelastung' },
  { value: 'effectiveRate', label: 'Niedrigster Effektivzins' },
  { value: 'totalTerm', label: 'Kürzeste Laufzeit' }
];

/** Laufzeit-Auswahl Sofortkredit: 24…180 Monate in 12er-Schritten. */
export const LAUFZEIT_OPTIONEN = (() => {
  const werte = [];
  for (let m = 24; m <= 180; m += 12) werte.push(m);

  return werte;
})();

/**
 * Standardeingaben des Kundenwidgets.
 *
 * Zuschnitt Martin 06.08.2026. RAUS sind die Objekt-/Grundbuchfelder
 * (`titleYears`, `ownership`) — ein Blankodarlehen ohne Grundschuld fragt weder
 * Eigentumsumschreibung noch Eigentumsverhältnis ab —, die Produktartauswahl
 * (`productType`, es gibt nur noch eine) und die Zielrate (`budget`, sie wurde
 * seit dem Original erfasst und NIE ausgewertet).
 *
 * NEU sind die Maßnahmenfelder. `amount` ist kein Eingabefeld mehr, sondern
 * das Ergebnis von darlehensBedarf() aus ./modernisierung:
 *   Maßnahmenkosten − anrechenbare Eigenleistung − Förderzuschuss.
 * Es steht hier nur als Startwert, damit die Trefferliste vor der ersten
 * Eingabe nicht leer ist.
 */
export const WIDGET_DEFAULTS = {
  // ── Maßnahme ────────────────────────────────────────────────────────────
  massnahmenArten: [],
  massnahmenKosten: 30000,
  eigenleistung: 0,
  foerderProgramm: '',
  foerderZuschuss: 0,
  nachweisStand: 'offen',
  auszahlungsArt: 'einmal',

  // ── Finanzierung ────────────────────────────────────────────────────────
  /** Abgeleitet aus den Maßnahmenfeldern — nicht direkt editierbar. */
  amount: 30000,
  productType: 'direct',
  termMonths: 120,
  purpose: 'modernisierung',
  startMonth: '',
  partnerObligated: false,
  sortMode: 'totalCost'
};

/** Partner-Mitverpflichtung (Tarifpflege Schritt ⑤). */
export const PARTNERREGEL_OPTIONEN = [
  { value: 'optional', label: 'Optional' },
  { value: 'required', label: 'Immer erforderlich' },
  { value: 'required_if_partner_owner', label: 'Erforderlich, wenn Partner Eigentümer' },
  { value: 'not_required', label: 'Nicht erforderlich' }
];

/** Objektnutzung (Tarifpflege Schritt ⑤). */
export const NUTZUNG_OPTIONEN = [
  { value: 'egal', label: 'Egal' },
  { value: 'selbstnutzung', label: 'Selbstnutzung' },
  { value: 'vermietet', label: 'Vermietet' }
];

/** Ja/Nein-Auswahl für die als String geführten Wahrheitswerte. */
export const JA_NEIN_OPTIONEN = [
  { value: 'false', label: 'Nein' },
  { value: 'true', label: 'Ja' }
];

/** Plattform-Ziel der Blanko-Einreichung (Original: EUROPACE_URL). */
export const EUROPACE_URL = 'https://www.europace2.de/';

/**
 * Optionale Vorbelegung des EasyFin-Handelsvertreter-Postfachs im Anfrage-
 * Dialog. Bewusst LEER wie im Original — es wird nichts automatisch versendet,
 * der Makler trägt den Empfänger ein und sendet aus seinem Mailprogramm.
 */
export const HV_EMAIL_DEFAULT = '';

/**
 * Vergleichstabelle der beiden Einreichungswege (Blanko-Pane).
 * Wortlaut 1:1 aus blankoVergleichHtml(); `hvLbs`/`pfLbs` gelten für Anbieter
 * mit auszahlung === 'nur_plattform_mit_rechnung', `verfuegbarkeit` markiert
 * die Zeile, die aus den tatsächlich verfügbaren Wegen gefüllt wird.
 */
export const WEG_VERGLEICH = [
  { merkmal: 'Einreichung', hv: 'über EasyFin-Handelsvertreter', pf: 'direkt in Europace 2' },
  {
    merkmal: 'Bearbeitung',
    hv: 'EasyFin erfasst & betreut den Antrag',
    pf: 'Makler erfasst selbst'
  },
  { merkmal: 'Aufwand Makler', hv: 'gering', pf: 'höher (Selbsterfassung)' },
  {
    merkmal: 'Auszahlung',
    hv: 'frei / direkt',
    hvLbs: '—',
    pf: 'frei / direkt',
    pfLbs: 'nur gegen Rechnungsvorlage'
  },
  {
    merkmal: 'Provision',
    hv: 'EasyFin-Provisionsmodell (Plakette)',
    pf: 'Europace-Direktvergütung'
  },
  { merkmal: 'Verfügbarkeit', hv: '', pf: '', verfuegbarkeit: true },
  {
    merkmal: 'Geeignet für',
    hv: 'Makler, der Betreuung möchte',
    pf: 'Makler mit eigener EP2-Lizenz'
  }
];

/**
 * Rechtsnahe und kundengerichtete Texte — WÖRTLICH aus dem Original.
 * Änderungen nur nach juristischer Freigabe.
 */
export const TEXTE = {
  heroTitel: 'EasyMod · Bausparproduktpflege',
  heroSub:
    'Blankobauspardarlehen + Bauspar-Kombikredite · LBS · Schwäbisch Hall · Wüstenrot · BHW · alle 13 Bausparkassen',
  scopeBadge: 'SCOPE',
  scopeZeile1: 'Bauspar-Produkte — eigene Pflege für Tarife der 13 Bausparkassen',
  scopeZeile2: '💳 Sofortkredit / EasyKredit → Import via EP2 in EasyKredit (nicht hier pflegen)',
  // Vermittler-internes Modul-Label (kein Rechtstext): trägt den Biber-
  // Wunschnamen des Vermittlers (Standard 'Bibi') — deshalb Funktion.
  scopeZeile3: (biberName = 'Bibi') => `📚 Spätere Migration → ${biberName} (EasyWissen)`,
  engineStatus: 'Live-Engine v3.5',

  ergebnisTitel: 'Passende Angebote',
  ergebnisLaedt: 'Die Ergebnisse werden geladen…',
  keinTrefferMeta: 'Kein Tarif gefunden — Betrag, Produktart oder Objektdaten prüfen.',
  keinTrefferTitel: 'Kein Treffer.',
  keinTrefferText: 'Prüfe den Betrag, die gewünschte Produktart oder die Objekt-/Partnerangaben.',
  demoHinweis:
    'Aktuell werden Demo-Tarife angezeigt. Vor echtem Einsatz bitte durch reale Konditionen ersetzen.',
  fussnote:
    'Die Berechnungen dienen der Vertriebs- und Orientierungsdarstellung. Gerade bei Bauspar-Kombikrediten können reale Zuteilung, Förderfähigkeit und bankindividuelle Freigaben vom Modell abweichen.',
  blankoVorteilLabel: 'Vorteil ohne Grundschuld',
  blankoVorteilText:
    'Kein Grundbucheintrag, kein Notartermin, keine Wertermittlung — bei einer grundpfandrechtlich besicherten Alternative wären diese Kosten zusätzlich angefallen.',

  blankoTitel: '🏦 Blankodarlehen — Verfügbarkeit & Einreichungsweg',
  blankoSub:
    'Makler wählt den Einreichungsweg: Handelsvertreter (EasyFin) oder Plattform (Europace)',
  blankoInfo:
    'Blankodarlehen sind direkt in BaufiSmart/EasyBaufi abrufbar. Bei den meisten Anbietern ist der Einreichungsweg frei wählbar. Ausnahme LBS: Einreichung ausschließlich über die Plattform, Auszahlung nur gegen Vorlage von Rechnungen.',
  blankoLbsWarnTitel: 'Nur Plattform · Auszahlung gegen Rechnungen',
  blankoLbsWarnText: 'Einreichung über Handelsvertreter ist bei diesem Anbieter nicht möglich.',
  blankoLeer: 'Keine Blanko-Produkte hinterlegt.',
  blankoLaedt: 'Lade Blanko-Katalog…',
  // Vermittler-internes Modul-Label (kein Rechtstext) mit Biber-Wunschnamen.
  blankoWissenTitel: (biberName = 'Bibi') => `🧠 Aus ${biberName} gelernt`,

  anfrageHvTitel: 'Über Handelsvertreter anfragen',
  anfragePfTitel: 'Via Plattform einreichen',
  anfrageHvInfo:
    'Die Anfrage geht an den EasyFin-Handelsvertreter, der die Einreichung übernimmt. Es wird nichts automatisch versendet — der Versand wird in deinem E-Mail-Programm bestätigt.',
  anfragePfInfo:
    'Einreichung über die Plattform Europace 2 (BaufiSmart). Die Plattform öffnet in einem neuen Tab — den Vorgang legst du dort an.',
  anfrageHvAktion: '📧 Anfrage per E-Mail vorbereiten',
  anfragePfAktion: '🔗 In Europace 2 öffnen',
  anfrageHvErfolg: 'E-Mail-Entwurf geöffnet — bitte prüfen und senden.',
  anfragePfErfolg: 'Europace 2 in neuem Tab geöffnet.',

  tarifeTitel: '📋 Hinterlegte Tarife',
  tarifeLeerTitel: 'Noch keine Bausparkassen-Tarife hinterlegt',
  tarifeLeerText:
    'Klicke oben auf „+ Neuer Tarif“ um deinen ersten Bauspar-Kombikredit oder Blankobauspardarlehen-Tarif anzulegen',
  tarifLoeschenFrage: 'Diesen Tarif wirklich löschen?',
  // legacyTitel/legacyText sind mit dem gelben Legacy-Block der Tarifpflege
  // entfallen (06.08.2026) — der Sofortkredit IST jetzt das Hauptprodukt.
  praesentationTitel: 'Ihr Modernisierungs- & Bauspar-Angebot'
};

/** Abschnittsköpfe der Tarifpflege (Original: SECTIONS). */
export const ABSCHNITTE = [
  {
    id: 'general',
    title: '1. Produkt & Positionierung',
    desc: 'Anbieter, Produktart, Tarifbezeichnung'
  },
  { id: 'limits', title: '2. Beträge & Auszahlung', desc: 'Volumen, Auszahlungslogik, Grenzen' },
  // Martin 06.08.2026: Objektbewertung, Beleihungsauslauf und Grundbuch sind
  // für ein Modernisierungsdarlehen OHNE Grundschuld gegenstandslos — an ihre
  // Stelle tritt die Maßnahme selbst.
  {
    id: 'measures',
    title: '3. Maßnahmen & Nachweise',
    desc: 'Finanzierbare Gewerke, Eigenleistung, Verwendungsnachweis, Förderbezug'
  },
  {
    id: 'eligibility',
    title: '4. Antragsdaten',
    desc: 'Partner-Mitverpflichtung, Objektnutzung, Alter'
  },
  { id: 'direct', title: '5. Konditionen Blankodarlehen', desc: 'Zins, Laufzeit und Gebühren' },
  { id: 'advanced', title: '6. Erweiterte Tarifmerkmale', desc: 'Flexoptionen und Unterlagen' }
];

/**
 * Feldkatalog des Tarif-Datensatzes — 72 Definitionen, maschinell aus
 * FIELD_DEFS des Originals uebernommen (Reihenfolge, Typen, Defaults, Hilfetexte).
 * normalisiereTarif() in ./formatierung wertet Typ und Default aus; ohne diesen
 * Katalog brechen Alt-Importe (v3-/v4-JSON aus dem localStorage-Stand).
 */
export const FELD_DEFS = [
  {
    id: 'provider',
    label: 'Anbieter',
    type: 'text',
    section: 'general',
    required: true,
    placeholder: 'z. B. Bausparkasse Schwäbisch Hall AG',
    list: 'providerList',
    default: 'Bausparkasse Schwäbisch Hall AG',
    helper: 'Ein Anbieter kann beliebig oft angelegt werden.'
  },
  {
    id: 'product',
    label: 'Produktname',
    type: 'text',
    section: 'general',
    required: true,
    placeholder: 'z. B. Wohnsparen Modernisieren',
    default: 'Wohnkredit Modernisieren'
  },
  {
    id: 'tariffCode',
    label: 'Tarifcode / Tarifname',
    type: 'text',
    section: 'general',
    placeholder: 'z. B. Ankommer 6',
    default: '',
    helper: 'z. B. F40, Ankommer 6 oder Tarif 2026.'
  },
  {
    id: 'productType',
    label: 'Produktart',
    type: 'select',
    section: 'general',
    options: [
      {
        value: 'direct',
        label: 'Modernisierungsdarlehen (blanko)'
      }
    ],
    default: 'direct'
  },
  {
    id: 'purpose',
    label: 'Verwendungszweck',
    type: 'select',
    section: 'general',
    options: [
      {
        value: 'modernisierung',
        label: 'Modernisierung'
      },
      {
        value: 'wohnwirtschaftlich',
        label: 'Wohnwirtschaftlich'
      },
      {
        value: 'beides',
        label: 'Beides'
      }
    ],
    default: 'modernisierung'
  },
  {
    id: 'region',
    label: 'Region / LBS-Gebiet',
    type: 'text',
    section: 'general',
    placeholder: 'z. B. Süd / bundesweit',
    default: 'bundesweit'
  },
  {
    id: 'badge',
    label: 'Badge / Kurz-Hinweis',
    type: 'text',
    section: 'general',
    placeholder: 'z. B. Ohne Grundschuld',
    default: 'Ohne Grundschuld'
  },
  {
    id: 'demo',
    label: 'Demo-Datensatz',
    type: 'select',
    section: 'general',
    options: [
      {
        value: 'false',
        label: 'Nein'
      },
      {
        value: 'true',
        label: 'Ja'
      }
    ],
    default: 'false'
  },
  {
    id: 'notes',
    label: 'Kurznotiz für Frontend',
    type: 'textarea',
    section: 'general',
    placeholder: 'Kurzer Hinweistext für Kundenkarte',
    default: ''
  },
  {
    id: 'minAmount',
    label: 'Finanzierungsbedarf ab (EUR)',
    type: 'number',
    section: 'limits',
    min: 0,
    step: '100',
    default: 5000
  },
  {
    id: 'maxAmount',
    label: 'Finanzierungsbedarf bis (EUR)',
    type: 'number',
    section: 'limits',
    min: 0,
    step: '100',
    default: 50000
  },
  {
    id: 'disbursementDays',
    label: 'Auszahlung in Tagen',
    type: 'number',
    section: 'limits',
    min: 0,
    step: '1',
    default: 5
  },
  {
    id: 'payoutPercent',
    label: 'Auszahlungsquote (%)',
    type: 'number',
    section: 'limits',
    min: 0,
    step: '0.01',
    default: 100
  },
  {
    id: 'maxBlankoAmount',
    label: 'Max. Blanko ohne Grundschuld (EUR)',
    type: 'number',
    section: 'limits',
    min: 0,
    step: '100',
    default: 50000
  },
  // ── Modernisierungsspezifische Tarifmerkmale (Martin 06.08.2026) ──────────
  // Ersetzen die gestrichenen Objekt-/Grundbuchfelder (maxLtv, minTitleYears,
  // maxTitleYears, allowedOwnershipRelations): ein Blankodarlehen ohne
  // Grundschuld kennt weder Beleihungsauslauf noch Eigentumsraster, wohl aber
  // die Frage, WELCHE Maßnahme finanziert wird und wie sie nachzuweisen ist.
  {
    id: 'allowedMeasures',
    label: 'Finanzierbare Maßnahmenarten',
    type: 'multicheck',
    section: 'measures',
    // Leere Liste heißt bewusst „keine Einschränkung" — sonst fiele jeder
    // Altdatensatz stumm aus der Trefferliste (siehe tarifDecktMassnahmen).
    helper: 'Leer lassen = Tarif finanziert jede Maßnahmenart.',
    optionsFrom: 'massnahmen',
    default: []
  },
  {
    id: 'eigenleistungMaxProzent',
    label: 'Eigenleistung anrechenbar bis (% der Maßnahmenkosten)',
    type: 'number',
    section: 'measures',
    min: 0,
    max: 100,
    step: '1',
    helper: '0 = keine Begrenzung der Muskelhypothek.',
    default: 0
  },
  {
    id: 'proofRequired',
    label: 'Verwendungsnachweis erforderlich',
    type: 'select',
    section: 'measures',
    options: [
      { value: 'false', label: 'Nein' },
      { value: 'true', label: 'Ja' }
    ],
    helper: 'Rechnungen der ausführenden Betriebe nach Auszahlung.',
    default: 'false'
  },
  {
    id: 'proofDeadlineMonths',
    label: 'Nachweisfrist (Monate nach Auszahlung)',
    type: 'number',
    section: 'measures',
    min: 0,
    step: '1',
    helper: '0 = keine Frist gepflegt.',
    default: 0
  },
  {
    id: 'kfwCombinable',
    label: 'Mit KfW-/BAFA-Förderung kombinierbar',
    type: 'select',
    section: 'measures',
    options: [
      { value: 'false', label: 'Nein' },
      { value: 'true', label: 'Ja' }
    ],
    // Bisher stand das nur als Freitext in ecoBonusLabel/subsidyInfo und war
    // damit nicht auswertbar.
    helper: 'Steuert den Förderhinweis in der Beratung — ersetzt reinen Freitext.',
    default: 'false'
  },
  {
    id: 'partnerRule',
    label: 'Lebenspartner mitverpflichten',
    type: 'select',
    section: 'eligibility',
    options: [
      {
        value: 'optional',
        label: 'Optional'
      },
      {
        value: 'required',
        label: 'Immer erforderlich'
      },
      {
        value: 'required_if_partner_owner',
        label: 'Erforderlich, wenn Partner Miteigentümer / Eigentümer ist'
      },
      {
        value: 'not_required',
        label: 'Nicht erforderlich'
      }
    ],
    default: 'optional'
  },
  {
    id: 'occupancyRequirement',
    label: 'Objektnutzung',
    type: 'select',
    section: 'eligibility',
    options: [
      {
        value: 'egal',
        label: 'Egal'
      },
      {
        value: 'selbstnutzung',
        label: 'Selbstnutzung'
      },
      {
        value: 'vermietet',
        label: 'Vermietet / wohnwirtschaftlich'
      }
    ],
    default: 'egal'
  },
  {
    id: 'minApplicantAge',
    label: 'Mindestalter Antragsteller',
    type: 'number',
    section: 'eligibility',
    min: 18,
    step: '1',
    default: 18
  },
  {
    id: 'maxApplicantAge',
    label: 'Maximalalter Antragsteller',
    type: 'number',
    section: 'eligibility',
    min: 18,
    step: '1',
    default: 75
  },
  {
    id: 'minDirectTerm',
    label: 'Laufzeit ab (Monate)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 1,
    step: '1',
    default: 24
  },
  {
    id: 'maxDirectTerm',
    label: 'Laufzeit bis (Monate)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 1,
    step: '1',
    default: 120
  },
  {
    id: 'blankoNominalRate',
    label: 'Sollzins p. a. (%)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 5.49
  },
  {
    id: 'blankoEffectiveRate',
    label: 'Effektivzins p. a. (%)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 5.79
  },
  {
    id: 'blankoProvisionPercent',
    label: 'Provision (%)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 0
  },
  {
    id: 'blankoProcessingFee',
    label: 'Einmalige Gebühr (EUR)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 0
  },
  {
    id: 'blankoMonthlyFee',
    label: 'Monatliche Gebühr (EUR)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 0
  },
  {
    id: 'blankoFinalInstallment',
    label: 'Schlussrate (EUR, optional)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 0
  },
  {
    id: 'blankoMonthlyPaymentOverride',
    label: 'Monatliche Rate override (EUR, optional)',
    type: 'number',
    section: 'direct',
    visibleFor: ['direct'],
    min: 0,
    step: '0.01',
    default: 0,
    helper: 'Wenn gepflegt, wird dieser Wert statt der berechneten Rate angezeigt.'
  },
  {
    id: 'blankoSpecialRepayment',
    label: 'Sondertilgung / Besonderheit',
    type: 'text',
    section: 'direct',
    visibleFor: ['direct'],
    placeholder: 'z. B. jederzeit kostenfrei bis 5 % p. a.',
    default: ''
  },
  {
    id: 'specialRepaymentPercent',
    label: 'Sondertilgung max. p. a. (%)',
    type: 'number',
    section: 'advanced',
    min: 0,
    step: '0.01',
    default: 0
  },
  {
    id: 'ratePauseMonths',
    label: 'Ratenpause max. (Monate)',
    type: 'number',
    section: 'advanced',
    min: 0,
    step: '1',
    default: 0
  },
  {
    id: 'rateChangeOption',
    label: 'Ratenwechsel / Flexoption',
    type: 'text',
    section: 'advanced',
    placeholder: 'z. B. 1x jährlich kostenfrei',
    default: ''
  },
  {
    id: 'ecoBonusLabel',
    label: 'Energie-/Förderbonus',
    type: 'text',
    section: 'advanced',
    placeholder: 'z. B. Bonus bei energetischer Modernisierung',
    default: ''
  },
  {
    id: 'documentChecklist',
    label: 'Dokumentenliste / Nachweise',
    type: 'textarea',
    section: 'advanced',
    placeholder: 'z. B. Grundbuchauszug, Einkommensnachweise',
    default: ''
  },
  {
    id: 'subsidyInfo',
    label: 'Förderhinweis',
    type: 'textarea',
    section: 'advanced',
    placeholder: 'z. B. VL, WoP, KfW-Kombinationen',
    default: ''
  },
  {
    id: 'salesChannelInfo',
    label: 'Vertriebs- / Provisionshinweis',
    type: 'textarea',
    section: 'advanced',
    placeholder: 'Interne Notiz für Vertrieb / Beratung',
    default: ''
  }
];

/**
 * Demo-Tarife des Originals (SAMPLE_TARIFFS, 5 Datensaetze). Dienen als
 * Startbestand der Tarifpflege ("Demo-Tarife laden") und als Anzeige-Fallback,
 * wenn die Datenbank nicht erreichbar ist. Wortlaut der notes-Felder unveraendert.
 */
export const BEISPIEL_TARIFE = [
  {
    provider: 'LBS Süd',
    product: 'Finanzierung mit Bausparvertrag',
    tariffCode: 'Ankommer 6',
    productType: 'direct',
    purpose: 'modernisierung',
    region: 'LBS Süd',
    badge: 'Vorfinanzierung + Bauspardarlehen',
    demo: 'false',
    notes:
      'Quelle: LBS Süd Bausparvertrag + ESIS Bauspardarlehen (Musterfall 50.000 € Bausparsumme, Stand 06/2026). Darlehensphase lt. ESIS: Sollzins 2,25 % geb., eff. 2,90 %, Rate 300 €/M, Bauspardarlehen 30.593,62 € (ESIS: Zinsen 3.244,12 € / Gesamtbetrag 33.837,74 €; Modellrechnung weicht durch LBS-interne Zinsmethodik um <150 € ab). Vorfinanzierungszins tagesaktuell bei der LBS Süd prüfen.',
    minAmount: 10000,
    maxAmount: 50000,
    disbursementDays: 14,
    payoutPercent: 100,
    maxBlankoAmount: 0,
    partnerRule: 'required_if_partner_owner',
    occupancyRequirement: 'egal',
    minApplicantAge: 18,
    maxApplicantAge: 75,
    minDirectTerm: 24,
    maxDirectTerm: 120,
    blankoNominalRate: 5.49,
    blankoEffectiveRate: 5.79,
    blankoProvisionPercent: 0,
    blankoProcessingFee: 0,
    blankoMonthlyFee: 0,
    blankoFinalInstallment: 0,
    blankoMonthlyPaymentOverride: 0,
    blankoSpecialRepayment: '',
    specialRepaymentPercent: 0,
    ratePauseMonths: 0,
    rateChangeOption: '',
    ecoBonusLabel: '',
    documentChecklist:
      'Grundbuchauszug, Einkommensnachweise, Objektangaben, Modernisierungsangebot',
    subsidyInfo: 'VL und Wohnungsbauprämie können die Gesamtkosten senken.',
    salesChannelInfo: 'Unverbindliche Modellrechnung.'
  },
  {
    provider: 'BHW Bausparkasse AG',
    product: 'Modernisierungskredit Direkt',
    tariffCode: 'MD 24',
    productType: 'direct',
    purpose: 'modernisierung',
    region: 'bundesweit',
    badge: 'Ohne Grundschuld',
    demo: 'true',
    notes: 'Direkter Blankokredit für Modernisierungsvorhaben.',
    minAmount: 5000,
    maxAmount: 50000,
    disbursementDays: 4,
    payoutPercent: 100,
    maxBlankoAmount: 50000,
    partnerRule: 'optional',
    occupancyRequirement: 'egal',
    minApplicantAge: 18,
    maxApplicantAge: 75,
    minDirectTerm: 24,
    maxDirectTerm: 120,
    blankoNominalRate: 5.39,
    blankoEffectiveRate: 5.69,
    blankoProvisionPercent: 0,
    blankoProcessingFee: 0,
    blankoMonthlyFee: 0,
    blankoFinalInstallment: 0,
    blankoMonthlyPaymentOverride: 0,
    blankoSpecialRepayment: 'Sondertilgung je nach Vereinbarung möglich',
    specialRepaymentPercent: 0,
    ratePauseMonths: 0,
    rateChangeOption: '',
    ecoBonusLabel: '',
    documentChecklist: '',
    subsidyInfo: '',
    salesChannelInfo: ''
  }
];

/**
 * Blanko-Katalog (Original: BLANKO_FALLBACK, Spiegel von
 * easyhypo/lib/blanko/blankoProdukte.ts — beide Listen sind inhaltsgleich,
 * 13 Eintraege, geprueft 29.07.2026). Wird von GET /api/easymod/blanko-produkte
 * ausgeliefert und dient dem Client zugleich als Ausfall-Fallback.
 * hinweisText-Wortlaut unveraendert (juristische Freigabe offen).
 */
export const BLANKO_KATALOG = [
  {
    anbieter: 'Alte Leipziger Bauspar AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'Blankodarlehen direkt in BaufiSmart/EasyBaufi abrufbar. Einreichung wahlweise über Handelsvertreter (EasyFin) oder Plattform (Europace).'
  },
  {
    anbieter: 'Bausparkasse Mainz AG (BKM)',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'In BaufiSmart/EasyBaufi gelistet. Einreichung im Standardweg über Handelsvertreter (EasyFin) oder Plattform (Europace); Blankodarlehen-Verfügbarkeit und Konditionen institutsabhängig — vor Vermittlung prüfen.'
  },
  {
    anbieter: 'Bausparkasse Schwäbisch Hall AG',
    produktname: 'TA-Darlehen Blanko (FuchsKonstant / FuchsTABestand)',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-07-21',
    hinweisText:
      'SofortBaugeld 2.0 (Stand 07/2026): Blanko-TA-Darlehen 10.000–50.000 € ohne Grundbucheintrag (FuchsKonstant 10/15/20 J. bzw. FuchsTABestand alle Laufzeiten). Nur Eigentümer einer Wohnimmobilie (Mieter nur Blanko-ZK/Bauspardarlehen bis 15.000 €), keine Selbständigen/jur. Personen, keine Umschuldung; Eheleute gelten als EIN Darlehensnehmer (Kumulierung 50 T€), planmäßige Endtilgung bis 85. Lj. Einreichung nur über BSH-AD (BAP/B//NEU) — nicht über BAUFINEX/Dr. Klein. Konditionen tagesaktuell über den B2B-Konditionen-Rechner (kein starres Tableau mehr).'
  },
  {
    anbieter: 'BHW Bausparkasse AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'BHW Blankodarlehen als Produkt in BaufiSmart/EasyBaufi abrufbar. Einreichung über Handelsvertreter (EasyFin) oder Plattform (Europace).'
  },
  {
    anbieter: 'Debeka Bausparkasse AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'In BaufiSmart/EasyBaufi gelistet. Einreichung im Standardweg über Handelsvertreter (EasyFin) oder Plattform (Europace); Blankodarlehen-Verfügbarkeit und Konditionen institutsabhängig — vor Vermittlung prüfen.'
  },
  {
    anbieter: 'Deutsche Bausparkasse Badenia AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'In BaufiSmart/EasyBaufi gelistet. Einreichung im Standardweg über Handelsvertreter (EasyFin) oder Plattform (Europace); Blankodarlehen-Verfügbarkeit und Konditionen institutsabhängig — vor Vermittlung prüfen.'
  },
  {
    anbieter: 'SIGNAL IDUNA Bauspar AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'Blankodarlehen direkt in BaufiSmart/EasyBaufi abrufbar. Einreichung wahlweise über Handelsvertreter (EasyFin) oder Plattform (Europace).'
  },
  {
    anbieter: 'Wüstenrot Bausparkasse AG',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    einreichungswege: ['handelsvertreter', 'plattform'],
    auszahlung: 'frei',
    status: 'aktiv',
    standIso: '2026-06-27',
    hinweisText:
      'Blankodarlehen direkt in BaufiSmart/EasyBaufi abrufbar. Einreichung wahlweise über Handelsvertreter (EasyFin) oder Plattform (Europace).'
  },
  {
    anbieter: 'LBS Hessen-Thüringen',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    logoUrl: 'https://www.lbs.de/uploads/HT_aa5965159d.png',
    einreichungswege: ['plattform'],
    auszahlung: 'nur_plattform_mit_rechnung',
    status: 'eingeschraenkt',
    standIso: '2026-06-27',
    hinweisText:
      'LBS Hessen-Thüringen: Einreichung NUR über die Plattform (Europace). Auszahlung ausschließlich über die Plattform gegen Vorlage von Rechnungen.'
  },
  {
    anbieter: 'LBS NordOst',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    logoUrl: 'https://www.lbs.de/uploads/38_001_5dcfd8d9a1.png',
    einreichungswege: ['plattform'],
    auszahlung: 'nur_plattform_mit_rechnung',
    status: 'eingeschraenkt',
    standIso: '2026-06-27',
    hinweisText:
      'LBS NordOst: Einreichung NUR über die Plattform (Europace). Auszahlung ausschließlich über die Plattform gegen Vorlage von Rechnungen.'
  },
  {
    anbieter: 'LBS NordWest',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    logoUrl: 'https://www.lbs.de/uploads/nordwest_4af9841643.png',
    einreichungswege: ['plattform'],
    auszahlung: 'nur_plattform_mit_rechnung',
    status: 'eingeschraenkt',
    standIso: '2026-06-27',
    hinweisText:
      'LBS NordWest: Einreichung NUR über die Plattform (Europace). Auszahlung ausschließlich über die Plattform gegen Vorlage von Rechnungen.'
  },
  {
    anbieter: 'LBS Saar',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    logoUrl: 'https://www.lbs.de/uploads/Saar_1de7926c43.png',
    einreichungswege: ['plattform'],
    auszahlung: 'nur_plattform_mit_rechnung',
    status: 'eingeschraenkt',
    standIso: '2026-06-27',
    hinweisText:
      'LBS Saar: Einreichung NUR über die Plattform (Europace). Auszahlung ausschließlich über die Plattform gegen Vorlage von Rechnungen.'
  },
  {
    anbieter: 'LBS Süd',
    produktname: 'Blankodarlehen',
    quelle: 'manuell',
    logoUrl: 'https://www.lbs.de/uploads/45_002_46baa897a7.png',
    einreichungswege: ['plattform'],
    auszahlung: 'nur_plattform_mit_rechnung',
    status: 'eingeschraenkt',
    standIso: '2026-06-27',
    hinweisText:
      'LBS Süd: Einreichung NUR über die Plattform (Europace). Auszahlung ausschließlich über die Plattform gegen Vorlage von Rechnungen.'
  }
];
