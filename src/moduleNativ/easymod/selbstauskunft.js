// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Selbstauskunft: Feldkatalog und Haushaltsrechnung (reine Logik).
//
// Auftrag Martin 06.08.2026: „in easymod fehlt noch die selbstauskunft wie in
// easybaufi pro, bitte sie hier neben blankodarlehen".
//
// WARUM EINE EIGENE MASKE UND KEIN WIEDERVERWENDETES PRO-MODUL: die sieben
// vorhandenen Selbstauskunft-Dateien (dokumente-abschluss/selbstauskunftDaten,
// selbstauskunftPdf, haushalte-beteiligte/selbstauskunftDruck,
// pruefungen/SparkassenSelbstauskunft, services/selbstauskunftKlassik …) sind
// allesamt LESER über `applicantData` eines Pro-Falls — sie erzeugen PDF,
// Druckstück oder Einreichungsschreiben aus bereits erfassten Daten. Erfasst
// wird in der Pro-Akte über AntragstellerBasis, das fest an Haushalte, Kinder,
// Beteiligte und den EP2-Abgleich gebunden ist. EasyMod ist ein
// Beratungsmodul OHNE Fall: es gibt kein applicantData, in das geschrieben
// werden könnte.
//
// Übernommen ist deshalb die FORMSPRACHE, nicht die Fallbindung:
//   · dieselbe Feldform {pfad, label, typ, spalten, optionen, tipp},
//   · derselbe Renderer (src/pro/nativ/FeldKatalog),
//   · dieselben Auswahllisten (src/pro/nativ/antragstellerFelder) — Anrede,
//     Familienstand, Beschäftigung, PEP kommen NICHT als Kopie hierher, damit
//     eine spätere Übernahme in einen Fall nicht an abweichenden Schlüsseln
//     scheitert.
//
// UMFANG: was ein Institut für ein BLANKODARLEHEN wissen will. Alles rund um
// Objektbewertung, Grundschuld und Beleihung fehlt bewusst — konsistent zum
// Zuschnitt des Moduls.
//
// SPEICHERUNG: Die Selbstauskunft lebt im Modulzustand der laufenden Beratung,
// genau wie die Eingaben des Kundenwidgets. Sie wird NICHT in die Datenbank
// geschrieben — dafür fehlt der Fallbezug (siehe offene Punkte).
// ─────────────────────────────────────────────────────────────────────────────
import {
  ANREDE_OPTIONEN,
  BESCHAEFTIGUNG_OPTIONEN,
  FAMILIENSTAND_OPTIONEN,
  NATIONALITAET_OPTIONEN,
  PEP_OPTIONEN
} from '@/pro/nativ/antragstellerFelder';
import { istGefuellt, liesPfad } from '@/pro/nativ/feldWerkzeuge';

/** Wohnsituation — in der Pro-Akte steckt sie in der Bilanz, hier braucht es sie direkt. */
export const WOHNSITUATION_OPTIONEN = [
  { wert: 'EIGENTUM', label: 'Wohneigentum (selbst bewohnt)' },
  { wert: 'MIETE', label: 'zur Miete' },
  { wert: 'ELTERN', label: 'bei den Eltern' }
];

const PEP_TIPP =
  'Politisch exponierte Person (§ 1 Abs. 12 GwG) — Pflichtangabe für KYC/AML. ' +
  'Auch nahestehende Personen (Familie, bekanntermaßen nahestehende Personen) sind anzugeben.';

/* ── Feldkatalog ──────────────────────────────────────────────────────────── */
// `pflicht` steuert NUR die Vollständigkeitsanzeige — nichts wird blockiert.
// Eine Selbstauskunft entsteht im Gespräch und ist zwischendurch lückenhaft.

const DRITTEL = { xs: 12, sm: 6, md: 4 };
const HALB = { xs: 12, sm: 6 };

