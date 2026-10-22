// ─────────────────────────────────────────────────────────────────────────────
// Antragsteller-Vollfelder für EasyBaufi Pro nativ.
// Feld-REIHENFOLGE exakt wie in der easyhypo-Pro-Akte (Martins Referenz-
// Screenshot 29.07.): Anrede → Name → Telefon → E-Mail → Geburtsdaten →
// Anschrift → Wohnhaft seit → Familienstand/Gütertrennung → Staatsange-
// hörigkeit → Steuer-ID → Zusatzangaben (PEP, Beschäftigung, Einkommen) →
// Legitimation. Pfade = EP2-Struktur der applications-Collection; Enum-
// Rohwerte DB-verifiziert (u. a. noOfSalriesPerYear als WORT 'ZWOELF').
// ─────────────────────────────────────────────────────────────────────────────

// Anrede/Familienstand: EIN Vokabular mit Klassik (personKataloge.js) —
// vorher schrieb Pro 'MALE'/'SINGLE' etc. auf dieselben Pfade, auf denen
// Klassik 'HERR'/'LEDIG' erwartet (Matching-Auftrag Martin 31.07.2026).
// Die Konstanten bleiben hier re-exportiert, Bestandsimporte laufen weiter.
import {
  ANREDE_OPTIONEN,
  FAMILIENSTAND_OPTIONEN,
  anredeKanon,
  familienstandKanon
} from '@/utils/personKataloge';
// JSX-freier Datenkatalog (LoanAppEnums re-exportiert ihn) — hält diese Datei
// frei von React-Abhängigkeiten.
import { NoOfSalariesPerYearEnum } from '@/utils/loanAppKataloge';

export { ANREDE_OPTIONEN, FAMILIENSTAND_OPTIONEN };

export const NATIONALITAET_OPTIONEN = [
  { wert: 'DE', label: 'Deutschland' },
  { wert: 'AT', label: 'Österreich' },
  { wert: 'CH', label: 'Schweiz' }
];

// PEP-Angabe (Geldwäscheprävention) — Werte analog easyhypo-PEP-Feld.
export const PEP_OPTIONEN = [
  { wert: 'KEIN_BEZUG', label: 'Kein Bezug zu PEP' },
  { wert: 'ANTRAGSTELLER_IST_PEP', label: 'Antragsteller ist PEP' },
  { wert: 'NAHESTEHENDE_PERSON_IST_PEP', label: 'Nahestehende Person ist PEP' }
];

export const BESCHAEFTIGUNG_OPTIONEN = [
  { wert: 'ANGESTELLTER', label: 'Angestellte/r' },
  { wert: 'ARBEITER', label: 'Arbeiter/in' },
  { wert: 'BEAMTER', label: 'Beamte/r' },
  { wert: 'SELBSTSTAENDIGER', label: 'Selbstständige/r' },
  { wert: 'FREIBERUFLER', label: 'Freiberufler/in' },
  { wert: 'RENTNER', label: 'Rentner/in' },
  { wert: 'HAUSFRAU', label: 'Hausfrau/-mann' },
  { wert: 'ARBEITSLOSER', label: 'arbeitslos' },
  { wert: 'STUDENT', label: 'Student/in' },
  { wert: 'AUSZUBILDENDER', label: 'Auszubildende/r' },
  // Erweiterung Paritäts-Bauwelle 1: schaltet Mini-/Midijob-Plausibilisierung,
  // Beamten-/Soldaten-Familienzuschlag und den ÖD-Hinweis der Kalkulatoren frei.
  { wert: 'SOLDAT', label: 'Soldat/in' },
  { wert: 'OEFFENTLICHER_DIENST', label: 'Öffentlicher Dienst (Tarif)' },
  { wert: 'MINIJOB', label: 'Minijob (≤556 €)' },
  { wert: 'MIDIJOB', label: 'Midijob (Übergangsbereich)' },
  { wert: 'ELTERNZEIT', label: 'Elternzeit' }
];

