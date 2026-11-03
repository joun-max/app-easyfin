// ─────────────────────────────────────────────────────────────────────────────
// kfz · Stammdaten des Kfz-Moduls (Port aus easybaufi-workflow.html Z. 15154 ff.:
// KFZ_TYPEN, MARKEN, KFZ_MW_Q).
//
// ── ABWEICHUNG ZUM ORIGINAL (bewusst, Vorgabe Martin) ───────────────────────
// Das Original bot als Bewertungsquelle „Schwacke-Liste" und „DAT-Bewertung" an.
// Beide sind kostenpflichtige Lizenzprodukte. Vorgabe wörtlich:
//   „das kfz tool … hier machen wir eine Wertermittlung des Fahrzeugs durch KI
//    nicht schwacke kostet zu viel"
// Deshalb entfallen schwacke und dat ERSATZLOS aus der Auswahl; Standardquelle
// ist die KI-Wertindikation. Ein Altbestand mit marktwertQuelle 'schwacke'/'dat'
// wird in der Anzeige weiterhin lesbar dargestellt (siehe quelleLabel()), aber
// nicht mehr zur Neuauswahl angeboten.
// ─────────────────────────────────────────────────────────────────────────────

/** Hausfarbe der Suite. */
export const BLAU = '#0177b3';

/** Fahrzeugtypen inkl. Icon — 1:1 aus KFZ_TYPEN des Originals. */
export const KFZ_TYPEN = [
  { wert: 'pkw', label: 'PKW', icon: '🚗' },
  { wert: 'suv', label: 'SUV / Kombi', icon: '🚙' },
  { wert: 'transpo', label: 'Transporter', icon: '🚐' },
  { wert: 'lkw', label: 'LKW', icon: '🚛' },
  { wert: 'motorrad', label: 'Motorrad', icon: '🏍' },
  { wert: 'wohnmob', label: 'Wohnmobil', icon: '🚌' },
  { wert: 'boot', label: 'Boot', icon: '⛵' },
  { wert: 'sonstig', label: 'Sonstiges', icon: '🚜' }
];

/** Marken-Vorschlagsliste des Originals (datalist, keine Pflichtauswahl). */
export const MARKEN = [
  'Audi',
  'BMW',
  'Mercedes-Benz',
  'VW',
  'Ford',
  'Toyota',
  'Hyundai',
  'Kia',
  'Seat',
  'Skoda',
  'Opel',
  'Peugeot',
  'Renault',
  'Fiat',
  'Volvo',
  'Porsche',
  'Land Rover',
  'Tesla',
  'Dacia',
  'MINI',
  'Alfa Romeo',
  'Mazda',
  'Honda',
  'Nissan',
  'Suzuki'
];

/** Bewertungsquellen OHNE Schwacke/DAT (s. Kopfkommentar). */
export const MARKTWERT_QUELLEN = [
  { wert: 'ki_indikation', label: 'KI-Wertindikation (Opus) — kein Gutachten' },
  { wert: 'haendler', label: 'Händlerschätzung' },
  { wert: 'gutachten', label: 'Gutachten (Sachverständiger)' },
  { wert: 'kaufpreis', label: 'Kaufpreis (Kaufvertrag)' },
  { wert: 'manuell', label: 'Manuelle Schätzung' }
];

/** Vorbelegung eines neu angelegten Fahrzeugs. */
export const MARKTWERT_QUELLE_STANDARD = 'ki_indikation';

/**
 * Nur für die KI-Anfrage, NICHT persistiert: grobe Zustandsangabe. Sie
 * verbessert die Indikation spürbar, ist aber eine Einschätzung des Vermittlers
 * und gehört damit nicht als Tatsache in die Akte.
 */
export const ZUSTAENDE = [
  { wert: '', label: 'ohne Angabe' },
  { wert: 'sehr gut', label: 'sehr gut (scheckheftgepflegt, unfallfrei)' },
  { wert: 'gut', label: 'gut (altersübliche Gebrauchsspuren)' },
  { wert: 'befriedigend', label: 'befriedigend (sichtbare Mängel)' },
  { wert: 'reparaturbeduerftig', label: 'reparaturbedürftig / Unfallschaden' }
];

/** Altwerte aus dem Original bleiben lesbar, auch wenn sie nicht mehr wählbar sind. */
const QUELLE_ALT_LABEL = {
  schwacke: 'Schwacke-Liste (Altbestand)',
  dat: 'DAT-Bewertung (Altbestand)',
  ki: 'KI-Indikation (Altbestand)'
};

export function quelleLabel(wert) {
  if (!wert) return '';

  return (
    MARKTWERT_QUELLEN.find((q) => q.wert === wert)?.label ?? QUELLE_ALT_LABEL[wert] ?? String(wert)
  );
}

export function typIcon(wert) {
  return KFZ_TYPEN.find((t) => t.wert === wert)?.icon ?? '🚗';
}

export function typLabel(wert) {
  return KFZ_TYPEN.find((t) => t.wert === wert)?.label ?? '';
}

export const KONFIDENZ_FARBEN = {
  hoch: { bg: '#dcfce7', text: 'var(--ef-ton-text-gruen)', rand: '#86efac' },
  mittel: { bg: 'var(--ef-ton-gelb)', text: 'var(--ef-ton-text-gelb)', rand: '#fcd34d' },
  niedrig: { bg: 'var(--ef-ton-rot)', text: 'var(--ef-ton-text-rot)', rand: '#fca5a5' }
};

export function euroF(wert) {
  const zahl = Number(wert);
  if (!Number.isFinite(zahl) || zahl === 0) return '–';

  return `${zahl.toLocaleString('de-DE', { maximumFractionDigits: 0 })} €`;
}

/**
 * Erstzulassung (TT.MM.JJJJ oder ISO) → vierstelliges Baujahr.
 * Bewusst konservativ: nur wenn eindeutig eine plausible Jahreszahl (1900–2100)
 * ableitbar ist, sonst null. Es wird nichts geraten.
 */
export function baujahrAusErstzulassung(text) {
  const treffer = String(text ?? '').match(/(19|20)\d{2}/);
  if (!treffer) return null;
  const jahr = Number(treffer[0]);

  return jahr >= 1900 && jahr <= 2100 ? jahr : null;
}

/**
 * Deutsches Datum (TT.MM.JJJJ) → ISO (JJJJ-MM-TT) für <input type="date">.
 * Liefert '' zurück, wenn nichts Eindeutiges erkennbar ist.
 */
export function datumIso(text) {
  const roh = String(text ?? '').trim();
  if (!roh) return '';
  const iso = roh.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const de = roh.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})/);
  if (de) return `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;

  return '';
}

/** Abweichung Indikation ↔ erfasster Marktwert in Prozent (0 wenn nicht berechenbar). */
export function abweichungProzent(indikation, erfasst) {
  const a = Number(indikation);
  const b = Number(erfasst);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0) return 0;

  return Math.abs(a - b) / b;
}
