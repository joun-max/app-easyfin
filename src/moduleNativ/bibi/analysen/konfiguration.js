// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Farb-/Beschriftungs-Konfiguration und Formatierer.
//
// 1:1 aus dem Original (easyhypo/public/bibi-modul.html): AMPEL_CFG,
// REG_BEHOERDE_CFG, REG_STATUS_CFG, REG_BETRIFFT_LABEL, superGroup(),
// typLabelFromGroup(), regDatum(), fmtEUR(), _fmt(), _finkennz().
//
// Die Ampel- und Behördenfarben sind BEDEUTUNGSTRAGEND (grün/gelb/rot bzw.
// Behördenzuordnung) und bleiben deshalb unverändert. Die Markenfarben der
// Suite (#0177b3 / #016192) übernehmen das, was im Original das Bibi-Grün
// (#1b6b45) war: Primäraktionen und Abschnittsüberschriften.
// ─────────────────────────────────────────────────────────────────────────────

/** Markenfarben der EasyFin-Suite. */
export const MARKE = '#0177b3';
export const MARKE_DUNKEL = '#016192';

/** Ampel der Finanzstärke-Einschätzung. */
export const AMPEL_CFG = {
  gruen: { label: '🟢 Solide', bg: '#dcfce7', fg: '#15803d' },
  gelb: { label: '🟡 Begrenzt', bg: 'var(--ef-ton-gelb)', fg: '#a16207' },
  rot: { label: '🔴 Schwach', bg: 'var(--ef-ton-rot)', fg: 'var(--ef-ton-text-rot)' },
  na: { label: '⚪ n. v.', bg: '#f1f5f9', fg: '#64748b' }
};

/** Behörden-Einfärbung der Regulierungs-Pills. */
export const REG_BEHOERDE_CFG = {
  EZB: { bg: '#e0e7ff', fg: '#3730a3' },
  BaFin: { bg: '#dbeafe', fg: 'var(--ef-ton-text-blau)' },
  Bundesbank: { bg: '#cffafe', fg: '#155e75' },
  AFS: { bg: '#f1f5f9', fg: '#475569' },
  EBA: { bg: '#ede9fe', fg: 'var(--ef-ton-text-lila)' },
  EU: { bg: 'var(--ef-ton-gelb)', fg: 'var(--ef-ton-text-gelb)' },
  Gesetzgeber: { bg: '#f3f4f6', fg: '#374151' },
  Rechtsprechung: { bg: '#ffe4e6', fg: '#9f1239' },
  BMF: { bg: '#e0f2fe', fg: '#075985' }
};

/** Rückfallfarbe für unbekannte Behörden. */
export const REG_BEHOERDE_FALLBACK = { bg: '#f1f5f9', fg: '#475569' };

/** Statuswerte des Regulierungskatalogs (Reihenfolge = Reihenfolge im Select). */
export const REG_STATUS_CFG = {
  in_kraft: { label: 'In Kraft', bg: '#dcfce7', fg: 'var(--ef-ton-text-gruen)' },
  kommend: { label: 'Kommend', bg: 'var(--ef-ton-gelb)', fg: 'var(--ef-ton-text-gelb)' },
  entwurf: { label: 'Entwurf', bg: '#f3f4f6', fg: '#4b5563' },
  empfehlung: { label: 'Empfehlung', bg: '#dbeafe', fg: 'var(--ef-ton-text-blau)' },
  auslaufend: { label: 'Auslaufend', bg: '#ffe4e6', fg: '#9f1239' },
  aufgehoben: { label: 'Aufgehoben', bg: '#e5e7eb', fg: '#6b7280' }
};

/** Betroffene Kreditarten. */
export const REG_BETRIFFT_LABEL = {
  baufi: 'Baufi',
  ratenkredit: 'Ratenkredit',
  gewerbe: 'Gewerbe',
  alle: 'Alle Kreditarten'
};

/** Farbe je Abdeckungsstatus im Reverse-Engineering-Katalog. */
export const REVERSE_STATUS_FARBE = {
  beobachtet: '#16a34a',
  wiki: '#2196F3',
  luecke: '#dc2626'
};