export const FELDER_PERSON = [
  {
    pfad: 'person.anrede',
    label: 'Anrede',
    typ: 'select',
    optionen: ANREDE_OPTIONEN,
    spalten: DRITTEL,
    pflicht: true
  },
  { pfad: 'person.vorname', label: 'Vorname', typ: 'text', spalten: DRITTEL, pflicht: true },
  { pfad: 'person.nachname', label: 'Nachname', typ: 'text', spalten: DRITTEL, pflicht: true },
  {
    pfad: 'person.geburtsdatum',
    label: 'Geburtsdatum',
    typ: 'datum',
    spalten: DRITTEL,
    pflicht: true
  },
  { pfad: 'person.geburtsort', label: 'Geburtsort', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'person.nationalitaet',
    label: 'Staatsangehörigkeit',
    typ: 'select',
    optionen: NATIONALITAET_OPTIONEN,
    spalten: DRITTEL
  },
  {
    pfad: 'person.familienstand',
    label: 'Familienstand',
    typ: 'select',
    optionen: FAMILIENSTAND_OPTIONEN,
    spalten: DRITTEL,
    pflicht: true
  },
  { pfad: 'person.telefon', label: 'Telefon', typ: 'text', spalten: DRITTEL },
  { pfad: 'person.email', label: 'E-Mail', typ: 'text', spalten: DRITTEL }
];

export const FELDER_ANSCHRIFT = [
  { pfad: 'anschrift.strasse', label: 'Straße', typ: 'text', spalten: DRITTEL, pflicht: true },
  { pfad: 'anschrift.hausnummer', label: 'Nr.', typ: 'text', spalten: { xs: 6, sm: 3, md: 2 } },
  {
    pfad: 'anschrift.plz',
    label: 'PLZ',
    typ: 'text',
    spalten: { xs: 6, sm: 3, md: 2 },
    pflicht: true
  },
  { pfad: 'anschrift.ort', label: 'Ort', typ: 'text', spalten: DRITTEL, pflicht: true },
  {
    pfad: 'anschrift.seit',
    label: 'wohnhaft seit',
    typ: 'datum',
    spalten: DRITTEL,
    tipp: 'Liegt der Einzug weniger als 24 Monate zurück, verlangen die meisten Institute zusätzlich die Voranschrift.'
  },
  {
    pfad: 'anschrift.wohnsituation',
    label: 'Wohnsituation',
    typ: 'select',
    optionen: WOHNSITUATION_OPTIONEN,
    spalten: DRITTEL
  },
  { pfad: 'voranschrift.strasse', label: 'Voranschrift — Straße', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'voranschrift.plz',
    label: 'Voranschrift — PLZ',
    typ: 'text',
    spalten: { xs: 6, sm: 3, md: 2 }
  },
  { pfad: 'voranschrift.ort', label: 'Voranschrift — Ort', typ: 'text', spalten: DRITTEL }
];

export const FELDER_BESCHAEFTIGUNG = [
  {
    pfad: 'beschaeftigung.art',
    label: 'Beschäftigungsart',
    typ: 'select',
    optionen: BESCHAEFTIGUNG_OPTIONEN,
    spalten: DRITTEL,
    pflicht: true
  },
  { pfad: 'beschaeftigung.beruf', label: 'Ausgeübter Beruf', typ: 'text', spalten: DRITTEL },
  { pfad: 'beschaeftigung.arbeitgeber', label: 'Arbeitgeber', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'beschaeftigung.seit',
    label: 'beschäftigt seit',
    typ: 'datum',
    spalten: DRITTEL,
    pflicht: true,
    tipp: 'Innerhalb der Probezeit lehnen viele Institute ein Blankodarlehen ab.'
  },
  {
    pfad: 'beschaeftigung.befristetBis',
    label: 'befristet bis (leer = unbefristet)',
    typ: 'datum',
    spalten: DRITTEL
  },
  { pfad: 'beschaeftigung.probezeit', label: 'in Probezeit', typ: 'bool', spalten: DRITTEL }
];

