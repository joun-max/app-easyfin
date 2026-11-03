// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Wertelisten, Farben und feste Texte.
//
// Quelle: easyhypo-cowork/public/easybiz-modul.html (Embed), pages/easybiz.jsx
// (Fallliste) und pages/kunden/neu.jsx (Kundenanlage ?ziel=easybiz).
//
// Rechts- und kundengerichtete Texte (§34i/§34c-Begründungen, Textbaustein
// Übergabeschreiben, Bestätigungstext Bankenspiegel, Likaj-Einwilligung) sind
// WÖRTLICH übernommen und stehen ausschließlich hier — juristische Freigabe
// steht weiterhin aus.
// ─────────────────────────────────────────────────────────────────────────────

// Die Flaechen- und Toenungswerte (…Hell, rahmen, flaeche) laufen ueber die
// --ef-*-Tokens aus @core/theme/globalStyles und wechseln den Modus mit. Die
// gesaettigten Marken- und Signalfarben bleiben in hell und dunkel gleich.
export const FARBE = {
  primaer: '#0177b3',
  dunkel: '#016192',
  teal: '#0177b3',
  tealHell: 'var(--ef-ton-blau)',
  lila: '#7c3aed',
  lilaHell: 'var(--ef-ton-lila)',
  orange: '#ea580c',
  orangeHell: 'var(--ef-ton-orange)',
  gruen: '#16a34a',
  gruenDunkel: '#15803d',
  gruenHell: 'var(--ef-ton-gruen)',
  gelb: '#ca8a04',
  gelbHell: 'var(--ef-ton-gelb)',
  rot: '#dc2626',
  rotDunkel: 'var(--ef-ton-text-rot)',
  rotHell: 'var(--ef-ton-rot)',
  rahmen: 'var(--ef-rahmen)',
  flaeche: 'var(--ef-flaeche)'
};

// ===== Fallliste ============================================================

export const LISTE_KOPF = [
  'Case ID',
  'Firma / Antragsteller',
  'Kontakt',
  'Zweck',
  'Kundenbetreuer',
  'Adresse',
  'Aktualisiert am',
  ''
];

export const TEXTE = {
  keineVorgaenge: 'Keine EasyBiz-Vorgänge.',
  vorschauHinweis:
    'Eingaben dieses Reiters werden am Vorgang gespeichert (Case.workflowState.easybiz).',
  keinTreffer: (q) => `⚠ Kein Handelsregister-Treffer für „${q}"`,
  nichtErreichbar: '⚠ openregister.de nicht erreichbar',
  apiTreffer:
    'API-Treffer gefunden. Felder wurden automatisch befüllt. Der §34i/§34c Lizenz-Check wurde vorbereitet.',
  ladeSchritte: [
    'Handelsregister wird abgefragt...',
    'SCHUFA-Daten werden geladen...',
    'Bonitätsauskunft wird erstellt...',
    'Daten werden aufbereitet...'
  ]
};

// ===== Kundenanlage =========================================================

/** Auswahl „Beziehung zur Geschäftstätigkeit" (Pflichtfeld bei Privatkunden). */
export const BEZIEHUNG_GESCHAEFT = [
  '',
  'Inhaber/Einzelunternehmer',
  'Geschäftsführender Gesellschafter',
  'Gesellschafter',
  'Geschäftsführer (angestellt)',
  'Prokurist',
  'Leitende(r) Angestellte(r)',
  'Mitarbeiter',
  'Sonstiges'
];

export const RECHTSFORMEN = [
  'GmbH',
  'AG',
  'GmbH & Co. KG',
  'KG',
  'OHG',
  'UG (haftungsbeschränkt)',
  'GbR',
  'e.V.',
  'eG'
];

export const ANREDE = ['', 'Herr', 'Frau', 'Divers'];

export const LAENDER = ['Deutschland', 'Österreich', 'Schweiz'];

export const BESCHAEFTIGUNGSART = [
  { wert: '', label: '– wählen –' },
  { wert: 'angestellt', label: 'Angestellt' },
  { wert: 'selbststaendig', label: 'Selbstständig / Freiberufler' },
  { wert: 'beamter', label: 'Beamter' },
  { wert: 'rentner', label: 'Rentner' },
  { wert: 'student', label: 'Student / Auszubildender' },
  { wert: 'arbeitslos', label: 'Arbeitsuchend' }
];

