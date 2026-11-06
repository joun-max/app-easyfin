// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Konstanten, Feldkataloge und rechtsnahe Texte.
//
// Quelle: easyhypo-cowork/public/easyimmo-v2.html (FIO-Webmakler-Design, v2)
// plus die in v2 fehlenden Reservierungsschritte 2+3 aus easyimmo-tool.html (v1).
//
// WICHTIG: Alle rechtsnahen und kundengerichteten Texte stehen hier WÖRTLICH
// wie im Original (Provisionshinweis, Widerrufsbelehrung, Halbteilungsgrundsatz,
// PDF-Rechtshinweis, Demo-/Moduswarnungen). Juristische Freigabe steht aus —
// diese Texte NICHT umformulieren.
// ─────────────────────────────────────────────────────────────────────────────

/** Suite-Farben (EasyFin) — ersetzen das --blue/--blue2 des Originals.
 *  Die neutralen Werte (soft, linie, bg2, tinte) laufen ueber die --ef-*-Tokens
 *  aus @core/theme/globalStyles und wechseln damit den Modus mit; die
 *  Markenfarben bleiben in hell und dunkel gleich. */
export const FARBE = {
  primaer: '#0177b3',
  dunkel: '#016192',
  ok: '#15a36b',
  warn: '#e08a10',
  rot: '#c0392b',
  soft: 'var(--ef-text-leise)',
  linie: 'var(--ef-rahmen)',
  bg2: 'var(--ef-flaeche)',
  tinte: 'var(--ef-tinte)'
};

/** Energieeffizienzklassen-Farben — exakt wie im Original. */
export const EA_FARBEN = {
  'A+': '#0e8f57',
  A: '#15a36b',
  B: '#3ccf8e',
  C: '#a8d94a',
  D: '#f0d000',
  E: '#f0a800',
  F: '#e07a10',
  G: '#c0392b',
  H: '#8a1f14'
};

/** Grunderwerbsteuer je Bundesland in % (exakt aus dem Original). */
export const GREST = {
  'Baden-Württemberg': 5.0,
  Bayern: 3.5,
  Berlin: 6.0,
  Brandenburg: 6.5,
  Bremen: 5.0,
  Hamburg: 5.5,
  Hessen: 6.0,
  'Mecklenburg-Vorpommern': 6.0,
  Niedersachsen: 5.0,
  'Nordrhein-Westfalen': 6.5,
  'Rheinland-Pfalz': 5.0,
  Saarland: 6.5,
  Sachsen: 5.5,
  'Sachsen-Anhalt': 5.0,
  'Schleswig-Holstein': 6.5,
  Thüringen: 5.0
};

/** Fallback-Grunderwerbsteuer bei unbekanntem Bundesland. */
export const GREST_FALLBACK = 6.5;

/** Regional marktübliche Provision je Seite, inkl. MwSt. (Original: MARKT). */
export const MARKT_PROVISION = 3.57;

/** Wohnimmobilien im Sinne des Halbteilungsgrundsatzes (§ 656a–d BGB). */
export const WOHN_TYPEN = [
  'Wohnung',
  'Etagenwohnung',
  'Erdgeschosswohnung',
  'Penthouse',
  'Maisonette',
  'Dachgeschosswohnung',
  'Einfamilienhaus',
  'Doppelhaushälfte',
  'Reihenhaus',
  'Reihenendhaus',
  'Reihenmittelhaus'
];

// ── Auswahllisten (OPT im Original) ──────────────────────────────────────────
export const OPT = {
  objektart: ['', 'Wohnung', 'Haus', 'Grundstück', 'Gewerbe', 'Anlage', 'Sonstige'],
  typ: [
    '',
    'Etagenwohnung',
    'Erdgeschosswohnung',
    'Penthouse',
    'Maisonette',
    'Dachgeschosswohnung',
    'Mehrfamilienhaus',
    'Einfamilienhaus',
    'Doppelhaushälfte',
    'Reihenhaus',
    'Reihenendhaus',
    'Reihenmittelhaus',
    'Bürogebäude',
    'Wohn- und Geschäftshaus',
    'Grundstück'
  ],
  nutzungsart: ['', 'Wohnen', 'Gewerbe', 'Wohnen und Gewerbe', 'Anlage', 'Ferienimmobilie'],
  vermarktungsart: ['Kauf', 'Miete', 'Pacht', 'Erbpacht'],
  status: ['Aktiv', 'Inaktiv', 'Archiviert', 'Verkauft'],
  sicht: ['', 'Online', 'Offline', 'Überprüfung ausstehend'],
  auftragsart: ['', 'Alleinauftrag', 'Gemeinschaftsauftrag', 'Maklerauftrag'],
  land: ['Deutschland', 'Österreich', 'Schweiz'],
  bl: [
    '',
    'Baden-Württemberg',
    'Bayern',
    'Berlin',
    'Brandenburg',
    'Bremen',
    'Hamburg',
    'Hessen',
    'Mecklenburg-Vorpommern',
    'Niedersachsen',
    'Nordrhein-Westfalen',
    'Rheinland-Pfalz',
    'Saarland',
    'Sachsen',
    'Sachsen-Anhalt',
    'Schleswig-Holstein',
    'Thüringen'
  ]
};

