// ─────────────────────────────────────────────────────────────────────────────
// Gemeinsame Bausteine der XFA-Vordrucke (OSPlus/Sparkassen) im Register
// bankformulare/xfaFormulare.js.
//
// Zahlen in XFA-Datenknoten: Felder mit `numericEdit` lesen den KANONISCHEN
// Wert (Dezimalpunkt, keine Tausender — so steht auch `0.00000000` im Export);
// die deutsche Anzeige macht das Feldbild (`num(de){…}`). Felder mit
// `dateTimeEdit` lesen ISO-Datum (JJJJ-MM-TT). Nur reine Textfelder bekommen
// deutsch formatierte Zahlen.
// ─────────────────────────────────────────────────────────────────────────────
import { NASPA_ZU_LEEREN } from '../../naspaFormular';

/**
 * Personen-, Archiv- und Sitzungsdaten des OSPlus-Ursprungsexports (Berater,
 * Legitimationsprüfer, Kunden-/Personennummer, Geschäftszeichen, Ort/Datum,
 * Beraterfoto, Faksimile-Unterschrift …). Die Institutsdaten der Sparkasse
 * bleiben stehen — es ist ihr Vordruck.
 */
export const OSPLUS_ZU_LEEREN = [
  ...NASPA_ZU_LEEREN,
  'KUNDENNUMMER',
  'PERSONENNR',
  'DATUM',
  'STAND',
  'FOTO',
  'FAKSIMILE',
  'OESTR',
  'OEKBPLZORT',
  'KONTOINHABER',
  'NAMEADRGEBDATORT',
  'EPNACHNAME'
];

export const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

const zahlOderNull = (v) => {
  if (v === '' || v === undefined || v === null || typeof v === 'boolean') return null;
  const n = Number(String(v).replace(',', '.'));

  return Number.isFinite(n) ? n : null;
};

/** Kanonischer Zahlwert für numericEdit-Felder ('' bei leer/0). */
export function num(v, stellen = 2) {
  const n = zahlOderNull(v);
  if (n === null || n === 0) return '';

  return n.toFixed(stellen);
}

/** Wie num(), aber 0 bleibt als 0 stehen (z. B. Leerstand: Miete 0,00). */
export function numMitNull(v, stellen = 2) {
  const n = zahlOderNull(v);

  return n === null ? '' : n.toFixed(stellen);
}

/** Euro → T€ als kanonischer Zahlwert (numericEdit-Felder „in T€"). */
export const teurNum = (v) => {
  const n = zahlOderNull(v);

  return n === null || n === 0 ? '' : (n / 1000).toFixed(2);
};

/** Deutsch formatierte Zahl für TEXTfelder ('' bei leer/0). */
export function de(v, stellen = 2, tausender = true) {
  const n = zahlOderNull(v);
  if (n === null || n === 0) return '';

  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: stellen,
    maximumFractionDigits: stellen,
    useGrouping: tausender
  }).format(n);
}

/** Fläche/Zinssatz für Textfelder: bis zu 2 Nachkommastellen, ohne Nullen. */
export function deKurz(v) {
  const n = zahlOderNull(v);
  if (n === null || n === 0) return '';

  return String(Math.round(n * 100) / 100).replace('.', ',');
}

/** Euro → T€ für Textfelder, eine Nachkommastelle ('312,0'). */
export const teurDe = (v) => {
  const n = zahlOderNull(v);

  return n === null || n === 0 ? '' : de(n / 1000, 1);
};

/** 'TT.MM.JJJJ' (oder ISO) → 'JJJJ-MM-TT' für dateTimeEdit-Felder. */
export function isoDatum(v) {
  const s = txt(v);
  const de1 = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (de1) return `${de1[3]}-${de1[2].padStart(2, '0')}-${de1[1].padStart(2, '0')}`;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);

  return iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : '';
}

/** Antragsteller als „Nachname, Vorname / Nachname, Vorname". */
export function antragstellerNamen(fall) {
  return [fall?.at1?.name, fall?.at2?.name].filter(Boolean).join(' / ');
}

/**
 * Kürzel der DSV-Fußnote „Immobilienart" (ETW, EFH, MFH n, WGH, BG, GS, GO,
 * SPO). Nur eindeutige Objektarten werden übersetzt; alles andere bleibt leer
 * (→ Lücke). Doppelhaushälfte und Reihenhaus sind Einfamilienhäuser in anderer
 * Bauweise und laufen deshalb als EFH. Beim MFH gehört laut Fußnote die Anzahl
 * der Wohneinheiten dazu — sie kommt nur, wenn Einheiten erfasst sind.
 */
export function immobilienartKuerzel(objekt) {
  const art = txt(objekt?.art).toLowerCase();
  if (!art) return '';
  if (/eigentumswohnung|^etw$/.test(art)) return 'ETW';
  if (/einfamilien|doppelhaus|reihenhaus|^efh$/.test(art)) return 'EFH';
  if (/wohn[\s_-]*(und|&)?[\s_-]*gesch(ä|ae)ftshaus|^wgh$/.test(art)) return 'WGH';
  if (/mehrfamilien|^mfh$/.test(art)) {
    const einheiten = Array.isArray(objekt?.einheiten) ? objekt.einheiten : [];
    const wohnungen = einheiten.filter((e) => e?.wohnung && !e?.ausGesamtmiete).length;

    return wohnungen ? `MFH ${wohnungen}` : 'MFH';
  }
  if (/b(ü|ue)rogeb(ä|ae)ude/.test(art)) return 'BG';
  if (/grundst(ü|ue)ck|bauland/.test(art)) return 'GS';

  return '';
}

/** Teilt eine Liste in Blätter zu je `groesse` Zeilen (mindestens ein Blatt). */
export function inBlaetter(liste, groesse) {
  const blaetter = [];
  for (let i = 0; i < liste.length; i += groesse) blaetter.push(liste.slice(i, i + groesse));

  return blaetter.length ? blaetter : [[]];
}