export const ANSTELLUNG = ['Unbefristet', 'Befristet', 'Probezeit', 'Minijob'];

export const MITARBEITER_STUFEN = ['–', '1–5', '6–10', '11–25', '26–50', '51–100', '100+'];

/** Einwilligungstext Likaj Real Estate — wörtlich, jur. Freigabe offen. */
export const LIKAJ_TEXT = {
  ueberschrift: 'Likaj Real Estate – Immobilienanmietung',
  einleitung:
    'Aufnahme in die Anmietungskartei der Likaj Real Estate GmbH. Der Kunde erhält per SMS ein Einwilligungsformular und bestätigt sein Interesse an der Anmietung von Wohnimmobilien.',
  checkbox:
    'Kunde möchte in die Immobilienanmietungskartei von Likaj Real Estate GmbH aufgenommen werden und stimmt der SCHUFA-Abfrage für Mietzwecke zu.',
  hinweis: '→ Einwilligungsformular wird per SMS an die hinterlegte Telefonnummer gesendet',
  formular:
    'Ich interessiere mich an der Anmietung von Wohnimmobilien über die Likaj Real Estate GmbH und stimme der Bonitätsprüfung (SCHUFA) zu.'
};

// ===== Vorgangs-Reiter ======================================================

export const HAUPT_TABS = [
  { id: 'info', label: 'INFORMATIONEN' },
  { id: 'docs', label: 'DOKUMENTE' },
  { id: 'auswertung', label: 'AUSWERTUNG' },
  { id: 'markt', label: 'MARKTBLICK' }
];

export const SUB_TABS = [
  { id: 'unt', label: 'Unternehmen' },
  // „Ertragslage" sitzt direkt hinter „Unternehmen" und damit vor dem
  // Haupt-Reiter „AUSWERTUNG" — der Weg im Vorgang ist Firma → Zahlen → Analyse.
  { id: 'ertrag', label: 'Ertragslage' },
  { id: 'per', label: 'Personen' },
  { id: 'bon', label: 'Bonität' },
  { id: 'anf', label: 'Anfragedaten' },
  { id: 'adet', label: 'Anfragedetails' },
  { id: 'dfr', label: 'Detailfragen' },
  { id: 'lc', label: '§34i / §34c', ampel: true },
  { id: 'vot', label: 'Votum' },
  { id: 'bs', label: 'Bankenspiegel' },
  { id: 'his', label: 'Anfragenhistorie' },
  { id: 'stb', label: 'StB-Rückfragen', hervor: true }
];

// ===== §34i / §34c Lizenz-Check ============================================

export const LC_DARLEHENSNEHMER = [
  {
    wert: 'jur',
    label: 'Juristische Person',
    beschreibung: 'GmbH, AG, UG, eG, e.V. – automatisch Unternehmer §14 BGB'
  },
  {
    wert: 'nat',
    label: 'Natürliche Person(en)',
    beschreibung: 'Privatperson, Haushalt, Lead – Einfluss-Check erforderlich'
  },
  {
    wert: 'pg',
    label: 'Personengesellschaft',
    beschreibung: 'GbR, OHG, KG – Einordnung abhängig von Zweck und Gesellschaftern'
  }
];

export const LC_OVERRIDE = [
  { wert: 'auto', label: 'Automatisch ermitteln (empfohlen)' },
  { wert: 'verbraucher', label: 'Nur Verbraucher (§13 BGB)' },
  { wert: 'gemischt', label: 'Gemischt (mind. 1 Verbraucher)' },
  { wert: 'unternehmer', label: 'Nur Unternehmer (§14 BGB)' },
  { wert: 'unklar', label: 'Unklar' }
];

export const LC_L1 = [
  {
    wert: 'nein',
    label: 'Nein – kein Unternehmensbezug',
    beschreibung:
      'Keine Selbstständigkeit, Organfunktion, Beteiligung oder Familienverbindung zu Unternehmen'
  },
  {
    wert: 'ja',
    label: 'Ja – Unternehmensbezug vorhanden',
    beschreibung:
      'Selbstständig, GF/Prokurist, Beteiligung, Familienangehöriger mit Unternehmensbezug'
  },
  { wert: 'unklar', label: 'Unklar', beschreibung: '' }
];

