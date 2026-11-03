// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Feldkatalog und Rechnungen der VORGANGSAKTE (rein, kein React,
// kein Netz).
//
// Auftrag Martin 25.08.2026:
//   „easymod komplett nach dem Vorbild von easybaufi umsetzen"
//   „beratung und Blankodarlehen in die klassik ansicht überführen"
//   „quasi die klassikselbstauskunft der easybaufi übernehmen, aber die
//    angebotsrechnung ist das Kundenwidget"
//
// WAS HIER STEHT: der Feldumfang der EasyBaufi-KLASSIK-Selbstauskunft
// (src/pages/easybaufi/[id]/index.jsx → Applicant1/Applicant2, ChildrenBlock,
// FinancialGroups, PropertyBlock, BankDetails, Immobile, Vorhaban), übersetzt
// in die Feldform der Nativ-Module ({pfad, label, typ, spalten, optionen,
// tipp}). Zwei Ansichten rendern denselben Katalog:
//   • AkteKlassik.jsx — Reiter Antragsteller | Immobilie | Vorhaben | Angebote
//                       | Blankodarlehen (Bauform der Klassik-Akte)
//   • AktePro.jsx     — alle Abschnitte untereinander, Klappform der Pro-Akte
// Ein Katalog, zwei Darstellungen: sonst driften die Ansichten auseinander,
// wie es in EasyBaufi zwischen Klassik und Pro über Monate passiert ist.
//
// WARUM NICHT DIE KLASSIK-KOMPONENTEN WIEDERVERWENDEN: Applicant1 & Co. hängen
// fest an `applicantData` einer loan-application (EP2-Struktur, Haushalte,
// Kinder-Register, Formik-Kontext des Falls). Ein EasyMod-Vorgang ist ein
// hypo-Case — es gibt kein applicantData, in das geschrieben werden könnte.
// Übernommen ist deshalb der FELDUMFANG und die REIHENFOLGE, nicht die
// Fallbindung. Dieselbe Begründung wie in ./selbstauskunft (dort für die
// fallose Schnellberatung).
//
// ZUSCHNITT: alles rund um Grundschuld, Beleihungsauslauf, Notar und
// Wertermittlung fehlt bewusst — ein Modernisierungsdarlehen ist blanko. Dafür
// stehen Maßnahmen, Eigenleistung, Förderung und Verwendungsnachweis drin.
//
// SPEICHERUNG: Case.workflowState.easymod (siehe datenzugriff.server.js,
// speichereModDaten). Die Angebotsrechnung liest `vorhaben` DIREKT als
// Widget-Eingabe — deshalb tragen die Felder dort exakt die Schlüssel aus
// WIDGET_DEFAULTS (./konstanten). Kein Mapper, eine Wahrheit.
// ─────────────────────────────────────────────────────────────────────────────
import {
  ANREDE_OPTIONEN,
  AUSWEIS_OPTIONEN,
  BESCHAEFTIGUNG_OPTIONEN,
  BRANCHE_OPTIONEN,
  FAMILIENSTAND_OPTIONEN,
  GEHAELTER_OPTIONEN,
  NATIONALITAET_OPTIONEN,
  PEP_OPTIONEN
} from '@/pro/nativ/antragstellerFelder';
import { istGefuellt, liesPfad } from '@/pro/nativ/feldWerkzeuge';

import { WIDGET_DEFAULTS } from './konstanten';
import {
  AUSZAHLUNG_OPTIONEN,
  FOERDER_PROGRAMME,
  MASSNAHMEN_ARTEN,
  NACHWEIS_OPTIONEN,
  darlehensBedarf
} from './modernisierung';
import { WOHNSITUATION_OPTIONEN } from './selbstauskunft';

/* ── Auswahllisten, die nur die Akte braucht ──────────────────────────────── */

/** Objektart — Auszug aus Immobile.jsx, ohne die Bauträger-/Neubau-Fälle. */
export const OBJEKTART_OPTIONEN = [
  { wert: 'EINFAMILIENHAUS', label: 'Einfamilienhaus' },
  { wert: 'ZWEIFAMILIENHAUS', label: 'Zweifamilienhaus' },
  { wert: 'MEHRFAMILIENHAUS', label: 'Mehrfamilienhaus' },
  { wert: 'DOPPELHAUSHAELFTE', label: 'Doppelhaushälfte' },
  { wert: 'REIHENHAUS', label: 'Reihenhaus' },
  { wert: 'EIGENTUMSWOHNUNG', label: 'Eigentumswohnung' },
  { wert: 'WOHN_GESCHAEFTSHAUS', label: 'Wohn- und Geschäftshaus' }
];

/** Nutzung des Objekts (Immobile.jsx → REAL_ESTATE.USE). */
export const OBJEKTNUTZUNG_OPTIONEN = [
  { wert: 'EIGENNUTZUNG', label: 'vollständig eigengenutzt' },
  { wert: 'TEILVERMIETET', label: 'teilweise vermietet' },
  { wert: 'VERMIETET', label: 'vollständig vermietet' }
];

/** Beschäftigungsverhältnis (Applicant1: PERMANENT / LIMITED). */
export const BEFRISTUNG_OPTIONEN = [
  { wert: 'UNBEFRISTET', label: 'unbefristet' },
  { wert: 'BEFRISTET', label: 'befristet' }
];

