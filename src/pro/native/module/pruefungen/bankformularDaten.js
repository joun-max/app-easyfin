// ─────────────────────────────────────────────────────────────────────────────
// KANONISCHE SELBSTAUSKUNFTS-DATENPUNKTE FÜR BANKFORMULARE
//
// Auftrag Martin, 14.08.2026 (wörtlich): „Suche alle beschreibbaren
// bankformulare in der Bibi Datenbank und erstelle für sie eine automatische
// formularbefüllung aus easybaufi pro Selbstauskunft".
//
// Die Bibi-Dokumentenablage enthält 63 Vordrucke mit echten AcroForm-Feldern
// (3.127 Felder, Stand 17.08.2026 — Inventur: scripts/bankformularInventur.mjs).
// Für jeden dieser Vordrucke ein eigenes Handmapping zu schreiben wäre nicht zu
// rechtfertigen; die Feldnamen sind aber durchweg lesbare deutsche Labels
// („Geburtsdatum", „Arbeitgeber", „PLZ & Ort"). Deshalb der Zweischritt:
//
//   1. DIESE Datei liefert EINEN kanonischen Satz Datenpunkte aus der
//      Pro-Analyse — je Antragsteller und je Haushalt, jeder mit Schlüssel,
//      Klartext-Label und Herkunftspfad.
//   2. bankformularMapping.js ordnet die Feldnamen eines beliebigen Vordrucks
//      diesen Datenpunkten zu (Synonymtabelle + Feinmapping je Formular).
//
// GRUNDREGEL (wie im gesamten Pro-Zweig): nichts raten. Fehlt eine Angabe,
// bleibt das Feld leer und der Datenpunkt wird als Lücke gemeldet. Es wird auch
// nichts hergeleitet, was die Akte nicht trägt — kein „vermutlich deutsch",
// kein aus dem Namen geratenes Geschlecht.
//
// Gelesen wird über dieselben Pfade wie die Sparkassen-Selbstauskunft
// (sparkassenFormular.js) und über deren Helfer — damit gilt EIN Vokabular für
// beide Wege und ein Pfadfehler fällt an einer Stelle auf.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import {
  atNettoMonat,
  datumDe,
  hatAt,
  kinderListe
} from '../dokumente-abschluss/selbstauskunftDaten';

export const AT1 = 'households.0.applicants.firstApplicant';
export const AT2 = 'households.0.applicants.secondApplicant';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

/** Erster belegter Wert aus mehreren Pfaden — für Felder mit zwei Erfassungsorten. */
const ausPfaden = (daten, basis, pfade) => {
  for (const p of pfade) {
    const w = txt(liesPfad(daten, `${basis}.${p}`));
    if (w) return w;
  }

  return '';
};