export const LC_ROLLEN = [
  {
    wert: 'A',
    label: 'A) Reiner Kapitalanleger',
    beschreibung: 'Passiv, keine GF, kein beherrschender Einfluss'
  },
  {
    wert: 'B',
    label: 'B) Minderheitsgesellschafter mit Mitarbeit',
    beschreibung: '<25%, kein GF – angestellt im eigenen Betrieb'
  },
  {
    wert: 'C',
    label: 'C) Geschäftsführender Gesellschafter (GGF)',
    beschreibung: 'GF + Anteile – klassische GmbH-Konstellation'
  },
  {
    wert: 'D',
    label: 'D) Beherrschender Gesellschafter',
    beschreibung: 'Mehrheit >50% oder Sperrminorität + besondere Rechte'
  },
  {
    wert: 'E',
    label: 'E) Geschäftsführer (ohne Anteile)',
    beschreibung: 'Angestellter GF, kein Gesellschafter'
  },
  {
    wert: 'F',
    label: 'F) Selbstständig / Freiberufler',
    beschreibung: 'Inhaber, Freelancer, Einzelunternehmer'
  }
];

export const LC_DD = [
  { wert: '>50', label: 'Mehrheit >50% Stimmrechte' },
  { wert: 'sperr', label: 'Sperrminorität (≥25%) + besondere Rechte' },
  { wert: 'weisung', label: 'Weisungs-/Bestell-/Abberufungsrechte' }
];

export const LC_ZUSH = [
  {
    wert: 'nein',
    label: 'Nein – rein privat',
    beschreibung: 'Wohnzweck / private Vermögensverwaltung'
  },
  {
    wert: 'ja',
    label: 'Ja – Geld fließt ins Unternehmen',
    beschreibung: 'Betriebsmittel, Investition, Einlage'
  },
  { wert: 'unklar', label: 'Unklar', beschreibung: '' }
];

export const LC_ZWECK = [
  { wert: '', label: '– wählen –' },
  { wert: 'eigenheim', label: 'Eigenheim (Kauf/Bau/Modernisierung)' },
  { wert: 'vermietung', label: 'Vermietung / Kapitalanlage (Bestand)' },
  { wert: 'gewerbe', label: 'Gewerbliche Investition / Betriebsmittel' },
  { wert: 'anteile', label: 'Anteile / Kapitalmaßnahme' },
  { wert: 'umschuldung', label: 'Umschuldung (privat)' },
  { wert: 'frei', label: 'Freie Verwendung (privat)' },
  { wert: 'unklar', label: 'Unklar' }
];

export const LC_JANEIN_UNKLAR = [
  { wert: '', label: '– wählen –' },
  { wert: 'ja', label: 'Ja' },
  { wert: 'nein', label: 'Nein' },
  { wert: 'unklar', label: 'Unklar' }
];

export const LC_OBJEKTART = [
  { wert: '', label: '–' },
  { wert: 'wohn', label: 'Wohnimmobilie' },
  { wert: 'gewerbe', label: 'Gewerbeimmobilie' },
  { wert: 'gemischt', label: 'Gemischt genutzt' }
];

export const LC_JANEIN = [
  { wert: '', label: '–' },
  { wert: 'ja', label: 'Ja' },
  { wert: 'nein', label: 'Nein' }
];

export const LC_HINWEIS_FUSS =
  'Entscheidungshilfe – ersetzt keine Rechtsberatung. Grenzfälle (GbR, Existenzgründung, Mitverpflichtungen) bitte zusätzlich juristisch prüfen.';

/** Absender des Textbausteins Übergabeschreiben (wörtlich aus dem Original). */
export const LC_SIGNATUR = 'Martin Petter – Vermittler (Extern)';

// ===== Firmenwertermittlung =================================================

export const FW_METHODEN = [
  'EBITDA-Multiplikator',
  'Ertragswert',
  'Substanzwert',
  'DCF (vereinfacht)',
  'Marktwert / Einigung'
];