const PEP_TIPP =
  'Politisch exponierte Person (§ 1 Abs. 12 GwG) — Pflichtangabe für KYC/AML. ' +
  'Auch nahestehende Personen sind anzugeben.';

/* ── Spaltenmaße ──────────────────────────────────────────────────────────── */

const DRITTEL = { xs: 12, sm: 6, md: 4 };
const HALB = { xs: 12, sm: 6 };
const VOLL = { xs: 12 };
const SCHMAL = { xs: 6, sm: 3, md: 2 };

/* ── Antragsteller ────────────────────────────────────────────────────────── */
// `basis` ist der Pfadpräfix: 'antragsteller.at1' bzw. 'antragsteller.at2'.
// Beide Antragsteller teilen sich denselben Katalog — ein Feld, das nur bei
// AT1 stünde, fehlte in der Bank-Selbstauskunft für AT2 genauso.

/** Person — Reihenfolge wie Applicant1 (Anrede → Name → Kontakt → Geburt). */
function felderPerson(basis) {
  return [
    {
      pfad: `${basis}.person.anrede`,
      label: 'Anrede',
      typ: 'select',
      optionen: ANREDE_OPTIONEN,
      spalten: SCHMAL,
      pflicht: true
    },
    { pfad: `${basis}.person.titel`, label: 'Titel (Prof./Dr.)', typ: 'text', spalten: SCHMAL },
    {
      pfad: `${basis}.person.vorname`,
      label: 'Vorname',
      typ: 'text',
      spalten: DRITTEL,
      pflicht: true
    },
    {
      pfad: `${basis}.person.nachname`,
      label: 'Nachname',
      typ: 'text',
      spalten: DRITTEL,
      pflicht: true
    },
    { pfad: `${basis}.person.telefon`, label: 'Telefon', typ: 'text', spalten: DRITTEL },
    { pfad: `${basis}.person.email`, label: 'E-Mail', typ: 'text', spalten: DRITTEL },
    {
      pfad: `${basis}.person.geburtsdatum`,
      label: 'Geburtsdatum',
      typ: 'datum',
      spalten: DRITTEL,
      pflicht: true
    },
    { pfad: `${basis}.person.geburtsort`, label: 'Geburtsort', typ: 'text', spalten: DRITTEL },
    {
      pfad: `${basis}.person.familienstand`,
      label: 'Familienstand',
      typ: 'select',
      optionen: FAMILIENSTAND_OPTIONEN,
      spalten: DRITTEL,
      pflicht: true
    },
    {
      pfad: `${basis}.person.trennungsvereinbarung`,
      label: 'Trennungsvereinbarung getroffen',
      typ: 'bool',
      spalten: DRITTEL,
      tipp: 'Nur bei getrennt lebend/geschieden relevant — Institute fragen die Vereinbarung ab.'
    },
    {
      pfad: `${basis}.person.nationalitaet`,
      label: 'Staatsangehörigkeit',
      typ: 'select',
      optionen: NATIONALITAET_OPTIONEN,
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.person.steuerId`,
      label: 'Steuer-Identifikationsnummer',
      typ: 'text',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.person.inDeutschlandSeit`,
      label: 'in Deutschland seit (Nicht-EU)',
      typ: 'datum',
      spalten: DRITTEL,
      tipp: 'Nur bei Staatsangehörigkeit außerhalb der EU auszufüllen.'
    },
    {
      pfad: `${basis}.person.aufenthaltstitel`,
      label: 'Aufenthaltstitel (Nicht-EU)',
      typ: 'text',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.person.ausweisart`,
      label: 'Legitimation',
      typ: 'select',
      optionen: AUSWEIS_OPTIONEN,
      spalten: DRITTEL
    },
    { pfad: `${basis}.person.ausweisnummer`, label: 'Ausweisnummer', typ: 'text', spalten: DRITTEL }
  ];
}

/** Anschrift + Voranschrift (Applicant1 → livingSituation). */
function felderAnschrift(basis) {
  return [
    {
      pfad: `${basis}.anschrift.strasse`,
      label: 'Straße',
      typ: 'text',
      spalten: DRITTEL,
      pflicht: true
    },
    { pfad: `${basis}.anschrift.hausnummer`, label: 'Nr.', typ: 'text', spalten: SCHMAL },
    { pfad: `${basis}.anschrift.plz`, label: 'PLZ', typ: 'text', spalten: SCHMAL, pflicht: true },
    { pfad: `${basis}.anschrift.ort`, label: 'Ort', typ: 'text', spalten: DRITTEL, pflicht: true },
    {
      pfad: `${basis}.anschrift.seit`,
      label: 'wohnhaft seit',
      typ: 'datum',
      spalten: DRITTEL,
      tipp: 'Liegt der Einzug weniger als 24 Monate zurück, verlangen die meisten Institute zusätzlich die Voranschrift.'
    },
    {
      pfad: `${basis}.anschrift.wohnsituation`,
      label: 'Wohnsituation',
      typ: 'select',
      optionen: WOHNSITUATION_OPTIONEN,
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.voranschrift.strasse`,
      label: 'Voranschrift — Straße',
      typ: 'text',
      spalten: DRITTEL
    },
    { pfad: `${basis}.voranschrift.hausnummer`, label: 'Nr.', typ: 'text', spalten: SCHMAL },
    { pfad: `${basis}.voranschrift.plz`, label: 'PLZ', typ: 'text', spalten: SCHMAL },
    { pfad: `${basis}.voranschrift.ort`, label: 'Ort', typ: 'text', spalten: DRITTEL }
  ];
}

