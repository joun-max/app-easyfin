// ─────────────────────────────────────────────────────────────────────────────
// kfz · Feldkatalog des Fahrzeugs.
//
// Die BESTEHENDEN Feldnamen aus src/pro/nativ/felderAnalyse.js (FAHRZEUG_FELDER:
// typ, marke, modell, baujahr, km, marktwert, finanziert) bleiben unverändert —
// Altbestände in applicantData.proAnalyse.fahrzeuge lesen und schreiben weiter
// wie bisher. Ergänzt wird ausschließlich ADDITIV.
//
// felderAnalyse.js wird bewusst NICHT verändert: FAHRZEUG_FELDER wird auch von
// VermoegensBilanz.jsx und BilanzVollausbau.jsx verwendet, eine Änderung dort
// würde in fremde Bereiche wirken.
// ─────────────────────────────────────────────────────────────────────────────
import { FAHRZEUG_FELDER } from '../../felderAnalyse';
import { KFZ_TYPEN, MARKTWERT_QUELLEN } from './kfzKonstanten';

/** Nur die additiven Felder — Dokumentation und Fremdnutzung (z. B. Prüfungen). */
export const FAHRZEUG_FELDER_ZUSATZ = [
  { pfad: 'hsnTsn', label: 'HSN / TSN', typ: 'text' },
  { pfad: 'erstzulassung', label: 'Erstzulassung', typ: 'datum' },
  { pfad: 'kennzeichen', label: 'Kennzeichen', typ: 'text' },
  { pfad: 'vin', label: 'Fahrgestellnummer (VIN)', typ: 'text' },
  { pfad: 'farbe', label: 'Farbe', typ: 'text' },
  { pfad: 'halter', label: 'Fahrzeughalter / Eigentümer', typ: 'text' },
  { pfad: 'kaufdatum', label: 'Kaufdatum', typ: 'datum' },
  { pfad: 'kaufpreis', label: 'Kaufpreis (damals)', typ: 'betrag' },
  { pfad: 'naechsteHu', label: 'Nächste HU / TÜV', typ: 'datum' },
  {
    pfad: 'marktwertQuelle',
    label: 'Bewertungsquelle',
    typ: 'select',
    optionen: MARKTWERT_QUELLEN
  }
];

/**
 * Vollständiger Katalog (Bestand + additiv). Für PositionsListe-Verwender, die
 * das Fahrzeug generisch statt über FahrzeugEditor erfassen wollen.
 * `wertindikation` ist ein Objektfeld und deshalb nicht im Katalog — es wird
 * ausschließlich vom Wertindikations-Lauf geschrieben.
 */
export const FAHRZEUG_FELDER_VOLL = [...FAHRZEUG_FELDER, ...FAHRZEUG_FELDER_ZUSATZ];

/** Vorbelegung eines neu angelegten Fahrzeugs. */
export const FAHRZEUG_VORLAGE = { typ: KFZ_TYPEN[0].wert };

/**
 * Form des Objekts `fahrzeug.wertindikation` (nur vom Server befüllt):
 *   { wert, spanneVon, spanneBis, konfidenz, begruendung, stand }
 * `stand` ist der ISO-Zeitpunkt der Indikation, `konfidenz` ∈ hoch|mittel|niedrig.
 */
export const WERTINDIKATION_SCHLUESSEL = [
  'wert',
  'spanneVon',
  'spanneBis',
  'konfidenz',
  'begruendung',
  'stand'
];