/**
 * Bank-Kategorie → Supergruppe (bestimmt den Partner-Typ der Finanzstärke).
 * Nur die für die Analysen relevanten Zweige des Originals.
 * @param {string} kategorie
 * @returns {string}
 */
export function superGroup(kategorie) {
  if (kategorie === 'Versicherungen') return 'versicherungen';
  if (kategorie === 'Bausparkassen') return 'bausparkassen';
  if (kategorie === 'Investmentgesellschaften / KVG') return 'investment';
  if (kategorie === 'Immobilienpartner') return 'immobilien';
  if (kategorie === 'Strom & Gas') return 'energie';
  if (kategorie === 'Leasinggesellschaften') return 'leasing';
  if (kategorie === 'Förderinstitute' || kategorie === 'Förderbanken') return 'foerder';
  if (kategorie === 'Gewerbefinanzierer') return 'gewerbe';
  if (kategorie === 'Pools / Plattformen' || kategorie === 'Sonstige') return 'sonstige';

  return 'banken';
}

/**
 * Supergruppe → Partner-Typ-Beschriftung im Finanzstärke-Block.
 * Alles, was nicht ausdrücklich Versicherung/Bausparkasse/KVG ist, gilt als
 * Bank/Sparkasse (Original-Verhalten).
 * @param {string} gruppe
 * @returns {string}
 */
export function typLabelFromGroup(gruppe) {
  return (
    {
      banken: 'Bank/Sparkasse',
      versicherungen: 'Versicherung',
      bausparkassen: 'Bausparkasse',
      investment: 'Investmentgesellschaft/KVG',
      sonstige: 'Bank/Sparkasse'
    }[gruppe] || 'Bank/Sparkasse'
  );
}

/**
 * Partner-Typ einer Bank aus ihrer Kategorie ableiten.
 * @param {{kategorie?: string, category?: string}} bank
 * @returns {string}
 */
export function typFuerBank(bank) {
  return typLabelFromGroup(superGroup(bank?.kategorie ?? bank?.category ?? ''));
}

/** ISO-Datum → TT.MM.JJJJ; ohne Treffer bleibt der Rohwert stehen. */
export function regDatum(iso) {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);

  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

/**
 * EUR-Betrag mit deutschen Größenordnungen (Mrd./Mio./Tsd.).
 * Original: fmtEUR() — inklusive Komma statt Punkt.
 * @param {number|null|undefined} n
 * @returns {string}
 */
