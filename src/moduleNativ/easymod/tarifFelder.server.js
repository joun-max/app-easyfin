// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — serverseitige Feldbereinigung der Tarifsätze.
//
// Gegenstück zu normalisiereTarif() aus ./formatierung, aber mit anderer
// Aufgabe: die Client-Fassung füllt Defaults für die ANZEIGE, diese Fassung
// entscheidet, was in die DATENBANK darf. Alles, was nicht im Feldkatalog
// (FELD_DEFS) steht, wird verworfen — damit kann über POST/PUT nichts Fremdes
// ins Dokument geraten, insbesondere kein orgId- oder _id-Feld.
//
// Liegt bewusst im Modulordner und nicht in der API-Route: Next-API-Dateien
// sollen nur `default` (und `config`) exportieren, sonst ist der zusätzliche
// Export je nach Next-Version ein Build-Fehler.
// ─────────────────────────────────────────────────────────────────────────────
import { FELD_DEFS } from './konstanten';

/** Feldkatalog als Nachschlagewerk (id → Definition). */
const KATALOG = new Map(FELD_DEFS.map((def) => [def.id, def]));

/** Obergrenze für Freitextfelder (notes, documentChecklist, subsidyInfo …). */
const MAX_TEXT = 4000;
/** Obergrenze für Mehrfachauswahl (allowedMeasures hat 12 Werte). */
const MAX_MEHRFACH = 32;

/** Zahl aus beliebiger Eingabe — Spiegel von parseNumeric() im Modul. */
function zahl(value) {
  if (value === '' || value == null) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const n = String(value).replace(/\./g, '').replace(',', '.');
  const p = parseFloat(n);

  return Number.isFinite(p) ? p : 0;
}

/**
 * Reduziert eine Eingabe auf den Feldkatalog und erzwingt die Typkonventionen
 * des Originals (Zahlen als Number, Wahrheitswerte als String 'true'/'false',
 * Mehrfachauswahl als String-Array).
 */
export function bereinigeTarif(eingabe) {
  const roh = eingabe && typeof eingabe === 'object' ? eingabe : {};
  const out = {};
  for (const [id, def] of KATALOG) {
    const wert = roh[id];
    if (def.type === 'number') {
      out[id] = zahl(wert);
    } else if (def.type === 'multicheck') {
      out[id] = Array.isArray(wert) ? wert.map((v) => String(v)).slice(0, MAX_MEHRFACH) : [];
    } else {
      out[id] = (wert == null ? '' : String(wert)).slice(0, MAX_TEXT);
    }
  }

  return out;
}

/** Mongo-Dokument → Oberflächenformat (id statt _id, keine Mongo-Interna). */
export function alsTarif(doc) {
  const out = {};
  for (const id of KATALOG.keys()) out[id] = doc[id];
  out.id = String(doc._id);

  return out;
}