export const BRANCHE_OPTIONEN = [
  { wert: 'HANDEL', label: 'Handel' },
  { wert: 'GESUNDHEIT', label: 'Gesundheit' },
  { wert: 'IT', label: 'IT' },
  { wert: 'BAU', label: 'Bau' },
  { wert: 'OEFFENTLICHER_DIENST', label: 'Öffentlicher Dienst' },
  { wert: 'INDUSTRIE', label: 'Industrie' },
  { wert: 'DIENSTLEISTUNG', label: 'Dienstleistung' },
  { wert: 'IMMOBILIEN', label: 'Immobilien' },
  { wert: 'FINANZEN', label: 'Finanzen' },
  { wert: 'BILDUNG', label: 'Bildung' }
];

// Gehälter pro Jahr — Werteliste AUS DEM ENUM erzeugt, damit Pro und Klassik
// dieselben Stufen anbieten (Paritätswelle 03.08.). Vorher fehlten in Pro die
// Halbstufen 12,5 / 13,5 / 14,5 und es stand ein 'SECHZEHN' in der Liste, das
// NoOfSalariesPerYearEnum (src/utils/loanAppKataloge.js:404-412) gar nicht
// kennt — EP2 hätte den Wert abgelehnt. Klassik führt genau diese sieben
// Stufen (Applicant1.jsx:1153-1159). Datenpfad unverändert.
const GEHAELTER_LABEL = {
  ZWOELF: '12',
  ZWOELF_EINHALB: '12,5',
  DREIZEHN: '13',
  DREIZEHN_EINHALB: '13,5',
  VIERZEHN: '14',
  VIERZEHN_EINHALB: '14,5',
  FUENFZEHN: '15'
};

export const GEHAELTER_OPTIONEN = Object.keys(NoOfSalariesPerYearEnum).map((wert) => ({
  wert,
  label: `${GEHAELTER_LABEL[wert] ?? wert} Gehälter`
}));

// Beschäftigungsarten MIT Arbeitgeber — nur dort gibt es Probezeit und
// „Gehälter pro Jahr". Bei Selbstständigen/Freiberuflern, Rentnern usw. sind
// beide Angaben gegenstandslos (Martin 14.09.2026: „die Abfrage der Probezeit
// und Gehälter pro Jahr macht bei der Rechtsform Freiberufler keinen Sinn").
// Vollständigkeitsanalyse, Bibi-Fallchat und Antragstellerspalte lesen ALLE
// dieselbe Relevanzregel (feldRelevant) — keine zweite Wahrheit.
export const ARBEITNEHMER_ARTEN = [
  'ANGESTELLTER',
  'ARBEITER',
  'BEAMTER',
  'SOLDAT',
  'OEFFENTLICHER_DIENST',
  'MINIJOB',
  'MIDIJOB',
  'AUSZUBILDENDER',
  'ELTERNZEIT'
];

/** Beschäftigungsart eines Antragstellers (basis = Pfad-Präfix des AT). */
export function beschaeftigungVon(daten, basis) {
  const teile = `${basis}.financialData.occupation.@type`.split('.');

  return String(
    teile.reduce((akt, teil) => (akt == null ? undefined : akt[teil]), daten) ?? ''
  ).toUpperCase();
}

/** Nur Arbeitnehmer haben Probezeit und Gehälter pro Jahr. */
export function istArbeitnehmer(beschaeftigung) {
  return ARBEITNEHMER_ARTEN.includes(String(beschaeftigung ?? '').toUpperCase());
}

/**
 * Ist ein Katalogfeld für diesen Datensatz überhaupt relevant?
 * Felder ohne `relevant` sind es immer; sonst entscheidet die Funktion
 * (daten, basis) → boolean. Fehlt die Beschäftigungsart noch, gilt das Feld
 * als NICHT relevant — erst die Art, dann die Folgefragen.
 */
export function feldRelevant(feld, daten, basis) {
  if (typeof feld?.relevant !== 'function') return true;

  return Boolean(feld.relevant(daten, basis));
}

/** Nur Arbeitnehmer-Felder: Probezeit, Gehälter pro Jahr, Arbeitgeber. */
const nurArbeitnehmer = (daten, basis) => istArbeitnehmer(beschaeftigungVon(daten, basis));

