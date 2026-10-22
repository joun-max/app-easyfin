// ─────────────────────────────────────────────────────────────────────────────
// Person-Kataloge — EIN Vokabular für Klassik UND Pro (Auftrag Martin
// 31.07.2026: „Herr Frau divers wird nicht zwischen pro und klassik gematcht …
// familienstand wird nicht gematcht … das gilt für beide richtungen. es dürfen
// keine daten verloren gehen").
//
// BEFUND: Beide Ansichten schreiben auf DIESELBEN Pfade, aber mit
// verschiedenen Wertelisten —
//   personData.person.gender          Klassik 'HERR'|'FRAU'
//                                     Pro     'MALE'|'FEMALE'|'DIVERSE'
//   personData.maritalStatus.@type    Klassik 'LEDIG'|'VERHEIRATET'|… (EP2)
//                                     Pro     'SINGLE'|'MARRIED'|… (englisch)
// Ein in Pro gesetzter Wert war in Klassik unsichtbar und umgekehrt.
//
// KANON: das Klassik-/EP2-Vokabular (deutsch) — es liegt im Datenbestand und
// im Europace-Export. Die englischen Pro-Werte bleiben als ALT-WERTE lesbar
// (Normalisierer), werden aber nicht mehr geschrieben. Nichts wird migriert
// oder gelöscht: Lesen normalisiert, Schreiben schreibt kanonisch.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Anrede kanonisch (EP2/Klassik) + 'DIVERS'.
 *
 * DIVERS wird nur in Pro angeboten. Klassik zeigt seit 02.09.2026 (Martin:
 * „in der easybaufi klassik darf das Divers nicht erscheinen") wieder nur
 * Herr | Frau wie EP2/BaufiSmart — Applicant1.jsx/Applicant2.jsx. Der Wert
 * bleibt im Kanon, damit anredeKanon() ein gespeichertes DIVERS weiterhin
 * versteht und nichts verloren geht.
 */
export const ANREDE_OPTIONEN = [
  { wert: 'HERR', label: 'Herr' },
  { wert: 'FRAU', label: 'Frau' },
  { wert: 'DIVERS', label: 'Divers' }
];

/** Familienstand kanonisch = EP2-Enum (Klassik-Werteliste, vollständig). */
export const FAMILIENSTAND_OPTIONEN = [
  { wert: 'LEDIG', label: 'ledig' },
  { wert: 'VERHEIRATET', label: 'verheiratet' },
  { wert: 'GETRENNT_LEBEND', label: 'getrennt lebend' },
  { wert: 'GESCHIEDEN', label: 'geschieden' },
  { wert: 'VERWITWET', label: 'verwitwet' },
  { wert: 'LEBENSPARTNERSCHAFT', label: 'eingetragene Lebenspartnerschaft' }
];

/** Alt-Werte (bisheriges Pro-Vokabular) → Kanon. */
const ANREDE_ALT = {
  MALE: 'HERR',
  FEMALE: 'FRAU',
  DIVERSE: 'DIVERS'
};

const FAMILIENSTAND_ALT = {
  SINGLE: 'LEDIG',
  MARRIED: 'VERHEIRATET',
  DIVORCED: 'GESCHIEDEN',
  WIDOWED: 'VERWITWET',
  REGISTERED_PARTNERSHIP: 'LEBENSPARTNERSCHAFT',
  SEPARATED: 'GETRENNT_LEBEND'
};

/**
 * Anrede auf den Kanon ziehen — versteht Kanon, Alt-Werte und Klartext
 * („Herr", „frau", „divers"). Unbekanntes bleibt unverändert (kein Datenverlust).
 *
 * @param {string} wert
 * @returns {string} 'HERR' | 'FRAU' | 'DIVERS' | Originalwert | ''
 */
export function anredeKanon(wert) {
  const roh = String(wert ?? '').trim();
  if (!roh) return '';
  const gross = roh.toUpperCase();
  if (ANREDE_OPTIONEN.some((o) => o.wert === gross)) return gross;
  if (ANREDE_ALT[gross]) return ANREDE_ALT[gross];
  return roh;
}

/**
 * Familienstand auf den Kanon ziehen — versteht Kanon, Alt-Werte und die
 * deutschen Labels. Unbekanntes bleibt unverändert.
 *
 * @param {string} wert
 * @returns {string}
 */
export function familienstandKanon(wert) {
  const roh = String(wert ?? '').trim();
  if (!roh) return '';
  const gross = roh.toUpperCase().replace(/\s+/g, '_');
  if (FAMILIENSTAND_OPTIONEN.some((o) => o.wert === gross)) return gross;
  if (FAMILIENSTAND_ALT[gross]) return FAMILIENSTAND_ALT[gross];
  const label = FAMILIENSTAND_OPTIONEN.find((o) => o.label.toLowerCase() === roh.toLowerCase());
  return label ? label.wert : roh;
}

// ─────────────────────────────────────────────────────────────────────────────
// Beschäftigungsart — dritter Fall derselben Divergenz (Paritätswelle 03.08.):
//   financialData.occupation.@type   Klassik/EP2  8 Werte (Applicant1.jsx:1031-1054)
//                                    Pro         15 Feinwerte (antragstellerFelder.js:37-55,
//                                                einkommenRechnen.js:30-46: MINIJOB,
//                                                MIDIJOB, SOLDAT, OEFFENTLICHER_DIENST,
//                                                ELTERNZEIT, STUDENT, AUSZUBILDENDER,
//                                                HAUSFRAU)
// Beide Ansichten schreiben denselben Pfad. Ein in Pro gesetzter Feinwert fiel
// im Klassik-Dropdown auf LEER zurück (kein passendes MenuItem) — der Wert war
// unsichtbar und wurde beim nächsten Speichern still verworfen.
//
// KANON = die 8 EP2-Werte. Die Feinwerte bleiben LESBAR (Normalisierer), es
// wird nichts migriert und nichts gelöscht: Lesen normalisiert, Schreiben
// schreibt kanonisch.
// ─────────────────────────────────────────────────────────────────────────────

/** Beschäftigungsart kanonisch = EP2-Enum (Klassik-Werteliste, alphabetisch). */
export const BESCHAEFTIGUNG_KANON_OPTIONEN = [
  { wert: 'ANGESTELLTER', label: 'Angestellter' },
  { wert: 'ARBEITER', label: 'Arbeiter' },
  { wert: 'ARBEITSLOSER', label: 'Arbeitsloser' },
  { wert: 'BEAMTER', label: 'Beamter' },
  { wert: 'FREIBERUFLER', label: 'Freiberufler' },
  { wert: 'HAUSHALTENDE_PERSON', label: 'Hausfrau/-mann' },
  { wert: 'RENTNER', label: 'Rentner' },
  { wert: 'SELBSTSTAENDIGER', label: 'Selbständiger' }
];

/**
 * Alt-/Feinwerte (bisheriges Pro-Vokabular) → Kanon.
 * Die sieben Anstellungs-Feinarten laufen fachlich alle als Angestellte/r in
 * die EP2-Strecke; die Feinart selbst steuert weiterhin die Pro-Kalkulatoren
 * (BESCHAEFT_SCHLUESSEL in einkommenRechnen.js) und geht dort nicht verloren.
 */
const BESCHAEFTIGUNG_ALT = {
  HAUSFRAU: 'HAUSHALTENDE_PERSON',
  HAUSMANN: 'HAUSHALTENDE_PERSON',
  STUDENT: 'ANGESTELLTER',
  AUSZUBILDENDER: 'ANGESTELLTER',
  SOLDAT: 'ANGESTELLTER',
  OEFFENTLICHER_DIENST: 'ANGESTELLTER',
  MINIJOB: 'ANGESTELLTER',
  MIDIJOB: 'ANGESTELLTER',
  ELTERNZEIT: 'ANGESTELLTER'
};

/**
 * Beschäftigungsart auf den Kanon ziehen — versteht Kanon, Pro-Feinwerte und
 * die deutschen Labels. Unbekanntes bleibt unverändert (kein Datenverlust).
 *
 * Verwendung: NUR als Lesetransform für die Anzeige (Dropdown-`value`), damit
 * ein Pro-Feinwert nicht als leeres Feld erscheint. Der gespeicherte Rohwert
 * bleibt unberührt, solange der Nutzer das Feld nicht selbst ändert.
 *
 * @param {string} wert
 * @returns {string}
 */
export function beschaeftigungKanon(wert) {
  const roh = String(wert ?? '').trim();
  if (!roh) return '';
  const gross = roh.toUpperCase().replace(/\s+/g, '_');
  if (BESCHAEFTIGUNG_KANON_OPTIONEN.some((o) => o.wert === gross)) return gross;
  if (BESCHAEFTIGUNG_ALT[gross]) return BESCHAEFTIGUNG_ALT[gross];
  const label = BESCHAEFTIGUNG_KANON_OPTIONEN.find(
    (o) => o.label.toLowerCase() === roh.toLowerCase()
  );
  return label ? label.wert : roh;
}