/** Kurzbezeichnungen für die Übergabe an EasyBaufi (Original: eigene Liste). */
export const FW_METHODEN_KURZ = [
  'EBITDA-Multiplikator',
  'Ertragswert',
  'Substanzwert',
  'DCF',
  'Marktwert'
];

export const FW_MULTIPLIKATOR_TIP =
  'Branchenübliche Multiplikatoren: Dienstleistung 4-7x, Handel 3-5x, Immobilien 8-15x, IT 8-20x. Hier: Facility Management ≈ 5-7x';

// ===== Bankenspiegel ========================================================

export const BS_KREDITARTEN = [
  'Bürgschaft mit Zinskosten (Aval)',
  'Darlehen',
  'Darlehen aus SUSA übertragen',
  'Gesellschafterdarlehen',
  'Kontokorrent',
  'Kontokorrent aus SUSA übertragen',
  'Mietkauf',
  'Nachrangdarlehen',
  'Sonstiges',
  'Verbindlichkeiten ggü. Verbund'
];

export const BS_TILGUNGSMODALITAET = ['–', 'Annuität', 'Endfällig', 'Tilgung'];
export const BS_TILGUNGSINTERVALL = ['–', 'Monatlich', 'Quartalsweise', 'Halbjährlich', 'Jährlich'];
export const BS_SICHERHEITEN = [
  '–',
  'Bausparvertrag',
  'Bürgschaft',
  'Depot',
  'Forderungszession',
  'Grundschuld',
  'Guthaben',
  'Keine Sicherheiten',
  'Lebensversicherung',
  'Objekt – Private',
  'Objekt – Unternehmen',
  'Warenlager'
];

export const BS_GRUPPEN = [
  { id: 'darlehen', label: '💰 Darlehen', kreditart: 'Darlehen' },
  { id: 'kontokorrent', label: '🔄 Kontokorrent', kreditart: 'Kontokorrent' },
  { id: 'mietkauf', label: '🏗 Mietkauf', kreditart: 'Mietkauf' },
  {
    id: 'gesellschafter',
    label: '🤝 Gesellschafterdarlehen',
    kreditart: 'Gesellschafterdarlehen'
  }
];

/**
 * Nicht zutreffende Spalten je Kreditart. Im HTML-Prototyp waren diese Zellen je
 * Demo-Zeile fest als „n.z." gesetzt (Parameter naFields in bsRow); hier ist die
 * Regel aus derselben Belegung abgeleitet, damit sie auch für neu angelegte
 * Zeilen greift.
 */
export const BS_NZ_JE_KREDITART = {
  Kontokorrent: ['auszahlung', 'tilgungsmodalitaet', 'tilgungsintervall', 'rate'],
  'Kontokorrent aus SUSA übertragen': [
    'auszahlung',
    'tilgungsmodalitaet',
    'tilgungsintervall',
    'rate'
  ],
  Gesellschafterdarlehen: ['auszahlung', 'tilgungsmodalitaet', 'tilgungsintervall', 'rate']
};

export const BS_SPALTEN = [
  { id: 'kreditart', label: 'Kreditart', breite: 150, typ: 'select' },
  { id: 'kreditgeber', label: 'Kreditgeber', breite: 145 },
  { id: 'ursprung', label: 'Ursprungsbetrag', zusatz: 'in €', breite: 88 },
  { id: 'rest', label: 'Kreditinanspruchnahme / Restbetrag', zusatz: 'in €', breite: 90 },
  { id: 'laufzeit', label: 'Zugesagte Laufzeit', breite: 112 },
  { id: 'zinssatz', label: 'Zinssatz', zusatz: 'in %', breite: 66 },
  { id: 'auszahlung', label: 'Auszahlung am', breite: 90 },
  { id: 'zinsbindung', label: 'Zinsbindungsfrist', breite: 108 },
  { id: 'tilgungsmodalitaet', label: 'Tilgungsmodal.', breite: 85, typ: 'select' },
  { id: 'tilgungsintervall', label: 'Tilgungsintervall', breite: 93, typ: 'select' },
  { id: 'rate', label: 'Rate', zusatz: 'in €', breite: 78 },
  { id: 'auslauf12', label: 'Auslauf <12 Mo.', breite: 56, typ: 'check' },
  { id: 'sicherheiten', label: 'Sicherheiten', breite: 136, typ: 'select' },
  { id: 'verwendungszweck', label: 'Verwendungszweck', breite: 120 }
];