/**
 * „beschäftigt seit": Pro schreibt employedSince, Klassik employmentSince.
 * Liegt der Klassik-Wert vor, ist die Frage beantwortet — Vollständigkeit und
 * Bibi-Fallchat fragen sie dann nicht erneut (tolerantes Lesen, 30.09.2026).
 */
// Bewusst lokal statt Import aus antragsteller-basis/arbeitgeber.js: mehrere
// Assertions kopieren diese Datei samt Importen in Temp-Ordner — ein neuer
// Import bräche diese Kopien. Gleiche Regel wie arbeitgeber.beschaeftigtSeitLesen
// (Pro-Wert fehlt, Klassik-Wert da), abgesichert in test:arbeitgeber.
export const arbeitgeberSeitOffen = (daten, basis) => {
  if (!nurArbeitnehmer(daten, basis)) return false;
  const lies = (rest) =>
    String(
      `${basis}.financialData.occupation.${rest}`
        .split('.')
        .reduce((akt, teil) => (akt == null ? undefined : akt[teil]), daten) ?? ''
    ).trim();
  const pro = lies('employmentType.employedSince');
  const klassik = lies('employmentType.employmentSince') || lies('employedSince');

  return Boolean(pro) || !klassik;
};

export const AUSWEIS_OPTIONEN = [
  { wert: 'PERSONALAUSWEIS', label: 'Personalausweis' },
  { wert: 'REISEPASS', label: 'Reisepass' },
  { wert: 'AUFENTHALTSTITEL', label: 'Aufenthaltstitel' }
];

/**
 * Alle relevanten Felder eines Antragstellers — flach, mit Relevanzfilter.
 * Ohne `daten` bleibt die volle Liste (Katalog-Ansicht).
 */
export function antragstellerFelderRelevant(basis, daten) {
  return antragstellerGruppen(basis).flatMap((g) =>
    (g.felder ?? []).filter((f) => !daten || feldRelevant(f, daten, basis))
  );
}

