// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" (Produktanbieter-Kartei) — Konstanten & Gruppierung.
//
// 1:1 aus easyhypo/public/bibi-modul.html übernommen (Z. 812–945 und
// Z. 7795–7841). Reihenfolgen und Schreibweisen sind TRAGEND:
//   • inferCategory() ist eine Regex-Kaskade — die erste Übereinstimmung
//     gewinnt. Pools stehen zuerst, weil Maklerpools sonst als Versicherungen
//     einrasten.
//   • superGroup() ist die einzige Gruppierungsfunktion der Kartei; die
//     Chip-Leiste, die Galerie und das Typ-Profil hängen alle daran.
//
// Diese Datei enthält KEINE React-Abhängigkeit und ist auch serverseitig
// importierbar (die API-Routen nutzen superGroup für die Gruppenzähler).
// ─────────────────────────────────────────────────────────────────────────────

/** Hausfarben der Suite. */
export const FARBEN = {
  primaer: '#0177b3',
  primaerDunkel: '#016192',
  rahmen: 'var(--ef-rahmen)',
  flaeche: 'var(--ef-flaeche)',
  text: 'var(--ef-tinte)',
  textLeise: 'var(--ef-text-leise)',
  textSehrLeise: 'var(--ef-text-sehr-leise)'
};

/** Produktarten der Kartei (Schlüssel → Anzeigename mit Symbol). */
export const PRODUCT_TYPES = {
  annuitaet: '🏦 Annuitätendarlehen',
  kfw: '🌱 KfW-Darlehen',
  forward: '⏭ Forward-Darlehen',
  endfaellig: '🔄 Endfälliges Darlehen',
  variable: '📈 Variables Darlehen',
  tilgungsersatz: '💎 Tilgungsersatz gegen Bausparen',
  bauspar: '📋 Bausparvertrag',
  kombination: '🔗 Kombi-Produkt',
  ratenkredit: '💳 Ratenkredit',
  strom: '⚡ Stromvertrag',
  gas: '🔥 Gasvertrag',
  waermepumpenstrom: '♨️ Wärmepumpenstrom',
  nachtspeicher: '🌙 Nachtspeicherheizung',
  autostrom: '🚗 Autostrom'
};

/** Kurzform derselben Produktarten (Tabellen, Chips). */
export const PRODUCT_TYPE_SHORT = {
  annuitaet: 'Annuität',
  kfw: 'KfW',
  forward: 'Forward',
  endfaellig: 'Endfällig',
  variable: 'Variabel',
  tilgungsersatz: 'Tilgungsersatz',
  bauspar: 'Bauspar',
  kombination: 'Kombi',
  ratenkredit: 'Ratenkredit',
  strom: 'Strom',
  gas: 'Gas',
  waermepumpenstrom: 'Wärmepumpe',
  nachtspeicher: 'Nachtspeicher',
  autostrom: 'Autostrom'
};

/**
 * Kategorienliste der OBERFLÄCHE (20 Werte).
 *
 * ⚠ Sie deckt sich nur teilweise mit BIBI_BANK_KATEGORIEN aus
 * models/Bibi.ts (11 Werte). Das easyhypo-Original setzt dort ein mongoose-
 * Enum; der Suite-Port src/server/modelle/BibiBank.js verzichtet bewusst
 * darauf, weil die Liste in easyhypo wächst (Strom/Gas, Gewerbefinanzierung).
 * Geschrieben wird deshalb ausschließlich über updateOne/findOneAndUpdate —
 * mongoose führt bei Updates standardmäßig keine Enum-Prüfung aus, sodass eine
 * reine Oberflächenkategorie nicht an einem fremden Enum scheitert.
 */
export const BANK_CATEGORIES = [
  'Überregionale Banken',
  'Privatbanken',
  'Direktbanken',
  'Sparkassen',
  'VR-Banken / Genossenschaftsbanken',
  'Bausparkassen',
  'Hypothekenbanken',
  'Ratenkreditbanken',
  'Förderbanken',
  'Kirchenbanken / Ethikbanken',
  'Auslandsbanken',
  'Versicherungen',
  'Investmentgesellschaften / KVG',
  'Pools / Plattformen',
  'Immobilienpartner',
  'Strom & Gas',
  'Leasinggesellschaften',
  'Förderinstitute',
  'Gewerbefinanzierer',
  'Sonstige'
];