// ── Karten-Editor-Gruppen (GROUPS im Original) ───────────────────────────────
// k = Feldschlüssel · l = Label · s = OPT-Liste · opts = eigene Liste
// n = Zahl · cb = Checkbox · ta = Textarea · d = Datum · full = volle Breite
export const GROUPS = {
  objekttyp: {
    t: 'Objekttyp',
    f: [
      { k: 'objektart', l: 'Objektart', s: 'objektart' },
      { k: 'typ', l: 'Objekttyp', s: 'typ' },
      { k: 'nutzungsart', l: 'Nutzungsart', s: 'nutzungsart' },
      { k: 'teileinheiten', l: 'Teileinheiten aktiviert', cb: 1 },
      { k: 'stamm', l: 'Stammobjekt', cb: 1 }
    ]
  },
  lage: {
    t: 'Lage',
    f: [
      { k: 'str', l: 'Straße' },
      { k: 'hausnr', l: 'Hausnummer' },
      { k: 'plz', l: 'PLZ' },
      { k: 'stt', l: 'Ort' },
      { k: 'ortsteil', l: 'Ortsteil' },
      { k: 'land', l: 'Land', s: 'land' },
      { k: 'bl', l: 'Bundesland', s: 'bl' },
      { k: 'etage', l: 'Etage' }
    ]
  },
  kosten: {
    t: 'Kosten & Preis',
    f: [
      { k: 'vermarktungsart', l: 'Vertragsart', s: 'vermarktungsart' },
      { k: 'kpW', l: 'Kaufpreis Wohnung/Haus (€)', n: 1 },
      { k: 'kpS', l: 'Kaufpreis Stellplätze (€)', n: 1 },
      { k: 'aussenProv', l: 'Provision Käufer (%)', n: 1 },
      { k: 'innenProv', l: 'Provision Verkäufer (%)', n: 1 },
      { k: 'hg', l: 'Hausgeld (€/Mon.)', n: 1 },
      { k: 'mwstProv', l: 'Provision inkl. MwSt.', cb: 1 },
      { k: 'angebotsverfahren', l: 'Angebotsverfahren', cb: 1 },
      { k: 'erbbaurecht', l: 'Erbbaurecht', cb: 1 },
      { k: 'kapitalanlage', l: 'Kapitalanlage', cb: 1 },
      { k: 'ferienimmobilie', l: 'Ferienimmobilie', cb: 1 },
      { k: 'mlsDesc', l: 'Provisionshinweis', ta: 1, full: 1 }
    ]
  },
  flaechen: {
    t: 'Flächen & Zimmer',
    f: [
      { k: 'fl', l: 'Wohnfläche (m²)', n: 1 },
      { k: 'nutzfl', l: 'Nutzfläche (m²)', n: 1 },
      { k: 'anzZi', l: 'Zimmer', n: 1 },
      { k: 'anzSchlaf', l: 'Schlafzimmer', n: 1 },
      { k: 'anzBad', l: 'Badezimmer', n: 1 }
    ]
  },
  verwaltung: {
    t: 'Interne Verwaltung',
    f: [
      { k: 'status', l: 'Status', s: 'status' },
      { k: 'betreuer', l: 'Betreuer / Ansprechpartner' },
      { k: 'sicht', l: 'Sichtbarkeit', s: 'sicht' },
      { k: 'ref', l: 'Referenz / Portal-ID' },
      { k: 'internBem', l: 'Interne Bemerkung', ta: 1, full: 1 }
    ]
  },
  auftrag: {
    t: 'Vertriebsauftrag',
    f: [
      { k: 'anb', l: 'Anbieter' },
      { k: 'auftragsart', l: 'Auftragsart', s: 'auftragsart' },
      { k: 'auftragBis', l: 'Laufzeit ab / bis' },
      { k: 'marktpreis', l: 'Marktpreis (€)', n: 1 },
      { k: 'schluessel', l: 'Schlüssel vorhanden', cb: 1 },
      { k: 'verkauftAm', l: 'Verkauft am', d: 1 }
    ]
  },
  details: {
    t: 'Objektdetails',
    f: [
      { k: 'bj', l: 'Baujahr' },
      { k: 'bjCa', l: 'Baujahr ca.', cb: 1 },
      { k: 'modernisierung', l: 'Jahr letzte Modernisierung' },
      {
        k: 'zustand',
        l: 'Zustand',
        opts: ['', 'gepflegt', 'saniert', 'neuwertig', 'modernisiert', 'renovierungsbedürftig']
      },
      { k: 'bauart', l: 'Bauart', opts: ['', 'Massivbau', 'Fertigbau', 'Holzbau', 'Fachwerk'] },
      { k: 'geschosse', l: 'Geschosse' },
      { k: 'bodenbelag', l: 'Fußbodenbelag' },
      { k: 'heizung', l: 'Heizung' },
      { k: 'nutzungAktuell', l: 'Derzeitige Nutzung' },
      { k: 'verfuegbarAb', l: 'Verfügbar ab' },
      { k: 'vermietet', l: 'Vermietet', cb: 1 }
    ]
  },
  energie: {
    t: 'Energieausweis',
    f: [
      {
        k: 'eaTyp',
        l: 'Energieausweistyp',
        opts: ['', 'Verbrauchsausweis', 'Bedarfsausweis', 'nicht vorhanden']
      },
      { k: 'energietraeger', l: 'Hauptenergieträger' },
      { k: 'eaGebaeudeart', l: 'Gebäudeart' },
      { k: 'eaWert', l: 'Endenergieverbrauch (kWh/m²a)' },
      {
        k: 'eaKlasse',
        l: 'Effizienzklasse',
        opts: ['', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
      },
      { k: 'eaAusstellung', l: 'Ausstellungsdatum' },
      { k: 'eaGueltig', l: 'Gültig bis' },
      { k: 'bjEa', l: 'Baujahr lt. Ausweis' }
    ]
  },
  texte: {
    t: 'Exposé-Texte',
    f: [
      { k: 'objekttitel', l: 'Objektüberschrift', full: 1 },
      { k: 'desc', l: 'Objektbeschreibung', ta: 1, full: 1 },
      { k: 'textLage', l: 'Lagetext', ta: 1, full: 1 },
      { k: 'textAusst', l: 'Ausstattungstext', ta: 1, full: 1 },
      { k: 'textSonst', l: 'Sonstiges', ta: 1, full: 1 }
    ]
  },
  vermarktung: {
    t: 'Web-Exposé & Freigabe',
    f: [
      { k: 'vmWeb', l: 'Öffentliches Web-Exposé', opts: ['nein', 'ja'] },
      { k: 'vmExklusiv', l: 'Exklusiv', cb: 1 },
      { k: 'ref', l: 'Portal-ID / Referenz' },
      { k: 'topAngebot', l: 'Top-Angebot', cb: 1 }
    ]
  }
};

// ── „Neues Objekt anlegen" (NEW_FIELDS im Original, mit Abschnitts-Trennern) ──
export const NEW_FIELDS = [
  { sec: 'Typ' },
  { k: 'objektart', l: 'Haupttyp', s: 'objektart' },
  { k: 'typ', l: 'Untertyp', s: 'typ' },
  { sec: 'Lage' },
  { k: 'land', l: 'Land', s: 'land' },
  { k: 'plz', l: 'PLZ' },
  { k: 'stt', l: 'Ort' },
  { k: 'str', l: 'Straße' },
  { k: 'hausnr', l: 'Nr.' },
  { sec: 'Interne Verwaltung' },
  { k: 'betreuer', l: 'Ansprechpartner' },
  { k: 'immoNr', l: 'Objektnummer (leer = automatisch)' },
  { sec: 'Vertriebsauftrag' },
  { k: 'anb', l: 'Anbieter' },
  { k: 'auftragsart', l: 'Auftragsart', s: 'auftragsart' },
  { k: 'innenProv', l: 'Provision Verkäufer (%)', n: 1 },
  { sec: 'Kosten' },
  { k: 'vermarktungsart', l: 'Vertragsart', s: 'vermarktungsart' },
  { k: 'kpW', l: 'Kaufpreis (€)', n: 1 },
  { k: 'aussenProv', l: 'Provision Käufer (%)', n: 1 },
  { k: 'hg', l: 'Hausgeld (€/Mon.)', n: 1 },
  { k: 'mlsDesc', l: 'Provisionshinweis (max. 500 Zeichen)', ta: 1, full: 1 },
  { sec: 'Objekt (EasyImmo)' },
  { k: 'fl', l: 'Wohnfläche (m²)', n: 1 },
  { k: 'anzZi', l: 'Zimmer', n: 1 },
  { k: 'objekttitel', l: 'Objekttitel', full: 1 }
];

// ── „Alle Felder": Labels, Ausschlüsse, Langtexte ────────────────────────────
export const ALLE_LABELS = {
  immoNr: 'Objektnummer',
  status: 'Status',
  betreuer: 'Betreuer',
  anb: 'Anbieter',
  auftragsart: 'Auftragsart',
  auftragBis: 'Auftrag bis',
  verkauftAm: 'Verkauft am',
  stamm: 'Stammobjekt',
  anfragenAuto: 'Anfragen automatisch',
  objekttitel: 'Objekttitel',
  str: 'Straße',
  hausnr: 'Hausnummer',
  etage: 'Etage',
  plz: 'PLZ',
  stt: 'Ort',
  ortsteil: 'Ortsteil',
  bl: 'Bundesland',
  land: 'Land',
  objektart: 'Objektart',
  typ: 'Objekttyp',
  nutzungsart: 'Nutzungsart',
  vermarktungsart: 'Vermarktungsart',
  ak: 'Anlageklasse',
  kont: 'Ansprechpartner',
  mail: 'E-Mail',
  tel: 'Telefon',
  web: 'Webseite',
  sicht: 'Sichtbarkeit',
  ref: 'Referenz',
  internBem: 'Interne Bemerkung',
  waehrung: 'Währung',
  kpW: 'Kaufpreis Wohnung/Haus',
  kpS: 'Kaufpreis Stellplätze',
  aussenProv: 'Außen-Provision (%)',
  innenProv: 'Innen-Provision (%)',
  hg: 'Hausgeld',
  mwstProv: 'Provision inkl. MwSt.',
  mlsDesc: 'Provisionshinweis',
  gst: 'Grunderwerbsteuer (%)',
  gb: 'Grundbuch (%)',
  not2: 'Notar (%)',
  mak: 'Maklerkosten (%)',
  grund: 'Grundschuld (%)',
  afa: 'AfA (%)',
  zins: 'Sollzins (%)',
  tilg: 'Tilgung (%)',
  zb: 'Zinsbindung (J.)',
  az: 'Auszahlung (%)',
  ekp: 'Eigenkapital (%)',
  ws: 'Wertsteigerung (%)',
  ms: 'Mieteinnahmen/Mon.',
  ls: 'Leerstand (%)',
  st2: 'Steuersatz (%)',
  inst: 'Instandhaltung',
  vw: 'Verwaltung',
  fl: 'Wohnfläche (m²)',
  flExakt: 'Wohnfläche exakt',
  nutzfl: 'Nutzfläche (m²)',
  anzZi: 'Zimmer',
  anzSchlaf: 'Schlafzimmer',
  anzBad: 'Badezimmer',
  anzWc: 'WC',
  anzBal: 'Balkone',
  anzTerr: 'Terrassen',
  internet: 'Internet',
  befeuerung: 'Befeuerung',
  heizung: 'Heizung',
  etagenzahl: 'Geschosse (Geb.)',
  fahrstuhl: 'Fahrstuhl',
  stellplatzArt: 'Stellplatzart',
  unterkellert: 'Unterkellert',
  balkon: 'Balkon',
  terrasse: 'Terrasse',
  wintergarten: 'Wintergarten',
  sauna: 'Sauna',
  kamin: 'Kamin',
  kabelsat: 'Kabel/SAT',
  bj: 'Baujahr',
  bjCa: 'Baujahr ca.',
  bz: 'Bezugsfrei ab',
  eaTyp: 'Energieausweistyp',
  eaGueltig: 'EA gültig bis',
  bjEa: 'Baujahr lt. Ausweis',
  energietraeger: 'Energieträger',
  eg: 'Energieeffizienzklasse',
  warmwasser: 'Warmwasser',
  distKiga: 'Entf. Kita',
  distGs: 'Entf. Grundschule',
  distRs: 'Entf. weiterf. Schule',
  distGym: 'Entf. Gymnasium',
  distAb: 'Entf. Autobahn',
  distZentrum: 'Entf. Zentrum',
  verfuegbarAb: 'Verfügbar ab',
  vf: 'Verfügbarkeit',
  haustiere: 'Haustiere',
  vermietet: 'Vermietet',
  gewerblich: 'Gewerblich',
  desc: 'Objektbeschreibung',
  textAusst: 'Ausstattungstext',
  textLage: 'Lagetext',
  textSonst: 'Sonstiges',
  nhkTyp: 'NHK-Typ',
  bpiNhk: 'BPI (NHK)',
  bpiHeute: 'BPI heute',
  nhkM2: 'NHK €/m²',
  bgf: 'BGF',
  regionalfaktor: 'Regionalfaktor',
  aussenWertPct: 'Außenanlagen (%)',
  gnd: 'Gesamtnutzungsdauer',
  rnd: 'Restnutzungsdauer',
  fiktBj: 'fiktives Baujahr',
  bodenrichtwert: 'Bodenrichtwert',
  grstGroesse: 'Grundstücksgröße',
  bauland: 'Bauland',
  vhLand: 'Vergleichswert Land',
  bodenPct: 'Bodenwert (%)',
  zeitwertBauteile: 'Zeitwert Bauteile',
  bemBauteile: 'Bem. Bauteile',
  wertminderung: 'Wertminderung',
  bemMaengel: 'Bem. Mängel',
  marktfaktor: 'Marktfaktor',
  bemMarkt: 'Bem. Markt',
  bemAussen: 'Bem. Außenanlagen',
  mlsPortal: 'MLS-Portal',
  portalArchiv: 'Portal-Archiv',
  archivStatus: 'Archivstatus',
  fiktivAdr: 'fiktive Adresse',
  fiktivStr: 'fiktive Straße',
  fiktivNr: 'fiktive Nr.',
  fiktivPreis: 'fiktiver Preis',
  rotation: 'Rotation',
  adrPortale: 'Adresse Portale',
  adrWord: 'Adresse Word',
  adrPdf: 'Adresse PDF',
  adrEigen: 'Adresse Eigenseite',
  vmStatus: 'Vermarktungsstatus',
  vmWeb: 'Web-Exposé',
  vmExklusiv: 'Exklusiv',
  topAngebot: 'Top-Angebot',
  aufKarte: 'Auf Karte',
  preisreduzierung: 'Preisreduzierung',
  referenz: 'Referenzobjekt',
  courtagefrei: 'Courtagefrei',
  objTag: 'Objekt-Tag',
  neu: 'Neu',
  secretSale: 'Secret Sale',
  vmTv: 'TV-Vermarktung',
  teileinheiten: 'Teileinheiten',
  angebotsverfahren: 'Angebotsverfahren',
  erbbaurecht: 'Erbbaurecht',
  ferienimmobilie: 'Ferienimmobilie',
  kapitalanlage: 'Kapitalanlage',
  marktpreis: 'Marktpreis',
  schluessel: 'Schlüssel vorhanden',
  nutzungAktuell: 'Derzeitige Nutzung',
  modernisierung: 'Letzte Modernisierung',
  zustand: 'Zustand',
  bauart: 'Bauart',
  geschosse: 'Geschosse',
  bodenbelag: 'Fußbodenbelag',
  eaGebaeudeart: 'Gebäudeart',
  eaWert: 'Endenergieverbrauch',
  eaKlasse: 'Effizienzklasse',
  eaAusstellung: 'EA Ausstellungsdatum',
  bildUrl: 'Objektbild-URL',
  hausbank24: 'Auf Hausbank24 veröffentlicht',
  kredithaus24: 'Auf Kredithaus24 veröffentlicht'
};

export const ALLE_SKIP = new Set([
  'id',
  '_id',
  '__v',
  'orgId',
  'ownerUserId',
  'createdAt',
  'updatedAt',
  '_mw',
  '_score',
  '_seedOffset',
  'objekttitelStatus',
  'descStatus',
  'ausstStatus',
  'lageStatus',
  'draft',
  'legacyId'
]);

export const ALLE_COMPLEX = new Set([
  'eigenRows',
  'kaeuferRows',
  'mieterRows',
  'we',
  'gr',
  'interessenten',
  'reservationFlow',
  'reservation',
  'besichtigungen',
  'baufiProjekte'
]);

export const LONGTEXT = new Set([
  'desc',
  'textAusst',
  'textLage',
  'textSonst',
  'internBem',
  'mlsDesc',
  'bemBauteile',
  'bemMaengel',
  'bemMarkt',
  'bemAussen'
]);

/** Kalender-Provider für die Einstellungen (CALPROV im Original). */
export const CALPROV = {
  google: { n: 'Google Kalender', c: '#4285F4', i: 'G' },
  microsoft: { n: 'Microsoft 365 / Outlook', c: '#0078D4', i: 'O' },
  apple: { n: 'Apple iCloud Kalender', c: '#111', i: 'A' }
};

/** Navigationsbaum der Sidebar (Gruppen; pro = nur im Profi-Modus sichtbar). */
export const NAV_GRUPPEN = [
  {
    titel: 'Vertrieb',
    eintraege: [
      { id: 'dash', label: 'Dashboard', icon: 'tabler:home' },
      { id: 'liste', label: 'Objekte', icon: 'tabler:building-community', zaehler: true },
      { id: 'interessenten', label: 'Interessenten', icon: 'tabler:users' },
      { id: 'kontakte', label: 'Kontakte', icon: 'tabler:address-book', pro: true },
      { id: 'gesuche', label: 'Gesuchabgleich', icon: 'tabler:search', pro: true },
      { id: 'angebote', label: 'Objektangebote', icon: 'tabler:layout-list', pro: true }
    ]
  },
  {
    titel: 'Vermarktung',
    eintraege: [
      { id: 'expose-tab', label: 'Exposés & Portale', icon: 'tabler:photo' },
      { id: 'marktwert', label: 'Marktwert · Preiseinschätzung', icon: 'tabler:chart-line' },
      { id: 'dokumente', label: 'Dokumentencenter', icon: 'tabler:files', pro: true }
    ]
  },
  {
    titel: 'Kalender & Aufgaben',
    eintraege: [
      { id: 'dash', label: 'Terminkalender', icon: 'tabler:calendar' },
      { id: 'aufgaben', label: 'Aufgaben', icon: 'tabler:checkbox', pro: true }
    ]
  },
  {
    titel: 'Auswertungen',
    pro: true,
    eintraege: [
      { id: 'maklerbuch', label: 'Maklerbuch', icon: 'tabler:book', pro: true },
      { id: 'statistik', label: 'Erfolgsstatistik', icon: 'tabler:chart-bar', pro: true },
      { id: 'steuerung', label: 'Vertriebssteuerung', icon: 'tabler:chart-arrows', pro: true }
    ]
  },
  {
    titel: 'Verwaltung',
    pro: true,
    eintraege: [
      { id: 'abrechnungen', label: 'Abrechnungen', icon: 'tabler:receipt', pro: true },
      { id: 'einstellungen', label: 'Einstellungen', icon: 'tabler:settings', pro: true }
    ]
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// Kataloge der Profi-Module (13.08.2026)
// ─────────────────────────────────────────────────────────────────────────────

/** Interessenten-Status — FIO-Vertriebstrichter, Reihenfolge = Fortschritt. */
export const INT_STATUS = [
  'Neu',
  'kontaktiert',
  'Exposé versandt',
  'Besichtigung',
  'Angebot',
  'Reserviert',
  'Verkauft',
  'Absage'
];

/** Farbe je Interessenten-Status (Chips in Listen und Trichter). */
export const INT_STATUS_FARBE = {
  Neu: '#5b6b7c',
  kontaktiert: '#0177b3',
  'Exposé versandt': '#0177b3',
  Besichtigung: '#e08a10',
  Angebot: '#e08a10',
  Reserviert: '#15a36b',
  Verkauft: '#0e8f57',
  Absage: '#c0392b'
};

/** Dokumentarten des Dokumentencenters (FIO-Reiter „Dokumente"). */
export const DOK_KATEGORIEN = [
  'Exposé',
  'Grundriss',
  'Foto',
  'Energieausweis',
  'Grundbuchauszug',
  'Flurkarte',
  'Teilungserklärung',
  'Wohngeldabrechnung',
  'Mietvertrag',
  'Maklervertrag',
  'Kaufvertragsentwurf',
  'Sonstiges'
];

/** Vor Freigabe an den Interessenten: Unterlagen mit personenbezogenen Daten. */
export const DOK_SENSIBEL = new Set(['Mietvertrag', 'Maklervertrag', 'Kaufvertragsentwurf']);

/** Aufgaben-Prioritäten (Wiedervorlagen). */
export const AUFGABE_PRIO = ['hoch', 'normal', 'niedrig'];

/** Vorlagen für wiederkehrende Makleraufgaben (ein Klick statt Tippen). */
export const AUFGABE_VORLAGEN = [
  { titel: 'Eigentümer-Rückmeldung einholen', tage: 3, prio: 'normal' },
  { titel: 'Exposé nachfassen', tage: 5, prio: 'normal' },
  { titel: 'Besichtigung nachbereiten', tage: 1, prio: 'hoch' },
  { titel: 'Unterlagen vom Eigentümer anfordern', tage: 7, prio: 'hoch' },
  { titel: 'Preisanpassung mit Eigentümer besprechen', tage: 30, prio: 'normal' },
  { titel: 'Alleinauftrag verlängern', tage: 14, prio: 'hoch' }
];

/** Journal-/Maklerbuch-Arten. */
export const JOURNAL_ARTEN = [
  'Auftrag',
  'Nachweis',
  'Besichtigung',
  'Angebot',
  'Telefonat',
  'Schriftverkehr',
  'Abschluss',
  'Sonstiges'
];

/** Gesuchfelder eines Interessenten (Subdoc-Schlüssel unter interessent.gesuch). */
export const GESUCH_FELDER = [
  { k: 'objektart', l: 'Objektart', sel: 'objektart' },
  { k: 'ort', l: 'Ort / PLZ (kommagetrennt)' },
  { k: 'kpMax', l: 'Kaufpreis bis (€)', n: 1 },
  { k: 'kpMin', l: 'Kaufpreis ab (€)', n: 1 },
  { k: 'flMin', l: 'Wohnfläche ab (m²)', n: 1 },
  { k: 'ziMin', l: 'Zimmer ab', n: 1 },
  { k: 'bjAb', l: 'Baujahr ab', n: 1 },
  { k: 'kapitalanlage', l: 'Kapitalanlage gesucht', cb: 1 },
  { k: 'notiz', l: 'Notiz zum Gesuch', full: 1 }
];

// ─────────────────────────────────────────────────────────────────────────────
// RECHTSNAHE / KUNDENGERICHTETE TEXTE — WÖRTLICH aus dem Original.
// Juristische Freigabe steht aus. Nicht umformulieren, nicht kürzen.
// ─────────────────────────────────────────────────────────────────────────────
export const TEXTE = {
  modusEasymakler:
    'Easymakler-Ansicht — reduziert auf das Wesentliche, hohe Fio-Usability. Alle Felder bleiben erhalten und erscheinen im Profi-Modus.',
  modusProfi:
    'Profi-Ansicht — volle Datentiefe von EasyImmo (alle Felder, alle Tabs). Mit Easymakler zurück zur schlanken Ansicht.',
  demoWarnung:
    '⚠ Demo-Modus — keine Anmeldung erkannt. Es werden Beispieldaten gezeigt; Änderungen werden nicht gespeichert. Für Echtbetrieb unter /login anmelden und die Seite neu laden.',

  kalenderBanner:
    'Termine aus den Web-Exposés (Selbstauskunfts-Widgets) erscheinen hier automatisch. Ein Klick auf einen Termin öffnet das Objekt.',
  kalenderKontenHinweis:
    'Verbinden Sie Ihre Kalender, damit Besichtigungstermine automatisch abgeglichen werden. Beim Hinzufügen erteilen Sie einmalig die Freigabe (OAuth) für Lese- und Schreibzugriff auf Ihren Kalender.',
  kalenderFeedHinweis:
    'Alle Besichtigungstermine an einer Stelle — abonnierbar in Google, Microsoft Outlook und Apple Kalender.',
  kalenderAnleitungGoogle: 'Andere Kalender → Per URL hinzufügen → Feed-URL einfügen.',
  kalenderAnleitungOutlook:
    'Kalender hinzufügen → Aus dem Internet abonnieren → Feed-URL einfügen.',
  kalenderAnleitungApple: 'Ablage → Neues Kalenderabonnement → Feed-URL einfügen.',

  widgetHinweis:
    'Binden Sie Ihre auf Hausbank24 freigegebenen Objekte auf jeder beliebigen Website ein. Das Widget zeigt immer nur Ihre eigenen Angebote (Ihr Vertriebspartner-Login).',
  widgetOptionen:
    'Optional: data-limit="6" begrenzt die Anzahl · data-target="#box" setzt einen eigenen Ziel-Container.',
  widgetDemo: 'Ihre echte Partner-ID erscheint hier automatisch nach der Anmeldung.',

  marktwertBanner: 'Aus dem Hausbank24-Datenstack (Sprengnetter + Lage-Analyse) — Anbindung folgt.',
  easyfinBanner:
    'Ein Klick auf „Finanzierung anstoßen" legt Kunde + Lead + Case + Immobilie in EasyFin an.',
  finflowBanner:
    'Kern des Merges: Fio-Maklertiefe im Frontend, EasyFin schließt die Finanzierung an (Workflow Spec S4).',
  kalkBanner:
    'Grunderwerbsteuer je nach Bundesland · Werte editierbar. Orientierungsrechnung, keine verbindliche Finanzierungszusage.',
  alleFelderBanner:
    'Vollständige Feldparität mit der klassischen Ansicht. Auch Felder, die nur klassisch erfasst wurden, erscheinen hier und bleiben beim Speichern erhalten.',
  kiTextHinweis: 'Beschreibung, Lage- & Ausstattungstext automatisch aus den Stammdaten erzeugen.',
  interessentenLeer:
    'Noch keine Interessenten. Anfragen über das Web-Exposé landen automatisch hier — inkl. Maklerbestätigung und Terminwunsch.',
  finAnstossenHinweis:
    'Legt automatisch Kunde + Lead + Case + Immobilie in EasyFin an und mailt dem Interessenten den Selbstauskunft-Link.',

  // ── Web-Exposé (kundengerichtet) ──
  exposeLockHint:
    'Die vollständigen Unterlagen werden erst nach Bestätigung der Maklervereinbarung freigegeben.',
  exposeAgreeLabel:
    'Ich habe die Provisions- und Widerrufsbelehrung gelesen und bestätige die Maklervereinbarung. Erst danach erhalte ich die Objektunterlagen.',
  exposeBestaetigungBanner:
    'Diese Bestätigung wird automatisch dem Makler gemeldet und am Interessenten dokumentiert.',
  exposeDocsBanner: 'Dokumenten-Download wird über EasyDocs bereitgestellt (Anbindung folgt).',

  /** Widerrufsbelehrung — wörtlich, ohne Objektbezug. */
  widerrufsbelehrung:
    'Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Verlangen Sie die Zusendung der Unterlagen vor Ablauf der Widerrufsfrist, erlischt das Widerrufsrecht bei vollständiger Vertragserfüllung.',

  /** Rechtshinweis im Exposé-PDF — wörtlich. */
  pdfRechtshinweis:
    'Alle Angaben beruhen auf Informationen des Eigentümers bzw. Dritter und erfolgen ohne Gewähr. Irrtum und Zwischenverkauf vorbehalten. Dieses Exposé ist vertraulich und ausschließlich für den Empfänger bestimmt.',

  /** Halbteilungsgrundsatz-Tooltip (Wohnimmobilie / Verbraucher) — wörtlich. */
  provTipInScope:
    'Kauf einer Eigentumswohnung / eines Einfamilienhauses durch einen Verbraucher: Es gilt der Halbteilungsgrundsatz (§ 656c/656d BGB). Bei Doppeltätigkeit müssen beide Seiten die gleiche Provision zahlen; wird nur eine Seite beauftragt, darf die andere höchstens denselben Betrag tragen — die Käuferprovision darf die Verkäuferprovision also nicht übersteigen. Regional marktüblich sind rund 3,57 % inkl. MwSt. je Seite.',

  /** Halbteilungsgrundsatz-Tooltip (übrige Objekte) — wörtlich. */
  provTipAusserhalb:
    'Mehrfamilienhaus, Gewerbe, Anlageobjekt oder Grundstück: Der gesetzliche Halbteilungsgrundsatz (§ 656a ff. BGB) greift hier nicht zwingend — die Provision ist frei verhandelbar. Als Orientierung dienen rund 3,57 % inkl. MwSt. je Seite.',

  provRecoFuss: 'Automatische Orientierung aus den Objektangaben · keine Rechtsberatung.',
  provUnzulaessig: 'bei Verbraucher-Wohnimmobilien unzulässig.',

  reservierungSchritt1Hinweis:
    'Senden Sie dem Kunden die Easyfin-Selbstauskunft. Nach Eingang und Auswertung wird Schritt 2 freigeschaltet.',
  reservierungSchritt2Hinweis:
    'Selbstauskunft wurde empfangen. Bitte prüfen und Finanzierungsfähigkeit bewerten:',
  reservierungSchritt3Hinweis: 'Finanzierung wurde befürwortet. Bitte Reservierung abschließen:'
};

/**
 * Provisionshinweis im Web-Exposé — wörtlich aus dem Original, nur die
 * Objektdaten werden eingesetzt.
 */
export function provisionshinweisText({ immoNr, adresse, ort, provision, mwstInkl, zusatz }) {
  return (
    `Mit Zustandekommen eines notariellen Kaufvertrags über das Objekt ${immoNr} ` +
    `(${adresse}, ${ort}) verpflichtet sich der Käufer zur Zahlung einer Maklerprovision ` +
    `in Höhe von ${provision} ${mwstInkl ? 'inkl.' : 'zzgl.'} MwSt. auf den Kaufpreis an den ` +
    `vermittelnden Makler.` +
    (zusatz ? ' ' + zusatz : '')
  );
}

/** Bestätigungstext beim Überschreiten der Höchst-Käuferprovision — wörtlich. */
export function provUeberschreitungText(empfMax, buyer, inScope) {
  return (
    'Die empfohlene Höchst-Käuferprovision beträgt ' +
    empfMax +
    ' %' +
    (inScope ? ' (Halbteilungsgrundsatz §656c/d BGB).' : ' (marktüblich).') +
    '\n\nEine höhere Provision liegt in Ihrer rechtlichen Verantwortung. Möchten Sie ' +
    buyer +
    ' % trotzdem übernehmen?'
  );
}
