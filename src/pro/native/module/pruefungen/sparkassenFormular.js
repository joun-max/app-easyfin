// ─────────────────────────────────────────────────────────────────────────────
// Selbstauskunft „alle Sparkassen" (DSV-Vordruck 194252000) — Mapping der
// EasyBaufi-Pro-Analyse auf die XFA-Datenknoten des Originalformulars.
//
// Das PDF ist ein dynamisches XFA-Formular aus OSPlus: jedes Feld bindet per
// dataRef auf $record.PRINTJOB.PMSDATA.<FELDNAME>, wiederholbare Blöcke auf
// PMSDATA.<LISTE>[*]. Dieses Modul erzeugt daraus reine Daten — das Befüllen
// des PDFs macht server/pdf/xfaBefuellung.js.
//
// GRUNDREGEL (wie im gesamten Pro-Zweig): nichts raten. Fehlt eine Angabe,
// bleibt das Feld leer und wird in `luecken` gemeldet.
//
// ── SUMMENFELDER: der Vordruck rechnet NICHT (Befund 28.08.2026) ────────────
// Hier stand bisher die Annahme, EINNAHMEN_SUMME*/AUSGABEN_GESAMT/
// FREIESEINKOMMEN würden vom Formular selbst berechnet und dürften deshalb
// nicht gesetzt werden. Das ist falsch: im `template`-Paket der Vorlage trägt
// KEIN einziges dieser Felder ein <calculate>-Element (die einzigen acht im
// ganzen Vordruck gehören zum Menü-Button und zu den Seitenzahlen). Es sind
// reine numericEdit-Felder mit dataRef-Bindung; das „=" davor ist ein
// statisches <draw>. OSPlus liefert die Summen im Datenstrom mit — genau das
// macht summenFelder() jetzt auch. Ohne sie blieben „Summe monatlicher
// Einnahmen", „Gesamtsumme" und „Freies Einkommen" im erzeugten PDF leer.
//
// ── DATENQUELLE (Grund für „Vermögen und Finanzierungen liefern Nullen") ────
// Vermögen, Verbindlichkeiten und Immobiliendarlehen wurden hier früher direkt
// aus `proAnalyse.*` gelesen. Damit fehlte die halbe Wahrheit: die Positionen
// der KLASSISCHEN Erfassung (households.0.financialSituation.*) und die an den
// Bestandsobjekten hängenden Klassik-Darlehen
// (existingImmobilien[i].loanListCapture.loanList). Bei einem Fall, dessen
// Vermögen aus EP2 kommt, blieben alle Listen leer → Nullen im Vordruck.
// Gelesen wird jetzt über dieselbe Lesestelle wie die Bilanz
// (bilanz-vollausbau/bilanzDatenquelle.leseBilanzDaten → `vereint.*`, Pro ∪
// Klassik, dedupliziert). Dadurch gilt EIN Feldvokabular: geber/sollzins/
// bindStart/zinsbindungJahre bei Darlehen, gv bei LV, typ-Codes (rk/pk/rah/kk/av)
// bei Verbindlichkeiten. Die früheren Suchnamen (darlehensgeber, zins, beginn …)
// existierten in keinem der beiden Kataloge und trafen deshalb nie.
// ─────────────────────────────────────────────────────────────────────────────
import { parsedLenders } from '../../../../utils/loanAppKataloge';
import { liesPfad } from '../../feldWerkzeuge';
import { computeHaushaltBilanz, vereinigeBestandsObjekte } from '../../proAnalyseRechnen';
import { EP2_BESTAND, leseBilanzDaten } from '../bilanz-vollausbau/bilanzDatenquelle';
import {
  gleichePosition,
  klassikObjektDarlehen,
  vereinigePositionen
} from '../bilanz-vollausbau/klassikMatching';
import { nettoMonat } from '../einkommen-kalkulatoren/einkommenRechnen';
import {
  calcKindergeldHaushalt,
  datumDe,
  getNebenbeschAnrechenbarSumme,
  kinderListe
} from '../dokumente-abschluss/selbstauskunftDaten';
import { versicherungsAusgaben } from './versicherungenVordruck';

const P = 'proAnalyse';
export const AT1 = 'households.0.applicants.firstApplicant';
export const AT2 = 'households.0.applicants.secondApplicant';

/**
 * Monatliches Nettoeinkommen eines Antragstellers.
 * ACHTUNG: financialData.monthlyIncome ist bei Selbständigen/Freiberuflern ein
 * JAHRESwert. Die Umrechnung macht ausschließlich der zentrale Helfer
 * nettoMonat() aus einkommen-kalkulatoren/einkommenRechnen.js — hier wird
 * NIEMALS selbst durch 12 geteilt.
 */
export function atNetto(daten, basis) {
  return nettoMonat(
    liesPfad(daten, `${basis}.financialData.monthlyIncome`),
    liesPfad(daten, `${basis}.financialData.occupation.@type`)
  );
}

/** Die wiederholbaren Datenknoten des Vordrucks. */
export const LISTEN = [
  'KINDER',
  'ANSPAREN',
  'ABSICHERUNG',
  'IMMOBILIEN',
  'IMMOBILIEN_ABSICHERUNG',
  'FINANZIERUNG'
];

// ── Wertaufbereitung ────────────────────────────────────────────────────────

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

/** Erster belegter Wert aus mehreren möglichen Feldnamen einer Position. */
const ausFeldern = (obj, felder) => {
  for (const f of felder) {
    const w = obj?.[f];
    if (w !== undefined && w !== null && String(w).trim() !== '') return w;
  }
  return '';
};

/** numericEdit erwartet den Rohwert mit Punkt-Dezimaltrenner, ohne Tausender. */
export function zahlXfa(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';
  return (Math.round(n * 100) / 100).toFixed(2);
}