// Feldgruppen eines Antragstellers; `basis` ist der Pfad-Präfix, z. B.
// 'households.0.applicants.firstApplicant'.
export function antragstellerGruppen(basis) {
  const p = (rest) => `${basis}.${rest}`;
  return [
    {
      titel: 'Person',
      felder: [
        {
          pfad: p('personData.person.gender'),
          label: 'Anrede',
          // Alt-Werte (MALE/FEMALE/DIVERSE) beim Anzeigen auf den Kanon ziehen.
          lies: anredeKanon,
          typ: 'select',
          optionen: ANREDE_OPTIONEN
        },
        { pfad: p('personData.person.firstName'), label: 'Vorname', typ: 'text' },
        { pfad: p('personData.person.lastName'), label: 'Nachname', typ: 'text' },
        { pfad: p('contactInfo.telephone.phonePrefix'), label: 'Telefon-Vorwahl', typ: 'text' },
        { pfad: p('contactInfo.telephone.phoneNumber'), label: 'Telefonnummer', typ: 'text' },
        { pfad: p('contactInfo.email'), label: 'E-Mail', typ: 'text' },
        { pfad: p('personData.dob'), label: 'Geburtsdatum', typ: 'datum' },
        { pfad: p('personData.birthPlace'), label: 'Geburtsort', typ: 'text' }
      ]
    },
    {
      titel: 'Anschrift',
      felder: [
        { pfad: p('livingSituation.address.street'), label: 'Straße', typ: 'text' },
        { pfad: p('livingSituation.address.houseNo'), label: 'Nr.', typ: 'text' },
        { pfad: p('livingSituation.address.plz'), label: 'PLZ', typ: 'text' },
        { pfad: p('livingSituation.address.ort'), label: 'Ort', typ: 'text' },
        { pfad: p('livingSituation.residenseSince'), label: 'Wohnhaft seit', typ: 'datum' }
      ]
    },
    {
      titel: 'Familienstand & Herkunft',
      felder: [
        {
          pfad: p('personData.maritalStatus.@type'),
          label: 'Familienstand',
          typ: 'select',
          optionen: FAMILIENSTAND_OPTIONEN,
          // Alt-Werte (SINGLE/MARRIED/…) beim Anzeigen auf den Kanon ziehen.
          lies: familienstandKanon
        },
        {
          pfad: p('personData.maritalStatus.separateGoodAgreed'),
          label: 'Gütertrennung zwischen den Partnern vereinbart',
          typ: 'bool'
        },
        {
          pfad: p('personData.nationality'),
          label: 'Staatsangehörigkeit',
          typ: 'select',
          optionen: NATIONALITAET_OPTIONEN
        },
        { pfad: p('financialData.taxId'), label: 'Steuer-ID (IdNr.)', typ: 'text' }
      ]
    },
    {
      titel: 'Zusatzangaben',
      felder: [
        {
          pfad: p('additionalInfo.pep'),
          label: 'Angabe zu „Politisch exponierter Person" (PEP)',
          typ: 'select',
          optionen: PEP_OPTIONEN,
          spalten: { xs: 12 }
        },
        {
          pfad: p('financialData.occupation.@type'),
          label: 'Art der Beschäftigung',
          typ: 'select',
          optionen: BESCHAEFTIGUNG_OPTIONEN
        },
        { pfad: p('financialData.monthlyIncome'), label: 'Monatl. Nettoeinkommen', typ: 'betrag' },
        { pfad: p('financialData.occupation.profession'), label: 'Beruf', typ: 'text' },
        {
          pfad: p('additionalInfo.industry'),
          label: 'Branche',
          typ: 'select',
          optionen: BRANCHE_OPTIONEN
        },
        {
          pfad: p('financialData.occupation.employmentType.probationaryPeriod'),
          label: 'In Probezeit',
          typ: 'bool',
          relevant: nurArbeitnehmer
        },
        {
          pfad: p('financialData.occupation.employmentType.noOfSalriesPerYear'),
          label: 'Gehälter pro Jahr',
          typ: 'select',
          optionen: GEHAELTER_OPTIONEN,
          relevant: nurArbeitnehmer
        },
        // Arbeitgeber (Martin 30.09.2026) — Pfade wie Klassik (Applicant1.jsx).
        {
          pfad: p('financialData.occupation.employmentType.employer.name'),
          label: 'Arbeitgeber',
          typ: 'text',
          relevant: nurArbeitnehmer
        },
        {
          pfad: p('financialData.occupation.employmentType.employer.inGermany'),
          label: 'Arbeitgeber in Deutschland',
          typ: 'bool',
          relevant: nurArbeitnehmer
        },
        {
          pfad: p('financialData.occupation.employmentType.employedSince'),
          label: 'Beschäftigt seit',
          typ: 'datum',
          relevant: arbeitgeberSeitOffen
        },
        {
          pfad: p('financialData.otherInfo.prevGrossAnnualIncome'),
          label: 'Brutto-Vorjahr',
          typ: 'betrag'
        },
        {
          pfad: p('financialData.otherInfo.grossAnnualIncomeExpected'),
          label: 'Brutto erwartet (Jahr)',
          typ: 'betrag'
        }
      ]
    },
    {
      titel: 'Legitimation',
      felder: [
        {
          pfad: p('financialData.otherInfo.socialSecurityNumber'),
          label: 'SV-Nummer',
          typ: 'text'
        },
        {
          pfad: p('additionalInfo.identificationData.idType.@type'),
          label: 'Ausweisart',
          typ: 'select',
          optionen: AUSWEIS_OPTIONEN
        },
        {
          pfad: p('additionalInfo.identificationData.idNumber'),
          label: 'Ausweisnummer',
          typ: 'text'
        },
        {
          pfad: p('additionalInfo.identificationData.issueDate'),
          label: 'Ausgestellt am',
          typ: 'datum'
        },
        {
          pfad: p('additionalInfo.identificationData.issueAuthority'),
          label: 'Ausstellende Behörde',
          typ: 'text'
        }
      ]
    }
  ];
}
