// ─────────────────────────────────────────────────────────────────────────────
// ZUORDNUNG: ACROFORM-FELDNAMEN DER BANKFORMULARE → SELBSTAUSKUNFTS-DATENPUNKTE
//
// Gegenstück zu bankformularDaten.js (dort: die Werte aus der Pro-Analyse).
// Hier wird entschieden, WELCHES Feld eines Vordrucks welchen Datenpunkt
// bekommt — für alle 63 beschreibbaren Vordrucke der Bibi-Ablage mit einer
// Synonymtabelle statt 63 Handmappings.
//
// WARUM DAS TRÄGT: die Feldnamen sind keine technischen Kürzel, sondern die
// Formularlabels selbst — „Geburtsdatum", „Straße & Nr", „PLZ & Ort",
// „Beschäftigt seit", „Anzahl Erw". Normalisiert man sie (Umlaute, `&`,
// Mehrfach-Leerzeichen), trifft eine überschaubare Synonymliste den größten
// Teil der 3.127 Felder.
//
// ── WAS BEWUSST NICHT BEFÜLLT WIRD ─────────────────────────────────────────
// Ein falsch gesetztes Feld ist schlimmer als ein leeres — die Bank liest das
// als Erklärung des Antragstellers. Deshalb bleiben unangetastet:
//
//   • ANKREUZFELDER UND OPTIONSGRUPPEN. Ihre Bedeutung steht im Fließtext des
//     Vordrucks, nicht im Feldnamen („Check Box2#2f#0ggg", „g1c", „Gruppe1").
//     Sie werden nur über ein ausdrückliches Feinmapping gesetzt, nie geraten.
//   • ACROBAT-MÜLLNAMEN: „undefined_4", rein numerische Namen („1", „2"),
//     Schaltflächen. Entstehen beim automatischen Felderkennen und sagen nichts.
//   • DAS SUFFIX `_neu`. Es markiert bei Änderungsformularen (ING „Kundendaten")
//     die NEUEN Werte gegenüber den alten — es ist KEIN zweiter Antragsteller.
//     Wer hier die Bestandsdaten einträgt, erklärt der Bank eine Datenänderung,
//     die niemand beantragt hat.
//
// Zweiter Antragsteller: erkannt an den Suffixen `MAS`/`MAT` (Mitantragsteller,
// so benannt in den Vordrucken von Gabler-Saliter u. a.) sowie an
// „Mitantragsteller" / „Antragsteller 2" im Namen. Andere Muster gelten NICHT
// als AT2 — insbesondere nicht `_2` (das ist Acrobats Dublettenzähler) und
// nicht „Ehegatte/Lebenspartner" (steht in mehreren Vordrucken als Spaltenkopf
// einer Einkommenstabelle, nicht als Personenblock).
//
// AT1/AT2-Regel des Hauses: AT1 ist der Antragsteller mit dem höheren
// Einkommen. Diese Zuordnung trifft die Pro-Analyse, nicht dieses Modul — hier
// wird `at1`/`at2` unverändert übernommen.
// ─────────────────────────────────────────────────────────────────────────────
import { datenpunktLabel, selbstauskunftDatenpunkte } from './bankformularDaten';

/**
 * Vergleichsform eines Feldnamens: Kleinschreibung, Umlaute ausgeschrieben,
 * jedes Sonderzeichen (auch `&`, `-`, `/`) wird Trenner, Mehrfach-Leerzeichen
 * fallen zusammen. Aus „Straße & Nr" wird „strasse nr", aus „E-Mail" „e mail".
 */