/** dateTimeEdit erwartet ISO (JJJJ-MM-TT), Textfelder das deutsche Format. */
export function datumIso(v) {
  const s = txt(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

const summe = (liste, feld) =>
  (Array.isArray(liste) ? liste : []).reduce((s, e) => s + (Number(e?.[feld]) || 0), 0);

/** Mieteinnahmen einer Bestandsimmobilie — Feldname je nach Erfassungsquelle. */
const mietwert = (immobilie) =>
  ausFeldern(immobilie, ['mieteinnahmen', 'miete', 'kaltmiete', 'mietEinnahmen', 'rentalIncome']);

/**
 * Klartext der EP2-Objekttypen (immobilie.typ['@type'], Auswahlliste in
 * views/components/forms/applicantStep2/Basisangaben.jsx). Ohne diese
 * Zuordnung blieb die Objektart-Spalte der Vordrucke leer, obwohl der Typ in
 * der Bestandserfassung liegt. Unbekannte Werte bleiben leer — nichts raten.
 */
const OBJEKTART_EP2 = {
  BAUGRUNDSTUECK: 'Baugrundstück',
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  REIHENHAUS: 'Reihenhaus',
  ZWEIFAMILIENHAUS: 'Zweifamilienhaus',
  MEHRFAMILIENHAUS: 'Mehrfamilienhaus'
};

/**
 * Eigentümer aus einer Grundbuchanalyse (Abteilung I).
 *
 * Geschrieben wird der Block von der Grundbuch-Auslese der Pro-Akte nach
 * `proAnalyse.objektZusatz[i].abt1` — derselbe Aufbau, den die KI-Route
 * api/vertraege/grundbuch-gegencheck liefert: `eigentuemerText` (Wortlaut der
 * Eigentümer-Spalte) und `eigentuemer[]` ({vorname, nachname}). Bevorzugt wird
 * die strukturierte Liste, weil der Wortlaut Anteilsbrüche und Geburtsdaten
 * mitschleppt („zu 1/2 …, geb. am …"), die in eine Vordruckzeile nicht passen.
 */
function grundbuchEigentuemer(quelle) {
  const abt1 = quelle?.abt1 ?? quelle?.grundbuch?.abt1;
  const liste = Array.isArray(abt1?.eigentuemer) ? abt1.eigentuemer : [];
  const namen = liste
    .map((e) => [txt(e?.nachname), txt(e?.vorname)].filter(Boolean).join(', '))
    .filter(Boolean);
  if (namen.length) return namen.join(' / ');

  return txt(abt1?.eigentuemerText);
}

/**
 * Name eines Antragstellers in der Schreibweise der Sparkassen-Vordrucke
 * („Nachname, Vorname") — identisch zu sparkassenAnlagen.atName().
 */
export function antragstellerName(daten, basis = AT1) {
  const vor = txt(liesPfad(daten, `${basis}.personData.person.firstName`));
  const nach = txt(liesPfad(daten, `${basis}.personData.person.lastName`));

  return [nach, vor].filter(Boolean).join(', ');
}

/**
 * Eigentümer eines Bestandsobjekts für die Vordrucke.
 *
 * FACHREGEL (Martin, 28.08.2026, wörtlich): „Objekteigentümer ist immer
 * Antragsteller außer die Grundbuchanalyse hat etwas anderes ergeben."
 * Daraus die Rangfolge:
 *   1. Grundbuch Abteilung I (belegt — sticht alles)
 *   2. am Objekt ausdrücklich ERFASSTER Eigentümer
 *   3. Antragsteller 1 als Vorbelegung
 *
 * Die dritte Stufe ist bewusst eine Ausnahme von der Grundregel „nichts raten":
 * ohne sie blieb die Eigentümerspalte in JEDEM erzeugten Vordruck leer, obwohl
 * der Regelfall feststeht. Sie greift nur, wenn weder Grundbuch noch Erfassung
 * etwas sagen.
 */
export function objektEigentuemer(daten, objekt) {
  return txt(objekt?.gbEigentuemer) || txt(objekt?.eigentuemer) || antragstellerName(daten, AT1);
}

/**
 * Bestandsimmobilien mit allen Angaben, die der Vordruck abfragt.
 * vereinigeBestandsObjekte() normalisiert nur Adresse, Marktwert und Miete —
 * Baujahr, Flächen und Eigentümer kommen aus der EP2-Erfassung bzw. den
 * Pro-Zusatzangaben und werden hier ergänzt.
 */
export function bestandsImmobilien(daten) {
  const ep2 =
    liesPfad(
      daten,
      'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'
    ) ?? [];
  const zusatz = liesPfad(daten, `${P}.objektZusatz`) ?? [];
  const vereinigt = vereinigeBestandsObjekte(ep2, zusatz) ?? [];

  return vereinigt.map((v, i) => {
    const roh = ep2[i]?.immobilie ?? ep2[i] ?? {};
    const z = (Array.isArray(zusatz) ? zusatz[i] : zusatz?.[i]) ?? {};
    const bau = roh?.typ?.building ?? roh?.building ?? {};
    // BELEGTE EP2-Pfade (identisch zu klassikMatching.klassikObjektKern):
    // Wohnfläche = typ.building.use.reside.totalArea,
    // Grundstücksfläche = typ.plotSize. Beide wurden hier vorher nicht gelesen,
    // deshalb blieben die Spalten „Wohnfläche" und „Grundstück" im Vordruck leer.
    const reside = bau?.use?.reside ?? {};
    const flaecheEp2 = reside?.totalArea;
    const plotEp2 = roh?.typ?.plotSize ?? roh?.plotSize;

    return {
      ...v,
      marktwert: v.marktwert || Number(ausFeldern(roh, ['marktwert', 'marketValue'])) || 0,
      mieteinnahmen: v.mieteinnahmen || Number(mietwert(roh)) || 0,
      baujahr:
        ausFeldern(z, ['baujahr']) ||
        ausFeldern(roh, ['baujahr', 'constructionYear']) ||
        ausFeldern(bau, ['constructionYear', 'baujahr']),
      wohnflaeche:
        ausFeldern(z, ['wohnflaeche']) ||
        ausFeldern(roh, ['wohnflaeche', 'livingSpace']) ||
        ausFeldern(bau, ['livingSpace', 'wohnflaeche']) ||
        txt(flaecheEp2),
      grundflaeche:
        ausFeldern(z, ['grundstuecksflaeche', 'grundflaeche']) ||
        ausFeldern(roh, ['grundstuecksflaeche', 'grundflaeche', 'plotArea']) ||
        txt(plotEp2),
      // Einheitenliste des Vermietungsstände-Moduls: liegt je nach
      // Erfassungsweg am Pro-Zusatz, am EP2-Eintrag oder an der Immobilie
      // selbst (Bridge-Snapshot `im.einheiten`). Ohne Durchreichung sahen
      // Miet-/Einheitenaufstellungen nur die Sammelzeile aus der Gesamtmiete.
      einheiten: [z?.einheiten, ep2[i]?.einheiten, roh?.einheiten].find(
        (liste) => Array.isArray(liste) && liste.length
      ),
      wohneinheitenAnzahl:
        ausFeldern(z, ['wohneinheitenAnzahl']) ||
        ausFeldern(ep2[i] ?? {}, ['wohneinheitenAnzahl']) ||
        ausFeldern(roh, ['wohneinheitenAnzahl']),
      eigentuemer:
        ausFeldern(z, ['eigentuemer', 'inhaber']) || ausFeldern(roh, ['eigentuemer', 'inhaber']),
      // Grundbuch Abteilung I, sofern eine Grundbuchanalyse gelaufen ist —
      // sie sticht den Vorbelegungs-Fallback (siehe objektEigentuemer()).
      gbEigentuemer: grundbuchEigentuemer(z) || grundbuchEigentuemer(ep2[i]),
      objektart:
        ausFeldern(z, ['objektart', 'art']) ||
        ausFeldern(roh, ['objektart', 'art']) ||
        OBJEKTART_EP2[txt(roh?.typ?.['@type']).toUpperCase()] ||
        ''
    };
  });
}

// ── Optionslisten des Vordrucks (exakte Schreibweise der choiceList) ────────

const ANREDE = { MALE: 'Herr', FEMALE: 'Frau', MANN: 'Herr', FRAU: 'Frau' };

const BERUFSSTELLUNG = {
  ANGESTELLTER: 'Angestellter/Arbeiter',
  ARBEITER: 'Angestellter/Arbeiter',
  BEAMTER: 'Beamter',
  SOLDAT: 'Soldat',
  RENTNER: 'Rentner/Pensionär',
  PENSIONAER: 'Rentner/Pensionär',
  SELBSTSTAENDIGER: 'Selbstständig',
  FREIBERUFLER: 'Selbstständig',
  HAUSFRAU: 'Sonstiges',
  ARBEITSLOSER: 'Sonstiges',
  STUDENT: 'Sonstiges',
  AUSZUBILDENDER: 'Sonstiges'
};

const FAMILIENSTAND = {
  LEDIG: 'ledig',
  VERHEIRATET: 'verheiratet',
  VERWITWET: 'verwitwet',
  GESCHIEDEN: 'geschieden',
  GETRENNT_LEBEND: 'getrennt lebend',
  LEBENSGEMEINSCHAFT: 'Lebensgemeinschaft',
  EINGETRAGENE_LEBENSPARTNERSCHAFT: 'Lebensgemeinschaft'
};

const GUETERSTAND = {
  ZUGEWINNGEMEINSCHAFT: 'Zugewinn',
  ZUGEWINN: 'Zugewinn',
  GUETERGEMEINSCHAFT: 'Gütergemeinschaft',
  GUETERTRENNUNG: 'Gütertrennung',
  AUSLAENDISCHER_GUETERSTAND: 'Ausländischer Güterstand'
};

/** Rentenbezug: dann gehört das Nettoeinkommen in die Renten-, nicht die Gehaltszeile. */
const IST_RENTE = ['RENTNER', 'PENSIONAER'];

/** Produktbezeichnungen der Vermögensliste (choiceList PRODUKT1). */
const PRODUKT_VERMOEGEN = {
  bank: 'Bankguthaben',
  bauspar: 'Bausparguthaben',
  depot: 'Wertpapiere/Fonds',
  lv: 'Lebens-/Rentenversicherung',
  sonstige: 'Sonstige Vermögenswerte'
};

/**
 * Klartext der Verbindlichkeitsarten. Gespeichert wird der Code aus
 * felderAnalyse.VERBINDLICHKEIT_FELDER (rk/pk/rah/kk/av) — im Vordruck stand
 * bisher der Code selbst („rk"), weil hier kein Label nachgeschlagen wurde.
 */
const VERBINDLICHKEIT_LABEL = {
  rk: 'Ratenkredit / Leasing',
  pk: 'Privatkredit',
  rah: 'Rahmenkredit',
  kk: 'Kreditkarte',
  av: 'Andere Verbindlichkeit',
  bue: 'Bürgschaft (Eventualverbindlichkeit)'
};

/** Klartext der Verwendungszwecke (felderBilanzVoll.VERB_VERWENDUNG). */
const VERWENDUNG_LABEL = {
  kfz: 'KFZ / Fahrzeug',
  leasing: 'Leasing (KFZ)',
  immobili: 'Immobilie / Modernisierung',
  konsum: 'Konsumgüter / Haushalt',
  urlaub: 'Urlaub / Reise',
  elektronik: 'Elektronik / IT',
  umschuld: 'Umschuldung',
  bildung: 'Ausbildung / Studium',
  gesundheit: 'Gesundheit / Medizin',
  kapital: 'Kapitalanlage',
  sonstig: 'Sonstiges'
};

/** Verwendungen, die der Vordruck als „Leasing/Kfz" (AUSGABEN_AUTOKREDIT) führt. */
const LEASING_VERWENDUNG = ['leasing', 'kfz'];

/**
 * Klartext der LV-Produktarten (felderAnalyse.LV_FELDER.art). Ohne die Tabelle
 * stand im Kundendokument der rohe Code („bu", „klv") — dieselbe Falle wie bei
 * den Verbindlichkeitsarten weiter oben.
 */
const LV_ART_LABEL = {
  klv: 'Kapital-Lebensversicherung',
  flv: 'Fondsgebundene Lebensversicherung',
  prv: 'Private Rentenversicherung',
  riester: 'Riester-Rente',
  ruerup: 'Rürup-Rente',
  bav: 'Betriebliche Altersvorsorge',
  bu: 'Berufsunfähigkeitsversicherung',
  risiko: 'Risiko-Lebensversicherung'
};

/**
 * Klartext der EP2-Darlehensarten (ExisitingLoanEnum). Wortgleich aus
 * utils/hepler.js#getLoanTypeName übernommen — dort steht der Katalog in einer
 * Datei, die JSX und <Translations> mitzieht und deshalb hier (reine
 * Datenschicht, wird auch von der API-Route geladen) nicht importierbar ist.
 * Ohne diese Zuordnung stand die rohe Enum-Schreibweise im Kundendokument.
 */
const DARLEHENSART_LABEL = {
  bestehendes_immobiliendarlehen: 'Immobiliendarlehen',
  bestehendes_bauspardarlehen: 'Bauspardarlehen',
  bestehendes_foerderdarlehen: 'Förderdarlehen',
  bestehendes_privatdarlehen: 'Privatdarlehen',
  bestehendes_sonstiges_darlehen: 'Sonstiges Darlehen'
};

/** Label über eine Codetabelle, sonst der Rohwert (nie geraten, nie leer erfunden). */
const labelOderRoh = (tabelle, wert) => {
  const s = txt(wert);
  if (!s) return '';

  return tabelle[s.toLowerCase()] ?? s;
};

/**
 * Institut/Darlehensgeber in Klartext: EP2 liefert teils den rohen Enum-Code
 * (SPK_VORDERPFALZ, LBS_HESSEN_THUERINGEN …). Übersetzt wird ausschließlich
 * über den Katalog parsedLenders (loanAppKataloge.js — bewusst JSX-frei, weil
 * dieses Modul auch in Node-Routen und Assertions läuft). Eine mechanische
 * Title-Case-Ableitung verbietet sich: Akronyme wie DKB oder DSL Bank weichen
 * ab. Unbekannte Werte bleiben unverändert — nichts raten.
 * hasOwnProperty-Guard: Freitexte wie "constructor" dürfen nicht die
 * Object-Prototype-Kette treffen.
 */
export const institutKlartext = (wert) => {
  const s = txt(wert);
  if (!s) return '';

  return Object.prototype.hasOwnProperty.call(parsedLenders, s) ? parsedLenders[s] : s;
};

/** Jahre auf ein ISO-Datum addieren (für Zinsbindungs-/Laufzeitende). */
function plusJahre(iso, jahre) {
  const basis = datumIso(iso);
  const n = Number(jahre);
  if (!basis || !Number.isFinite(n) || n <= 0) return '';
  const d = new Date(`${basis}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + Math.trunc(n));
  const restMonate = Math.round((n - Math.trunc(n)) * 12);
  if (restMonate) d.setUTCMonth(d.getUTCMonth() + restMonate);

  return d.toISOString().slice(0, 10);
}

/* ═══════════════════════════════════════════════════════════════════════════
   Datenquelle: Pro ∪ Klassik
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Alle Immobiliendarlehen des Falls: die in der Pro-Analyse erfassten
 * (proAnalyse.immoDarlehen) UND die an den Bestandsobjekten hängenden
 * Klassik-Darlehen. Dubletten fallen über gleichePosition() weg — dieselbe
 * Regel wie in der Immobilienkreditanalyse.
 */
export function alleImmoDarlehen(daten) {
  const pro = liesPfad(daten, `${P}.immoDarlehen`) ?? [];
  const bestand = liesPfad(daten, EP2_BESTAND);
  const klassik = (Array.isArray(bestand) ? bestand : []).flatMap((_, i) =>
    // immoId wie in vereinigeBestandsObjekte(): `ep2-<index>`
    klassikObjektDarlehen(daten, i, `ep2-${i}`)
  );

  return vereinigePositionen(pro, klassik, gleichePosition).liste;
}

/**
 * EINE Lesestelle für alles, was der Vordruck an Vermögen, Verbindlichkeiten
 * und Darlehen braucht — identisch zur Bilanz (keine zweite Wahrheit).
 */
export function sparkassenQuellen(daten) {
  const bilanz = leseBilanzDaten(daten);

  return {
    bankKonten: bilanz.vereint.bankKonten,
    bausparVertraege: bilanz.vereint.bausparVertraege,
    lvVertraege: bilanz.vereint.lvVertraege,
    depotVermoegen: bilanz.vereint.depotVermoegen,
    sachwertVermoegen: bilanz.vereint.sachwertVermoegen,
    verbindlichkeiten: bilanz.vereint.verbindlichkeiten,
    nebenbeschaeftigungen: bilanz.vereint.nebenbeschaeftigungen,
    unterhaltsverpflichtungen: bilanz.vereint.unterhaltsverpflichtungen,
    beteiligungen: bilanz.beteiligungen,
    fahrzeuge: bilanz.fahrzeuge,
    immoDarlehen: alleImmoDarlehen(daten),
    lebenshaltung: bilanz.lebenshaltung,
    mietausgaben: bilanz.mietausgaben,
    // Versicherungsausgaben — dieselbe Lesestelle wie die Bilanz (Pro ∪
    // Klassik). `sonstigeVersicherungen` füllt der Dialog „Aus Verträgen
    // übernehmen" aus dem AMEISE-Bestand (blau direkt); `pkvBeitrag` ist die
    // Krankenvollversicherung, die dort bewusst NICHT mitläuft
    // (vertragAusgabenMapping.AUSGESCHLOSSENE_SPARTEN).
    sonstigeVersicherungen: bilanz.vereint.sonstigeVersicherungen,
    pkvBeitrag: bilanz.pkvBeitrag
  };
}

// ── Antragstellerblock ──────────────────────────────────────────────────────

function antragstellerFelder(daten, basis, nr, luecken) {
  const g = (rest) => txt(liesPfad(daten, `${basis}.${rest}`));
  const w = {};
  const meldeLuecke = (feld, label) => {
    if (!w[feld]) luecken.push(`AT${nr}: ${label}`);
  };

  w[`ANREDE${nr}HERRFRAU`] = ANREDE[g('personData.person.gender').toUpperCase()] ?? '';
  w[`NAME${nr}`] = g('personData.person.lastName');
  w[`VORNAME${nr}`] = g('personData.person.firstName');
  w[`GEBDATUM${nr}`] = datumDe(g('personData.dob'));
  w[`STRNR${nr}`] = [g('livingSituation.address.street'), g('livingSituation.address.houseNo')]
    .filter(Boolean)
    .join(' ');
  w[`PLZ${nr}`] = g('livingSituation.address.plz');
  w[`LKZ${nr}`] = g('livingSituation.address.ort');
  w[`STAATSANG${nr}`] =
    g('personData.nationality') === 'DE' ? 'deutsch' : g('personData.nationality');
  w[`TELE${nr}`] = [g('contactInfo.telephone.phonePrefix'), g('contactInfo.telephone.phoneNumber')]
    .filter(Boolean)
    .join(' ');
  w[`TELEGESCH${nr}`] = g('contactInfo.businessPhone');

  const beschaeftigung = g('financialData.occupation.@type').toUpperCase();
  w[`BERUFSTELL${nr}`] = BERUFSSTELLUNG[beschaeftigung] ?? '';
  w[`BERUF${nr}`] = g('financialData.occupation.profession');
  w[`BRANCHE${nr}`] = g('financialData.occupation.employer.branch');
  // Klassik-Pfad employmentType.* zuerst (Mapping-Audit 18.08.2026).
  w[`ARBEITGEBER${nr}`] =
    g('financialData.occupation.employmentType.employer.name') ||
    g('financialData.occupation.employer.name');

  // Klassik (Applicant1.jsx) schreibt employmentSince — tolerant mitlesen.
  const seit =
    g('financialData.occupation.employmentType.employedSince') ||
    g('financialData.occupation.employedSince') ||
    g('financialData.occupation.employmentType.employmentSince');
  w[`ARBEITGEBERSEIT${nr}`] = datumDe(seit);

  // Befristung: Kennzeichen + Ablaufdatum, „Nein" nur bei ausdrücklich belegtem Feld.
  const befristet = liesPfad(daten, `${basis}.financialData.occupation.employmentType.limited`);
  if (befristet === true) {
    w[`ARBEITBEFR${nr}`] = 'Ja';
    w[`ARBEITBEFRDATUM${nr}`] = datumDe(
      g('financialData.occupation.employmentType.limitedUntil') ||
        g('financialData.occupation.employmentType.befristetBis')
    );
  } else if (befristet === false) {
    w[`ARBEITBEFR${nr}`] = 'Nein';
  }

  // „Beschäftigt seit mindestens 15 Wochen" — aus dem Eintrittsdatum gerechnet,
  // nicht geschätzt: ohne Datum bleibt das Feld leer.
  const seitIso = datumIso(seit);
  if (seitIso) {
    const wochen = (Date.now() - new Date(seitIso).getTime()) / (7 * 24 * 3600 * 1000);
    w[`BESCHMIN15W${nr}`] = wochen >= 15 ? 'Ja' : 'Nein';
  }

  w[`FAMSTAND${nr}`] = FAMILIENSTAND[g('personData.maritalStatus.@type').toUpperCase()] ?? '';
  w[`GUETERSTAND${nr}`] = GUETERSTAND[g('personData.maritalPropertyRegime').toUpperCase()] ?? '';

  w[`RENTENBEGINN${nr}`] = datumIso(
    liesPfad(daten, `${P}.pruefungen.lebensphase.at${nr}RenteDatum`)
  );
  w[`RENTENHOEHE${nr}`] = zahlXfa(
    liesPfad(daten, `${P}.pruefungen.lebensphase.at${nr}RenteBetrag`)
  );

  // Hauptbankverbindung: bevorzugt das Girokonto der Vermögensliste.
  if (nr === 1) {
    const konten = liesPfad(daten, `${P}.bankKonten`) ?? [];
    const konto =
      konten.find((k) => /giro|kontokorrent/i.test(txt(ausFeldern(k, ['art', 'typ'])))) ??
      konten[0];
    if (konto) {
      w.HAUPTKONTOVERB1 = txt(ausFeldern(konto, ['institut', 'bank', 'name', 'bezeichnung']));
      w.KONTONR1 = txt(ausFeldern(konto, ['iban', 'kontonummer', 'nummer']));
    }

    const fahrzeuge = liesPfad(daten, `${P}.fahrzeuge`) ?? [];
    if (fahrzeuge.length) w.ANZAHLKKFZ1 = String(fahrzeuge.length);
  }

  meldeLuecke(`NAME${nr}`, 'Nachname');
  meldeLuecke(`GEBDATUM${nr}`, 'Geburtsdatum');
  meldeLuecke(`STRNR${nr}`, 'Anschrift');
  meldeLuecke(`BERUFSTELL${nr}`, 'Berufsstellung');

  return { werte: w, istRentner: IST_RENTE.includes(beschaeftigung) };
}

// ── Einnahmen / Ausgaben (Spalte 1 = AT1, 2 = AT2, 3 = gemeinsam) ───────────

function einnahmenFelder(daten, quellen, at2Vorhanden, rentner) {
  const w = {};
  // Jahreswert-Falle: Umrechnung ausschließlich über nettoMonat() (siehe atNetto).
  const netto1 = atNetto(daten, AT1);
  const netto2 = at2Vorhanden ? atNetto(daten, AT2) : 0;

  if (rentner.at1) w.EINNAHMEN_RENTE1 = zahlXfa(netto1);
  else w.EINNAHMEN_GEHALT1 = zahlXfa(netto1);
  if (at2Vorhanden) {
    if (rentner.at2) w.EINNAHMEN_RENTE2 = zahlXfa(netto2);
    else w.EINNAHMEN_GEHALT2 = zahlXfa(netto2);
  }

  const neben1 = getNebenbeschAnrechenbarSumme(daten, 1);
  const neben2 = getNebenbeschAnrechenbarSumme(daten, 2);
  if (neben1) w.EINNAHMEN_ANDERE1 = zahlXfa(neben1);
  if (neben2) w.EINNAHMEN_ANDERE2 = zahlXfa(neben2);

  // Klassik-Nebeneinkünfte tragen keine AT-Zuordnung (klassikMatching liest nur
  // amountMonthly) — sie gehören deshalb in die Gemeinschaftsspalte, nicht in
  // eine geratene AT-Spalte.
  const nebenKlassik = summe(
    quellen.nebenbeschaeftigungen.filter((n) => n?.herkunft === 'klassik'),
    'anrechenbar'
  );
  if (nebenKlassik) w.EINNAHMEN_ANDERE3 = zahlXfa(nebenKlassik);

  const kindergeld = calcKindergeldHaushalt(daten).total;
  if (kindergeld) w.EINNAHMEN_KINDERGELD3 = zahlXfa(kindergeld);

  const miete = bestandsImmobilien(daten).reduce((s, i) => s + (Number(i.mieteinnahmen) || 0), 0);
  if (miete) w.EINNAHMEN_MIETE3 = zahlXfa(miete);

  return w;
}

/**
 * Ausgabenspalte 3 (gemeinsam).
 *
 * Die Verbindlichkeitsart steht als CODE in `typ` (rk/pk/rah/kk/av), der
 * Leasingfall zusätzlich in `verwendung` (leasing/kfz). Vorher wurde hier auf
 * Klartext („raten", „leasing") geprüft — das traf bei den echten Codes nie, und
 * AUSGABEN_RATENKREDIT3/AUSGABEN_AUTOKREDIT3 blieben deshalb leer.
 */
function ausgabenFelder(daten, quellen, at2Vorhanden = false) {
  const w = {};
  const verbindlichkeiten = quellen.verbindlichkeiten;
  const immoDarlehen = quellen.immoDarlehen;
  const code = (v, felder) => txt(ausFeldern(v, felder)).toLowerCase();
  const istBauspar = (d) => /bauspar/i.test(txt(ausFeldern(d, ['art', 'typ', 'produkt'])));
  // Leasing/Kfz erkennt der Vordruck nur an der ERFASSTEN Verwendung
  // (felderBilanzVoll.VERB_VERWENDUNG) bzw. an einer freien Artbezeichnung.
  // Der Code `rk` heißt im Katalog „Ratenkredit / Leasing" und trennt die
  // beiden Fälle NICHT — er landet deshalb korrekt in der Ratenkreditzeile.
  const istLeasing = (v) =>
    LEASING_VERWENDUNG.includes(code(v, ['verwendung'])) ||
    /leasing|kfz|auto/.test(code(v, ['art', 'produkt']));

  const bausparVerb = (v) => /bauspar/.test(code(v, ['typ', 'art', 'produkt']));
  const leasing = summe(verbindlichkeiten.filter(istLeasing), 'rate');
  const bauspardarlehen =
    summe(
      verbindlichkeiten.filter((v) => !istLeasing(v) && bausparVerb(v)),
      'rate'
    ) + summe(immoDarlehen.filter(istBauspar), 'rate');
  // Alles Übrige der Verbindlichkeitenliste ist im Vordruck „Ratenkredite".
  const ratenkredit = summe(
    verbindlichkeiten.filter((v) => !istLeasing(v) && !bausparVerb(v)),
    'rate'
  );
  const immoRate = summe(
    immoDarlehen.filter((d) => !istBauspar(d)),
    'rate'
  );

  if (ratenkredit) w.AUSGABEN_RATENKREDIT3 = zahlXfa(ratenkredit);
  if (leasing) w.AUSGABEN_AUTOKREDIT3 = zahlXfa(leasing);
  if (bauspardarlehen) w.AUSGABEN_BAUSPARDARLEHEN3 = zahlXfa(bauspardarlehen);
  if (immoRate) w.AUSGABEN_IMMODARLEHEN3 = zahlXfa(immoRate);

  const lebenshaltung = Number(quellen.lebenshaltung) || 0;
  if (lebenshaltung) w.AUSGABEN_LEBHALTKOSTEN3 = zahlXfa(lebenshaltung);

  // Mietausgaben: Pro-Eingabe bzw. Klassik-Erfassung (bilanzDatenquelle), erst
  // danach die Altpfade.
  const warmmiete =
    Number(quellen.mietausgaben) ||
    Number(liesPfad(daten, `${AT1}.livingSituation.rentalCosts`)) ||
    Number(liesPfad(daten, `${P}.pruefungen.haushalt.warmmiete`)) ||
    0;
  if (warmmiete) w.AUSGABEN_WARMMIETE3 = zahlXfa(warmmiete);

  const unterhalt =
    summe(quellen.unterhaltsverpflichtungen, 'betrag') ||
    Number(liesPfad(daten, `${P}.pruefungen.haushalt.unterhalt`)) ||
    0;
  if (unterhalt) w.AUSGABEN_UNTERHALT3 = zahlXfa(unterhalt);

  // ── Versicherungsbeiträge (PKV · BU · Riester · LV · Sammelzeile · Kfz) ────
  // Quellen: proAnalyse.ausgaben.sonstigeVersicherungen (füllt der Dialog „Aus
  // Verträgen übernehmen" aus dem blau-direkt-Bestand), proAnalyse.ausgaben.
  // pkvBeitrag und die Lebens-/Rentenversicherungen. Welcher Beitrag in welche
  // Vordruckzeile gehört, entscheidet allein versicherungenVordruck.js — hier
  // wird nur formatiert.
  const vers = versicherungsAusgaben(quellen, at2Vorhanden);
  for (const [feld, betrag] of Object.entries(vers.werte)) w[feld] = zahlXfa(betrag);

  // Anzahl Kfz gehört zur Kfz-Kostenzeile — der Betrag selbst kommt aus den
  // KFZ-Policen oben. Die Fahrzeugliste ist die einzige belegte Quelle.
  const fahrzeuge = Array.isArray(quellen.fahrzeuge) ? quellen.fahrzeuge.length : 0;
  if (fahrzeuge) w.AUSGABEN_KFZANZAHL = String(fahrzeuge);

  return { ...w, ...vers.kennzeichen };
}

/**
 * Spalten- und Gesamtsummen der Einnahmen-/Ausgabenseite.
 *
 * Der Vordruck rechnet nichts (siehe Kopfkommentar) — die Werte müssen im
 * Datenstrom stehen. Summiert wird aus den GESETZTEN Feldern, damit Vorschau,
 * PDF und Summe garantiert dieselbe Zahl zeigen; eine zweite Rechnung über die
 * Rohdaten würde bei jeder Mapping-Änderung auseinanderlaufen.
 *
 * Nicht in die Summe fließt EINNAHMEN_BRUTTOEINKOMMEN: das SV-Bruttoeinkommen
 * des Vorjahrs ist eine Zusatzangabe unter der Summenzeile, keine laufende
 * monatliche Einnahme. AUSGABEN_KFZANZAHL ist eine Stückzahl, kein Betrag.
 */
export function summenFelder(werte) {
  const EINNAHMEN = [
    'EINNAHMEN_GEHALT',
    'EINNAHMEN_MIETE',
    'EINNAHMEN_RENTE',
    'EINNAHMEN_KAPERTRAEGE',
    'EINNAHMEN_KINDERGELD',
    'EINNAHMEN_UNTERHALT',
    'EINNAHMEN_ANDERE'
  ];
  const AUSGABEN = [
    'AUSGABEN_LEBHALTKOSTEN',
    'AUSGABEN_RATENKREDIT',
    'AUSGABEN_AUTOKREDIT',
    'AUSGABEN_BAUSPARDARLEHEN',
    'AUSGABEN_IMMODARLEHEN',
    'AUSGABEN_PKV',
    'AUSGABEN_BUVERSICHERUNG',
    'AUSGABEN_UNTERHALT',
    'AUSGABEN_WARMMIETE',
    'AUSGABEN_NEBENKOSTEN',
    'AUSGABEN_RIESTER',
    'AUSGABEN_LV',
    'AUSGABEN_VERSICHERUNGEN',
    'AUSGABEN_KFZ',
    'AUSGABEN_SONSTIGE'
  ];

  const spaltensumme = (praefixe, spalte) =>
    praefixe.reduce((s, p) => s + (Number(werte[`${p}${spalte}`]) || 0), 0);

  const w = {};
  const einnahmen = [1, 2, 3].map((s) => spaltensumme(EINNAHMEN, s));
  const ausgaben = [1, 2, 3].map((s) => spaltensumme(AUSGABEN, s));

  einnahmen.forEach((betrag, i) => {
    w[`EINNAHMEN_SUMME${i + 1}`] = zahlXfa(betrag);
  });
  ausgaben.forEach((betrag, i) => {
    w[`AUSGABEN_SUMME${i + 1}`] = zahlXfa(betrag);
  });

  const einnahmenGesamt = einnahmen.reduce((s, b) => s + b, 0);
  const ausgabenGesamt = ausgaben.reduce((s, b) => s + b, 0);
  w.EINNAHMEN_GESAMT = zahlXfa(einnahmenGesamt);
  w.AUSGABEN_GESAMT = zahlXfa(ausgabenGesamt);
  // Freies Einkommen darf negativ sein — genau das ist die Aussage, die die
  // Bank sehen muss. zahlXfa() unterdrückt nur die 0.
  w.FREIESEINKOMMEN = zahlXfa(einnahmenGesamt - ausgabenGesamt);

  return w;
}

// ── Wiederholbare Blöcke ────────────────────────────────────────────────────

function kinderZeilen(daten) {
  return kinderListe(daten).map((k) => ({
    NAMEVORNAME: txt(ausFeldern(k, ['name', 'firstName', 'vorname'])),
    GEBDATUM: datumDe(txt(ausFeldern(k, ['dob', 'geburtsdatum']))),
    // Kennzeichen „lebt im Haushalt": 1 = ja (Standard der Suite-Erfassung)
    KRHAUSHALTLEBEND: k?.livingInHousehold === false ? '0' : '1',
    ABWANSCHRIFT: txt(ausFeldern(k, ['abweichendeAnschrift', 'address']))
  }));
}

/**
 * Institut/Gesellschaft/Bezeichnung einer Vermögensposition.
 * `gv` ist der KANONISCHE Feldname der Gesellschaft bei LV-Verträgen
 * (felderAnalyse.LV_FELDER) und wurde vorher nicht gelesen — die Spalte blieb
 * leer. `firma` gilt für Beteiligungen, `beschr`/`bezeichnung` für Sachwerte.
 */
const institutVon = (pos) =>
  txt(
    ausFeldern(pos, [
      'institut',
      'bank',
      'gesellschaft',
      'gv',
      'firma',
      'bezeichnung',
      'beschr',
      'name'
    ])
  );

/**
 * Wert eines Beteiligungsanteils.
 *
 * Martins Auftrag 28.08.2026: „Guthaben … und Vermögensaufstellung FMI auf die
 * Selbstauskunft mit einpflegen (Beteiligung)". Der Anteilswert einer GmbH
 * ergibt sich aus der Vermögensaufstellung der Gesellschaft: Firmen-Gesamtwert
 * × Beteiligungsquote. Bisher wurde ausschließlich das Feld `anteilswert`
 * gelesen — ist nur `gesamtwert` + `anteil` erfasst (der Normalfall, wenn der
 * Wert aus einer Bilanz/Vermögensaufstellung kommt), blieb die Zeile leer.
 * Ein ERFASSTER Anteilswert hat weiter Vorrang; gerechnet wird nur, wenn beide
 * Rechengrößen belegt sind — geschätzt wird nichts.
 */
export function beteiligungswert(b) {
  const erfasst = Number(b?.anteilswert);
  if (Number.isFinite(erfasst) && erfasst !== 0) return erfasst;

  const gesamt = Number(b?.gesamtwert);
  // `anteil` steht als Prozentangabe im Katalog (typ 'text'): „50", „50 %", „12,5".
  const quote = Number(
    String(b?.anteil ?? '')
      .replace('%', '')
      .replace(',', '.')
      .trim()
  );
  if (!Number.isFinite(gesamt) || !gesamt || !Number.isFinite(quote) || !quote) return 0;

  return Math.round(gesamt * (quote / 100) * 100) / 100;
}

/** Beschriftung einer Beteiligung: Firma (+ Rechtsform), sonst HR-Nummer. */
const beteiligungName = (b) => {
  const firma = txt(ausFeldern(b, ['firma', 'bezeichnung', 'name']));
  const rechtsform = txt(b?.rechtsform);
  const basis = [firma, rechtsform && !new RegExp(rechtsform, 'i').test(firma) ? rechtsform : '']
    .filter(Boolean)
    .join(' ');

  return basis || txt(b?.hrNr);
};

function vermoegensZeilen(quellen) {
  const zeilen = [];
  const nimm = (produkt, pos, betragFeld, extra = {}) => {
    const betrag =
      typeof betragFeld === 'function'
        ? Number(betragFeld(pos)) || 0
        : Number(pos?.[betragFeld]) || 0;
    // Negative Salden sind Schulden (Dispo/Überziehung) und gehören nicht in
    // die Guthabenspalte — sie stehen als Verbindlichkeit in der Finanzierungsliste.
    if (betrag <= 0) return;
    zeilen.push({
      PRODUKT1: produkt,
      INSTITUTANSPAR1: institutKlartext(institutVon(pos)),
      GUTHABEN1: zahlXfa(betrag),
      BAUSUMME1: '',
      VERTRAGSBEGINN1: '',
      ZUTEILUNG1: '',
      MTLBEITRAG1: '',
      KRRIESTER1: '0',
      ...extra
    });
  };

  quellen.bankKonten.forEach((k) => nimm(PRODUKT_VERMOEGEN.bank, k, 'saldo'));
  quellen.bausparVertraege.forEach((b) =>
    nimm(PRODUKT_VERMOEGEN.bauspar, b, 'stand', {
      BAUSUMME1: zahlXfa(ausFeldern(b, ['summe', 'bausparsumme', 'bsSumme'])),
      VERTRAGSBEGINN1: datumDe(ausFeldern(b, ['beginn', 'vertragsbeginn'])),
      ZUTEILUNG1: datumDe(ausFeldern(b, ['zuteilung', 'zuteilungsdatum'])),
      MTLBEITRAG1: zahlXfa(ausFeldern(b, ['beitrag', 'sparrate', 'rate'])),
      KRRIESTER1: /riester/i.test(txt(ausFeldern(b, ['art', 'typ', 'rate']))) ? '1' : '0'
    })
  );
  quellen.depotVermoegen.forEach((d) => nimm(PRODUKT_VERMOEGEN.depot, d, 'marktwert'));
  quellen.lvVertraege.forEach((l) =>
    nimm(PRODUKT_VERMOEGEN.lv, l, 'rkw', {
      VERTRAGSBEGINN1: datumDe(ausFeldern(l, ['beginn', 'vertragsbeginn'])),
      MTLBEITRAG1: zahlXfa(ausFeldern(l, ['beitrag', 'rate'])),
      KRRIESTER1: /riester/i.test(txt(ausFeldern(l, ['art', 'typ']))) ? '1' : '0'
    })
  );
  quellen.sachwertVermoegen.forEach((s) => nimm(PRODUKT_VERMOEGEN.sonstige, s, 'marktwert'));
  // Die choiceList PRODUKT1 kennt nur fünf Werte (Bankguthaben, Bausparguthaben,
  // Wertpapiere/Fonds, Lebens-/Rentenversicherung, Sonstige Vermögenswerte) —
  // „Beteiligung" ist keiner davon. Die Gesellschaft steht deshalb im
  // Institutsfeld, der Anteil in der Bemerkung.
  quellen.beteiligungen.forEach((b) =>
    nimm(PRODUKT_VERMOEGEN.sonstige, { ...b, institut: beteiligungName(b) }, beteiligungswert)
  );

  return zeilen.map((z, i) => ({ ...z, lfd: String(i + 1) }));
}

function absicherungsZeilen(quellen) {
  // `versSumme` liefert die Klassik (detailsIfAdditionalSafety.sumInsured),
  // `ablauf` die Pro-Erfassung (LV_FELDER.ablauf = Ablaufleistung).
  // `todesfallsumme` ist der KANONISCHE Name in LV_FELDER und fehlte hier —
  // Verträge, die nur die Todesfallsumme tragen (Risiko-LV: kein Rückkaufswert,
  // keine Ablaufleistung), fielen deshalb komplett aus der Absicherungsliste.
  const summe = (l) =>
    ausFeldern(l, ['versSumme', 'todesfallsumme', 'todesfallleistung', 'ablauf']);

  return quellen.lvVertraege
    .filter((l) => Number(summe(l)) > 0)
    .map((l, i) => ({
      lfd: String(i + 1),
      PRODUKT2: labelOderRoh(LV_ART_LABEL, ausFeldern(l, ['art', 'typ', 'produkt'])),
      GESELLSCHAFT2: institutKlartext(
        txt(ausFeldern(l, ['gv', 'gesellschaft', 'institut', 'anbieter']))
      ),
      VERSSUMME2: zahlXfa(summe(l)),
      BEMERKUNG2: txt(ausFeldern(l, ['bemerkung', 'hinweis'])),
      MTLBEITRAG2: zahlXfa(ausFeldern(l, ['beitrag', 'rate']))
    }));
}

function immobilienZeilen(daten) {
  return bestandsImmobilien(daten).map((i, idx) => {
    const miete = Number(i.mieteinnahmen) || 0;

    return {
      lfd: String(idx + 1),
      NR3: String(idx + 1),
      EIGENTUEMER3: objektEigentuemer(daten, i),
      BAUJAHR3: txt(i.baujahr),
      MARKTWERT3: zahlXfa(i.marktwert),
      GRUNDFLAECHE3: txt(i.grundflaeche),
      WOHNFLAECHE3: txt(i.wohnflaeche),
      // Nutzung: vermietet, sobald Mieteinnahmen erfasst sind — sonst Eigennutzung
      KREIGEN3: miete > 0 ? '0' : '1',
      KRFREMD3: miete > 0 ? '1' : '0',
      EINKUENFTEMIETE13: zahlXfa(miete)
    };
  });
}

/**
 * Finanzierungsliste des Vordrucks.
 *
 * Kanonische Feldnamen (felderAnalyse.darlehenFelder / VERBINDLICHKEIT_FELDER
 * bzw. klassikMatching.klassikDarlehenAlsPro):
 *   Darlehen:          geber · darlehensbetrag · sollzins · rate · bindStart ·
 *                      zinsbindungJahre · laufzeitJahre · restschuldAktuell ·
 *                      zinsbindungBis · laufzeitende
 *   Verbindlichkeiten: typ (Code) · glaeubiger · darlehensbetrag · restschuld ·
 *                      rate · laufzeitende · verwendung
 * Die Endtermine werden bevorzugt aus den ERFASSTEN Terminen genommen; nur wenn
 * die fehlen, aus Zinsbindungsbeginn + Jahren gerechnet (nie geschätzt).
 */
function finanzierungsZeilen(quellen) {
  const prozent = (v) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n === 0) return '';

    return `${String(n).replace('.', ',')} %`;
  };

  const ausDarlehen = quellen.immoDarlehen.map((d) => {
    // `bindStart` ist bei Klassik-Darlehen KEIN erfasster Vertragsbeginn:
    // klassikDarlehenAlsPro() setzt dort das heutige Datum als Rechen-Ersatz
    // („Ersatzdarlehen ab heute", Kennzeichen abHeuteGerechnet). In ein
    // Kundendokument gehört dieser Wert nicht — sonst stünde als
    // Vertragsbeginn stets das Erstellungsdatum. Fehlt der echte Beginn,
    // bleibt das Feld leer.
    const start = d?.abHeuteGerechnet
      ? ausFeldern(d, ['beginn', 'vertragsbeginn'])
      : ausFeldern(d, ['bindStart', 'beginn', 'vertragsbeginn']);

    return {
      PRODUKT5:
        labelOderRoh(DARLEHENSART_LABEL, ausFeldern(d, ['art', 'produkt'])) || 'Immobiliendarlehen',
      DARLGEBER5: institutKlartext(
        ausFeldern(d, ['geber', 'darlehensgeber', 'glaeubiger', 'bank', 'institut'])
      ),
      SALDO5: zahlXfa(ausFeldern(d, ['restschuldAktuell', 'restschuld', 'darlehensbetrag'])),
      URBETRAG5: zahlXfa(ausFeldern(d, ['darlehensbetrag', 'urspruenglich', 'betrag'])),
      VETRAGSBEGINN5: datumDe(start),
      ABLAUFFRIST5: datumDe(
        ausFeldern(d, ['zinsbindungBis', 'sollzinsbindung']) ||
          plusJahre(start, d?.zinsbindungJahre)
      ),
      ENDELAUFZEIT5: datumDe(
        ausFeldern(d, ['laufzeitende', 'ende', 'laufzeitEnde']) ||
          plusJahre(start, d?.laufzeitJahre)
      ),
      ZINSSATZ5: prozent(ausFeldern(d, ['sollzins', 'zins'])),
      ZWECK5: txt(ausFeldern(d, ['zweck'])) || 'Immobilienfinanzierung',
      MMTLBELASTUNG5: zahlXfa(d?.rate),
      KRRIESTER5: '0'
    };
  });

  const ausVerbindlichkeiten = quellen.verbindlichkeiten.map((v) => ({
    PRODUKT5:
      labelOderRoh(VERBINDLICHKEIT_LABEL, ausFeldern(v, ['typ', 'art', 'produkt'])) ||
      'Ratenkredit / Leasing',
    DARLGEBER5: institutKlartext(ausFeldern(v, ['glaeubiger', 'geber', 'bank', 'institut'])),
    SALDO5: zahlXfa(v?.restschuld),
    URBETRAG5: zahlXfa(ausFeldern(v, ['darlehensbetrag', 'urspruenglich', 'betrag'])),
    VETRAGSBEGINN5: datumDe(ausFeldern(v, ['beginn', 'vertragsbeginn'])),
    ABLAUFFRIST5: '',
    ENDELAUFZEIT5: datumDe(ausFeldern(v, ['laufzeitende', 'ende', 'laufzeitEnde'])),
    ZINSSATZ5: prozent(ausFeldern(v, ['sollzins', 'zins'])),
    ZWECK5: labelOderRoh(VERWENDUNG_LABEL, ausFeldern(v, ['verwendung', 'zweck'])),
    MMTLBELASTUNG5: zahlXfa(v?.rate),
    KRRIESTER5: '0'
  }));

  return [...ausDarlehen, ...ausVerbindlichkeiten]
    .filter((z) => z.SALDO5 || z.MMTLBELASTUNG5)
    .map((z, i) => ({ ...z, lfd: String(i + 1), NR5: String(i + 1) }));
}

/** Klarname für die Unterschriftszeile aus den bereits gemappten Feldern. */
function klarname(w, nr) {
  return [w[`VORNAME${nr}`], w[`NAME${nr}`]].filter(Boolean).join(' ');
}

// ── Hauptfunktion ───────────────────────────────────────────────────────────

/**
 * Baut aus der Pro-Analyse den kompletten Datensatz des Sparkassen-Vordrucks.
 *
 * @param {object} daten applicantData inkl. proAnalyse
 * @param {object} [optionen] { ort } — Ort für die Unterschriftszeile
 * @returns {{werte: object, listen: object, luecken: string[], anzahl: object}}
 */
export function sparkassenSelbstauskunft(daten, optionen = {}) {
  const luecken = [];
  const at2Vorhanden = !!liesPfad(daten, `${AT2}.personData`);

  const a1 = antragstellerFelder(daten, AT1, 1, luecken);
  const a2 = at2Vorhanden
    ? antragstellerFelder(daten, AT2, 2, luecken)
    : { werte: {}, istRentner: false };

  // EINE Lesestelle für Vermögen/Verbindlichkeiten/Darlehen (Pro ∪ Klassik).
  const quellen = sparkassenQuellen(daten);

  const vermoegen = vermoegensZeilen(quellen);
  const absicherung = absicherungsZeilen(quellen);
  const immobilien = immobilienZeilen(daten);
  const finanzierung = finanzierungsZeilen(quellen);

  // Jede Tabellenzeile des Vordrucks liegt in zwei parallelen Datenknoten
  // (obere und untere Zeilenhälfte, z. B. ANSPAREN und ANSPAREN2). Beide
  // erhalten denselben Datensatz; die Befüllung setzt je Knoten nur die dort
  // tatsächlich vorhandenen Felder.
  const listen = {
    KINDER: kinderZeilen(daten),
    ANSPAREN: vermoegen,
    ANSPAREN2: vermoegen,
    ABSICHERUNG: absicherung,
    ABSICHERUNG2: absicherung,
    IMMOBILIEN: immobilien,
    IMMOBILIEN2: immobilien,
    FINANZIERUNG: finanzierung,
    FINANZIERUNG2: finanzierung
  };

  const basis = {
    ...a1.werte,
    ...a2.werte,
    ...einnahmenFelder(daten, quellen, at2Vorhanden, {
      at1: a1.istRentner,
      at2: a2.istRentner
    }),
    ...ausgabenFelder(daten, quellen, at2Vorhanden),

    // Währungskennzeichen der Einnahmen-/Ausgabenspalten
    EKWAHRUNG: 'EUR',
    EKWAHRUNG1: 'EUR',
    EKWAHRUNG2: at2Vorhanden ? 'EUR' : '',

    // Unterschriftszeile: Wohnort AT1 (oder übergebener Ort) + Erstellungsdatum
    ORTDATUM: [
      txt(optionen.ort) || txt(liesPfad(daten, `${AT1}.livingSituation.address.ort`)),
      new Date().toLocaleDateString('de-DE')
    ]
      .filter(Boolean)
      .join(', '),
    UNTERSCHRIFTKLAR1: klarname(a1.werte, 1),
    UNTERSCHRIFTKLAR2: at2Vorhanden ? klarname(a2.werte, 2) : ''
  };

  // Sichtbarkeitskennzeichen der dynamischen Blöcke (0/1) — ohne sie blendet
  // das Formular die zugehörigen Abschnitte aus.
  const kennzeichen = {
    KRKINDER: listen.KINDER.length ? '1' : '0',
    KRKALTMIETE: basis.EINNAHMEN_MIETE3 ? '1' : '0',
    KRPENSION: basis.EINNAHMEN_RENTE1 || basis.EINNAHMEN_RENTE2 ? '1' : '0',
    KRSONSTIGEEINNAHMEN:
      basis.EINNAHMEN_KINDERGELD3 ||
      basis.EINNAHMEN_ANDERE1 ||
      basis.EINNAHMEN_ANDERE2 ||
      basis.EINNAHMEN_ANDERE3
        ? '1'
        : '0',
    KRSONSTIGEEINNAHMEN_KINDERGELD: basis.EINNAHMEN_KINDERGELD3 ? '1' : '0',
    KRSONSTIGEEINNAHMEN_ANDERE:
      basis.EINNAHMEN_ANDERE1 || basis.EINNAHMEN_ANDERE2 || basis.EINNAHMEN_ANDERE3 ? '1' : '0',
    KRMONRATE:
      basis.AUSGABEN_RATENKREDIT3 ||
      basis.AUSGABEN_AUTOKREDIT3 ||
      basis.AUSGABEN_BAUSPARDARLEHEN3 ||
      basis.AUSGABEN_IMMODARLEHEN3
        ? '1'
        : '0',
    KRMONATRATE_RATENKRE: basis.AUSGABEN_RATENKREDIT3 ? '1' : '0',
    KRMONATRATE_LEASINGKRE: basis.AUSGABEN_AUTOKREDIT3 ? '1' : '0',
    KRMONATRATE_BAUSPAHRDARL: basis.AUSGABEN_BAUSPARDARLEHEN3 ? '1' : '0',
    KRMONATRATE_IMMODAR: basis.AUSGABEN_IMMODARLEHEN3 ? '1' : '0',
    KRWARMMIETE: basis.AUSGABEN_WARMMIETE3 ? '1' : '0',
    KRUNTERHALT: basis.AUSGABEN_UNTERHALT3 ? '1' : '0',
    // „Weitere Ausgaben" blendet der Vordruck nur mit gesetztem Kennzeichen ein.
    KRWEITEREAUSGABEN:
      basis.AUSGABEN_SONSTIGE1 || basis.AUSGABEN_SONSTIGE2 || basis.AUSGABEN_SONSTIGE3 ? '1' : '0',
    KRLISTABSICHERUNGPERSFAM: listen.ABSICHERUNG.length ? '1' : '0',
    KRLISTIMMOBILIEN: listen.IMMOBILIEN.length ? '1' : '0',
    KRLISTIMMOBILIENABSICHERUNG: '0',
    KRLISTFINANZIERUNG: listen.FINANZIERUNG.length ? '1' : '0'
  };

  // Summen zuletzt: sie lesen die bereits gesetzten Zeilenwerte (siehe
  // summenFelder) und müssen deshalb nach basis stehen.
  const werte = { ...basis, ...kennzeichen, ...summenFelder(basis) };

  return {
    werte,
    listen,
    luecken,
    anzahl: {
      felder: Object.values(werte).filter((v) => txt(v) !== '').length,
      kinder: listen.KINDER.length,
      vermoegen: listen.ANSPAREN.length,
      immobilien: listen.IMMOBILIEN.length,
      finanzierungen: listen.FINANZIERUNG.length,
      absicherungen: listen.ABSICHERUNG.length,
      versicherungen: versicherungsAusgaben(quellen, at2Vorhanden).anzahl
    }
  };
}

/**
 * Kennzahlen der Haushaltsbilanz — für die Vorschau im Prüfungen-Tab.
 * Dieselben Quellen wie der Vordruck (Pro ∪ Klassik), damit Vorschau und PDF
 * nicht auseinanderlaufen.
 */
export function sparkassenBilanz(daten) {
  const quellen = sparkassenQuellen(daten);

  return computeHaushaltBilanz({
    bankKonten: quellen.bankKonten,
    bausparVertraege: quellen.bausparVertraege,
    lvVertraege: quellen.lvVertraege,
    depotVermoegen: quellen.depotVermoegen,
    sachwertVermoegen: quellen.sachwertVermoegen,
    fahrzeuge: quellen.fahrzeuge,
    beteiligungen: quellen.beteiligungen,
    immobilien: vereinigeBestandsObjekte(
      liesPfad(daten, EP2_BESTAND),
      liesPfad(daten, `${P}.objektZusatz`)
    ),
    immoDarlehen: quellen.immoDarlehen,
    verbindlichkeiten: quellen.verbindlichkeiten,
    at1Netto: atNetto(daten, AT1),
    at2Netto: atNetto(daten, AT2)
  });
}
