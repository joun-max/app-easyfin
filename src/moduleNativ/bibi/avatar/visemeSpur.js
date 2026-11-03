// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Aussprache-Ersetzungen + Viseme-Spur.
//
// Portiert aus easyhypo/pages/api/bibi-avatar/speak.ts (Logik 1:1, Typen
// entfernt). Liegt bewusst im Modul statt in der Route: so ist die Zuordnung
// Zeichen → Mundform prüfbar, ohne die API-Route zu laden.
//
// Reines JS ohne Netz- oder DB-Zugriff — darf auch clientseitig importiert
// werden, wird aktuell aber nur von /api/bibi/speak gebraucht.
// ─────────────────────────────────────────────────────────────────────────────

/** Höchstlänge des vertonten Texts (Kostenbremse, Wert aus dem Original). */
export const MAX_TEXT = 2000;

/**
 * Wörter, die die Stimme sonst falsch liest. „Kredithaus24" wird als Ziffer
 * verschluckt, deshalb ausgeschrieben vorgeben (Lektion aus dem Bibi-Video).
 * Reihenfolge ist bindend.
 */
export const AUSSPRACHE = [
  [/Kredithaus\s?24/gi, 'Kredithaus vierundzwanzig'],
  [/EasyFin\s?24/gi, 'EasyFin vierundzwanzig'],
  [/Hausbank\s?24/gi, 'Hausbank vierundzwanzig'],
  [/\bEP2\b/g, 'E P zwei'],
  [/\bPSD2\b/g, 'P S D zwei']
];

/**
 * Text für die Sprachausgabe vorbereiten: Aussprache-Ersetzungen anwenden und
 * auf MAX_TEXT kürzen (Kürzen NACH dem Ersetzen wie im Original).
 * @param {string} eingabe
 * @returns {string}
 */
export function aussprache(eingabe) {
  const roh = String(eingabe ?? '').slice(0, MAX_TEXT);

  return AUSSPRACHE.reduce((s, [re, rep]) => s.replace(re, rep), roh);
}

/**
 * Mundformen: X = geschlossen/Pause, M = Lippen zu, A = weit offen,
 * E = breit, O = gerundet, F = Zähne auf Lippe, C = halb offen.
 *
 * Die Reihenfolge der Prüfungen ist bindend (Vokale vor Konsonanten) —
 * sonst würde z. B. „e" als Konsonant durchgehen.
 *
 * @param {string} ch einzelnes Zeichen
 * @returns {'A'|'E'|'O'|'M'|'F'|'C'|'X'}
 */
export function viseme(ch) {
  const c = String(ch).toLowerCase();
  if (/[aä]/.test(c)) return 'A';
  if (/[eiy]/.test(c)) return 'E';
  if (/[ouöü]/.test(c)) return 'O';
  if (/[mbp]/.test(c)) return 'M';
  if (/[fvw]/.test(c)) return 'F';
  if (/[a-zß]/.test(c)) return 'C';

  return 'X'; // Leerzeichen, Satzzeichen, Ziffern
}

/**
 * Zeichen-Zeitmarken zu Viseme-Blöcken zusammenfassen (gleiche Form = ein
 * Block: last.end wird auf das aktuelle Zeichenende gezogen).
 *
 * @param {{characters?: string[], character_start_times_seconds?: number[], character_end_times_seconds?: number[]}} al
 * @returns {Array<{t: number, end: number, v: string}>} Sekunden ab Audiostart
 */
export function toVisemes(al) {
  const chars = al?.characters ?? [];
  const starts = al?.character_start_times_seconds ?? [];
  const ends = al?.character_end_times_seconds ?? [];
  const out = [];

  for (let i = 0; i < chars.length; i++) {
    const v = viseme(chars[i]);
    const t = starts[i] ?? 0;
    const end = ends[i] ?? t;
    const last = out[out.length - 1];
    if (last && last.v === v) last.end = end;
    else out.push({ t, end, v });
  }

  return out;
}