/** Beschäftigung (Applicant1 → Beruf/Arbeitgeber/Probezeit/Rente). */
function felderBeschaeftigung(basis) {
  return [
    {
      pfad: `${basis}.beschaeftigung.art`,
      label: 'Art der Beschäftigung',
      typ: 'select',
      optionen: BESCHAEFTIGUNG_OPTIONEN,
      spalten: DRITTEL,
      pflicht: true
    },
    {
      pfad: `${basis}.beschaeftigung.beruf`,
      label: 'Ausgeübter Beruf',
      typ: 'text',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.berufsbezeichnung`,
      label: 'Berufsbezeichnung / Position',
      typ: 'text',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.arbeitgeber`,
      label: 'Arbeitgeber / Firma',
      typ: 'text',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.arbeitgeberInDeutschland`,
      label: 'Arbeitgeber sitzt in Deutschland',
      typ: 'bool',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.branche`,
      label: 'Branche',
      typ: 'select',
      optionen: BRANCHE_OPTIONEN,
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.seit`,
      label: 'beschäftigt seit',
      typ: 'datum',
      spalten: DRITTEL,
      pflicht: true,
      tipp: 'Innerhalb der Probezeit lehnen viele Institute ein Blankodarlehen ab.'
    },
    {
      pfad: `${basis}.beschaeftigung.befristung`,
      label: 'Beschäftigungsverhältnis',
      typ: 'select',
      optionen: BEFRISTUNG_OPTIONEN,
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.befristetBis`,
      label: 'befristet bis',
      typ: 'datum',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.probezeit`,
      label: 'in Probezeit',
      typ: 'bool',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.selbststaendigSeit`,
      label: 'selbstständig / freiberuflich seit',
      typ: 'datum',
      spalten: DRITTEL,
      tipp: 'Nur bei Selbstständigen und Freiberuflern. Die meisten Institute verlangen mindestens zwei abgeschlossene Geschäftsjahre.'
    },
    {
      pfad: `${basis}.beschaeftigung.renteneintritt`,
      label: 'Renteneintritt (geplant)',
      typ: 'datum',
      spalten: DRITTEL,
      tipp: 'Reicht die Laufzeit über den Renteneintritt hinaus, prüfen die Institute die Situation danach.'
    },
    {
      pfad: `${basis}.beschaeftigung.gesetzlicheRente`,
      label: 'erwartete gesetzliche Rente mtl.',
      typ: 'betrag',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.beschaeftigung.privateRente`,
      label: 'erwartete private Rente mtl.',
      typ: 'betrag',
      spalten: DRITTEL
    }
  ];
}

/** Einkommen des Antragstellers (Applicant1 → Netto/Gehälter + Riester-Block). */
function felderEinkommen(basis) {
  return [
    {
      pfad: `${basis}.einkommen.nettoMonat`,
      label: 'Nettoeinkommen mtl.',
      typ: 'betrag',
      spalten: DRITTEL,
      pflicht: true,
      tipp: 'Regelmäßiges Nettoeinkommen ohne Einmalzahlungen.'
    },
    {
      pfad: `${basis}.einkommen.gehaelterProJahr`,
      label: 'Gehälter pro Jahr',
      typ: 'select',
      optionen: GEHAELTER_OPTIONEN,
      spalten: DRITTEL,
      tipp: 'Urlaubs- und Weihnachtsgeld gehen über die Anzahl der Gehälter in die Rechnung ein — so rechnen die Institute.'
    },
    {
      pfad: `${basis}.einkommen.variabel`,
      label: 'Variables Einkommen mtl.',
      typ: 'betrag',
      spalten: DRITTEL,
      tipp: 'Provisionen, Boni, Überstunden. Institute rechnen davon meist nur einen Teil an.'
    },
    {
      pfad: `${basis}.einkommen.nebentaetigkeit`,
      label: 'Nebentätigkeit mtl.',
      typ: 'betrag',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.einkommen.unterhaltErhalten`,
      label: 'Unterhalt erhalten mtl.',
      typ: 'betrag',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.einkommen.sonstige`,
      label: 'Sonstige Einnahmen mtl.',
      typ: 'betrag',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.einkommen.sozialversicherungsnummer`,
      label: 'Sozialversicherungsnummer',
      typ: 'text',
      spalten: DRITTEL,
      tipp: 'Nur für Wohn-Riester nötig; für ein reines Blankodarlehen optional.'
    },
    {
      pfad: `${basis}.einkommen.bruttoVorjahr`,
      label: 'Bruttoeinkommen Vorjahr',
      typ: 'betrag',
      spalten: DRITTEL
    },
    {
      pfad: `${basis}.einkommen.bruttoLaufendesJahr`,
      label: 'Bruttoeinkommen laufendes Jahr',
      typ: 'betrag',
      spalten: DRITTEL
    }
  ];
}