/** Bestätigungstext unter dem Bankenspiegel — wörtlich, jur. Freigabe offen. */
export const BS_BESTAETIGUNG = (firma) =>
  `Durch Einreichen wird bestätigt, dass keine weiteren Verbindlichkeiten für die Firma ${firma} bestehen.`;

export const BS_DRUCK_BESTAETIGUNG = (firma) =>
  `Durch Unterzeichnung wird bestätigt, dass keine weiteren Verbindlichkeiten für die Firma ${firma} bestehen.`;

export const BS_UNTERSCHRIFT_LINKS = 'Datum / Unterschrift Antragsteller / Geschäftsführer';
export const BS_UNTERSCHRIFT_RECHTS =
  'Datum / Unterschrift Vermittler (Martin Petter, Kredithaus24)';

// ===== Detailfragen Leasing & Mietkauf ======================================

export const DF_GEWINNERMITTLUNG = ['Bitte auswählen', 'Bilanz', 'EÜR'];
export const DF_JANEIN = ['Bitte auswählen', 'Ja', 'Nein'];

// ===== Steuerberater-Rückfragen =============================================

/**
 * Vorlagenkatalog für den StB-Reiter. Im Prototyp waren die Einträge fest auf
 * einen Beispielfall gemünzt (SE Solid Express); als Vorlage bleiben sie
 * inhaltlich erhalten, die fallbezogenen Zusätze stehen im Feld `sub`/`detail`
 * und sind im Vorgang überschreibbar.
 */
export const STB_DOKUMENTE_VORLAGE = [
  {
    id: 'd1',
    label: 'Jahresabschlüsse 2023 + 2024',
    sub: 'vollständig mit Anhang',
    checked: true,
    prio: 'hoch'
  },
  {
    id: 'd2',
    label: 'Einkommensteuerbescheide 2022–2024',
    sub: 'Privat – Gesellschafter/Geschäftsführer (EStB Originale)',
    checked: true,
    prio: 'hoch'
  },
  {
    id: 'd3',
    label: 'Aktuelle BWA (≥ Dez. 2025)',
    sub: 'bis mind. Dezember 2025',
    checked: true,
    prio: 'hoch'
  },
  {
    id: 'd4',
    label: 'Kontoauszüge Geschäftskonto (6 Monate)',
    sub: 'letzten 6 Monate vollständig',
    checked: false,
    prio: 'mittel'
  },
  {
    id: 'd5',
    label: 'Privatentnahmen / Einlagen Aufstellung 2025',
    sub: 'Gesamtübersicht der Kapitalbewegungen',
    checked: false,
    prio: 'mittel'
  }
];