/** Kategoriefarbe (Logo-Platzhalter, Galerie-Kacheln, Chips). */
export const CAT_COLOR = {
  Versicherungen: '#1976D2',
  'Überregionale Banken': '#1e3a8a',
  Privatbanken: '#334155',
  Direktbanken: '#ff6200',
  Sparkassen: '#dc2626',
  'VR-Banken / Genossenschaftsbanken': '#ca8a04',
  Bausparkassen: '#e11d48',
  Hypothekenbanken: 'var(--ef-ton-text-teal)',
  Auslandsbanken: '#005a9c',
  'Investmentgesellschaften / KVG': '#7c3aed',
  'Pools / Plattformen': '#0d9488',
  Immobilienpartner: 'var(--ef-ton-text-gelb)',
  'Strom & Gas': '#0f8a4f',
  Leasinggesellschaften: 'var(--ef-ton-text-teal)',
  Förderinstitute: '#15803d',
  Gewerbefinanzierer: '#7c3aed',
  Sonstige: '#64748b'
};

/**
 * Kategorie aus dem Namen ableiten — Regex-Kaskade, ERSTE Übereinstimmung
 * gewinnt. Reihenfolge unverändert aus dem Original übernommen.
 *
 * ⚠ Für Katalog-Einträge (Gewerbefinanzierer/Leasing/Förderinstitute) darf
 * diese Funktion NIE greifen: die Kategorie kommt dort aus dem Katalogfeld
 * `bibiKategorie`. „Deutsche Leasing" würde hier sonst als „Überregionale
 * Banken" landen.
 */
export function inferCategory(name) {
  const n = (name || '').toLowerCase();
  // Pools / Plattformen / Maklerverbünde zuerst (oft mit „GmbH" + Versicherungs-Begriffen verwechselbar)
  if (
    /\bpool\b|maklerkooperation|maklerservice|maklerverbund|servicegesell|kooperation|plattform|prohyp|europace|baufinex|finmas|genopace|qualitypool|fonds finanz|jung[, ]?dms|netfonds|blau direkt|\bbca\b|aruna|maxpool|\bpma\b|vfm|degenia|germanbroker|apella|\bmaxpool\b/.test(
      n
    )
  ) {
    return 'Pools / Plattformen';
  }
  if (
    /bausparkasse|bausparen|bauspar\b|schwäbisch hall|wüstenrot|\blbs\b|alte leipziger bauspar|deutsche bausparkasse|start bausparkasse/.test(
      n
    )
  ) {
    return 'Bausparkassen';
  }
  if (/sparkasse|landesbank|helaba|\bnord\/?lb\b|\bbw[- ]?bank\b|saar\s?lb|\bsab\b/.test(n)) {
    return 'Sparkassen';
  }
  if (
    /volksbank|raiffeisen|\bvr[\s.-]|\bvr-?bank|genossen|dz\s?bank|sparda|\bgls\b|\bbb\s?bank|pax[- ]?bank|liga\s?bank|apobank|deutsche apotheker/.test(
      n
    )
  ) {
    return 'VR-Banken / Genossenschaftsbanken';
  }
  if (
    /förderbank|investitionsbank|\bkfw\b|l-?bank|nrw\.?bank|\bib[.\- ]|bürgschaftsbank|landwirtschaftliche rentenbank|rentenbank|aufbaubank|förderinstitut/.test(
      n
    )
  ) {
    return 'Förderbanken';
  }
  if (
    /hypothekenbank|pfandbrief|\bhyp\b|münchener hyp|berlin hyp|\bpbb\b|deutsche pfandbrief/.test(n)
  ) {
    return 'Hypothekenbanken';
  }
  if (
    /\bkvg\b|kapitalverwalt|kapitalanlageges|investmentges|asset manage|asset-?manage|vermögensverwalt|fondsgesell|\bfonds\b|\bdws\b|union investment|\bdeka\b|fondsdepot|\bebase\b|\bffb\b|fil fondsbank|nordinvest|\binvest\b|capital management|\bsicav\b/.test(
      n
    )
  ) {
    return 'Investmentgesellschaften / KVG';
  }
  if (
    /ethikbank|umweltbank|\bgls\b|triodos|steyler|\bkd-?bank\b|darlehnskasse|kirchen|\bevenord/.test(
      n
    )
  ) {
    return 'Kirchenbanken / Ethikbanken';
  }
  if (
    /\bdkb\b|\bing\b|ing-?diba|comdirect|consorsbank|\bn26\b|openbank|\bc24\b|direktbank|1822direkt|netbank|\bdab\b/.test(
      n
    )
  ) {
    return 'Direktbanken';
  }
  if (
    /targobank|santander|\bbank11\b|creditplus|\btf\s?bank\b|younited|auxmoney|barclays|\bswk\b|ratenkredit|teambank|easycredit|noris/.test(
      n
    )
  ) {
    return 'Ratenkreditbanken';
  }
  if (
    /versicherung|versicherungs|insurance|assurance|assekuranz|\bvers\.?\b|lebensvers|krankenvers|\bleben\b|kranken\b|rückvers|\bvvag\b|v\.v\.a\.g|\bvag\b|pensionskasse|pensionsfonds|sterbekasse|\brente\b|unfall|haftpflicht|provinzial|debeka|allianz|\bergo\b|\baxa\b|gothaer|continentale|barmenia|signal iduna|\bhuk\b|generali|zurich|nürnberger|württembergische|\bgerling\b|hannoversche|\bhdi\b|r\+v|uniqa|\bdela\b|baloise|\bvigo\b|alte oldenburger|münchener verein|hallesche|\bdkv\b|\bdbv\b|\bwgv\b|\bvhv\b|\bdevk\b|cosmosdirekt|\bgvo\b|inter\s|concordia|mecklenburgische|\bvkb\b/.test(
      n
    )
  ) {
    return 'Versicherungen';
  }
  if (
    /auslandsbank|\b(luxembourg|liechtenstein|schweiz|austria)\b|\bs\.a\.?\b|\bag®?\b.*\b(luxembour|liechten)|squarelife|\bsa\b$/.test(
      n
    )
  ) {
    return 'Auslandsbanken';
  }
  if (/\bbank\b|bankhaus|kreditbank|\bbankges/.test(n)) return 'Überregionale Banken';

  return 'Sonstige';
}