/** Erklärungen je Antragsteller (PEP/SCHUFA — KYC-Pflicht). */
function felderErklaerungen(basis) {
  return [
    {
      pfad: `${basis}.erklaerungen.pep`,
      label: 'PEP-Status',
      typ: 'select',
      optionen: PEP_OPTIONEN,
      spalten: HALB,
      pflicht: true,
      tipp: PEP_TIPP
    },
    {
      pfad: `${basis}.erklaerungen.schufaEinwilligung`,
      label: 'SCHUFA-Einwilligung erteilt',
      typ: 'bool',
      spalten: HALB,
      pflicht: true,
      tipp: 'Ohne Einwilligung kann kein Institut die Anfrage bearbeiten. Den Wortlaut stellt das jeweilige Institut.'
    },
    {
      pfad: `${basis}.erklaerungen.keineInsolvenz`,
      label: 'Keine laufende Insolvenz / eidesstattliche Versicherung',
      typ: 'bool',
      spalten: HALB
    },
    {
      pfad: `${basis}.erklaerungen.keineZahlungsrueckstaende`,
      label: 'Keine Zahlungsrückstände bei laufenden Krediten',
      typ: 'bool',
      spalten: HALB
    }
  ];
}

/** Alle Abschnitte EINES Antragstellers. `nr` ist 1 oder 2. */
export function abschnitteAntragsteller(nr) {
  const basis = `antragsteller.at${nr}`;

  return [
    { id: `at${nr}-person`, titel: 'Person', icon: 'tabler:user', felder: felderPerson(basis) },
    {
      id: `at${nr}-anschrift`,
      titel: 'Anschrift',
      icon: 'tabler:map-pin',
      felder: felderAnschrift(basis)
    },
    {
      id: `at${nr}-beschaeftigung`,
      titel: 'Beschäftigung',
      icon: 'tabler:briefcase',
      felder: felderBeschaeftigung(basis)
    },
    {
      id: `at${nr}-einkommen`,
      titel: 'Einkommen',
      icon: 'tabler:trending-up',
      felder: felderEinkommen(basis)
    },
    {
      id: `at${nr}-erklaerungen`,
      titel: 'Erklärungen',
      icon: 'tabler:file-check',
      felder: felderErklaerungen(basis)
    }
  ];
}

/* ── Haushalt (FinancialGroups der Klassik-Akte) ──────────────────────────── */

/** Ⅰ Vermögen — Gruppen und Unterfelder wie FinancialGroups (ASSETS). */
export const FELDER_VERMOEGEN = [
  {
    pfad: 'vermoegen.bankGuthaben',
    label: 'Bank- & Sparguthaben',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.bankZinsertrag',
    label: '… Zinsertrag p. a.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.wertpapiere',
    label: 'Wertpapiere / Depot (Kurswert)',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.wertpapiereDividende',
    label: '… Dividenden p. a.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.bausparAngespart',
    label: 'Bausparvertrag (angespart)',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.bausparBeitrag',
    label: '… Sparbeitrag mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.lebensversicherung',
    label: 'Lebensversicherung (Rückkaufswert)',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.lebensversicherungBeitrag',
    label: '… Beitrag mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vermoegen.sparplaene',
    label: 'Sparpläne (aktueller Wert)',
    typ: 'betrag',
    spalten: DRITTEL
  },
  { pfad: 'vermoegen.sparplaeneBeitrag', label: '… Beitrag mtl.', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'vermoegen.immobilien', label: 'Immobilienvermögen', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'vermoegen.sonstiges', label: 'Sonstiges Vermögen', typ: 'betrag', spalten: DRITTEL }
];

/** Ⅱ Einnahmen des Haushalts, die keinem Antragsteller einzeln gehören. */
export const FELDER_HAUSHALT_EINNAHMEN = [
  { pfad: 'einnahmen.kindergeld', label: 'Kindergeld mtl.', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'einnahmen.mieteinnahmen', label: 'Mieteinnahmen mtl.', typ: 'betrag', spalten: DRITTEL },
  {
    pfad: 'einnahmen.dauerhafteRente',
    label: 'Dauerhafte Rente mtl.',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Nur dauerhaft laufende Renten (z. B. Erwerbsminderung, Betriebsrente).'
  },
  { pfad: 'einnahmen.sonstige', label: 'Sonstige Einnahmen mtl.', typ: 'betrag', spalten: DRITTEL }
];

