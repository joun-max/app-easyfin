// ─────────────────────────────────────────────────────────────────────────────
// Lernregeln des Bibi-Fallchats — REINE LOGIK (kein React, kein mongoose, alias-frei).
//
// Martin 14.09.2026: „wenn eine Frage als unnötig oder dumm markiert wird muss
// bibi daraus lernen und nicht mehr solche dummen fragen stellen."
//
// Eine Regel sagt: „Feld X (Muster ohne Haushalts-/AT-Index) NICHT fragen, wenn
// der Antragsteller die Beschäftigungsart Y hat" (Y leer = nie fragen). Sie
// entsteht deterministisch aus dem gerade gefragten Feld und dem Datensatz —
// KEIN KI-Aufruf, keine Interpretation. Gespeichert wird sie mandantenscharf
// (BibiFrageRegel, organizationId), nicht firmenweit: eine als „dumm" markierte
// Frage ist eine Arbeitsweise dieses Vermittlers, kein Bankfaktum (dieselbe
// Schranke wie die Lern-Prüfliste des Bibi-Chats, chatLernenLogik.js).
//
// Erkennung der Markierung im Freitext (istUnnoetigMarkierung): Vermittler
// schreiben die Kritik in das Antwortfeld („Unnötige Frage…"), statt einen
// Knopf zu suchen — beides führt zur Regel.
// ─────────────────────────────────────────────────────────────────────────────

/** Wörter, an denen Bibi eine Frage als unnötig/unsinnig erkennt. */
const UNNOETIG_MARKER = [
  'unnötig',
  'unnoetig',
  'dumm',
  'unsinn',
  'quatsch',
  'macht keinen sinn',
  'macht kein sinn',
  'kein sinn',
  'keinen sinn',
  'irrelevant',
  'überflüssig',
  'ueberfluessig',
  'nicht relevant',
  'nicht anwendbar',
  'gegenstandslos',
  'falsche frage'
];

/** Trifft die Antwort des Vermittlers eine Frage als unnötig? */
export function istUnnoetigMarkierung(text) {
  const klein = String(text ?? '')
    .toLowerCase()
    .trim();
  if (!klein) return false;

  return UNNOETIG_MARKER.some((m) => klein.includes(m));
}

/**
 * Feldmuster: Pfad ohne Haushalts-Index und AT-Slot, damit eine Regel für
 * AT1 in Haushalt 1 auch AT2 in Haushalt 3 trifft.
 *   households.2.applicants.secondApplicant.financialData.x
 *     → antragsteller.financialData.x
 */
export function feldMuster(pfad) {
  return String(pfad ?? '')
    .replace(/^households\.\d+\.applicants\.(firstApplicant|secondApplicant)\./, 'antragsteller.')
    .replace(/^proAnalyse\.antragsteller\.(hh\d+\.)?at\d+\./, 'proAnalyse.antragsteller.at.');
}

/**
 * Muster einer Wissensfrage des Bankchecks (S7, 25.09.2026): Sie hat kein Feld,
 * sondern ein EP2-Kriterium der Bank → `wissen:<kriterium>`. Als „unnötig"
 * markiert, fällt das Kriterium bei allen Banken aus der Fragenliste.
 */
export function wissenMuster(kriterium) {
  const k = String(kriterium ?? '').trim();

  return k ? `wissen:${k}` : '';
}

/**
 * Muster einer Katalog-Fallfrage (Martin 01.10.2026, bankKatalogFragen.js):
 * „Ist DIESER Fall von <EP2-Kriterium> betroffen?" → `katalog:<kriterium>`.
 * Als „unnötig" markiert, fragt Bibi das Kriterium bei keiner Bank mehr.
 */
export function katalogMuster(kriterium) {
  const k = String(kriterium ?? '').trim();

  return k ? `katalog:${k}` : '';
}

/** Muster einer Frage — Feldfrage über den Pfad, Wissens-/Katalogfrage über das Kriterium. */
export function frageMuster(feld) {
  if (feld?.art === 'wissen') return wissenMuster(feld?.kriterium);
  if (feld?.art === 'fall') return katalogMuster(feld?.kriterium);

  return feldMuster(feld?.pfad);
}

/** Antragsteller-Präfix eines Pfads (leer bei Objekt-/Vorhabenfeldern). */
export function antragstellerBasis(pfad) {
  const m = /^(households\.\d+\.applicants\.(?:firstApplicant|secondApplicant))\./.exec(
    String(pfad ?? '')
  );

  return m ? m[1] : '';
}

function liesPfadRoh(objekt, pfad) {
  if (!objekt || !pfad) return undefined;

  return pfad.split('.').reduce((akt, teil) => (akt == null ? undefined : akt[teil]), objekt);
}

/** Beschäftigungsart des Antragstellers, zu dem das Feld gehört ('' bei Objektfeldern). */
export function beschaeftigungZuPfad(daten, pfad) {
  const basis = antragstellerBasis(pfad);
  if (!basis) return '';

  return String(liesPfadRoh(daten, `${basis}.financialData.occupation.@type`) ?? '').toUpperCase();
}

/**
 * Regel aus dem gerade gefragten Feld ableiten.
 *
 * @param {{pfad?:string,label:string,art?:string,kriterium?:string}} feld
 * @param {object} daten applicantData
 * @param {{grund?:string, fallnummer?:string}} [extra]
 * @returns {{feldMuster:string, label:string, beschaeftigung:string, grund:string, fallnummer:string}}
 */
export function regelAusFeld(feld, daten, extra = {}) {
  return {
    feldMuster: frageMuster(feld),
    label: String(feld?.label ?? feld?.kriterium ?? feld?.pfad ?? ''),
    beschaeftigung: beschaeftigungZuPfad(daten, feld?.pfad),
    grund: String(extra.grund ?? '').slice(0, 400),
    fallnummer: String(extra.fallnummer ?? '')
  };
}

/**
 * Passt eine gespeicherte Regel auf dieses Feld in diesem Datensatz?
 * Regel ohne Beschäftigung = Feld generell nicht fragen.
 */
export function regelPasst(regel, feld, daten) {
  if (!regel || regel.aktiv === false) return false;
  if (String(regel.feldMuster ?? '') !== frageMuster(feld)) return false;
  const bedingung = String(regel.beschaeftigung ?? '').toUpperCase();
  if (!bedingung) return true;

  return beschaeftigungZuPfad(daten, feld?.pfad) === bedingung;
}

/** Felder herausfiltern, die eine aktive Regel ausschließt. */
export function ohneUnnoetige(felder, regeln, daten) {
  const liste = Array.isArray(regeln) ? regeln : [];
  if (!liste.length) return felder;

  return felder.filter((f) => !liste.some((r) => regelPasst(r, f, daten)));
}

/** Kurztext der Regel — für Chat-Bestätigung und Prompt („Gelernte Ausschlüsse"). */
export function regelText(regel) {
  const wann = regel?.beschaeftigung
    ? ` bei Beschäftigungsart ${regel.beschaeftigung}`
    : ' (grundsätzlich)';

  return `„${regel?.label ?? regel?.feldMuster}" nicht mehr fragen${wann}`;
}