/** Geldbetrag im deutschen Papierformat; 0 und Unsinn ergeben leer. */
function geldDe(wert) {
  const n = Number(wert);
  if (!Number.isFinite(n) || n === 0) return '';

  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ── Klartext-Kataloge ────────────────────────────────────────────────────────
// Bankformulare sind Papier: sie erwarten das deutsche Wort, nicht den
// EP2-Code. Nicht abgedeckte Codes ergeben LEER (nicht den Rohcode) — ein
// „SINGLE" im Feld Familienstand wäre für die Bank schlechter als eine Lücke.

const ANREDE = { HERR: 'Herr', FRAU: 'Frau', MALE: 'Herr', FEMALE: 'Frau' };

const FAMILIENSTAND = {
  LEDIG: 'ledig',
  SINGLE: 'ledig',
  VERHEIRATET: 'verheiratet',
  MARRIED: 'verheiratet',
  GESCHIEDEN: 'geschieden',
  DIVORCED: 'geschieden',
  VERWITWET: 'verwitwet',
  WIDOWED: 'verwitwet',
  GETRENNT_LEBEND: 'getrennt lebend',
  SEPARATED: 'getrennt lebend',
  EINGETRAGENE_LEBENSPARTNERSCHAFT: 'eingetragene Lebenspartnerschaft'
};

const GUETERSTAND = {
  GESETZLICHER_GUETERSTAND: 'gesetzlicher Güterstand',
  ZUGEWINNGEMEINSCHAFT: 'Zugewinngemeinschaft',
  GUETERTRENNUNG: 'Gütertrennung',
  GUETERGEMEINSCHAFT: 'Gütergemeinschaft'
};

const BERUFSSTELLUNG = {
  ANGESTELLTER: 'Angestellter',
  EMPLOYEE: 'Angestellter',
  ARBEITER: 'Arbeiter',
  WORKER: 'Arbeiter',
  BEAMTER: 'Beamter',
  CIVIL_SERVANT: 'Beamter',
  SELBSTAENDIGER: 'Selbstständiger',
  SELF_EMPLOYED: 'Selbstständiger',
  FREIBERUFLER: 'Freiberufler',
  FREELANCER: 'Freiberufler',
  RENTNER: 'Rentner',
  RETIRED: 'Rentner',
  PENSIONAER: 'Pensionär',
  HAUSFRAU: 'Hausfrau/Hausmann',
  STUDENT: 'Student',
  AUSZUBILDENDER: 'Auszubildender',
  ARBEITSLOSER: 'ohne Beschäftigung'
};

/** Codes → Klartext; unbekannter Code ⇒ leer (siehe Kommentar oben). */
const klartext = (katalog, wert) => katalog[txt(wert).toUpperCase()] ?? '';

// ── Datenpunkte je Antragsteller ─────────────────────────────────────────────
/**
 * Katalog der personenbezogenen Datenpunkte.
 *
 * `lies(g, daten, basis)` bekommt einen Pfadleser relativ zum Antragsteller.
 * `label` erscheint unverändert im Lückenbericht, den der Vermittler sieht.
 * `kern: true` markiert die Angaben, ohne die kein Bankformular abgegeben
 * werden kann — sie werden auch dann als Lücke gemeldet, wenn der konkrete
 * Vordruck sie gar nicht abfragt.
 */
export const PERSON_DATENPUNKTE = [
  {
    schluessel: 'anrede',
    label: 'Anrede',
    lies: (g) => klartext(ANREDE, g('personData.person.gender'))
  },
  {
    schluessel: 'nachname',
    label: 'Nachname',
    kern: true,
    lies: (g) => g('personData.person.lastName')
  },
  {
    schluessel: 'vorname',
    label: 'Vorname',
    kern: true,
    lies: (g) => g('personData.person.firstName')
  },
  {
    schluessel: 'vollerName',
    label: 'Name, Vorname',
    lies: (g) =>
      [g('personData.person.lastName'), g('personData.person.firstName')].filter(Boolean).join(', ')
  },
  {
    schluessel: 'geburtsname',
    label: 'Geburtsname',
    lies: (g) => g('personData.person.birthName') || g('personData.person.maidenName')
  },
  {
    schluessel: 'geburtsdatum',
    label: 'Geburtsdatum',
    kern: true,
    lies: (g) => datumDe(g('personData.dob'))
  },
  {
    schluessel: 'geburtsort',
    label: 'Geburtsort',
    lies: (g) => g('personData.birthPlace') || g('personData.person.birthPlace')
  },
  {
    // „DE" ist der EP2-Code; auf Papier gehört das Wort hin. Andere Länderkürzel
    // werden NICHT übersetzt (es gibt hier keinen Länderkatalog), sondern
    // unverändert übernommen — besser der Code als eine falsche Erfindung.
    schluessel: 'staatsangehoerigkeit',
    label: 'Staatsangehörigkeit',
    lies: (g) => (g('personData.nationality') === 'DE' ? 'deutsch' : g('personData.nationality'))
  },
  { schluessel: 'strasse', label: 'Straße', lies: (g) => g('livingSituation.address.street') },
  {
    schluessel: 'hausnummer',
    label: 'Hausnummer',
    lies: (g) => g('livingSituation.address.houseNo')
  },
  {
    schluessel: 'strasseNr',
    label: 'Straße und Hausnummer',
    kern: true,
    lies: (g) =>
      [g('livingSituation.address.street'), g('livingSituation.address.houseNo')]
        .filter(Boolean)
        .join(' ')
  },
  { schluessel: 'plz', label: 'PLZ', kern: true, lies: (g) => g('livingSituation.address.plz') },
  { schluessel: 'ort', label: 'Ort', kern: true, lies: (g) => g('livingSituation.address.ort') },
  {
    schluessel: 'plzOrt',
    label: 'PLZ und Ort',
    lies: (g) =>
      [g('livingSituation.address.plz'), g('livingSituation.address.ort')].filter(Boolean).join(' ')
  },
  {
    schluessel: 'volleAnschrift',
    label: 'Vollständige Anschrift',
    lies: (g) => {
      const strasse = [g('livingSituation.address.street'), g('livingSituation.address.houseNo')]
        .filter(Boolean)
        .join(' ');
      const ort = [g('livingSituation.address.plz'), g('livingSituation.address.ort')]
        .filter(Boolean)
        .join(' ');

      return [strasse, ort].filter(Boolean).join(', ');
    }
  },
  {
    schluessel: 'telefon',
    label: 'Telefon',
    lies: (g) =>
      [g('contactInfo.telephone.phonePrefix'), g('contactInfo.telephone.phoneNumber')]
        .filter(Boolean)
        .join(' ')
  },
  {
    schluessel: 'mobil',
    label: 'Mobiltelefon',
    lies: (g, daten, basis) =>
      ausPfaden(daten, basis, [
        'contactInfo.mobile.phoneNumber',
        'contactInfo.mobilePhone',
        'contactInfo.mobile'
      ])
  },
  {
    schluessel: 'telefonGeschaeftlich',
    label: 'Telefon geschäftlich',
    lies: (g) => g('contactInfo.businessPhone')
  },
  {
    schluessel: 'email',
    label: 'E-Mail',
    lies: (g, daten, basis) =>
      ausPfaden(daten, basis, ['contactInfo.email', 'contactInfo.eMail', 'personData.email'])
  },
  {
    schluessel: 'familienstand',
    label: 'Familienstand',
    lies: (g) => klartext(FAMILIENSTAND, g('personData.maritalStatus.@type'))
  },
  {
    schluessel: 'gueterstand',
    label: 'Güterstand',
    lies: (g) => klartext(GUETERSTAND, g('personData.maritalPropertyRegime'))
  },
  {
    schluessel: 'steuerId',
    label: 'Steuer-Identifikationsnummer',
    lies: (g, daten, basis) =>
      ausPfaden(daten, basis, ['personData.taxId', 'personData.steuerId', 'personData.taxNumber'])
  },
  {
    schluessel: 'berufsstellung',
    label: 'Berufsstellung',
    kern: true,
    lies: (g) => klartext(BERUFSSTELLUNG, g('financialData.occupation.@type'))
  },
  { schluessel: 'beruf', label: 'Beruf', lies: (g) => g('financialData.occupation.profession') },
  {
    schluessel: 'branche',
    label: 'Branche',
    lies: (g) =>
      g('financialData.occupation.employmentType.employer.branch') ||
      g('financialData.occupation.employer.branch')
  },
  {
    schluessel: 'arbeitgeber',
    label: 'Arbeitgeber',
    lies: (g) =>
      // Klassik-Pfad employmentType.* zuerst (Mapping-Audit 18.08.2026).
      g('financialData.occupation.employmentType.employer.name') ||
      g('financialData.occupation.employer.name')
  },
  {
    schluessel: 'beschaeftigtSeit',
    label: 'Beschäftigt seit',
    lies: (g, daten, basis) =>
      datumDe(
        ausPfaden(daten, basis, [
          'financialData.occupation.employmentType.employedSince',
          'financialData.occupation.employedSince',
          // Klassik (Applicant1.jsx) schreibt employmentSince — tolerant mitlesen.
          'financialData.occupation.employmentType.employmentSince'
        ])
      )
  },
  {
    // Nur bei ausdrücklich befristetem Vertrag — ein leeres Feld heißt hier
    // NICHT „unbefristet", sondern „nicht erfasst".
    schluessel: 'befristetBis',
    label: 'Befristet bis',
    lies: (g, daten, basis) =>
      liesPfad(daten, `${basis}.financialData.occupation.employmentType.limited`) === true
        ? datumDe(
            ausPfaden(daten, basis, [
              'financialData.occupation.employmentType.limitedUntil',
              'financialData.occupation.employmentType.befristetBis'
            ])
          )
        : ''
  },
  {
    // Jahreswert-Falle bei Selbständigen: die Umrechnung macht ausschließlich
    // atNettoMonat() (siehe Kopf von sparkassenFormular.js) — hier wird nie
    // selbst durch 12 geteilt.
    schluessel: 'nettoEinkommen',
    label: 'Monatliches Nettoeinkommen',
    lies: (g, daten, basis) => geldDe(atNettoMonat(daten, basis))
  }
];

// ── Datenpunkte des Haushalts ────────────────────────────────────────────────

/**
 * Feld der Hauptbankverbindung. Bevorzugt wird das Girokonto der
 * Vermögensliste — dieselbe Auswahlregel wie in sparkassenFormular.js, damit
 * beide Wege dasselbe Konto in den Vordruck schreiben.
 */
function kontoFeld(daten, felder) {
  const konten = liesPfad(daten, 'proAnalyse.bankKonten') ?? [];
  if (!Array.isArray(konten) || !konten.length) return '';
  const konto = konten.find((k) => /giro|kontokorrent/i.test(txt(k?.art ?? k?.typ))) ?? konten[0];

  for (const f of felder) {
    const w = txt(konto?.[f]);
    if (w) return w;
  }

  return '';
}

/**
 * Haushalts- und Kontodaten. Bewusst getrennt von den Personendaten: sie
 * gelten für den ganzen Vordruck und dürfen nicht doppelt je Antragsteller
 * erhoben werden.
 */
export const HAUSHALT_DATENPUNKTE = [
  {
    schluessel: 'anzahlKinder',
    label: 'Anzahl Kinder',
    // Auch die 0 ist eine Aussage („keine Kinder") und gehört ins Formular —
    // anders als bei Geldbeträgen wird sie hier NICHT unterdrückt.
    lies: (daten) => String((kinderListe(daten) ?? []).length)
  },
  {
    schluessel: 'geburtsjahreKinder',
    label: 'Geburtsjahre der Kinder',
    lies: (daten) =>
      (kinderListe(daten) ?? [])
        .map((k) => txt(k?.geburtsdatum ?? k?.dob).slice(0, 4))
        .filter((j) => /^\d{4}$/.test(j))
        .join(', ')
  },
  {
    schluessel: 'anzahlErwachsene',
    label: 'Anzahl Erwachsene im Haushalt',
    lies: (daten) => String(hatAt(daten, AT2) ? 2 : 1)
  },
  {
    schluessel: 'anzahlPersonen',
    label: 'Personen im Haushalt',
    lies: (daten) => String((hatAt(daten, AT2) ? 2 : 1) + (kinderListe(daten) ?? []).length)
  },
  {
    schluessel: 'iban',
    label: 'IBAN der Hauptbankverbindung',
    lies: (daten) => kontoFeld(daten, ['iban'])
  },
  {
    schluessel: 'bic',
    label: 'BIC der Hauptbankverbindung',
    lies: (daten) => kontoFeld(daten, ['bic'])
  },
  {
    schluessel: 'bankName',
    label: 'Kreditinstitut der Hauptbankverbindung',
    lies: (daten) => kontoFeld(daten, ['institut', 'bank', 'name', 'bezeichnung'])
  },
  {
    schluessel: 'kontoinhaber',
    label: 'Kontoinhaber',
    lies: (daten) => {
      const eigen = kontoFeld(daten, ['inhaber', 'kontoinhaber']);
      if (eigen) return eigen;

      // Kein eigenes Inhaberfeld: der Kontoinhaber ist AT1 — das ist die
      // Definition der Hauptbankverbindung, keine Vermutung.
      const g = (rest) => txt(liesPfad(daten, `${AT1}.${rest}`));

      return [g('personData.person.firstName'), g('personData.person.lastName')]
        .filter(Boolean)
        .join(' ');
    }
  }
];

// ── Zusammenbau ─────────────────────────────────────────────────────────────

/**
 * Liest alle kanonischen Datenpunkte einer Pro-Akte.
 *
 * @param {object} daten applicantData der Pro-Analyse
 * @returns {{
 *   at1: Record<string, string>,
 *   at2: Record<string, string>|null,
 *   haushalt: Record<string, string>,
 *   at2Vorhanden: boolean,
 *   fehlendeKernfelder: string[]
 * }}
 */
export function selbstauskunftDatenpunkte(daten) {
  const person = (basis, nr) => {
    const g = (rest) => txt(liesPfad(daten, `${basis}.${rest}`));
    const werte = {};
    const fehlend = [];
    for (const punkt of PERSON_DATENPUNKTE) {
      let wert = '';
      try {
        wert = txt(punkt.lies(g, daten, basis));
      } catch {
        // Ein unerwarteter Datensatz (z. B. Zahl statt Objekt) darf nicht die
        // ganze Befüllung kippen — der Punkt bleibt leer und fällt als Lücke auf.
        wert = '';
      }
      werte[punkt.schluessel] = wert;
      if (!wert && punkt.kern) fehlend.push(`AT${nr}: ${punkt.label}`);
    }

    return { werte, fehlend };
  };

  const at2Vorhanden = hatAt(daten, AT2);
  const erster = person(AT1, 1);
  const zweiter = at2Vorhanden ? person(AT2, 2) : null;

  const haushalt = {};
  for (const punkt of HAUSHALT_DATENPUNKTE) {
    try {
      haushalt[punkt.schluessel] = txt(punkt.lies(daten));
    } catch {
      haushalt[punkt.schluessel] = '';
    }
  }

  return {
    at1: erster.werte,
    at2: zweiter?.werte ?? null,
    haushalt,
    at2Vorhanden,
    fehlendeKernfelder: [...erster.fehlend, ...(zweiter?.fehlend ?? [])]
  };
}

/** Label eines Datenpunkts für Berichte (Person und Haushalt in einem Raum). */
export function datenpunktLabel(schluessel) {
  return (
    PERSON_DATENPUNKTE.find((p) => p.schluessel === schluessel)?.label ??
    HAUSHALT_DATENPUNKTE.find((p) => p.schluessel === schluessel)?.label ??
    schluessel
  );
}