export const STB_FRAGEN_VORLAGE = [
  {
    id: 'f1',
    label: 'Nachhaltigkeit des Jahresergebnisses',
    detail:
      'Ist das Ergebnis durch Einmaleffekte (z. B. Anlagenverkäufe, Versicherungsentschädigungen) getrieben? Wie hoch wäre das bereinigte operative Ergebnis?',
    checked: true,
    kat: 'Ergebnis'
  },
  {
    id: 'f2',
    label: 'Aktive Rechnungsabgrenzung – Hintergrund?',
    detail:
      'Ungewöhnlich hoher Posten. Leasing-Vorauszahlungen? Mietdepots? Wann und in welcher Höhe fließen diese zurück?',
    checked: true,
    kat: 'Bilanz'
  },
  {
    id: 'f3',
    label: 'Darlehen Drittfinanzierer – Konditionen?',
    detail:
      'Zinssatz, Laufzeit und monatliche Tilgungsrate bitte mitteilen. Hohe Zinsen können den freien Cashflow erheblich reduzieren.',
    checked: true,
    kat: 'Verbindlichkeiten'
  },
  {
    id: 'f4',
    label: 'Gewerbesteuerrückstellung – offene Steuerschulden?',
    detail:
      'Sind weitere offene Steuerzahlungen vorhanden? USt-Saldo noch offen? Steuerschulden gehen Bankforderungen vor.',
    checked: true,
    kat: 'Steuern'
  },
  {
    id: 'f5',
    label: 'Gehaltserhöhung – nachhaltig begründet?',
    detail:
      'Ist die Anhebung des Geschäftsführergehalts durch die Ertragsentwicklung der Gesellschaft gedeckt? Aktuelle BWA bitte vorlegen.',
    checked: true,
    kat: 'Einkommen'
  },
  {
    id: 'f6',
    label: 'Privatentnahmen vs. Einlagen – Substanzverzehr?',
    detail:
      'Wie hoch war die Nettoentnahme im letzten Geschäftsjahr und wie hoch ist das Eigenkapital zum Bilanzstichtag?',
    checked: false,
    kat: 'Eigenkapital'
  },
  {
    id: 'f7',
    label: 'Privates zu versteuerndes Einkommen – ESt-Bescheide 2022–2024',
    detail:
      'Verluste aus Einzelunternehmen und Gewerbesteuer können das zu versteuernde Einkommen erheblich unter das GF-Gehalt drücken. ESt-Bescheide dringend erforderlich.',
    checked: false,
    kat: 'Einkommen'
  },
  {
    id: 'f8',
    label: 'Sonstiges Vermögen laut Selbstauskunft – Inhalt unklar',
    detail:
      'Woraus setzt sich die Position „Sonstiges Vermögen" zusammen? Handelt es sich um privat genutzten Fuhrpark? Sind die Positionen belegbar/nachweisbar?',
    checked: false,
    kat: 'Vermögen'
  }
];

export const STB_KAT_FARBEN = {
  Ergebnis: '#7c3aed',
  Bilanz: '#0177b3',
  Verbindlichkeiten: 'var(--ef-ton-text-orange)',
  Steuern: 'var(--ef-ton-text-rot)',
  Einkommen: '#15803d',
  Eigenkapital: '#ca8a04',
  Vermögen: '#1d4ed8',
  Dokument: '#374155',
  Sonstig: '#374155'
};

export const STB_MAIL_START = `Sehr geehrte Damen und Herren,

im Rahmen der laufenden Kreditprüfung für Ihren Mandanten benötigen wir noch einige Unterlagen und haben offene Rückfragen.

Bitte wählen Sie die gewünschten Punkte aus und klicken Sie auf "E-Mail KI-gestützt verfassen".`;

// ===== Dokumente-Reiter =====================================================

export const DOK_SCHNELL_UPLOAD = [
  { titel: 'BWA', sub: 'Von Dezember 2025 oder aktueller' },
  { titel: 'EÜR', sub: 'Zwei aufeinanderfolgende von 2024' },
  { titel: 'Bankenspiegel', sub: '', aktion: 'bankenspiegel' },
  { titel: 'Handelsregisterauszug', sub: '' },
  { titel: 'Gesellschaftsvertrag', sub: '' },
  { titel: 'Summen- und Saldenliste (SuSa)', sub: '' },
  { titel: 'Gesellschafterliste', sub: '' },
  { titel: 'Vertrauliche Selbstauskunft', sub: '' },
  { titel: 'Organigramm', sub: '' }
];

export const DOK_JAHRESABSCHLUSS_HINWEIS =
  'Um das Ergebnis der Vorprüfung zu erhalten, dürfen die Dokumente keine Fehler aufweisen. Bitte korrigieren Sie diese.';

// ===== Platzhalter ==========================================================

export const PLATZHALTER = {
  per: {
    titel: 'Personen',
    text: 'Detailansicht aller Personen im Unternehmen inkl. Vollmachten und Ausweisdokumenten.',
    icon: '👤'
  },
  adet: { titel: 'Anfragedetails', text: 'Produkt, Konditionen, Bearbeitungsstatus.', icon: '📋' },
  his: {
    titel: 'Anfragenhistorie',
    text: 'Alle Aktivitäten, Statusänderungen und Nachrichten dieser Anfrage.',
    icon: '🕐'
  },
  markt: {
    titel: 'Marktblick',
    text: 'Markt- und Wettbewerbsdaten nach Einreichung.',
    icon: '🌍'
  }
};
