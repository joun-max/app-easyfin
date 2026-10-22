// ─────────────────────────────────────────────────────────────────────────────
// Antragsteller-Slots AT1–AT4 in der EP2-Struktur (Pro-Parität).
// Original: easybaufi-workflow.html — atNames/atP()/onATNameChange() Z. 2651,
// 2690–2701, atHatName()/at2HatName() Z. 26462–26463, entferneAT() Z. 26486–26506,
// firmaBeteiligterFreierATSlot() Z. 11475–11485, atColDaten() Z. 8948–8961.
//
// ENTSCHEIDUNG (dokumentierte Annahme, EP2-Haushaltsregel „genau 2 ATs = 1
// Haushalt", Memory haushalt-2at-regel-ep2):
//   AT1 = households[0].applicants.firstApplicant
//   AT2 = households[0].applicants.secondApplicant   (gemeinsamer Haushalt mit AT1)
//   AT3 = households[1].applicants.firstApplicant    (eigener Haushalt)
//   AT4 = households[2].applicants.firstApplicant    (eigener Haushalt)
// AT3/AT4 bekommen bewusst je einen EIGENEN Haushalt — sie entstehen nur über
// die Beteiligten-Übernahme mit Haushaltswahl „Eigener Haushalt".
// Pro-eigene Zusatzdaten (Firma, Aufenthalt, Voranschriften, Beteiligte) liegen
// unter proAnalyse.antragsteller.at<n>.* und damit außerhalb der EP2-Nutzlast.
// ─────────────────────────────────────────────────────────────────────────────
// Mit Endung: Assertions-Skripte laufen als reines Node-ESM ohne Bundler.
import { liesPfad } from '../../feldWerkzeuge.js';

export const SLOT_BASIS = {
  1: 'households.0.applicants.firstApplicant',
  2: 'households.0.applicants.secondApplicant',
  3: 'households.1.applicants.firstApplicant',
  4: 'households.2.applicants.firstApplicant'
};

export const SLOT_HAUSHALT = { 1: 0, 2: 0, 3: 1, 4: 2 };

export const ALLE_SLOTS = [1, 2, 3, 4];

// ── Zusatzhaushalte (Haushalt 2..n) ────────────────────────────────────────
// Martins Auftrag 30.07.: „ein weiterer Antragssteller Haushalt muss die
// komplette Antragssteller Ansicht 1 zu 1 nach unten hin erweitern, keine
// beschränkten angaben." Dafür wird der Pfadbau ADDITIV um einen
// Haushaltsindex erweitert — Default 0 liefert BYTE-GLEICH die Altpfade,
// eine Migration findet NICHT statt.
//
//   haushaltIndex 0 → households.0.applicants.first|secondApplicant   (AT1/AT2)
//                     proAnalyse.antragsteller.at<slot>               (unverändert)
//   haushaltIndex n → households.n.applicants.first|secondApplicant
//                     proAnalyse.antragsteller.hh<n>.at<slot>
//
// EP2-Haushaltsregel (Memory haushalt-2at-regel-ep2): je Haushalt gibt es
// GENAU zwei Antragsteller-Plätze — deshalb kennt ein Zusatzhaushalt nur die
// Slots 1 und 2. AT3/AT4 sind keine Slots eines Zusatzhaushalts, sondern
// selbst je ein eigener Haushalt.
export const MAX_AT_JE_HAUSHALT = 2;

/**
 * AT3/AT4-Trägerhaushalte behalten ihre ALTPFADE: sie erscheinen sowohl im
 * AT-Raster von Haushalt 1 (Slots 3/4) als auch in „Weitere Antragsteller-
 * Haushalte". Ohne diese Rückabbildung liefen die proAnalyse-Zusatzdaten
 * derselben Person auf zwei verschiedene Pfade (at3 vs. hh1.at1) — ein
 * gespaltener Datenstand. Der Marker sitzt AM Haushalt (proHerkunft), nicht
 * am Index, damit Löschen eines Haushalts die Zuordnung nicht zerschießt.
 */
export function altSlotDesHaushalts(daten, haushaltIndex, slot) {
  const hh = Number(haushaltIndex) || 0;
  if (hh === 0) return Number(slot);
  if (Number(slot) !== 1) return null;
  const marker = liesPfad(daten, `households.${hh}.proHerkunft`);
  if (marker === 'at3') return 3;
  if (marker === 'at4') return 4;

  return null;
}

export function slotBasis(slot, haushaltIndex = 0) {
  const hh = Number(haushaltIndex) || 0;
  if (hh === 0) return SLOT_BASIS[slot];

  return `households.${hh}.applicants.${Number(slot) === 2 ? 'secondApplicant' : 'firstApplicant'}`;
}

/**
 * proAnalyse-Basis einer Spalte. `daten` ist optional und wird nur gebraucht,
 * um AT3/AT4-Trägerhaushalte auf ihre Altpfade zurückzuführen.
 */