export function vergleichsform(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Feldnamen, die nie automatisch befüllt werden (Begründung im Kopf). */
const NIE_BEFUELLEN = [
  /^undefined(\s|$)/, // Acrobat-Platzhalter
  /^\d+$/, // rein numerischer Name
  /^check\s*box/, // Ankreuzfeld mit generischem Namen
  /^gruppe\s*\d*$/, // Optionsgruppe
  /^schaltflaeche/,
  /^text\s*\d+$/, // „Text1", „Text12" — Feld ohne Aussage
  /^textfeld(\s+\d+)*$/, // „Textfeld 1", „Textfeld 1 2" — dito
  /^unterschrift/, // Unterschriftszeile
  /^ort\s+datum(\s+\d+)?$/ // „Ort, Datum" — Ort und Tag der Unterzeichnung
];

/** Erkennt den Block des zweiten Antragstellers (Mitantragsteller). */
const AT2_MUSTER = [
  /\bmas\b/,
  /\bmat\b/,
  /\bmitantragsteller\b/,
  /\bantragsteller\s*2\b/,
  /\b2\s*antragsteller\b/
];

/**
 * Suffix `_neu` von Änderungsformularen: NICHT AT2, sondern die neuen Werte
 * einer Datenänderung. Wird als „nicht befüllbar" gemeldet.
 */
const NEU_MUSTER = /(^|\s)neu$/;

/**
 * Synonymtabelle. Reihenfolge ist Rangfolge: die erste Regel, die trifft,
 * gewinnt. `exakt` zählt vor `enthaelt`, damit „plz ort" nicht an der
 * allgemeineren Regel für „plz" hängen bleibt.
 *
 * Die Einträge sind aus den ECHTEN Feldnamen der Inventur gebildet
 * (scripts/bankformularInventur.mjs --felder), nicht erfunden.
 */
const SYNONYME = [
  // ── Zusammengesetzte Felder zuerst ────────────────────────────────────────
  { punkt: 'plzOrt', exakt: ['plz ort', 'plz und ort', 'plz wohnort', 'plz ort wohnort'] },
  {
    punkt: 'strasseNr',
    exakt: [
      'strasse nr',
      'strasse hausnummer',
      'strasse und hausnummer',
      'strasse hausnr',
      'strasse nr wohnort'
    ]
  },
  {
    punkt: 'volleAnschrift',
    exakt: ['privatanschrift', 'anschrift', 'adresse', 'wohnanschrift', 'anschrift privat']
  },
  { punkt: 'vollerName', exakt: ['name vorname', 'nachname vorname', 'name und vorname'] },

  // ── Person ────────────────────────────────────────────────────────────────
  { punkt: 'geburtsname', exakt: ['geburtsname', 'geb name'], enthaelt: [/geburtsname/] },
  {
    punkt: 'nachname',
    exakt: ['name', 'nachname', 'familienname', 'zuname', 'name ggf auch geburtsname'],
    enthaelt: [/^nachname/]
  },
  { punkt: 'vorname', exakt: ['vorname', 'vornamen'], enthaelt: [/^vorname/] },
  {
    punkt: 'geburtsdatum',
    exakt: ['geburtsdatum', 'geb datum', 'geburtstag', 'geboren am'],
    enthaelt: [/geburtsdatum/]
  },
  { punkt: 'geburtsort', exakt: ['geburtsort', 'geb ort'], enthaelt: [/geburtsort/] },
  {
    punkt: 'staatsangehoerigkeit',
    exakt: [
      'staatsangehoerigkeit',
      'nationalitaet',
      'staatsangehoerigkeit 1 land',
      'staatsangehoerigkeit land'
    ]
  },
  { punkt: 'anrede', exakt: ['anrede'] },
  { punkt: 'familienstand', exakt: ['familienstand', 'stand'], enthaelt: [/familienstand/] },
  { punkt: 'gueterstand', exakt: ['gueterstand'], enthaelt: [/gueterstand/] },
  {
    punkt: 'steuerId',
    exakt: [
      'steuer id',
      'steuerid',
      'steueridentifikationsnummer',
      'steuer id u finanzamt',
      'steuer idnr'
    ],
    enthaelt: [/steuer\s*id/]
  },

  // ── Anschrift (Einzelfelder) ──────────────────────────────────────────────
  { punkt: 'strasse', exakt: ['strasse'] },
  { punkt: 'hausnummer', exakt: ['hausnummer', 'hausnr', 'hsnr', 'nr', 'nummer'] },
  { punkt: 'plz', exakt: ['plz', 'postleitzahl'] },
  { punkt: 'ort', exakt: ['ort', 'wohnort'] },

  // ── Kontakt ───────────────────────────────────────────────────────────────
  { punkt: 'mobil', exakt: ['mobil', 'mobiltelefon', 'handy', 'mobilnummer'] },
  {
    punkt: 'telefonGeschaeftlich',
    exakt: ['tel fax geschaeftlich', 'telefon geschaeftlich', 'geschaeftlich telefon']
  },
  {
    punkt: 'telefon',
    exakt: ['telefon', 'tel', 'telefonnummer', 'tel fax privat', 'telefon privat', 'tel privat']
  },
  { punkt: 'email', exakt: ['email', 'e mail', 'emailadresse', 'e mail adresse', 'mail'] },

  // ── Beschäftigung ─────────────────────────────────────────────────────────
  {
    punkt: 'berufsstellung',
    exakt: ['berufsgruppe', 'berufsstellung', 'stellung im beruf', 'beschaeftigungsart']
  },
  { punkt: 'beruf', exakt: ['beruf', 'taetigkeit', 'berufsbezeichnung'] },
  { punkt: 'branche', exakt: ['branche', 'wirtschaftszweig'] },
  {
    punkt: 'arbeitgeber',
    exakt: ['arbeitgeber', 'name arbeitgeber', 'arbeitgeber name', 'firma arbeitgeber']
  },
  {
    punkt: 'beschaeftigtSeit',
    exakt: ['beschaeftigt seit', 'arbeitgeber seit', 'taetig seit', 'beschaeftigungsbeginn']
  },
  { punkt: 'befristetBis', exakt: ['befristet bis', 'befristung bis'] },
  {
    punkt: 'nettoEinkommen',
    exakt: [
      'nettoeinkommen',
      'monatliches nettoeinkommen',
      'netto',
      'nettoeinkommen monatlich',
      'monatl nettoeinkommen'
    ]
  },

  // ── Haushalt und Konto ────────────────────────────────────────────────────
  { punkt: 'anzahlKinder', exakt: ['anzahl kinder', 'kinder', 'anzahl der kinder'] },
  { punkt: 'geburtsjahreKinder', exakt: ['geburtsjahre kinder', 'geburtsjahre der kinder'] },
  { punkt: 'anzahlErwachsene', exakt: ['anzahl erw', 'anzahl erwachsene'] },
  {
    punkt: 'anzahlPersonen',
    exakt: ['anzahl personen', 'personen im haushalt', 'anzahl der personen im', 'haushaltsgroesse']
  },
  { punkt: 'iban', exakt: ['iban', 'iban nummer'] },
  { punkt: 'bic', exakt: ['bic', 'bank bic', 'bic swift'] },
  {
    punkt: 'bankName',
    exakt: ['name bank', 'name der bank', 'bank', 'kreditinstitut', 'bankverbindung', 'institut']
  },
  { punkt: 'kontoinhaber', exakt: ['kontoinhaber', 'inhaber des kontos'] }
];

/** Datenpunkte, die zum Haushalt gehören (nicht je Antragsteller). */
const HAUSHALT_PUNKTE = new Set([
  'anzahlKinder',
  'geburtsjahreKinder',
  'anzahlErwachsene',
  'anzahlPersonen',
  'iban',
  'bic',
  'bankName',
  'kontoinhaber'
]);

const istAt2 = (vergleichsname) => AT2_MUSTER.some((m) => m.test(vergleichsname));
const zielVon = (punkt, at2) => (HAUSHALT_PUNKTE.has(punkt) ? 'haushalt' : at2 ? 'at2' : 'at1');

/**
 * Feinmapping je Vordruck — greift VOR der Synonymtabelle.
 *
 * Schlüssel ist der Dokumentname aus `bibidokuments.name`. Wert ist eine
 * Tabelle { <Feldname im PDF>: <Datenpunkt|''> }; ein leerer Datenpunkt heißt
 * ausdrücklich „dieses Feld nicht befüllen".
 *
 * Hier gehört nur hinein, was die Synonymtabelle NICHT richtig treffen kann.
 * Alles Allgemeine gehört nach SYNONYME, damit es allen Vordrucken zugutekommt.
 */
export const FEINMAPPING = {
  // Änderungsformular: Block 1 = Bestand, Block 2 (`*_neu`) = gewünschte neue
  // Werte. Der `_neu`-Block wird generell nicht befüllt (siehe NEU_MUSTER); die
  // Ankreuzfelder g1/g2/„Ja, Datenänderung" bleiben dem Vermittler.
  'Kundendaten Formular.pdf': {
    'Staatsangehörigkeit 2 Land': '',
    'Staatsangehörigkeit 3 Land': '',
    'n Deutschland': '',
    'n anderes Land': '',
    // „Datum"/„Ort" sind hier Unterschriftsfelder — Ort und Datum der
    // Unterzeichnung kennt die Akte nicht und werden nicht erfunden.
    Datum: '',
    Ort: '',
    Nr: 'hausnummer'
  },

  // Selbstauskunft mit zwei vollständigen Personenblöcken (Suffixe MAS/MAT).
  'Selbstauskunft_GablerSaliterBank_01.2025.pdf': {
    'Anzahl Erw': 'anzahlErwachsene',
    'Anzahl Erw MAS': 'anzahlErwachsene',
    // „bis"/„seit"/„bis 2" sind Zeitraumfelder einer Tabelle ohne erkennbaren
    // Bezug im Feldnamen — nicht ratbar.
    bis: '',
    'bis 2': '',
    seit: '',
    'bis 3 MAT': '',
    'bis 4 MAT': '',
    'seit 2 MAT': ''
  },

  // Selbstauskunft mit Vermögens-/Verbindlichkeitsblock. Die Geldfelder hängen
  // an Tabellenzeilen, deren Bedeutung nur im Fließtext steht („undefined_4"
  // u. a.) — die werden nicht geraten. Personalien greifen über die Synonyme.
  'Selbstauskunft.pdf': {
    'Firmenname Rechtsform': '',
    'Steuernummer des Unternehmens': '',
    'Bank  BIC': 'bic',
    'Anzahl der Personen im': 'anzahlPersonen',
    'Tel  Fax privat': 'telefon',
    'Tel  Fax geschäftlich': 'telefonGeschaeftlich',
    // Kreditwunsch, Vermögen und Verbindlichkeiten kommen in einer zweiten
    // Welle über die Bilanz-Lesestelle; bis dahin bleiben sie leer statt falsch.
    'Höhe des beantragten Kredits in EUR': '',
    Rückzahlungsdauer: '',
    Verwendungszweck: ''
  }
};

/**
 * Ordnet einen einzelnen Feldnamen einem Datenpunkt zu.
 *
 * @param {string} feldname   Name wie im PDF
 * @param {object} [feinmapping] Tabelle des Vordrucks
 * @returns {{punkt: string, ziel: 'at1'|'at2'|'haushalt'}|{grund: string}}
 */
export function ordneFeldZu(feldname, feinmapping = {}) {
  // Feinmapping zuerst — es kennt den Vordruck und darf alles überstimmen.
  if (Object.prototype.hasOwnProperty.call(feinmapping, feldname)) {
    const punkt = feinmapping[feldname];
    if (!punkt) return { grund: 'im Feinmapping ausdrücklich ausgenommen' };

    return { punkt, ziel: zielVon(punkt, istAt2(vergleichsform(feldname))) };
  }

  const roh = vergleichsform(feldname);
  if (!roh) return { grund: 'leerer Feldname' };
  if (NIE_BEFUELLEN.some((m) => m.test(roh))) return { grund: 'Feldname ohne Aussage' };
  if (NEU_MUSTER.test(roh)) {
    return { grund: '`_neu`-Feld eines Änderungsformulars — wird nie automatisch gesetzt' };
  }

  const at2 = istAt2(roh);
  // Personenmarke entfernen, damit „Geburtsdatum MAS" wie „geburtsdatum" trifft.
  const kern = at2
    ? roh
        .replace(/\b(mas|mat|mitantragsteller)\b/g, '')
        .replace(/\bantragsteller\s*2\b|\b2\s*antragsteller\b/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    : roh;

  for (const regel of SYNONYME) {
    if (regel.exakt?.includes(kern)) return { punkt: regel.punkt, ziel: zielVon(regel.punkt, at2) };
  }
  for (const regel of SYNONYME) {
    if (regel.enthaelt?.some((m) => m.test(kern))) {
      return { punkt: regel.punkt, ziel: zielVon(regel.punkt, at2) };
    }
  }

  return { grund: 'kein Datenpunkt mit diesem Namen' };
}

/**
 * Erzeugt die Belegung für einen Vordruck.
 *
 * @param {Array<{name: string, typ: string}>} felder Feldliste des PDFs
 *        (Typ wie von pdf-lib: TextField, CheckBox, Dropdown, RadioGroup …)
 * @param {object} daten applicantData der Pro-Analyse
 * @param {string} [formularName] Dokumentname für das Feinmapping
 * @returns {{
 *   werte: Record<string, string>,
 *   zugeordnet: Array<{feld: string, punkt: string, ziel: string, wert: string}>,
 *   leer: Array<{feld: string, punkt: string, ziel: string, label: string}>,
 *   uebersprungen: Array<{feld: string, grund: string}>,
 *   fehlendeKernfelder: string[],
 *   at2Vorhanden: boolean
 * }}
 */
export function belegeBankformular(felder, daten, formularName = '') {
  const punkte = selbstauskunftDatenpunkte(daten);
  const feinmapping = FEINMAPPING[formularName] ?? {};

  const werte = {};
  const zugeordnet = [];
  const leer = [];
  const uebersprungen = [];

  for (const feld of Array.isArray(felder) ? felder : []) {
    const name = typeof feld === 'string' ? feld : feld?.name;
    const typ = typeof feld === 'string' ? 'TextField' : (feld?.typ ?? 'TextField');
    if (!name) continue;

    // Ankreuzfelder und Optionsgruppen nur über Feinmapping (siehe Kopf).
    const istAuswahl = /CheckBox|RadioGroup|Button|OptionList/i.test(typ);
    if (istAuswahl && !Object.prototype.hasOwnProperty.call(feinmapping, name)) {
      uebersprungen.push({ feld: name, grund: `${typ} ohne Feinmapping — nicht geraten` });
      continue;
    }

    const treffer = ordneFeldZu(name, feinmapping);
    if (treffer.grund) {
      uebersprungen.push({ feld: name, grund: treffer.grund });
      continue;
    }

    // Kein zweiter Antragsteller im Fall: das Feld gehört leer zu bleiben und
    // ist keine Lücke der Akte.
    if (treffer.ziel === 'at2' && !punkte.at2Vorhanden) {
      uebersprungen.push({ feld: name, grund: 'kein zweiter Antragsteller im Fall' });
      continue;
    }

    const quelle =
      treffer.ziel === 'haushalt'
        ? punkte.haushalt
        : treffer.ziel === 'at2'
          ? punkte.at2
          : punkte.at1;

    const wert = quelle?.[treffer.punkt] ?? '';
    if (wert) {
      werte[name] = wert;
      zugeordnet.push({ feld: name, punkt: treffer.punkt, ziel: treffer.ziel, wert });
    } else {
      leer.push({
        feld: name,
        punkt: treffer.punkt,
        ziel: treffer.ziel,
        label: datenpunktLabel(treffer.punkt)
      });
    }
  }

  return {
    werte,
    zugeordnet,
    leer,
    uebersprungen,
    fehlendeKernfelder: punkte.fehlendeKernfelder,
    at2Vorhanden: punkte.at2Vorhanden
  };
}