export function fmtEUR(n) {
  if (n == null || Number.isNaN(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(1).replace('.', ',')} Mrd. €`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',')} Mio. €`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(0)} Tsd. €`;

  return `${n.toLocaleString('de-DE')} €`;
}

/** Prozentwert mit einer Nachkommastelle (deutsches Komma). */
export function fmtProzent(v) {
  return v != null && !Number.isNaN(v) ? `${v.toFixed(1).replace('.', ',')} %` : '—';
}

/** Ganzzahl bzw. „—". */
export function fmtZahl(v) {
  return v != null && !Number.isNaN(v) ? String(v) : '—';
}

/**
 * Kennzahlen-Matrix des API-Blocks: [schlüssel, label, formatierer].
 * Reihenfolge und Beschriftungen 1:1 aus dem Original (BankFinanz).
 */
export const BILANZ_KENNZAHLEN = [
  ['bilanzsumme', 'Bilanzsumme', fmtEUR],
  ['eigenkapital', 'Eigenkapital', fmtEUR],
  ['ekQuote', 'EK-Quote', fmtProzent],
  ['jahresueberschuss', 'Jahresüberschuss', fmtEUR],
  ['zinsueberschuss', 'Zinsüberschuss', fmtEUR],
  ['provisionsueberschuss', 'Provisionsüberschuss', fmtEUR],
  ['cir', 'Cost-Income-Ratio', fmtProzent],
  ['kernkapitalquote', 'Kernkapitalquote', fmtProzent],
  ['kundenforderungen', 'Kundenforderungen', fmtEUR],
  ['kundeneinlagen', 'Kundeneinlagen', fmtEUR],
  ['mitarbeiter', 'Mitarbeiter', fmtZahl]
];

/**
 * Anzeigewert eines Freitextfelds (Original: _fmt).
 * true → 'ja', false → '', Array → kommagetrennt.
 */
export function anzeigeWert(v) {
  if (v === true) return 'ja';
  if (v === false) return '';
  if (Array.isArray(v)) return v.join(', ');

  return v === undefined || v === null ? '' : String(v);
}

/** Trendpfeil (Original: trendArrow). */
export function trendPfeil(t) {
  if (t === 'steigend') return '↑';
  if (t === 'fallend') return '↓';
  if (t === 'stabil') return '→';

  return '';
}

/**
 * Kurz-Finanzkennzahl für die Master-Tabelle (Original: _finkennz).
 * Versicherung → Solvency II, KVG → AuM, sonst CET1.
 * @param {object|null} fs Finanzstärke-Datensatz
 * @returns {string}
 */
export function finanzKennzahl(fs) {
  if (!fs) return '';
  const t = fs.typ || '';
  if (t.includes('Versicherung')) return fs.solvency2 ? `SII ${fs.solvency2} %` : '';
  if (t.includes('KVG') || t.includes('Investment')) return fs.aum ? `AuM ${fs.aum}` : '';

  return fs.cet1 ? `CET1 ${fs.cet1} %` : '';
}

/**
 * Kennzahlenliste für die Anzeige der manuellen Einschätzung — typgerecht.
 * Reihenfolge und Beschriftungen 1:1 aus dem Original (BankBilanz-Override).
 * @param {object} fs  Finanzstärke-Datensatz
 * @param {string} typ Partner-Typ
 * @returns {{label: string, val: any, trend?: string}[]}
 */
export function kennzahlenFuerTyp(fs, typ) {
  const t = typ || '';
  const istVers = t.includes('Versicherung');
  const istKvg = t.includes('KVG') || t.includes('Investment');
  const istBauspar = t.includes('Bauspar');

  if (istVers) {
    return [
      { label: 'Solvency-II-Quote (SCR)', val: fs.solvency2 ? `${fs.solvency2} %` : '' },
      { label: 'Eigenmittel', val: fs.eigenmittel },
      {
        label: 'Gebuchte Bruttobeiträge',
        val: fs.bruttobeitraege,
        trend: fs.bruttobeitraegeTrend
      },
      { label: 'Combined Ratio', val: fs.combinedRatio ? `${fs.combinedRatio} %` : '' },
      { label: 'Kapitalanlageergebnis', val: fs.kapitalanlage },
      { label: 'Externes Rating', val: fs.rating }
    ];
  }

  if (istKvg) {
    return [
      { label: 'Assets under Management', val: fs.aum },
      { label: 'Nettomittelflüsse', val: fs.nettomittel },
      { label: 'Eigenmittel (KAGB/IFR)', val: fs.eigenmittelKvg },
      { label: 'Ertragslage', val: fs.ertragslage },
      { label: 'Verwahrstelle', val: fs.verwahrstelle },
      { label: 'Externes Rating', val: fs.rating }
    ];
  }

  const liste = [
    { label: 'Bilanzsumme', val: fs.bilanzsumme, trend: fs.bilanzsummeTrend },
    { label: 'Kreditvolumen', val: fs.kreditvolumen },
    { label: 'Kundeneinlagen', val: fs.einlagen },
    { label: 'CET1-Quote', val: fs.cet1 ? `${fs.cet1} %` : '' },
    { label: 'Gesamtkapitalquote', val: fs.gesamtkapital ? `${fs.gesamtkapital} %` : '' },
    { label: 'Loan-to-Deposit', val: fs.ldr ? `${fs.ldr} %` : '' },
    { label: 'NPL-Quote', val: fs.npl ? `${fs.npl} %` : '' },
    { label: 'Cost-Income-Ratio', val: fs.cir ? `${fs.cir} %` : '' },
    { label: 'Eigenkapitalrendite', val: fs.ekrendite ? `${fs.ekrendite} %` : '' },
    { label: 'Externes Rating', val: fs.rating }
  ];
  if (istBauspar) {
    liste.push({ label: 'Zuteilungsmasse / Kollektiv', val: fs.zuteilungsmasse });
    liste.push({ label: 'Bauspar-Neugeschäft', val: fs.bausparNeu });
  }

  return liste;
}