/**
 * Dedupe-Schlüssel der Oberfläche (CSV-Gesellschaftsimport, Bauspar-Kanon).
 * Umlaute werden NICHT transliteriert, Ziffern bleiben erhalten.
 */
export const normName = (s) => (s || '').toLowerCase().replace(/[^a-z0-9äöüß]/g, '');

/**
 * Strenger Normierer für BESTANDSABGLEICHE (aus
 * easyhypo/scripts/seedBibiGewerbefinanzierer.ts, Z. 41–48).
 *
 * ⚠ VERBINDLICHE REGEL: normalisiereAnbieter() aus lib/blanko/ep2Match.ts darf
 * hier NIE verwendet werden. Sie entfernt u. a. „bank", „deutschland",
 * „versicherung" und „bausparkasse"; „Deutsche Bank" wird damit zu 'deutsche',
 * und über einen Substring-Vergleich rasteten im Probelauf 13 Firmen
 * (Deutsche Leasing, Deutsche Factoring Bank, DZR, IKB, BDL …) auf denselben
 * Live-Datensatz ein. „Deutsche Factoring Bank" und „Deutsche Leasing AG"
 * ergaben dort sogar denselben LEEREN Schlüssel.
 *
 * Hier bleiben bank/leasing/factoring/finance/deutsche bewusst stehen.
 */