/** Ⅲ Ausgaben (FinancialGroups → EXPENSE). */
export const FELDER_AUSGABEN = [
  {
    pfad: 'ausgaben.wohnkosten',
    label: 'Miete / Wohnkosten mtl.',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Kaltmiete bzw. Hausgeld. Bei Wohneigentum ohne Zins und Tilgung — die stehen unter Verbindlichkeiten.'
  },
  {
    pfad: 'ausgaben.unterhaltGezahlt',
    label: 'Unterhaltsverpflichtung mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'ausgaben.privateKrankenkasse',
    label: 'Private Krankenversicherung mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'ausgaben.versicherungen',
    label: 'Sonstige Versicherungen mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  { pfad: 'ausgaben.sonstige', label: 'Sonstige Ausgaben mtl.', typ: 'betrag', spalten: DRITTEL }
];

/** Ⅳ Verbindlichkeiten (FinancialGroups → LIABILITIES). */
export const FELDER_VERBINDLICHKEITEN = [
  {
    pfad: 'verbindlichkeiten.ratenkredite',
    label: 'Ratenkredit / Leasing — Rate mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'verbindlichkeiten.ratenkrediteRestschuld',
    label: '… Restschuld',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'verbindlichkeiten.privatdarlehen',
    label: 'Privatdarlehen — Rate mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'verbindlichkeiten.immobilienkredite',
    label: 'Immobiliendarlehen — Rate mtl.',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Zins und Tilgung bestehender Objektfinanzierungen — auch für das zu modernisierende Objekt.'
  },
  {
    pfad: 'verbindlichkeiten.sonstige',
    label: 'Sonstige Verbindlichkeiten mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  }
];

/** Haushaltsgröße und Mitverpflichtung. */
export const FELDER_HAUSHALT = [
  { pfad: 'haushalt.erwachsene', label: 'Erwachsene im Haushalt', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'haushalt.kinderAnzahl',
    label: 'Unterhaltsberechtigte Kinder',
    typ: 'text',
    spalten: DRITTEL
  },
  {
    pfad: 'haushalt.partnerMitverpflichtet',
    label: 'Partner wird mitverpflichtet',
    typ: 'bool',
    spalten: DRITTEL,
    tipp: 'Manche Tarife verlangen die Mitverpflichtung zwingend (Tariffeld „Lebenspartner mitverpflichten").'
  }
];

/** Bankverbindung (Klassik: BankDetails). */
export const FELDER_BANK = [
  { pfad: 'bank.kontoinhaber', label: 'Kontoinhaber', typ: 'text', spalten: DRITTEL },
  { pfad: 'bank.iban', label: 'IBAN', typ: 'text', spalten: DRITTEL },
  { pfad: 'bank.bic', label: 'BIC', typ: 'text', spalten: DRITTEL },
  { pfad: 'bank.institut', label: 'Kreditinstitut', typ: 'text', spalten: DRITTEL }
];

/* ── Objekt (Klassik-Reiter „Immobilie") ──────────────────────────────────── */

export const FELDER_OBJEKT = [
  { pfad: 'objekt.strasse', label: 'Straße', typ: 'text', spalten: DRITTEL, pflicht: true },
  { pfad: 'objekt.hausnummer', label: 'Nr.', typ: 'text', spalten: SCHMAL },
  { pfad: 'objekt.plz', label: 'PLZ', typ: 'text', spalten: SCHMAL, pflicht: true },
  { pfad: 'objekt.ort', label: 'Ort', typ: 'text', spalten: DRITTEL, pflicht: true },
  {
    pfad: 'objekt.objektart',
    label: 'Objektart',
    typ: 'select',
    optionen: OBJEKTART_OPTIONEN,
    spalten: DRITTEL,
    pflicht: true
  },
  {
    pfad: 'objekt.nutzung',
    label: 'Nutzung',
    typ: 'select',
    optionen: OBJEKTNUTZUNG_OPTIONEN,
    spalten: DRITTEL,
    tipp: 'Bei vermieteten Einheiten rechnen die Institute die Mieteinnahmen mit — dann bitte oben unter Einnahmen erfassen.'
  },
  { pfad: 'objekt.baujahr', label: 'Baujahr', typ: 'text', spalten: DRITTEL },
  { pfad: 'objekt.wohnflaeche', label: 'Wohnfläche (m²)', typ: 'text', spalten: DRITTEL },
  { pfad: 'objekt.grundstueck', label: 'Grundstück (m²)', typ: 'text', spalten: DRITTEL },
  { pfad: 'objekt.einheiten', label: 'Wohneinheiten', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'objekt.eigentumSeit',
    label: 'im Eigentum seit',
    typ: 'datum',
    spalten: DRITTEL,
    tipp: 'Reine Beratungsangabe — ein Blankodarlehen prüft kein Grundbuch.'
  },
  {
    pfad: 'objekt.energieausweis',
    label: 'Energieausweis liegt vor',
    typ: 'bool',
    spalten: DRITTEL,
    tipp: 'Für KfW-/BAFA-Programme regelmäßig Voraussetzung.'
  },
  {
    pfad: 'objekt.bestandsdarlehen',
    label: 'Bestehende Objektdarlehen (Restschuld)',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Die laufende Rate gehört zusätzlich unter Verbindlichkeiten.'
  }
];

/* ── Vorhaben = Eingabe der Angebotsrechnung ──────────────────────────────── */
//
// ACHTUNG: Die Pfade unter `vorhaben.` tragen EXAKT die Schlüssel aus
// WIDGET_DEFAULTS. Die Angebotsrechnung (trefferliste) bekommt `modDaten.
// vorhaben` unverändert übergeben — wer hier umbenennt, bricht die Rechnung.

export const FELDER_VORHABEN = [
  {
    pfad: 'vorhaben.massnahmenArten',
    label: 'Maßnahmenarten',
    typ: 'mehrfach',
    optionen: MASSNAHMEN_ARTEN.map((m) => ({ wert: m.value, label: m.label })),
    spalten: VOLL,
    pflicht: true,
    tipp: 'Steuert die Tarifauswahl: Tarife mit gepflegter Maßnahmenliste erscheinen nur, wenn sie ALLE gewählten Arten abdecken.'
  },
  {
    pfad: 'vorhaben.massnahmenKosten',
    label: 'Maßnahmenkosten gesamt',
    typ: 'betrag',
    spalten: DRITTEL,
    pflicht: true
  },
  {
    pfad: 'vorhaben.eigenleistung',
    label: 'Eigenleistung (Muskelhypothek)',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Wird nur bis zum tariflichen Deckel angerechnet; der ungedeckte Rest steht in der Herleitung.'
  },
  {
    pfad: 'vorhaben.foerderProgramm',
    label: 'Förderprogramm',
    typ: 'select',
    optionen: FOERDER_PROGRAMME.filter((f) => f.value).map((f) => ({
      wert: f.value,
      label: f.label
    })),
    spalten: DRITTEL,
    tipp: 'Nur als Referenz. Sätze und Höchstbeträge ändern sich mehrmals jährlich und stehen bewusst nicht im Code — den erwarteten Zuschuss bitte als Betrag erfassen.'
  },
  {
    pfad: 'vorhaben.foerderZuschuss',
    label: 'Erwarteter Zuschuss (KfW/BAFA)',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'vorhaben.nachweisStand',
    label: 'Verwendungsnachweis',
    typ: 'select',
    optionen: NACHWEIS_OPTIONEN.map((n) => ({ wert: n.value, label: n.label })),
    spalten: DRITTEL
  },
  {
    pfad: 'vorhaben.auszahlungsArt',
    label: 'Auszahlung',
    typ: 'select',
    optionen: AUSZAHLUNG_OPTIONEN.map((a) => ({ wert: a.value, label: a.label })),
    spalten: DRITTEL
  },
  {
    pfad: 'vorhaben.beschreibung',
    label: 'Beschreibung des Vorhabens',
    typ: 'text',
    spalten: VOLL,
    tipp: 'Wandert in die Anfrage an das Institut — bitte konkret: Gewerke, Umfang, geplanter Zeitraum.'
  }
];

/* ── Abschnittsregister ───────────────────────────────────────────────────── */

/** Haushaltsabschnitte (gemeinsam für beide Antragsteller). */
export const ABSCHNITTE_HAUSHALT = [
  { id: 'haushalt', titel: 'Haushalt', icon: 'tabler:users', felder: FELDER_HAUSHALT },
  {
    id: 'einnahmen',
    titel: 'Weitere Einnahmen',
    icon: 'tabler:trending-up',
    felder: FELDER_HAUSHALT_EINNAHMEN
  },
  { id: 'ausgaben', titel: 'Ausgaben', icon: 'tabler:trending-down', felder: FELDER_AUSGABEN },
  {
    id: 'verbindlichkeiten',
    titel: 'Verbindlichkeiten',
    icon: 'tabler:credit-card',
    felder: FELDER_VERBINDLICHKEITEN
  },
  { id: 'vermoegen', titel: 'Vermögen', icon: 'tabler:pig-money', felder: FELDER_VERMOEGEN },
  { id: 'bank', titel: 'Bankverbindung', icon: 'tabler:building-bank', felder: FELDER_BANK }
];

export const ABSCHNITTE_OBJEKT = [
  { id: 'objekt', titel: 'Objektdaten', icon: 'tabler:home', felder: FELDER_OBJEKT }
];

export const ABSCHNITTE_VORHABEN = [
  {
    id: 'vorhaben',
    titel: 'Maßnahmen & Finanzierungsbedarf',
    icon: 'tabler:tools',
    felder: FELDER_VORHABEN
  }
];

/** Jeder Abschnitt der Akte, in Erfassungsreihenfolge. */
export function alleAbschnitte({ zweiterAntragsteller = false } = {}) {
  return [
    ...abschnitteAntragsteller(1),
    ...(zweiterAntragsteller ? abschnitteAntragsteller(2) : []),
    ...ABSCHNITTE_HAUSHALT,
    ...ABSCHNITTE_OBJEKT,
    ...ABSCHNITTE_VORHABEN
  ];
}

/* ── Startzustand ─────────────────────────────────────────────────────────── */

/**
 * Vorbelegung des Vorhabens.
 *
 * Basis ist WIDGET_DEFAULTS (Laufzeit, Produktart, Zweck, Sortierung) — aber
 * OHNE dessen Startbeträge: im Kundenwidget sind 30.000 € ein Startwert für die
 * Schnellrechnung, in der AKTE wären sie eine Behauptung. Eine frisch angelegte
 * Akte zeigte sonst einen Darlehensbedarf, den niemand erfasst hat, und würde
 * als „schon ausgefüllt" durch die Vollständigkeitsrechnung laufen.
 */
export const VORHABEN_START = {
  ...WIDGET_DEFAULTS,
  // Bewusst `undefined`, nicht 0: `istGefuellt` (pro/nativ/feldWerkzeuge) wertet
  // eine 0 als Angabe — bei Beträgen zu Recht, denn „0 €" kann eine Aussage
  // sein. Eine frische Akte hätte damit ein Pflichtfeld „erfüllt", ohne dass
  // jemand etwas erfasst hat. Gerechnet wird trotzdem sauber: darlehensBedarf
  // liest `Number(undefined) || 0`.
  massnahmenKosten: undefined,
  amount: undefined
};

/**
 * Leere Akte. `vorhaben` startet auf VORHABEN_START, damit die
 * Angebotsrechnung vom ersten Aufschlagen an eine gültige Eingabe hat.
 */
export const AKTE_START = {
  antragsteller: { at1: {}, at2: {} },
  zweiterAntragsteller: false,
  kinder: [],
  haushalt: {},
  einnahmen: {},
  ausgaben: {},
  verbindlichkeiten: {},
  vermoegen: {},
  bank: {},
  objekt: {},
  vorhaben: { ...VORHABEN_START },
  /** Vom Berater gemerkte Angebote (Kennung + Momentaufnahme der Rechnung). */
  gemerkteAngebote: [],
  /** Freie Notizen zum Vorgang. */
  notizen: ''
};

/** Gespeicherten Stand mit dem Startzustand auffüllen (fehlende Ebenen). */
export function akteAusStand(stand) {
  const d = stand && typeof stand === 'object' ? stand : {};

  return {
    ...AKTE_START,
    ...d,
    antragsteller: {
      at1: d.antragsteller?.at1 ?? {},
      at2: d.antragsteller?.at2 ?? {}
    },
    kinder: Array.isArray(d.kinder) ? d.kinder : [],
    haushalt: d.haushalt ?? {},
    einnahmen: d.einnahmen ?? {},
    ausgaben: d.ausgaben ?? {},
    verbindlichkeiten: d.verbindlichkeiten ?? {},
    vermoegen: d.vermoegen ?? {},
    bank: d.bank ?? {},
    objekt: d.objekt ?? {},
    // Alt-Vorgänge ohne `vorhaben` bekommen die Vorgabe, sonst stünde die
    // Angebotsrechnung ohne Laufzeit und Produktart da.
    vorhaben: { ...VORHABEN_START, ...(d.vorhaben ?? {}) },
    gemerkteAngebote: Array.isArray(d.gemerkteAngebote) ? d.gemerkteAngebote : []
  };
}

/* ── Rechnen ──────────────────────────────────────────────────────────────── */

const zahl = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};

const cent = (v) => Math.round(v * 100) / 100;

/** Gehälter/Jahr als Faktor — 'DREIZEHN' → 13. Ohne Angabe: 12. */
export function gehaelterProJahr(wert) {
  const karte = {
    ZWOELF: 12,
    ZWOELF_EINHALB: 12.5,
    DREIZEHN: 13,
    DREIZEHN_EINHALB: 13.5,
    VIERZEHN: 14,
    VIERZEHN_EINHALB: 14.5,
    FUENFZEHN: 15
  };

  return karte[String(wert)] ?? 12;
}

/**
 * Monatliches Einkommen EINES Antragstellers.
 *
 * Das Netto wird über die Gehälter pro Jahr auf zwölf Monate umgelegt — bei
 * 13 Gehältern sind das 13/12 des Monatsnettos. Genau so rechnen die
 * Institute; die Klassik-Akte fragt die Gehälterzahl deshalb ab.
 */
export function einkommenAntragsteller(at = {}) {
  const e = at.einkommen ?? {};
  const faktor = gehaelterProJahr(e.gehaelterProJahr) / 12;

  return cent(
    zahl(e.nettoMonat) * faktor +
      zahl(e.variabel) +
      zahl(e.nebentaetigkeit) +
      zahl(e.unterhaltErhalten) +
      zahl(e.sonstige)
  );
}

/**
 * Haushaltsrechnung über beide Antragsteller.
 *
 * Beratungsgröße OHNE Haushaltspauschale — die setzt jedes Institut selbst an,
 * und eine erfundene Pauschale wäre schlechter als gar keine. Ersetzt keine
 * Kapitaldienstprüfung.
 *
 * @returns {{einnahmen:number, ausgaben:number, frei:number,
 *            at1:number, at2:number}}
 */
export function haushaltsRechnungAkte(daten = {}) {
  const at1 = einkommenAntragsteller(daten.antragsteller?.at1);
  const at2 = daten.zweiterAntragsteller ? einkommenAntragsteller(daten.antragsteller?.at2) : 0;

  const w = daten.einnahmen ?? {};
  const einnahmen =
    at1 +
    at2 +
    zahl(w.kindergeld) +
    zahl(w.mieteinnahmen) +
    zahl(w.dauerhafteRente) +
    zahl(w.sonstige);

  const a = daten.ausgaben ?? {};
  const v = daten.verbindlichkeiten ?? {};
  const ausgaben =
    zahl(a.wohnkosten) +
    zahl(a.unterhaltGezahlt) +
    zahl(a.privateKrankenkasse) +
    zahl(a.versicherungen) +
    zahl(a.sonstige) +
    zahl(v.ratenkredite) +
    zahl(v.privatdarlehen) +
    zahl(v.immobilienkredite) +
    zahl(v.sonstige);

  return {
    at1,
    at2,
    einnahmen: cent(einnahmen),
    ausgaben: cent(ausgaben),
    // Darf negativ werden — ein negativer Überschuss ist ein Befund, kein
    // Fehler, und genau den braucht die Beratung.
    frei: cent(einnahmen - ausgaben)
  };
}

/** Trägt der Überschuss die Rate? `null`, wenn keine Rate vorliegt. */
export function rateGedecktAkte(daten, rateMonatlich) {
  const rate = zahl(rateMonatlich);
  if (rate <= 0) return null;
  const { frei } = haushaltsRechnungAkte(daten);

  return { traegt: frei >= rate, rest: cent(frei - rate) };
}

/**
 * Darlehensbedarf des Vorgangs — dieselbe Rechnung wie im Kundenwidget,
 * gefüttert aus `vorhaben`.
 */
export function bedarfDerAkte(daten = {}) {
  const v = daten.vorhaben ?? {};

  return darlehensBedarf({
    massnahmenKosten: v.massnahmenKosten,
    eigenleistung: v.eigenleistung,
    foerderZuschuss: v.foerderZuschuss
  });
}

/**
 * Eingabe für die Angebotsrechnung (trefferliste).
 *
 * `amount` ist IMMER der abgeleitete Bedarf, nie ein Eingabefeld — sonst
 * stünde in der Kundenpräsentation eine andere Zahl als in der Herleitung.
 */
export function widgetEingabe(daten = {}) {
  const v = { ...VORHABEN_START, ...(daten.vorhaben ?? {}) };
  const { bedarf } = bedarfDerAkte(daten);

  return {
    ...v,
    amount: bedarf,
    massnahmenArten: Array.isArray(v.massnahmenArten) ? v.massnahmenArten : []
  };
}

/* ── Vollständigkeit ──────────────────────────────────────────────────────── */

/** Pflichtfelder der Akte im aktuellen Zuschnitt (AT2 nur wenn aktiv). */
export function pflichtFelder(daten = {}) {
  return alleAbschnitte({ zweiterAntragsteller: Boolean(daten.zweiterAntragsteller) })
    .flatMap((a) => a.felder)
    .filter((f) => f.pflicht);
}

/** Erfüllungsgrad der Pflichtangaben in Prozent (0–100). */
export function vollstaendigkeitAkte(daten = {}) {
  const pflicht = pflichtFelder(daten);
  if (!pflicht.length) return 100;
  const gefuellt = pflicht.filter((f) => istGefuellt(liesPfad(daten, f.pfad))).length;

  return Math.round((gefuellt / pflicht.length) * 100);
}

/** Offene Pflichtfelder als Labels. */
export function offeneAktenfelder(daten = {}) {
  return pflichtFelder(daten)
    .filter((f) => !istGefuellt(liesPfad(daten, f.pfad)))
    .map((f) => f.label);
}

/** Füllstand eines einzelnen Abschnitts — „3/9" für die Kopfzeile. */
export function abschnittsFuellstand(abschnitt, daten = {}) {
  const felder = abschnitt?.felder ?? [];
  const gefuellt = felder.filter((f) => istGefuellt(liesPfad(daten, f.pfad))).length;

  return { gefuellt, gesamt: felder.length, text: `${gefuellt}/${felder.length}` };
}

/* ── Fachregeln ───────────────────────────────────────────────────────────── */

/**
 * AT1 = Antragsteller mit dem HÖHEREN Einkommen (Dauerregel über alle
 * Baufi-Module). Verdient AT2 mehr, gehören die beiden getauscht — die Akte
 * meldet das, tauscht aber nicht von selbst: der Tausch zieht Anschrift,
 * Beschäftigung und Erklärungen mit, das ist eine Entscheidung des Beraters.
 *
 * @returns {string} leer, wenn nichts zu melden ist
 */
export function at1RegelHinweis(daten = {}) {
  if (!daten.zweiterAntragsteller) return '';
  const e1 = einkommenAntragsteller(daten.antragsteller?.at1);
  const e2 = einkommenAntragsteller(daten.antragsteller?.at2);
  if (e2 <= e1) return '';

  return `Antragsteller 2 hat das höhere Einkommen (${e2.toLocaleString('de-DE')} € gegenüber ${e1.toLocaleString('de-DE')} €). Fachregel: Antragsteller 1 ist immer der mit dem höheren Einkommen — bitte tauschen.`;
}

/** Antragsteller 1 und 2 vertauschen (die Akte ruft das auf Beraterwunsch). */
export function tauscheAntragsteller(daten = {}) {
  return {
    ...daten,
    antragsteller: {
      at1: daten.antragsteller?.at2 ?? {},
      at2: daten.antragsteller?.at1 ?? {}
    }
  };
}

/** Anzeigename des Vorgangs aus der Akte (Fallback: Vorgangsdaten). */
export function fallNameAusAkte(daten, vorgang) {
  const p = daten?.antragsteller?.at1?.person ?? {};
  const name = [p.vorname, p.nachname].filter(Boolean).join(' ').trim();
  if (name) return name;

  return (
    (vorgang?.antragsteller ?? [])
      .map((a) => `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim() || a.firma)
      .filter(Boolean)
      .join(', ') ||
    vorgang?.name ||
    vorgang?.vorgangsnummer ||
    'Vorgang'
  );
}

/** Objektanschrift einzeilig (Kopfzeile, Vorgangs-`adresse`). */
export function objektAnschrift(daten = {}) {
  const o = daten.objekt ?? {};
  const strasse = [o.strasse, o.hausnummer].filter(Boolean).join(' ');
  const ort = [o.plz, o.ort].filter(Boolean).join(' ');

  return [strasse, ort].filter(Boolean).join(', ');
}