export const FELDER_EINNAHMEN = [
  {
    pfad: 'einkommen.nettoMonat',
    label: 'Nettoeinkommen mtl.',
    typ: 'betrag',
    spalten: DRITTEL,
    pflicht: true,
    tipp: 'Regelmäßiges Nettoeinkommen ohne Einmalzahlungen.'
  },
  {
    pfad: 'einkommen.sonderzahlungenJahr',
    label: 'Sonderzahlungen p. a.',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Urlaubs- und Weihnachtsgeld. Geht als Zwölftel in die Haushaltsrechnung ein — so rechnen die Institute.'
  },
  { pfad: 'einkommen.mieteinnahmen', label: 'Mieteinnahmen mtl.', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'einkommen.kindergeld', label: 'Kindergeld mtl.', typ: 'betrag', spalten: DRITTEL },
  {
    pfad: 'einkommen.unterhaltErhalten',
    label: 'Unterhalt erhalten mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  { pfad: 'einkommen.sonstige', label: 'Sonstige Einnahmen mtl.', typ: 'betrag', spalten: DRITTEL }
];

export const FELDER_AUSGABEN = [
  {
    pfad: 'ausgaben.wohnkosten',
    label: 'Miete / Wohnkosten mtl.',
    typ: 'betrag',
    spalten: DRITTEL,
    tipp: 'Kaltmiete bzw. Hausgeld. Bei Wohneigentum ohne Zins und Tilgung — die stehen unter Kreditraten.'
  },
  {
    pfad: 'ausgaben.kreditraten',
    label: 'Bestehende Kreditraten mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  { pfad: 'ausgaben.leasing', label: 'Leasing / Ratenkäufe mtl.', typ: 'betrag', spalten: DRITTEL },
  {
    pfad: 'ausgaben.unterhaltGezahlt',
    label: 'Unterhalt gezahlt mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  {
    pfad: 'ausgaben.versicherungen',
    label: 'Versicherungen mtl.',
    typ: 'betrag',
    spalten: DRITTEL
  },
  { pfad: 'ausgaben.sonstige', label: 'Sonstige Ausgaben mtl.', typ: 'betrag', spalten: DRITTEL }
];

export const FELDER_HAUSHALT = [
  { pfad: 'haushalt.erwachsene', label: 'Erwachsene im Haushalt', typ: 'text', spalten: DRITTEL },
  { pfad: 'haushalt.kinder', label: 'Unterhaltsberechtigte Kinder', typ: 'text', spalten: DRITTEL },
  {
    pfad: 'haushalt.partnerMitverpflichtet',
    label: 'Partner wird mitverpflichtet',
    typ: 'bool',
    spalten: DRITTEL,
    tipp: 'Manche Tarife verlangen die Mitverpflichtung zwingend (Tariffeld „Lebenspartner mitverpflichten").'
  },
  { pfad: 'vermoegen.guthaben', label: 'Bank-/Sparguthaben', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'vermoegen.wertpapiere', label: 'Wertpapiere / Depot', typ: 'betrag', spalten: DRITTEL },
  { pfad: 'vermoegen.immobilien', label: 'Immobilienvermögen', typ: 'betrag', spalten: DRITTEL }
];

export const FELDER_ERKLAERUNGEN = [
  {
    pfad: 'erklaerungen.pep',
    label: 'PEP-Status',
    typ: 'select',
    optionen: PEP_OPTIONEN,
    spalten: HALB,
    pflicht: true,
    tipp: PEP_TIPP
  },
  {
    pfad: 'erklaerungen.schufaEinwilligung',
    label: 'SCHUFA-Einwilligung erteilt',
    typ: 'bool',
    spalten: HALB,
    pflicht: true,
    tipp: 'Ohne Einwilligung kann kein Institut die Anfrage bearbeiten. Den Wortlaut stellt das jeweilige Institut.'
  },
  {
    pfad: 'erklaerungen.keineInsolvenz',
    label: 'Keine laufende Insolvenz / eidesstattliche Versicherung',
    typ: 'bool',
    spalten: HALB
  },
  {
    pfad: 'erklaerungen.keineZahlungsrueckstaende',
    label: 'Keine Zahlungsrückstände bei laufenden Krediten',
    typ: 'bool',
    spalten: HALB
  },
  { pfad: 'erklaerungen.bemerkung', label: 'Bemerkung (intern)', typ: 'text', spalten: { xs: 12 } }
];

/** Abschnitte der Maske. */
export const ABSCHNITTE = [
  { id: 'person', titel: 'Person', icon: 'tabler:user', felder: FELDER_PERSON },
  { id: 'anschrift', titel: 'Anschrift', icon: 'tabler:map-pin', felder: FELDER_ANSCHRIFT },
  {
    id: 'beschaeftigung',
    titel: 'Beschäftigung',
    icon: 'tabler:briefcase',
    felder: FELDER_BESCHAEFTIGUNG
  },
  { id: 'einnahmen', titel: 'Einnahmen', icon: 'tabler:trending-up', felder: FELDER_EINNAHMEN },
  { id: 'ausgaben', titel: 'Ausgaben', icon: 'tabler:trending-down', felder: FELDER_AUSGABEN },
  { id: 'haushalt', titel: 'Haushalt & Vermögen', icon: 'tabler:home', felder: FELDER_HAUSHALT },
  {
    id: 'erklaerungen',
    titel: 'Erklärungen',
    icon: 'tabler:file-check',
    felder: FELDER_ERKLAERUNGEN
  }
];

/** Alle Felder in einer Liste — Basis der Vollständigkeitsrechnung. */
export const ALLE_FELDER = ABSCHNITTE.flatMap((a) => a.felder);

/* ── Rechnen ──────────────────────────────────────────────────────────────── */

const zahl = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};

const cent = (v) => Math.round(v * 100) / 100;

/**
 * Haushaltsrechnung: monatliche Einnahmen minus monatliche Ausgaben.
 *
 * Sonderzahlungen (Urlaubs-/Weihnachtsgeld) gehen als ZWÖLFTEL ein — so rechnen
 * die Institute, und nur so ist die Zahl mit der Monatsrate vergleichbar.
 *
 * Der Wert ist eine BERATUNGSGRÖSSE, keine Kapitaldienstprüfung: Pauschalen für
 * die Lebenshaltung setzt jedes Institut selbst an und sind hier bewusst nicht
 * enthalten — eine erfundene Pauschale wäre schlechter als gar keine.
 *
 * @returns {{einnahmen:number, ausgaben:number, frei:number}}
 */
export function haushaltsRechnung(daten = {}) {
  const e = daten.einkommen ?? {};
  const a = daten.ausgaben ?? {};

  const einnahmen =
    zahl(e.nettoMonat) +
    zahl(e.sonderzahlungenJahr) / 12 +
    zahl(e.mieteinnahmen) +
    zahl(e.kindergeld) +
    zahl(e.unterhaltErhalten) +
    zahl(e.sonstige);

  const ausgaben =
    zahl(a.wohnkosten) +
    zahl(a.kreditraten) +
    zahl(a.leasing) +
    zahl(a.unterhaltGezahlt) +
    zahl(a.versicherungen) +
    zahl(a.sonstige);

  return {
    einnahmen: cent(einnahmen),
    ausgaben: cent(ausgaben),
    // Darf negativ werden — ein negativer Überschuss ist ein Befund, kein
    // Fehler, und genau den braucht die Beratung.
    frei: cent(einnahmen - ausgaben)
  };
}

/**
 * Trägt der Überschuss die Rate eines Angebots?
 *
 * Bewusst OHNE Sicherheitspuffer und Haushaltspauschale. Die Auskunft lautet
 * nur: reicht es rechnerisch überhaupt.
 *
 * @returns {{traegt:boolean, rest:number}|null} null, wenn keine Rate vorliegt
 */
export function rateGedeckt(daten, rateMonatlich) {
  const rate = zahl(rateMonatlich);
  if (rate <= 0) return null;
  const { frei } = haushaltsRechnung(daten);

  return { traegt: frei >= rate, rest: cent(frei - rate) };
}

/**
 * Vollständigkeitsgrad der Pflichtfelder in Prozent (0–100).
 * `istGefuellt` kommt aus den Pro-Feldwerkzeugen — dieselbe Regel wie dort.
 */
export function vollstaendigkeit(daten = {}) {
  const pflicht = ALLE_FELDER.filter((f) => f.pflicht);
  if (!pflicht.length) return 100;
  const gefuellt = pflicht.filter((f) => istGefuellt(liesPfad(daten, f.pfad))).length;

  return Math.round((gefuellt / pflicht.length) * 100);
}

/** Pflichtfelder, die noch fehlen — als Labels für die Hinweiszeile. */
export function offenePflichtfelder(daten = {}) {
  return ALLE_FELDER.filter((f) => f.pflicht && !istGefuellt(liesPfad(daten, f.pfad))).map(
    (f) => f.label
  );
}