export function normStreng(s) {
  return (s || '')
    .toLowerCase()
    .trim()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(gmbh|mbh|ag|se|kgaa|kg|eg|ohg|aoer|aktiengesellschaft|co|und|e\s?v)\b/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

/**
 * Namensabgleich zweier Gesellschaften nach der Doktrin aus
 * seedBibiGewerbefinanzierer.ts: exakter Norm-Vergleich, Substring-Fallback
 * NUR ab 14 Zeichen (bei 8 Zeichen reichte bereits „deutsche").
 */
export function nameTrifft(a, b) {
  const na = normStreng(a);
  const nb = normStreng(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (Math.min(na.length, nb.length) < 14) return false;

  return na.includes(nb) || nb.includes(na);
}

/** Chip-Leiste der Anbieterliste und Gruppen-Select der Galerie. */
export const PROVIDER_GROUPS = [
  { key: 'alle', label: 'Alle' },
  { key: 'banken', label: 'Banken' },
  { key: 'versicherungen', label: 'Versicherungen' },
  { key: 'bausparkassen', label: 'Bausparkassen' },
  { key: 'investment', label: 'Investment' },
  { key: 'immobilien', label: 'Immobilienpartner' },
  { key: 'energie', label: 'Strom & Gas' },
  { key: 'leasing', label: 'Leasing' },
  { key: 'foerder', label: 'Förderinstitute' },
  { key: 'gewerbe', label: 'Gewerbefinanzierer' },
  { key: 'sonstige', label: 'Sonstige' }
];

/**
 * Einzige Gruppierungsfunktion der Kartei — 1:1 aus dem Original (Z. 923).
 *
 * „Förderinstitute" und „Förderbanken" teilen sich BEWUSST einen Reiter: der
 * bestehende CSV-Import kennt „Förderbanken", die recherchierten
 * Landesförderbanken/Bürgschaftsbanken/MBGs stehen unter „Förderinstitute".
 * Getrennt stünden zwei fast gleichnamige Filter nebeneinander.
 */
export function superGroup(cat) {
  if (cat === 'Versicherungen') return 'versicherungen';
  if (cat === 'Bausparkassen') return 'bausparkassen';
  if (cat === 'Investmentgesellschaften / KVG') return 'investment';
  if (cat === 'Immobilienpartner') return 'immobilien';
  if (cat === 'Strom & Gas') return 'energie';
  if (cat === 'Leasinggesellschaften') return 'leasing';
  if (cat === 'Förderinstitute' || cat === 'Förderbanken') return 'foerder';
  if (cat === 'Gewerbefinanzierer') return 'gewerbe';
  if (cat === 'Pools / Plattformen' || cat === 'Sonstige') return 'sonstige';

  return 'banken';
}

/** Beziehungsstatus (Block H) — Reihenfolge steuert auch die Pipeline. */
export const BEZ_STATUS = {
  kein_kontakt: { label: 'Kein Kontakt', bg: '#f1f5f9', fg: '#64748b' },
  erstkontakt: { label: 'Erstkontakt', bg: '#e0f2fe', fg: '#1976D2' },
  verhandlung: { label: 'In Verhandlung', bg: 'var(--ef-ton-gelb)', fg: '#a16207' },
  vertrag_aktiv: { label: 'Vertrag aktiv', bg: '#dcfce7', fg: '#15803d' },
  abgelehnt: { label: 'Abgelehnt', bg: 'var(--ef-ton-rot)', fg: 'var(--ef-ton-text-rot)' },
  ruhend: { label: 'Ruhend', bg: '#ede9fe', fg: 'var(--ef-ton-text-lila)' }
};
export const BEZ_STATUS_DEFAULT = { label: 'Kein Kontakt', bg: '#f1f5f9', fg: '#64748b' };
export const BEZ_STATUS_ORDER = [
  'erstkontakt',
  'verhandlung',
  'vertrag_aktiv',
  'ruhend',
  'abgelehnt'
];

export const PRIO_CFG = {
  hoch: { label: 'Hoch', bg: 'var(--ef-ton-rot)', fg: 'var(--ef-ton-text-rot)' },
  mittel: { label: 'Mittel', bg: 'var(--ef-ton-gelb)', fg: '#a16207' },
  niedrig: { label: 'Niedrig', bg: '#f1f5f9', fg: '#64748b' }
};

export const VERTRAGSARTEN = [
  'Vermittlervertrag',
  'Tippgebervertrag',
  'Agentur',
  'Mehrfachagentur',
  'Maklervertrag'
];

export const ERLAUBNIS = [
  { key: 'p34i', label: '§ 34i (Immobiliardarlehen)' },
  { key: 'p34c', label: '§ 34c (Darlehen / Makler / Bauträger)' },
  { key: 'p34d', label: '§ 34d (Versicherung)' },
  { key: 'p34f', label: '§ 34f (Finanzanlagen)' }
];

export const REICHWEITE_OPTS = ['', 'regional', 'überregional', 'bundesweit'];
export const GRUPPE_OPTS = [
  '',
  'Sparkassen-Finanzgruppe',
  'Genossenschaftliche FinanzGruppe (BVR)',
  'Konzern / Mutter',
  'Privat',
  'Direkt'
];
export const GEWERBLICH_OPTS = ['', 'ja', 'nein', 'unbestätigt'];
export const EASYFIN_OPTS = ['', 'denkbar', 'in Prüfung', 'angebunden', 'nein'];
export const JN_OPTS = ['', 'ja', 'nein', 'in Prüfung'];

export const BANK_STATUS_OPTS = ['aktiv', 'inaktiv', 'archiviert'];

/**
 * Vollständiges Defaultset für ALLE Block-A–M-Felder, damit Profile ohne
 * „undefined" rendern (Original Z. 7827).
 */
export const PARTNER_DEFAULTS = {
  rechtsform: '',
  blz: '',
  bic: '',
  bafinId: '',
  hrb: '',
  sitz: '',
  filialen: '',
  website: '',
  telZentral: '',
  emailZentral: '',
  groesse: '',
  extRating: '',
  gruppe: '',
  verbundpartner: '',
  reichweite: '',
  geschaeftsgebiet: '',
  beschraenkungen: '',
  vertragsarten: [],
  p34i: false,
  p34c: false,
  p34d: false,
  p34f: false,
  gewerblich: '',
  verguetung: '',
  stornohaftung: '',
  onboarding: '',
  portalUrl: '',
  portalFunktionen: '',
  apis: '',
  sso: '',
  bipro: '',
  mvp: '',
  datenzugaenge: '',
  easyfin: '',
  kooperationen: '',
  bezStatus: '',
  prioritaet: '',
  letzterKontakt: '',
  naechsterSchritt: '',
  verantwortlich: '',
  historie: '',
  quelle: '',
  verifiziert: '',
  stand: '',
  annahme_ltv: '',
  annahme_ek: '',
  annahme_objektarten: '',
  annahme_einkommen: '',
  annahme_schufa: '',
  annahme_grenzen: '',
  produkte_text: '',
  firmenfinanzierung: '',
  objektbewertung: '',
  plattformen: '',
  konditionslage: '',
  vorabvotum: '',
  vs_sparten: '',
  vs_anbindung: '',
  vs_courtage: '',
  vs_underwriting: '',
  vs_bipro: '',
  vs_fuchskredit: '',
  bs_tarifwelt: '',
  bs_zuteilung: '',
  bs_mindestsparen: '',
  bs_kombi: '',
  bs_verguetung: '',
  kvg_palette: '',
  kvg_zulassung: '',
  kvg_depot: '',
  kvg_verwahrstelle: '',
  kvg_verguetung: '',
  kvg_reporting: ''
};

/** Feldnamen des Partnerprofils — Whitelist für PATCH und Formularaufbau. */
export const PROFIL_FELDER = Object.keys(PARTNER_DEFAULTS);

/** Stammfelder, die direkt auf BibiBank liegen (nicht im Profil). */
export const STAMM_FELDER = [
  'name',
  'kategorie',
  'farbe',
  'domain',
  'sla',
  'anbindung',
  'auszahlungDarlehen',
  'auszahlungProvision',
  'notizen',
  'status'
];

export function typLabelFromGroup(group) {
  return (
    {
      banken: 'Bank/Sparkasse',
      versicherungen: 'Versicherung',
      bausparkassen: 'Bausparkasse',
      investment: 'Investmentgesellschaft/KVG',
      sonstige: 'Bank/Sparkasse'
    }[group] || 'Bank/Sparkasse'
  );
}

/** Anzeigewert wie _fmt() im Original: true → „ja", false/undefined → „". */
export function anzeige(v) {
  if (v === true) return 'ja';
  if (v === false) return '';
  if (Array.isArray(v)) return v.join(', ');

  return v === undefined || v === null ? '' : String(v);
}

/** EUR-Kurzform der Finanzstärke-Tabelle (Original fmtEUR, Z. 8798). */
export function fmtEUR(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  const z = Number(n);
  const a = Math.abs(z);
  if (a >= 1e9) return `${(z / 1e9).toFixed(1).replace('.', ',')} Mrd. €`;
  if (a >= 1e6) return `${(z / 1e6).toFixed(1).replace('.', ',')} Mio. €`;
  if (a >= 1e3) return `${(z / 1e3).toFixed(0)} Tsd. €`;

  return `${z.toLocaleString('de-DE')} €`;
}

/** Prozentwert mit deutschem Dezimalkomma. */
export function fmtProzent(v) {
  return v == null || !Number.isFinite(Number(v))
    ? '—'
    : `${Number(v).toFixed(2).replace('.', ',')} %`;
}