export function proBasis(slot, haushaltIndex = 0, daten = null) {
  const hh = Number(haushaltIndex) || 0;
  if (hh === 0) return `proAnalyse.antragsteller.at${slot}`;
  const alt = daten ? altSlotDesHaushalts(daten, hh, slot) : null;
  if (alt) return `proAnalyse.antragsteller.at${alt}`;

  return `proAnalyse.antragsteller.hh${hh}.at${slot}`;
}

export function proWert(daten, slot, rest, haushaltIndex = 0) {
  return liesPfad(daten, `${proBasis(slot, haushaltIndex, daten)}.${rest}`);
}

export function atVorname(daten, slot, haushaltIndex = 0) {
  return liesPfad(daten, `${slotBasis(slot, haushaltIndex)}.personData.person.firstName`) ?? '';
}

export function atNachname(daten, slot, haushaltIndex = 0) {
  return liesPfad(daten, `${slotBasis(slot, haushaltIndex)}.personData.person.lastName`) ?? '';
}

// atHatName(n): Slot ist belegt, sobald Vor- ODER Nachname gesetzt ist.
// Zusätzlich gilt ein Slot als belegt, sobald überhaupt ein Objekt existiert
// (der Anleger-Button legt {personData:{person:{}}} an) — nur so bleibt der
// „AT2 entfernen"-Weg des Originals reproduzierbar.
export function atHatName(daten, slot, haushaltIndex = 0) {
  return !!(
    String(atVorname(daten, slot, haushaltIndex)).trim() ||
    String(atNachname(daten, slot, haushaltIndex)).trim()
  );
}

export function atSlotBelegt(daten, slot, haushaltIndex = 0) {
  const obj = liesPfad(daten, slotBasis(slot, haushaltIndex));

  return !!(obj && typeof obj === 'object' && Object.keys(obj).length > 0);
}

export function at2HatName(daten) {
  return atHatName(daten, 2);
}

// atP(idx): Anzeigename mit den Fallbacks des Originals.
export function atAnzeigeName(daten, slot, haushaltIndex = 0) {
  const name =
    `${atVorname(daten, slot, haushaltIndex)} ${atNachname(daten, slot, haushaltIndex)}`.trim();
  if (name) return name;

  return atKurzLabel(slot, haushaltIndex);
}

export function atKurzLabel(slot, haushaltIndex = 0) {
  const hh = Number(haushaltIndex) || 0;
  if (hh > 0) return `Antragsteller ${slot} · Haushalt ${hh + 1}`;

  return slot === 1 ? 'Antragsteller 1' : `${slot}. Antragsteller`;
}

/**
 * Slot-Vergabe nach EP2-Haushaltsregel (firmaBeteiligterFreierATSlot):
 *   haushalt 'at1'   → nur Slot 2 (falls frei), sonst 0
 *   haushalt 'eigen' → nächster freier Slot 3 oder 4, sonst 0
 *   ohne Angabe      → nächster freier Slot 2–4
 * Belegt sind Slots mit Namen ODER mit einer bestehenden Beteiligten-Verknüpfung.
 */
export function freierAtSlot(daten, haushalt, belegteSlots = []) {
  const belegt = new Set(belegteSlots.filter(Boolean).map(Number));
  const frei = (n) => !belegt.has(n) && !atHatName(daten, n);

  if (haushalt === 'at1') return frei(2) ? 2 : 0;
  if (haushalt === 'eigen') {
    for (let n = 3; n <= 4; n += 1) if (frei(n)) return n;

    return 0;
  }
  for (let m = 2; m <= 4; m += 1) if (frei(m)) return m;

  return 0;
}

// Sammelt alle bereits vergebenen atSlots aus sämtlichen Beteiligten-Listen.
export function belegteBeteiligtenSlots(daten) {
  const slots = [];
  ALLE_SLOTS.forEach((s) => {
    const liste = proWert(daten, s, 'firma.beteiligte');
    if (Array.isArray(liste)) liste.forEach((b) => b?.atSlot && slots.push(Number(b.atSlot)));
  });

  return slots;
}

// atColDaten(): Vorbelegung einer neuen Spalte — AT1 'Herr', AT2 'Frau',
// bewusst KEINE Musterdaten. Telefon/E-Mail übernimmt nur AT1 aus dem Fall.
export function neueSpalteVorlage(slot, kontakt = {}) {
  // Kanonisches Vokabular (personKataloge.js): Klassik liest dieselben Pfade.
  const gender = slot === 1 ? 'HERR' : slot === 2 ? 'FRAU' : undefined;
  const person = {};
  if (gender) person.gender = gender;

  const vorlage = { personData: { person } };
  if (slot === 1 && (kontakt.telefon || kontakt.email)) {
    vorlage.contactInfo = {
      ...(kontakt.telefon
        ? { telephone: { phonePrefix: kontakt.vorwahl ?? '', phoneNumber: kontakt.telefon } }
        : {}),
      ...(kontakt.email ? { email: kontakt.email } : {})
    };
  }

  return vorlage;
}
