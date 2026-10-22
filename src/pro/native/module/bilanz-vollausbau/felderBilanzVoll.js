// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Zusätzliche Feldkataloge für PositionsListe/FeldKatalog.
// Ergänzt felderAnalyse.js um die im Original erfassten, nativ aber fehlenden
// Felder (Intervall/Verwendung/Enddatum bei Verbindlichkeiten, Beiträge und
// Abtretung bei LV/Bauspar, Energieverträge, Zusatzsicherheiten, Ausgabenseite).
// Bestehende Kataloge werden NICHT verändert, sondern hier zusammengesetzt.
// ─────────────────────────────────────────────────────────────────────────────
import {
  BAUSPAR_FELDER,
  LV_FELDER,
  VERBINDLICHKEIT_FELDER,
  darlehenFelder,
  grundschuldFelder
} from '../../felderAnalyse.js';
import { ENERGIEANBIETER_NAMEN, NETZBETREIBER_NAMEN } from './energieanbieterKatalog.js';
import {
  GEBAEUDEARTEN,
  PV_ALT_FELDER,
  PV_BETREIBER,
  SOLAR_FINANZIERUNGSARTEN
} from './energieSolarRechnen.js';

const INHABER = [
  { wert: 'at1', label: 'AT1' },
  { wert: 'at2', label: 'AT2' },
  { wert: 'beide', label: 'Gemeinschaft' }
];

/**
 * Ja/Nein-Auswahl der Pro-Feldkataloge: echte Wahrheitswerte in der
 * {wert,label}-Form, die FeldKatalog fuer typ:'select' erwartet (identisch zu
 * dem, was FeldKatalog bei typ:'bool' selbst erzeugt). Bewusst NICHT
 * JA_NEIN_OPTIONEN aus easymod/konstanten.js — das ist das EP2-Vokabular mit
 * {value:'true'|'false'} als Text und passt weder auf den Schluessel noch auf
 * den Datentyp der Pro-Akte. Exportiert, weil EinheitenMietabtretung.jsx
 * denselben Katalog nutzt.
 */
export const JA_NEIN = [
  { wert: true, label: 'Ja' },
  { wert: false, label: 'Nein' }
];

/**
 * Erklärtexte (ⓘ) an einen bestehenden Basiskatalog hängen — additiv, ohne die
 * Ursprungsdefinition in felderAnalyse.js anzufassen (sie wird auch von
 * VermoegensBilanz.jsx und SzeVollstreckung.jsx genutzt). `tipps` ist eine
 * Zuordnung Feldpfad → Text; FeldKatalog rendert `feld.tipp` als InfoTip am
 * Label. Infobutton-Sweep 03.08. — Texte 1:1 aus dem easyhypo-Prototyp.
 */
const mitTipp = (felder, tipps) =>
  felder.map((f) => (tipps[f.pfad] ? { ...f, tipp: tipps[f.pfad] } : f));

// ── Verbindlichkeiten: Intervall, Verwendung, Enddatum (Original Z. 9454–9800)
export const VERB_INTERVALL = [
  { wert: 'monatlich', label: 'monatlich' },
  { wert: 'quartalsweise', label: 'quartalsweise' },
  { wert: 'halbjährlich', label: 'halbjährlich' },
  { wert: 'jährlich', label: 'jährlich' }
];

export const VERB_VERWENDUNG = [
  { wert: 'kfz', label: 'KFZ / Fahrzeug' },
  { wert: 'leasing', label: 'Leasing (KFZ)' },
  { wert: 'immobili', label: 'Immobilie / Modernisierung' },
  { wert: 'konsum', label: 'Konsumgüter / Haushalt' },
  { wert: 'urlaub', label: 'Urlaub / Reise' },
  { wert: 'elektronik', label: 'Elektronik / IT' },
  { wert: 'umschuld', label: 'Umschuldung' },
  { wert: 'bildung', label: 'Ausbildung / Studium' },
  { wert: 'gesundheit', label: 'Gesundheit / Medizin' },
  { wert: 'kapital', label: 'Kapitalanlage' },
  { wert: 'sonstig', label: 'Sonstiges' }
];

/**
 * Erklärtexte der Verbindlichkeiten (Gruppe A6 des Sweeps). Pro führt KEINE
 * Zins-, Sondertilgungs- und Sicherheitenfelder in der Verbindlichkeit — die
 * Abschnittstexte des Prototyps hängen deshalb am jeweils nächstliegenden
 * Bestandsfeld (Konditionen → Ursprungsbetrag, Tilgungsoptionen → Ablösung,
 * Vorfälligkeit → Laufzeitende, Sicherheiten → Verwendung, RSV → Rate).
 */
const TIPP_VERBINDLICHKEIT = {
  darlehensbetrag:
    'Nominalzins = vertraglicher Zinssatz. Effektivzins = tatsächliche Gesamtbelastung inkl. Gebühren und Zinseszinseffekt (§ 6 PAngV). Für Vergleiche immer den Effektivzins heranziehen.',
  rate: 'Restschuldversicherung (RSV): Versichert die Kreditrate bei Tod, Arbeitsunfähigkeit oder Arbeitslosigkeit. Oft teuer und mit eingeschränkten Leistungen. Prüfen ob sinnvoll!'
};

export const VERBINDLICHKEIT_FELDER_VOLL = [
  ...mitTipp(VERBINDLICHKEIT_FELDER, TIPP_VERBINDLICHKEIT),
  { pfad: 'intervall', label: 'Zahlungsintervall', typ: 'select', optionen: VERB_INTERVALL },
  {
    pfad: 'verwendung',
    label: 'Verwendung',
    typ: 'select',
    optionen: VERB_VERWENDUNG,
    tipp: 'KFZ-Kredit: Bank hält den Fahrzeugbrief als Sicherungsübereignung bis zur vollständigen Tilgung. Bürgschaft: Dritter haftet für die Schuld. LV-Abtretung: Rückkaufwert der LV wird als Sicherheit abgetreten.'
  },
  { pfad: 'vertragsnr', label: 'Vertragsnummer', typ: 'text' },
  {
    pfad: 'laufzeitende',
    label: 'Läuft bis',
    typ: 'datum',
    tipp: 'Bei vorzeitiger Ablösung darf die Bank max. 1,0% der abgelösten Summe (bei Restlaufzeit > 12 Monate) bzw. 0,5% (< 12 Monate) als Entschädigung verlangen (§ 502 BGB Verbraucherkreditgesetz).'
  },
  // „Ablösen?" — mit der Finanzierung abgelöste Verbindlichkeit: die Rate fällt
  // aus der künftigen Haushaltsrechnung (bilanzRechnenVoll respektiert das
  // Kennzeichen), die Restschuld bleibt als heutige Verbindlichkeit stehen.
  {
    pfad: 'abloesen',
    label: 'Mit der Finanzierung ablösen',
    typ: 'select',
    optionen: JA_NEIN,
    tipp: 'Sondertilgung: außerplanmäßige Tilgung ohne Strafgebühr. Vorfälligkeitsentschädigung: Gebühr bei vorzeitiger vollständiger Ablösung. Max. 1% der vorzeitig abgelösten Summe (§ 502 BGB), bei Restlaufzeit < 12 Monate 0,5%.'
  }
];

/* ═══════════════════════════════════════════════════════════════════════════
   Verbindlichkeiten: Felder je KREDITART
   ═══════════════════════════════════════════════════════════════════════════

   Martin 06.08.2026: „bei den Kreditarten müssen denk ich andere Abfragefelder
   erscheinen."

   Die Arten unterscheiden sich genau dort, wo die Bank rechnet:
     rk  Ratenkredit/Leasing — feste Rate und Laufzeitende; beim Leasing zählt
         zusätzlich der Restwert/die Schlusszahlung.
     pk  Privatkredit — oft ohne feste Rate; entscheidend sind Vertragsform und
         ein etwaiger Rangrücktritt (nur damit gilt das Darlehen als nachrangig).
     rah Rahmenkredit/Dispo — keine Rate, sondern eingeräumter RAHMEN und
         aktuelle Inanspruchnahme.
     kk  Kreditkarte — Kartenlimit, aktueller Saldo und Abrechnungsart
         (Charge = voller Ausgleich, Revolving = Teilzahlung mit Zins).
     av  Andere Verbindlichkeit — Freitextbezeichnung statt Verwendungsschlüssel.

   ⚠ Die HAUSHALTSRECHNUNG ist bewusst NICHT angefasst: Für Rahmenkredit und
   Kreditkarte setzen Banken üblicherweise einen Prozentsatz des Limits als
   fiktive Rate an (je Haus 2–3 %). Welcher Satz gelten soll, ist eine fachliche
   Festlegung — bis dahin rechnet die Bilanz mit der erfassten Rate. */

/** Basisfelder, die jede Verbindlichkeit hat (Art, Gläubiger, Restschuld …). */
const VERB_BASIS = VERBINDLICHKEIT_FELDER_VOLL.filter(
  (f) => !['verwendung', 'vertragsnr', 'laufzeitende'].includes(f.pfad)
);

/** Felder, die nur ein Ratenkredit/Leasing zusätzlich braucht. */
const VERB_RK = VERBINDLICHKEIT_FELDER_VOLL.filter((f) =>
  ['verwendung', 'vertragsnr', 'laufzeitende'].includes(f.pfad)
);

const VERB_JE_ART = {
  rk: [
    ...VERB_RK,
    {
      pfad: 'restwert',
      label: 'Restwert / Schlussrate (Leasing)',
      typ: 'euro',
      tipp: 'Nur beim Leasing: die am Laufzeitende fällige Schlusszahlung bzw. der kalkulierte Restwert. Keine laufende Rate, muss aber finanziert oder abgelöst werden.'
    }
  ],
  pk: [
    { pfad: 'vertragsnr', label: 'Vertrag / Vereinbarung', typ: 'text' },
    {
      pfad: 'schriftlich',
      label: 'Schriftlicher Vertrag',
      typ: 'select',
      optionen: JA_NEIN,
      tipp: 'Ohne schriftliche Vereinbarung erkennen die meisten Banken ein Privatdarlehen weder als Verbindlichkeit noch als Eigenkapitalersatz an.'
    },
    {
      pfad: 'nachrang',
      label: 'Rangrücktritt erklärt',
      typ: 'select',
      optionen: JA_NEIN,
      tipp: 'Mit einem Rangrücktritt tritt der private Gläubiger hinter die finanzierende Bank zurück. Viele Häuser rechnen das Darlehen dann nicht mehr als belastende Verbindlichkeit — ohne Rücktritt zählt es voll.'
    },
    { pfad: 'laufzeitende', label: 'Rückzahlung bis', typ: 'datum' }
  ],
  rah: [
    {
      pfad: 'limit',
      label: 'Eingeräumter Rahmen',
      typ: 'euro',
      tipp: 'Der zugesagte Kreditrahmen — nicht der genutzte Betrag. Banken rechnen regelmäßig mit einem Prozentsatz DES RAHMENS als monatliche Belastung, auch wenn er gerade nicht in Anspruch genommen ist.'
    },
    {
      pfad: 'inanspruchnahme',
      label: 'Aktuelle Inanspruchnahme',
      typ: 'euro',
      tipp: 'Der heute genutzte Betrag. Er bestimmt die Zinslast, nicht die von der Bank angesetzte kalkulatorische Rate.'
    },
    {
      pfad: 'kuendbar',
      label: 'Rahmen wird geschlossen',
      typ: 'select',
      optionen: JA_NEIN,
      tipp: 'Wird der Rahmen im Zuge der Finanzierung gekündigt und geschlossen, entfällt der Ansatz. Bloße Nichtnutzung genügt den meisten Häusern nicht.'
    }
  ],
  kk: [
    {
      pfad: 'limit',
      label: 'Kartenlimit',
      typ: 'euro',
      tipp: 'Verfügungsrahmen der Karte. Wie beim Rahmenkredit rechnen Banken meist mit einem Anteil des Limits, unabhängig vom aktuellen Saldo.'
    },
    { pfad: 'inanspruchnahme', label: 'Aktueller Saldo', typ: 'euro' },
    {
      pfad: 'abrechnungsart',
      label: 'Abrechnung',
      typ: 'select',
      optionen: [
        { wert: 'charge', label: 'Charge (voller Ausgleich monatlich)' },
        { wert: 'revolving', label: 'Revolving / Teilzahlung' },
        { wert: 'debit', label: 'Debit (sofortige Belastung)' }
      ],
      tipp: 'Charge- und Debitkarten werden monatlich vollständig ausgeglichen und belasten den Haushalt nicht dauerhaft. Nur die Teilzahlungsvariante (Revolving) ist ein echter Kredit — mit entsprechend hohem Sollzins.'
    },
    { pfad: 'kuendbar', label: 'Karte wird geschlossen', typ: 'select', optionen: JA_NEIN }
  ],
  av: [
    {
      pfad: 'bezeichnung',
      label: 'Art der Verbindlichkeit',
      typ: 'text',
      tipp: 'Klartext, z. B. Steuernachzahlung, Unterhaltsrückstand, Bürgschaftsinanspruchnahme oder Gesellschafterdarlehen.'
    },
    { pfad: 'laufzeitende', label: 'Fällig bis', typ: 'datum' }
  ],
  // Bürgschaft (Martin 30.09.2026: „Bürgschaft als Art hinzufügen"). Eine
  // Eventualverbindlichkeit: Restschuld bleibt 0, solange die Bank nicht aus
  // der Bürgschaft vorgeht — erst eine Inanspruchnahme belastet die Passiva.
  bue: [
    {
      pfad: 'hauptschuldner',
      label: 'Hauptschuldner (für wen)',
      typ: 'text',
      tipp: 'Firma oder Person, deren Schuld verbürgt ist. Bei Firmen den Namen wie in den Beteiligungen schreiben — dann zeigt die Beteiligungsgrafik die Bürgschaft an der Firma.'
    },
    {
      pfad: 'buergschaftsart',
      label: 'Bürgschaftsart',
      typ: 'select',
      optionen: [
        { wert: 'selbstschuldnerisch', label: 'selbstschuldnerisch' },
        { wert: 'hoechstbetrag', label: 'Höchstbetragsbürgschaft' },
        { wert: 'ausfall', label: 'Ausfallbürgschaft' },
        { wert: 'zeit', label: 'Zeitbürgschaft' }
      ],
      tipp: 'Selbstschuldnerisch: Die Bank kann sofort beim Bürgen fordern (Verzicht auf Einrede der Vorausklage). Ausfallbürgschaft: erst nach erfolgloser Vollstreckung beim Hauptschuldner.'
    },
    {
      pfad: 'umfang',
      label: 'Umfang',
      typ: 'select',
      optionen: [
        { wert: 'eng', label: 'eng (bestimmtes Darlehen)' },
        { wert: 'weit', label: 'weit (alle Forderungen)' }
      ],
      tipp: 'Weit = haftet für alle bestehenden und künftigen Forderungen der Bank gegen den Hauptschuldner — für Banken wie eine Gesamthaftung.'
    },
    { pfad: 'bezeichnung', label: 'Gesichertes Darlehen / Bemerkung', typ: 'text' },
    { pfad: 'laufzeitende', label: 'Befristet bis', typ: 'datum' },
    { pfad: 'unterschrieben', label: 'Urkunde unterschrieben', typ: 'select', optionen: JA_NEIN }
  ]
};

/** Basisfelder einer Bürgschaft — ohne Rate, Intervall und Ablösung. */
const VERB_BASIS_BUE = VERB_BASIS.filter((f) =>
  ['typ', 'glaeubiger', 'darlehensbetrag', 'restschuld'].includes(f.pfad)
).map((f) =>
  f.pfad === 'darlehensbetrag'
    ? {
        ...f,
        label: 'Bürgschaftsbetrag',
        tipp: 'Verbürgter Betrag bzw. Höchstbetrag laut Urkunde.'
      }
    : f.pfad === 'restschuld'
      ? {
          ...f,
          label: 'In Anspruch genommen',
          tipp: 'Nur ausfüllen, wenn die Bank aus der Bürgschaft vorgeht — sonst 0. Nur dieser Betrag zählt in den Passiva.'
        }
      : f
);

/**
 * Feldliste einer Verbindlichkeit — abhängig von der gewählten Art.
 * An PositionsListe als FUNKTION übergeben (siehe PositionsListe.jsx).
 *
 * @param {{typ?: string}} position
 * @returns {object[]}
 */
export function verbindlichkeitFelder(position) {
  const art = String(position?.typ ?? 'rk');
  if (art === 'bue') return [...VERB_BASIS_BUE, ...VERB_JE_ART.bue];
  const zusatz = VERB_JE_ART[art] ?? VERB_JE_ART.rk;
  // „Mit der Finanzierung ablösen" ans Ende — das ist die Entscheidung, nicht
  // die Beschreibung.
  const abloesen = VERB_BASIS.filter((f) => f.pfad === 'abloesen');
  const basis = VERB_BASIS.filter((f) => f.pfad !== 'abloesen');

  return [...basis, ...zusatz, ...abloesen];
}

// ── LV: Beitrag/Abtretung/Tilgungsersatz/BU/Pflege (Original Z. 13946–13975) ─
/**
 * Erklärtexte der Lebens-/Rentenversicherungen (Gruppe A2 des Sweeps).
 * `art`, `beitrag`, `rkw` und `ablauf` stammen aus LV_FELDER (felderAnalyse.js)
 * und werden über mitTipp() nur ergänzt. Die Abschnittstexte des Prototyps
 * (BU / Pflege / Abtretung) hängen am jeweils ersten Feld ihres Abschnitts.
 */
const TIPP_LV = {
  art: 'KLV/FLV = Kapitalbildend, Rückkaufswert vorhanden. BU = Berufsunfähigkeit, Einkommensersatz. Pflege = Pflegevorsorge. Risiko-LV = kein Kapital, nur Todesfallschutz. Riester/Rürup/bAV = staatlich gefördert.',
  beitrag:
    'Tatsächlich zu zahlender Beitrag inkl. Rabatte/Zuschläge. Kann vom Tarifbeitrag abweichen.',
  rkw: 'Betrag bei sofortiger Kündigung. Für Kreditvergabe: Vermögenswert. Für Sicherheit: abtretbarer Betrag.',
  ablauf: 'Vom Versicherer garantierter Mindestauszahlungsbetrag bei Ablauf.'
};

export const LV_FELDER_VOLL = [
  ...mitTipp(LV_FELDER, TIPP_LV),
  // Kein Rechenfeld: Pro kennt die Beitragshistorie nicht. Der Tipp nennt die
  // Näherungsformel des Prototyps, damit der Wert nachvollziehbar erfasst wird.
  {
    pfad: 'eingezahlt',
    label: 'Eingezahlte Beiträge (Näherung)',
    typ: 'betrag',
    tipp: 'Näherungswert: Monatsbeitrag × vergangene Monate.'
  },
  {
    pfad: 'abgetreten',
    label: 'An Gläubiger abgetreten',
    typ: 'select',
    optionen: JA_NEIN,
    tipp: 'Der Rückkaufswert einer KLV/FLV kann als Pfandrecht an eine Bank abgetreten werden. Typisch bei Tilgungsaussetzungs-Modellen (BSV + LV ersetzen Tilgung). Pfandrechtserklärung des Versicherers erforderlich.'
  },
  { pfad: 'abtretungGlaeubiger', label: 'Abgetreten an (Gläubiger)', typ: 'text' },
  { pfad: 'tilgungsersatz', label: 'Dient als Tilgungsersatz', typ: 'select', optionen: JA_NEIN },
  {
    pfad: 'buRente',
    label: 'BU-Rente / Monat',
    typ: 'betrag',
    tipp: 'BU schützt bei Berufsunfähigkeit (i.d.R. ab 50% Berufsunfähigkeit). Die monatliche BU-Rente ist als Einkommensersatz für Kreditkalkulation relevant wenn laufend bezogen. Karenzzeit = Wartezeit bevor Leistung beginnt.'
  },
  {
    pfad: 'karenzzeit',
    label: 'Karenzzeit (Monate)',
    typ: 'text',
    tipp: 'Wartezeit ab BU-Eintritt bis Leistungsbeginn. Typisch 0-6 Monate.'
  },
  {
    pfad: 'pflegegrad1',
    label: 'Leistung bei Pflegegrad 1 / Monat',
    typ: 'betrag',
    tipp: 'Pflegegrad 1 = geringe Beeinträchtigung der Selbstständigkeit.'
  },
  {
    pfad: 'pflegegrad3',
    label: 'Leistung bei Pflegegrad 3 / Monat',
    typ: 'betrag',
    tipp: 'Pflegerente wird bei Eintritt einer Pflegebedürftigkeit (Pflegegrade 1–5) ausgezahlt. Pflegegrad 0/1/2/3/4/5 entsprechen steigender Pflegebedürftigkeit. Als Einkommensersatz relevant wenn aktuell Leistung bezogen wird.'
  },
  { pfad: 'ablaufdatum', label: 'Ablaufdatum', typ: 'datum' }
];

/**
 * Bausparkassen Deutschland (13 Institute, Stand 2026).
 *
 * Inhaltlich identisch zur gepflegten Liste des EasyMod-Tarifmoduls
 * (src/moduleNativ/easymod/konstanten.js → ANBIETER; Quelle dort: Verband der
 * Privaten Bausparkassen e.V. + LBS-Gruppe). Bewusst als eigene Konstante und
 * NICHT importiert: die Pro-Akte soll nicht am EasyMod-Modul hängen. Ergänzungen
 * bitte in BEIDEN Listen — der Feldtyp ist `katalog` (freeSolo), abweichende
 * Namen bleiben also jederzeit eintragbar.
 */
export const BAUSPARKASSEN = [
  'Alte Leipziger Bauspar AG',
  'Bausparkasse Mainz AG (BKM)',
  'Bausparkasse Schwäbisch Hall AG',
  'BHW Bausparkasse AG',
  'Debeka Bausparkasse AG',
  'Deutsche Bausparkasse Badenia AG',
  'LBS Hessen-Thüringen',
  'LBS NordOst',
  'LBS NordWest',
  'LBS Saar',
  'LBS Süd',
  'SIGNAL IDUNA Bauspar AG',
  'Wüstenrot Bausparkasse AG'
];

/** Tarifvarianten — Grobklassen, die alle Kassen führen. */
export const BAUSPAR_VARIANTEN = [
  { wert: 'klassik', label: 'Klassik / Standard' },
  { wert: 'renditeoptimiert', label: 'Rendite-/Sparoptimiert' },
  { wert: 'darlehensoptimiert', label: 'Darlehensoptimiert' },
  { wert: 'kombikredit', label: 'Bauspar-Kombikredit (Vorfinanzierung)' },
  { wert: 'jung', label: 'Junge-Leute-/Starter-Tarif' },
  { wert: 'riester', label: 'Wohn-Riester (§ 92a EStG)' },
  { wert: 'vl', label: 'VL-Tarif (vermögenswirksame Leistungen)' }
];

/**
 * Bauspar-Vollerfassung (Original Z. 15126–15152 + Martins Nachforderung 30.07.:
 * „bausparkasse ist nicht vollständig, außerdem fehlt hier die auswahl der Kasse
 * als option maximale datentiefe bei bausparkassen ist notwendig aber optional").
 *
 * ALLE Felder hier sind OPTIONAL — nichts ist Pflicht. Die Zuteilungsreife
 * (zuteilungsreife()) bewertet ausschließlich, was gefüllt ist, und sagt sonst
 * ausdrücklich „nicht beurteilbar" statt zu raten.
 */
export const BAUSPAR_FELDER_VOLL = [
  // Kasse als Katalogauswahl mit Freitext-Fallback; ersetzt das Textfeld
  // `gesellschaft` aus BAUSPAR_FELDER auf demselben Datenpfad.
  {
    pfad: 'gesellschaft',
    label: 'Bausparkasse',
    typ: 'katalog',
    optionen: BAUSPARKASSEN,
    platzhalter: 'z. B. Bausparkasse Schwäbisch Hall AG',
    hilfetext: '13 Kassen zur Auswahl — abweichende Namen können frei eingetragen werden.'
  },
  ...BAUSPAR_FELDER.filter((f) => f.pfad !== 'gesellschaft'),
  { pfad: 'tarif', label: 'Tarif / Tarifbezeichnung', typ: 'text' },
  { pfad: 'variante', label: 'Tarifvariante', typ: 'select', optionen: BAUSPAR_VARIANTEN },
  { pfad: 'beitrag', label: 'Sparbeitrag / Monat', typ: 'betrag' },
  { pfad: 'regelsparbeitrag', label: 'Regelsparbeitrag tariflich / Monat', typ: 'betrag' },
  { pfad: 'abschlussdatum', label: 'Abschlussdatum', typ: 'datum' },
  { pfad: 'abschlussgebuehr', label: 'Abschlussgebühr', typ: 'betrag' },
  { pfad: 'jahresgebuehr', label: 'Kontoführungsgebühr / Jahr', typ: 'betrag' },
  { pfad: 'istpct', label: 'Guthaben Ist (% der Bausparsumme)', typ: 'text' },
  { pfad: 'mindestpct', label: 'Mindestguthaben tariflich (%)', typ: 'text' },
  {
    pfad: 'aktuellBwz',
    label: 'Aktuelle Bewertungszahl',
    typ: 'text',
    tipp: 'Die Bewertungszahl bestimmt wann der Vertrag zugeteilt wird. Mindestbewertungszahl + Mindestansparung müssen erreicht sein. Relevant für Tilgungsersatz-Strategie.'
  },
  { pfad: 'minBwz', label: 'Ziel-Bewertungszahl', typ: 'text' },
  { pfad: 'bwzStichtag', label: 'Bewertungszahl per Stichtag', typ: 'datum' },
  { pfad: 'zuteilungErwartet', label: 'Zuteilung erwartet zum', typ: 'datum' },
  {
    pfad: 'darlehensanspruch',
    label: 'Darlehensanspruch (Bauspardarlehen)',
    typ: 'betrag',
    tipp: 'Bausparsumme minus angesparter Betrag = maximaler Bauspardarlehensanspruch bei Zuteilung.'
  },
  { pfad: 'darlehenszins', label: 'Darlehenszins nach Zuteilung (%)', typ: 'text' },
  { pfad: 'darlehensrate', label: 'Zins- und Tilgungsbeitrag / Monat', typ: 'betrag' },
  { pfad: 'riester', label: 'Wohn-Riester gefördert', typ: 'select', optionen: JA_NEIN },
  { pfad: 'vl', label: 'VL-Besparung', typ: 'select', optionen: JA_NEIN },
  // Wohnungsbauprämie: im Prototyp ein eigenes Feld, in Pro bisher nicht
  // vorhanden — rein additiv ergänzt (optional wie alle Bauspar-Felder, keine
  // Auswirkung auf zuteilungsreife() oder bilanzRechnenVoll).
  {
    pfad: 'wop',
    label: 'Wohnungsbauprämie (WoP) beantragt',
    typ: 'select',
    optionen: JA_NEIN,
    tipp: 'Staatliche Förderung §1 WoPG. Max. 512€ Einzahlung/Jahr berechtigt, Prämie 10% = max. 51,20€/Jahr. Einkommensgrenze 35.000€ zvE (ledig) / 70.000€ (verheiratet). Wird bei Zweckverwendung ausgezahlt.'
  },
  {
    pfad: 'abtretungGlaeubiger',
    label: 'Abgetreten an (Gläubiger)',
    typ: 'text',
    tipp: 'BSV kann als Tilgungsersatz oder Zwischensicherheit an einen Gläubiger (Bank) abgetreten werden.'
  },
  { pfad: 'tilgungsersatz', label: 'Dient als Tilgungsersatz', typ: 'select', optionen: JA_NEIN }
];

/**
 * Zuteilungsreife-Ampel (Original renderBausparBilanz), erweitert nach Martins
 * Vorgabe 30.07. („maximale datentiefe … aber optional"): die Prüfung nutzt,
 * WAS GEFÜLLT IST, statt alle vier Kennzahlen zu verlangen.
 *
 *   Guthabenkriterium   istpct ≥ mindestpct
 *   Bewertungszahl      aktuellBwz ≥ minBwz
 *
 * Ist nur eines der Paare erfasst, entscheidet dieses allein — der Text nennt
 * dann ausdrücklich, was noch fehlt. Ohne jedes Paar wird KEINE Reife behauptet;
 * ein erfasster erwarteter Zuteilungstermin wird stattdessen ausgewiesen.
 */
export function zuteilungsreife(b) {
  const z = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n !== 0 ? n : null;
  };
  const ist = z(b?.istpct);
  const min = z(b?.mindestpct);
  const bwz = z(b?.aktuellBwz);
  const minBwz = z(b?.minBwz);

  const guthabenReif = ist !== null && min !== null ? ist >= min : null;
  const bwzReif = bwz !== null && minBwz !== null ? bwz >= minBwz : null;
  const teile = [];
  if (guthabenReif !== null) teile.push(`Guthaben ${ist} % / Ziel ${min} %`);
  if (bwzReif !== null) teile.push(`Bewertungszahl ${bwz} / Ziel ${minBwz}`);

  if (guthabenReif === null && bwzReif === null) {
    const termin = String(b?.zuteilungErwartet ?? b?.zuteilung ?? '').slice(0, 10);

    return {
      reif: null,
      text: termin
        ? `Zuteilungsreife nicht berechenbar — erfasster Zuteilungstermin: ${termin}.`
        : 'Zuteilungsreife nicht beurteilbar — Guthaben-% oder Bewertungszahl erfassen (beides optional).'
    };
  }

  const reif = [guthabenReif, bwzReif].filter((v) => v !== null).every(Boolean);
  const unvollstaendig = guthabenReif === null || bwzReif === null;
  const nachtrag = unvollstaendig
    ? ` (bewertet mit ${teile.length === 1 ? 'einem' : 'beiden'} Kriterium${
        teile.length === 1 ? '' : 'en'
      } — ${guthabenReif === null ? 'Guthaben-%' : 'Bewertungszahl'} nicht erfasst)`
    : '';

  return {
    reif,
    text: reif
      ? `✅ Zuteilungsreif — ${teile.join(' · ')}${nachtrag}.`
      : `⚠ Noch nicht zuteilungsreif — ${teile.join(' · ')}${nachtrag}.`
  };
}

// ── Grundschuld: Rangänderung ergänzen (Original-Modalfeld „rangaend") ──────
/**
 * Erklärtexte der Grundschuld-Felder (Gruppe A7 des Sweeps). Die Felder selbst
 * stehen in grundschuldFelder() (felderAnalyse.js) und werden von
 * GrundschuldErfassung.jsx sowie ImmoKreditAnalyse.jsx über denselben Katalog
 * gerendert — der Tipp gehört daher an den Katalog, nicht in die Komponente.
 */
const TIPP_GRUNDSCHULD = {
  rang: 'Die Rangstelle bestimmt die Befriedigungsreihenfolge bei Zwangsversteigerung. Erstrangig (1. Rang) = höchste Sicherheit für den Gläubiger – wird zuerst bedient. Zweitrangig = nur aus dem Übererlös nach Erstrangbefriedigung. KfW-Darlehen sitzen oft auf Rang 2. Nachrangige Gläubiger haben ein deutlich höheres Ausfallrisiko. Rangvorbehalt (§ 881 BGB): Eigentümer kann beim Eintrag einen Rang vorbehalten.',
  glaeubigerName:
    'Die Bank, die aktuell aus dieser Grundschuld berechtigt ist — i.d.R. der Geber des gesicherten Darlehens. Wähle einen bereits erfassten Darlehensgeber oder lege einen neuen Gläubiger bzw. ein neues Darlehen an.',
  briefVerbleib:
    'Der Grundschuldbrief ist ein Inhaberpapier und muss sicher aufbewahrt werden. Bei Verlust ist ein aufwändiges Aufgebotsverfahren erforderlich. Der Verbleib des Briefes muss immer bekannt und dokumentiert sein!'
};

/**
 * Rangänderung (Werte wie server/modelle/Grundschuld.js: '', abtretung,
 * ruecktritt, vorbehalt). `false` = keine; `true` = Altbestand der früheren
 * Ja/Nein-Auswahl (Art nicht erfasst).
 */
export const RANGAEND_OPTIONEN = [
  { wert: false, label: 'keine Rangänderung' },
  { wert: 'abtretung', label: 'Vorrang erhalten — andere Rechte sind zurückgetreten' },
  { wert: 'ruecktritt', label: 'Rangrücktritt — diese Grundschuld ist zurückgetreten' },
  { wert: 'vorbehalt', label: 'Rangvorbehalt — Platz für ein späteres Recht reserviert' },
  { wert: true, label: 'vereinbart, Art nicht erfasst' }
];

/** Kurztext für den Hinweis-Chip an der Grundschuld. */
export const rangaendKurz = (wert) =>
  ({
    abtretung: 'Vorrang erhalten',
    ruecktritt: 'Rangrücktritt',
    vorbehalt: 'Rangvorbehalt',
    true: 'Rangänderung (Art offen)'
  })[String(wert)] ?? 'Rangänderung';

export const grundschuldFelderVoll = (immoOpt, glaeubigerListe) => {
  const basis = mitTipp(grundschuldFelder(immoOpt), TIPP_GRUNDSCHULD);
  return [
    ...basis.map((f) =>
      f.pfad === 'glaeubigerName' && glaeubigerListe?.length
        ? {
            ...f,
            typ: 'select',
            optionen: glaeubigerListe.map((n) => ({ wert: n, label: n })),
            freitextPfad: 'glaeubigerNameFrei'
          }
        : f
    ),
    { pfad: 'glaeubigerNameFrei', label: 'Gläubiger (freie Eingabe)', typ: 'text' },
    {
      pfad: 'rangaend',
      label: 'Rangänderung',
      typ: 'select',
      optionen: RANGAEND_OPTIONEN,
      tipp: 'Rangabtretung: Gläubiger A tritt seinen Rang an Gläubiger B ab (§ 880 BGB). Rangrücktritt: Ein nachrangiger Gläubiger erklärt sich bereit, noch weiter zurückzutreten. Relevant z.B. wenn eine neue Bank erstrangig eingetragen werden soll und die bisherige zurücktritt. — Hat sich der Rang dieser Grundschuld gegenüber dem Grundbuch-Eintragungsrang verändert? Vorrang: andere Rechte (z. B. Auflassungsvormerkung, ältere Grundschuld) sind hinter DIESE Grundschuld zurückgetreten (§ 880 BGB). Rangrücktritt: DIESE Grundschuld ist hinter ein anderes Recht zurückgetreten, meist damit eine neue Bank erstrangig wird. Rangvorbehalt: vor dieser Grundschuld ist Platz für ein späteres Recht reserviert (§ 881 BGB).'
    },
    { pfad: 'rangaendNotiz', label: 'Rangänderung — Details', typ: 'text' }
  ];
};

/**
 * Grundschuld-Felder JE POSITION (Martin 30.09.2026): „Briefverbleib" nur bei
 * Briefgrundschuld, „Rangänderung — Details" nur, wenn eine Änderung gewählt
 * ist. Als Funktion an PositionsListe übergeben.
 */
export const grundschuldFelderJePosition = (immoOpt, glaeubigerListe) => {
  const alle = grundschuldFelderVoll(immoOpt, glaeubigerListe);

  return (position) =>
    alle.filter((f) => {
      if (f.pfad === 'briefVerbleib') return position?.typ === 'brief';
      if (f.pfad === 'rangaendNotiz') return Boolean(position?.rangaend);

      return true;
    });
};

// ── Darlehen: Collaterals (Original Z. 23467–23492 / 23706–23728) ───────────
export const COLLATERAL_TYPEN = [
  // Einfarbige tabler-Icons statt Emojis (Martin 01.10.2026: „keine verspielten Logos").
  { wert: 'bauspar', label: 'Bausparvertrag', icon: 'tabler:pig-money' },
  { wert: 'lv', label: 'Lebensversicherung', icon: 'tabler:umbrella' },
  { wert: 'depot', label: 'Wertpapierdepot', icon: 'tabler:chart-line' },
  { wert: 'sonstig', label: 'Sonstige Sicherheit', icon: 'tabler:paperclip' }
];
export const collateralIcon = (typ) =>
  COLLATERAL_TYPEN.find((t) => t.wert === typ)?.icon ?? 'tabler:paperclip';
export const collateralLabel = (typ) =>
  COLLATERAL_TYPEN.find((t) => t.wert === typ)?.label ?? 'Sicherheit';

export const COLLATERAL_FELDER = [
  { pfad: 'typ', label: 'Art', typ: 'select', optionen: COLLATERAL_TYPEN },
  { pfad: 'bezeichnung', label: 'Bezeichnung', typ: 'text' },
  { pfad: 'wert', label: 'Wert', typ: 'betrag' },
  { pfad: 'notizen', label: 'Notiz', typ: 'text' }
];

export const darlehenFelderVoll = (immoOpt) => [
  ...darlehenFelder(immoOpt),
  {
    pfad: 'objektTyp',
    label: 'Objektbezug',
    typ: 'select',
    optionen: [
      { wert: 'bestand', label: 'Bestandsimmobilie (zählt in Passiva)' },
      { wert: 'wunsch', label: 'Wunschimmobilie (laufender Vorgang)' }
    ]
  },
  { pfad: 'endfaellig', label: 'Endfälliges Darlehen', typ: 'select', optionen: JA_NEIN }
];

// ── Energieverträge (Original Z. 13287–13552, saveEnergieVertrag) ───────────
export const ENERGIE_ART = [
  { wert: 'strom', label: '⚡ Strom' },
  { wert: 'gas', label: '🔥 Gas (Erdgas)' },
  { wert: 'strom_gas', label: '⚡🔥 Strom & Gas (Kombi)' },
  { wert: 'fernwaerme', label: '🌡 Fernwärme' },
  { wert: 'solar', label: '☀ PV-Einspeisevertrag' }
];
export const energieIcon = (art) =>
  ({ strom: '⚡', gas: '🔥', strom_gas: '⚡🔥', fernwaerme: '🌡', solar: '☀' })[art] ?? '⚡';

/**
 * Erklärtexte der Energieverträge (Gruppe A1 des Sweeps — Feldebene; die zwei
 * Abschnittstexte „Marktlokations-IDs & Zähler" und „Boni" stehen in
 * EnergieVertraege.jsx, weil PositionsListe keine Abschnitte kennt).
 */
const TIPP_ZAEHLERNUMMER =
  'Direkt am Zähler aufgedruckt. Anders als die MaLo-ID ändert sich die Zählernummer beim Zählerwechsel. Wichtig für Zählerstandmeldungen.';

const TIPP_ENERGIE = {
  maloStrom:
    '11-stellige Marktlokations-ID für Strom. Steht auf der Jahresabrechnung oder im Kundenportal. Vergabe durch BDEW (Strom). Beginnt mit 4-9.',
  maloGas:
    '11-stellige Marktlokations-ID für Gas. Separate ID vom Strom! Vergabe durch DVGW (Gas). Beginnt mit 1-3.',
  maloEinspeis:
    'Bei PV-Anlage: eigene MaLo-ID für Strom-Einspeisung ins Netz. Separate ID von der Verbrauchs-MaLo.',
  zaehlernr: TIPP_ZAEHLERNUMMER,
  gasZaehlernr: TIPP_ZAEHLERNUMMER,
  smartmeter:
    'Moderner Messstelle (mME) / Intelligentes Messsystem (iME). Vorgeschrieben ab 6.000 kWh/Jahr oder PV > 7 kWp.',
  arbeitspreis:
    'Preis pro kWh. Strom 2025 ca. 28–35 ct/kWh. Gas ca. 7–12 ct/kWh. Fernwärme ca. 12–20 ct/kWh.',
  preisgarantie:
    'Bis wann ist der Preis garantiert? Wichtig bei Vergleich und Anbieterwechsel-Entscheidung.',
  jahresbonus:
    'Jährliche Gutschrift bei pünktlicher Zahlung oder Treue. Wird meist von der Jahresabrechnung abgezogen.',
  einspeisverg:
    'Vergütung für ins Netz eingespeisten Solarstrom. 2024: ca. 8,03 ct/kWh (bis 10 kWp). Feste Einspeisevergütung für 20 Jahre nach EEG.',
  oeko: 'TÜV-zertifizierter Ökostrom oder Biogas. Kann für Nachhaltigkeitsrating von Immobilien relevant sein (z.B. ESG).',
  jahresverbrauch:
    'Typisch: 1-Pers. ~2.000 kWh, 2-Pers. ~3.000 kWh, 4-Pers. ~4.500 kWh. Mit E-Auto: +2.000–4.000 kWh. Mit Wärmepumpe: stark variierend.',
  jahresverbrauchGas:
    'Typisch für Gasheizung: 2-Pers. ~8.000–12.000 kWh, 4-Pers. Altbau ~20.000–30.000 kWh. Einfamilienhaus gut gedämmt ~10.000 kWh.',
  pvKwp:
    'Installierte Photovoltaik-Leistung in kWp. Ab 7 kWp: Smart-Meter-Pflicht. Relevant für Neubau-Finanzierung und Energieausweis.',
  heizungBaujahr:
    'Relevant für Immobilienbewertung / Energieeffizienz. Gasheizungen älter 30J → GEG-Austauschpflicht beachten.'
};

const ENERGIE_FELDER_BASIS = [
  { pfad: 'art', label: 'Energieart', typ: 'select', optionen: ENERGIE_ART },
  // Auswahlliste mit Suche statt Freitext (Martin 30.09.2026: „Energieanbieter
  // müssen per drag and drop auswählbar sein"). typ 'katalog' = Autocomplete
  // mit freeSolo — gespeichert wird weiter der Name im selben Feld.
  {
    pfad: 'anbieter',
    label: 'Energieanbieter / Lieferant',
    typ: 'katalog',
    optionen: ENERGIEANBIETER_NAMEN,
    platzhalter: 'Anbieter suchen oder eintippen'
  },
  { pfad: 'vertragsnr', label: 'Kundennummer / Vertragsnr.', typ: 'text' },
  { pfad: 'tarif', label: 'Tarif / Produktname', typ: 'text' },
  {
    pfad: 'netzbetreiber',
    label: 'Netzbetreiber',
    typ: 'katalog',
    optionen: NETZBETREIBER_NAMEN,
    platzhalter: 'Netzbetreiber suchen oder eintippen'
  },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER },
  { pfad: 'beginn', label: 'Vertragsbeginn', typ: 'datum' },
  { pfad: 'bis', label: 'Läuft bis', typ: 'datum' },
  { pfad: 'kfrist', label: 'Kündigungsfrist', typ: 'text' },
  {
    pfad: 'status',
    label: 'Vertragsstatus',
    typ: 'select',
    optionen: [
      { wert: 'aktiv', label: 'Aktiv' },
      { wert: 'gekuendigt', label: 'Gekündigt' },
      { wert: 'ablaufend', label: 'Bald ablaufend' }
    ]
  },
  { pfad: 'maloStrom', label: 'MaLo-ID Strom', typ: 'text' },
  { pfad: 'maloGas', label: 'MaLo-ID Gas', typ: 'text' },
  { pfad: 'maloEinspeis', label: 'MaLo-ID Einspeisung', typ: 'text' },
  { pfad: 'smartmeter', label: 'Smartmeter vorhanden', typ: 'select', optionen: JA_NEIN },
  { pfad: 'zaehlernr', label: 'Zählernummer Strom', typ: 'text' },
  { pfad: 'gasZaehlernr', label: 'Zählernummer Gas', typ: 'text' },
  { pfad: 'monatBetrag', label: 'Abschlag / Monat', typ: 'betrag' },
  { pfad: 'jahresBetrag', label: 'Jahresbetrag', typ: 'betrag' },
  { pfad: 'grundpreis', label: 'Grundpreis / Jahr', typ: 'betrag' },
  { pfad: 'arbeitspreis', label: 'Arbeitspreis (ct/kWh)', typ: 'text' },
  { pfad: 'preisgarantie', label: 'Preisgarantie bis', typ: 'datum' },
  { pfad: 'sofortbonus', label: 'Sofortbonus', typ: 'betrag' },
  { pfad: 'jahresbonus', label: 'Jahresbonus', typ: 'betrag' },
  { pfad: 'cashback', label: 'Cashback', typ: 'betrag' },
  { pfad: 'bonusBis', label: 'Bonus gültig bis', typ: 'datum' },
  { pfad: 'einspeisverg', label: 'Einspeisevergütung (ct/kWh)', typ: 'text' },
  { pfad: 'oeko', label: 'Ökotarif', typ: 'select', optionen: JA_NEIN },
  { pfad: 'jahresverbrauch', label: 'Jahresverbrauch Strom (kWh)', typ: 'text' },
  { pfad: 'jahresverbrauchGas', label: 'Jahresverbrauch Gas (kWh)', typ: 'text' },
  { pfad: 'verbrauchM3', label: 'Gasverbrauch (m³)', typ: 'text' },
  { pfad: 'zaehlerstand', label: 'Zählerstand', typ: 'text' },
  { pfad: 'pvKwp', label: 'PV-Anlage (kWp)', typ: 'text' },
  {
    pfad: 'heizung',
    label: 'Heizungsart',
    typ: 'select',
    optionen: [
      'Gasheizung',
      'Ölheizung',
      'Fernwärme',
      'Wärmepumpe',
      'Pelletheizung',
      'Nachtspeicher',
      'Sonstige'
    ].map((w) => ({ wert: w, label: w }))
  },
  { pfad: 'heizungBaujahr', label: 'Heizung Baujahr', typ: 'text' }
];

export const ENERGIE_FELDER = mitTipp(ENERGIE_FELDER_BASIS, TIPP_ENERGIE);

const TIPP_PV_ALT =
  'Altangabe aus der Zeit vor dem eigenen Solar-Abschnitt. Photovoltaik wird jetzt unter „Solaranlage / Photovoltaik“ geführt — dort mit einem Klick übernehmen. Der Wert bleibt hier unverändert erhalten.';

/**
 * Feldliste eines Energievertrags (an PositionsListe als Funktion).
 *
 * Solar herausgelöst (Martin 30.09.2026): Die PV-Felder (kWp,
 * Einspeisevergütung, MaLo Einspeisung) und die Art „PV-Einspeisevertrag"
 * erscheinen nur noch bei Verträgen, die sie schon tragen — damit bleiben
 * Altdaten sicht- und bearbeitbar, neu erfasst wird PV im Solar-Abschnitt.
 */
export function energieFelder(eintrag) {
  const istSolar = String(eintrag?.art ?? '') === 'solar';
  const hatPvAlt = PV_ALT_FELDER.some(
    (p) => eintrag?.[p] !== undefined && eintrag?.[p] !== null && String(eintrag[p]).trim() !== ''
  );

  return ENERGIE_FELDER.filter((f) => !PV_ALT_FELDER.includes(f.pfad) || istSolar || hatPvAlt).map(
    (f) => {
      if (f.pfad === 'art' && !istSolar) {
        return { ...f, optionen: ENERGIE_ART.filter((o) => o.wert !== 'solar') };
      }
      if (PV_ALT_FELDER.includes(f.pfad)) return { ...f, hilfetext: TIPP_PV_ALT, nurLesen: true };

      return f;
    }
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Solaranlagen / Photovoltaik (proAnalyse.solaranlagen[]) — seit 30.09.2026
   ═══════════════════════════════════════════════════════════════════════════
   Eigene Liste statt Energievertrags-Felder, je Anlage mit Objektbezug,
   steuerlicher Einordnung (§ 3 Nr. 72 EStG, energieSolarRechnen.js) und
   Finanzierung. Feldnamen deutsch, camelCase. */

const TIPP_SOLAR = {
  leistungKwp:
    'Installierte Bruttonennleistung laut Marktstammdatenregister (MaStR) in kWp — maßgeblich für die Steuerfreiheit nach § 3 Nr. 72 EStG. Ab 7 kWp: Smart-Meter-Pflicht.',
  inbetriebnahme:
    'Anschaffung bzw. Inbetriebnahme. Nach dem 31.12.2024 angeschaffte, in Betrieb genommene oder erweiterte Anlagen: steuerfrei bis 30 kWp je Wohn- oder Gewerbeeinheit, gleich welche Gebäudeart.',
  erweiterungDatum:
    'Datum der letzten Erweiterung. Eine Erweiterung nach dem 31.12.2024 stellt die ganze Anlage auf die neue Regel (30 kWp je Einheit).',
  gebaeudeart:
    'Für Anlagen bis 31.12.2024: Einfamilienhaus (inkl. Nebengebäude) und nicht Wohnzwecken dienende Gebäude bis 30 kWp; übrige Gebäude (Mehrfamilienhaus, gemischt genutzt) bis 15 kWp je Wohn-/Gewerbeeinheit.',
  betreiber:
    'Wer die Anlage steuerlich betreibt. Die Freigrenze von 100 kWp gilt je Steuerpflichtigem bzw. Mitunternehmerschaft — wird sie überschritten, sind ALLE Anlagen dieses Betreibers steuerpflichtig.',
  einspeiseverguetungCtKwh: TIPP_ENERGIE.einspeisverg,
  einspeiseverguetungMonat:
    'Monatlicher Abschlag des Netzbetreibers. Nur ein erfasster Betrag (Monat oder Jahr) wird in der Haushaltsrechnung angesetzt — die Schätzung im Feld ist ein Anhaltspunkt.',
  einspeiseverguetungJahr: 'Vergütung laut Jahresabrechnung des Netzbetreibers — zählt mit ÷ 12.',
  gewinnMonat:
    'Nachweis: EÜR / Anlage G der letzten 2 Jahre. Banken setzen in der Regel den Gewinn an, nicht die Vergütung.',
  bankAnerkannt:
    'Nur anerkannte Einnahmen zählen in Haushaltsrechnung und Summe. Standard: anerkannt, wenn eine EEG-Vergütung (bei gewerblichen Anlagen: ein Gewinn) erfasst ist.',
  maloEinspeisung: TIPP_ENERGIE.maloEinspeis,
  'finanzierung.verbindlichkeitId':
    'Ist dieselbe Finanzierung schon unter Verbraucher-/Ratenkredite erfasst, hier verknüpfen — dann zählen Restschuld und Rate nur dort (keine Doppelzählung).',
  'finanzierung.abloesen':
    'Wird die Finanzierung mit dem neuen Darlehen abgelöst, fällt die Rate aus der künftigen Haushaltsrechnung; die Restschuld bleibt als heutige Verbindlichkeit stehen.'
};

const GLAEUBIGER_LABEL = {
  kredit: 'Darlehensgeber',
  leasing: 'Leasinggeber',
  miete: 'Vermieter',
  pacht: 'Verpächter'
};

/**
 * Feldliste einer Solaranlage (an PositionsListe als Funktion).
 *
 * @param {object} anlage  Eintrag aus proAnalyse.solaranlagen
 * @param {object} kontext
 * @param {{wert:string,label:string}[]} kontext.immoOptionen  Objektbezug
 * @param {{wert:string,label:string}[]} kontext.verbindlichkeitOptionen
 * @param {{gebaeudeart?:string, wohneinheiten?:number, gewerbeeinheiten?:number}} [kontext.vorgabe]
 *        Werte der verknüpften Immobilie (Vorbelegung, nur Anzeige bis zur Eingabe)
 * @param {{status?:string}} [kontext.einordnung]  Ergebnis pvSteuerEinordnung
 * @param {boolean} [kontext.bankAnerkanntStandard]
 * @param {number|null} [kontext.schaetzungMonat]
 */
export function solaranlageFelder(anlage, kontext = {}) {
  const vorgabe = kontext.vorgabe ?? {};
  const leer = (w) => w === undefined || w === null || String(w).trim() === '';
  const mitVorgabe = (feld, basis) =>
    leer(anlage?.[feld]) && !leer(vorgabe[feld])
      ? {
          ...basis,
          lies: (w) => (leer(w) ? vorgabe[feld] : w),
          hilfetext: 'aus der verknüpften Immobilie vorbelegt'
        }
      : basis;
  const finanziert =
    anlage?.finanzierung?.finanziert === true || anlage?.finanzierung?.finanziert === 'true';
  const art = String(anlage?.finanzierung?.art ?? '') || 'kredit';
  const gewerblich = kontext.einordnung?.status === 'gewerblich';
  const schaetzung = kontext.schaetzungMonat;

  const felder = [
    { pfad: 'bezeichnung', label: 'Bezeichnung (z. B. Dach Süd)', typ: 'text' },
    {
      pfad: 'immoId',
      label: 'Objektbezug / Immobilie',
      typ: 'select',
      optionen: kontext.immoOptionen ?? []
    },
    { pfad: 'betreiber', label: 'Betreiber (steuerlich)', typ: 'select', optionen: PV_BETREIBER },
    ...(String(anlage?.betreiber ?? '') === 'gesellschaft'
      ? [{ pfad: 'betreiberGesellschaft', label: 'Name der Gesellschaft', typ: 'text' }]
      : []),
    { pfad: 'leistungKwp', label: 'Leistung (kWp lt. MaStR)', typ: 'text' },
    { pfad: 'speicherKwh', label: 'Speicher (kWh)', typ: 'text' },
    { pfad: 'inbetriebnahme', label: 'Anschaffung / Inbetriebnahme', typ: 'datum' },
    { pfad: 'erweiterungDatum', label: 'Letzte Erweiterung', typ: 'datum' },
    mitVorgabe('gebaeudeart', {
      pfad: 'gebaeudeart',
      label: 'Gebäudeart',
      typ: 'select',
      optionen: GEBAEUDEARTEN
    }),
    mitVorgabe('wohneinheiten', { pfad: 'wohneinheiten', label: 'Wohneinheiten', typ: 'text' }),
    mitVorgabe('gewerbeeinheiten', {
      pfad: 'gewerbeeinheiten',
      label: 'Gewerbeeinheiten',
      typ: 'text'
    }),
    { pfad: 'anschaffungskosten', label: 'Anschaffungskosten', typ: 'betrag' },
    { pfad: 'eigenverbrauchProzent', label: 'Eigenverbrauch (%)', typ: 'text' },
    { pfad: 'einspeiseverguetungCtKwh', label: 'Einspeisevergütung (ct/kWh)', typ: 'text' },
    {
      pfad: 'einspeiseverguetungMonat',
      label: 'Einspeisevergütung / Monat',
      typ: 'betrag',
      platzhalter:
        schaetzung !== null && schaetzung !== undefined
          ? `Schätzung ${Math.round(schaetzung)}`
          : undefined
    },
    { pfad: 'einspeiseverguetungJahr', label: 'Einspeisevergütung / Jahr', typ: 'betrag' },
    ...(gewerblich
      ? [{ pfad: 'gewinnMonat', label: 'Gewinn / Monat (EÜR / Anlage G)', typ: 'betrag' }]
      : []),
    {
      pfad: 'bankAnerkannt',
      label: 'Von der Bank als Einkommen anerkannt',
      typ: 'select',
      optionen: JA_NEIN,
      lies: (w) => (leer(w) ? kontext.bankAnerkanntStandard === true : w)
    },
    { pfad: 'maloEinspeisung', label: 'MaLo-ID Einspeisung', typ: 'text' },
    { pfad: 'zaehlernummer', label: 'Zählernummer (Einspeisung)', typ: 'text' },
    {
      pfad: 'netzbetreiber',
      label: 'Netzbetreiber',
      typ: 'katalog',
      optionen: NETZBETREIBER_NAMEN,
      platzhalter: 'Netzbetreiber suchen oder eintippen'
    },
    // ── Finanzierung („diese kann auch finanziert werden") ─────────────────
    { pfad: 'finanzierung.finanziert', label: 'Finanziert', typ: 'select', optionen: JA_NEIN }
  ];

  if (finanziert) {
    felder.push(
      {
        pfad: 'finanzierung.art',
        label: 'Finanzierungsart',
        typ: 'select',
        optionen: SOLAR_FINANZIERUNGSARTEN
      },
      { pfad: 'finanzierung.glaeubiger', label: GLAEUBIGER_LABEL[art] ?? 'Gläubiger', typ: 'text' },
      ...(art === 'kredit'
        ? [
            { pfad: 'finanzierung.darlehensbetrag', label: 'Darlehensbetrag', typ: 'betrag' },
            { pfad: 'finanzierung.sollzins', label: 'Zinssatz (% p.a.)', typ: 'text' },
            { pfad: 'finanzierung.restschuld', label: 'Restschuld', typ: 'betrag' }
          ]
        : []),
      { pfad: 'finanzierung.rate', label: 'Rate / Monat', typ: 'betrag' },
      { pfad: 'finanzierung.laufzeitende', label: 'Laufzeitende', typ: 'datum' },
      {
        pfad: 'finanzierung.verbindlichkeitId',
        label: 'Bereits als Verbindlichkeit erfasst',
        typ: 'select',
        optionen: kontext.verbindlichkeitOptionen ?? []
      },
      {
        pfad: 'finanzierung.abloesen',
        label: 'Mit der Finanzierung ablösen',
        typ: 'select',
        optionen: JA_NEIN
      }
    );
  }

  return mitTipp(felder, TIPP_SOLAR);
}

// ── Verbraucherverträge / Abos (Original Z. 14654–14900) ───────────────────
export const VERBRAUCHERVERTRAG_FELDER = [
  {
    pfad: 'kategorie',
    label: 'Kategorie',
    typ: 'select',
    optionen: [
      { wert: 'mobilfunk', label: '📱 Mobilfunk' },
      { wert: 'internet', label: '🌐 Internet / Festnetz' },
      { wert: 'streaming', label: '🎬 Streaming / Medien' },
      { wert: 'fitness', label: '🏋 Fitness / Verein' },
      { wert: 'software', label: '💻 Software / Cloud' },
      { wert: 'sonstig', label: '📎 Sonstiges Abo' }
    ]
  },
  { pfad: 'anbieter', label: 'Anbieter', typ: 'text' },
  { pfad: 'vertragsnr', label: 'Vertragsnummer', typ: 'text' },
  { pfad: 'monatBetrag', label: 'Betrag / Monat', typ: 'betrag' },
  // Zahlungsweg: im Prototyp ein eigenes Feld des Vertragsmodals, in Pro bisher
  // nicht vorhanden — rein additiv ergänzt (optional, keine Rechenwirkung).
  {
    pfad: 'zahlungsweg',
    label: 'Zahlungsweg',
    typ: 'select',
    optionen: [
      { wert: 'lastschrift', label: 'Lastschrift' },
      { wert: 'kreditkarte', label: 'Kreditkarte' },
      { wert: 'ueberweisung', label: 'Überweisung' },
      { wert: 'rechnung', label: 'Rechnung' }
    ],
    tipp: 'Lastschrift: monatliche Abbuchung vom Konto. Kreditkarte: über CC abgebucht — wird dann als Kreditkartenausgabe in der CC-Rechnung erscheinen.'
  },
  { pfad: 'laufzeitende', label: 'Läuft bis', typ: 'datum' },
  { pfad: 'kfrist', label: 'Kündigungsfrist', typ: 'text' },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER }
];

// ── Nebenbeschäftigungen (Einnahmen; anrechenbar ≠ brutto) ─────────────────
export const NEBENBESCHAEFTIGUNG_FELDER = [
  { pfad: 'bezeichnung', label: 'Tätigkeit', typ: 'text' },
  // Kanonisch `at` wie im Einkommensbereich (einkommenListen.js, 01.10.2026);
  // Altdaten mit `inhaber` werden beim Lesen auf `at` abgebildet.
  { pfad: 'at', label: 'Antragsteller', typ: 'select', optionen: INHABER },
  {
    pfad: 'art',
    label: 'Art',
    typ: 'select',
    optionen: [
      { wert: 'minijob', label: 'Minijob (≤556 €)' },
      { wert: 'midijob', label: 'Midijob (Übergangsbereich)' },
      { wert: 'selbststaendig', label: 'Selbstständige Nebentätigkeit' },
      { wert: 'ehrenamt', label: 'Übungsleiter / Ehrenamt' },
      // Gewerbliche Nebeneinkünfte, z. B. eine nicht nach § 3 Nr. 72 EStG
      // steuerfreie Photovoltaikanlage (Martin 30.09.2026). Nur die Option —
      // die Rechnung (anrechenbar/betrag) ist artunabhängig.
      { wert: 'gewerbe', label: 'Gewerbebetrieb (z. B. Photovoltaik)' },
      { wert: 'sonstig', label: 'Sonstiges' }
    ]
  },
  { pfad: 'betrag', label: 'Netto / Monat (brutto erfasst)', typ: 'betrag' },
  { pfad: 'anrechenbar', label: 'Anrechenbar / Monat (Bankansatz)', typ: 'betrag' },
  { pfad: 'seit', label: 'Ausgeübt seit', typ: 'datum' },
  {
    pfad: 'kv',
    label: 'Krankenversicherung',
    typ: 'select',
    optionen: [
      { wert: 'gkv_haupt', label: 'GKV über Hauptbeschäftigung' },
      { wert: 'gkv_freiwillig', label: 'GKV freiwillig versichert' },
      { wert: 'pkv', label: 'Privat versichert' }
    ]
  }
];

// ── Elterngeld ──────────────────────────────────────────────────────────────
export const ELTERNGELD_FELDER = [
  { pfad: 'bezieherName', label: 'Bezieher', typ: 'text' },
  { pfad: 'betrag', label: 'Elterngeld / Monat', typ: 'betrag' },
  // Kanonische Feldnamen des Elterngeld-Assistenten (bezugVon/bezugBis);
  // Altdaten mit von/bis werden beim Lesen übernommen (einkommenListen.js).
  { pfad: 'bezugVon', label: 'Bezug ab', typ: 'datum' },
  { pfad: 'bezugBis', label: 'Bezug bis', typ: 'datum' },
  {
    pfad: 'bankAnerkannt',
    label: 'Von der Bank anerkannt',
    typ: 'select',
    optionen: JA_NEIN
  }
];

// ── Ausgabenseite (EP2-Zielpfade ausgaben.*) ───────────────────────────────
export const UNTERHALT_FELDER = [
  { pfad: 'empfaenger', label: 'Empfänger', typ: 'text' },
  {
    pfad: 'art',
    label: 'Art',
    typ: 'select',
    optionen: [
      { wert: 'kindesunterhalt', label: 'Kindesunterhalt' },
      { wert: 'ehegattenunterhalt', label: 'Ehegattenunterhalt' },
      // Martin 30.09.2026 (reguläre Unterhaltsfrist): die Ehegatten-Arten
      // haben unterschiedliche gesetzliche Enden (§§ 1361, 1570, 1578b BGB) —
      // additive Werte, der Bestandswert 'ehegattenunterhalt' bleibt gültig.
      { wert: 'trennungsunterhalt', label: 'Trennungsunterhalt' },
      { wert: 'nachehelicher_unterhalt', label: 'Nachehelicher Unterhalt' },
      { wert: 'betreuungsunterhalt', label: 'Betreuungsunterhalt' },
      { wert: 'elternunterhalt', label: 'Elternunterhalt' },
      { wert: 'sonstig', label: 'Sonstige Unterhaltspflicht' }
    ]
  },
  { pfad: 'betrag', label: 'Betrag / Monat', typ: 'betrag' },
  { pfad: 'titel', label: 'Tituliert (Urteil/Urkunde)', typ: 'select', optionen: JA_NEIN },
  {
    pfad: 'bis',
    label: 'Befristet bis',
    typ: 'datum',
    tipp:
      'Leer lassen: die reguläre Frist wird berechnet und unter der Position angezeigt ' +
      '(Kindesunterhalt bis zum 25. Geburtstag, Betreuungsunterhalt bis zum 3. Geburtstag — ' +
      'Planannahmen). Ein hier eingetragenes Datum hat immer Vorrang.'
  }
];

export const VERSICHERUNG_AUSGABE_FELDER = [
  {
    pfad: 'sparte',
    label: 'Sparte',
    typ: 'select',
    optionen: [
      { wert: 'haftpflicht', label: 'Privathaftpflicht' },
      { wert: 'hausrat', label: 'Hausrat' },
      { wert: 'wohngebaeude', label: 'Wohngebäude' },
      { wert: 'kfz', label: 'Kfz-Versicherung' },
      { wert: 'rechtsschutz', label: 'Rechtsschutz' },
      { wert: 'unfall', label: 'Unfallversicherung' },
      { wert: 'sonstig', label: 'Sonstige Versicherung' }
    ]
  },
  { pfad: 'gesellschaft', label: 'Gesellschaft', typ: 'text' },
  { pfad: 'betrag', label: 'Beitrag / Monat', typ: 'betrag' },
  { pfad: 'vnr', label: 'Versicherungsnummer', typ: 'text' }
];

export const ANDERE_AUSGABE_FELDER = [
  { pfad: 'bezeichnung', label: 'Bezeichnung', typ: 'text' },
  { pfad: 'betrag', label: 'Betrag / Monat', typ: 'betrag' },
  { pfad: 'notiz', label: 'Notiz', typ: 'text' }
];

// ── Zusatzsicherheiten: Mietabtretung (§ 398 BGB), Original Z. 20001–20019 ──
export const MIETABTRETUNG_FELDER = (immoOpt, gsOpt) => [
  { pfad: 'glaeubigerName', label: 'Gläubiger (Bank)', typ: 'text' },
  { pfad: 'immoId', label: 'Immobilie', typ: 'select', optionen: immoOpt },
  { pfad: 'grundschuldId', label: 'Zugehörige Grundschuld', typ: 'select', optionen: gsOpt },
  {
    pfad: 'typ',
    label: 'Art der Abtretung',
    typ: 'select',
    optionen: [
      { wert: 'still', label: 'Still (dem Mieter nicht angezeigt)' },
      { wert: 'offen', label: 'Offen (dem Mieter angezeigt)' }
    ]
  },
  { pfad: 'monatsbetrag', label: 'Abgetretene Miete / Monat', typ: 'betrag' },
  { pfad: 'bestelltAm', label: 'Bestellt am', typ: 'datum' },
  { pfad: 'angezeigtAm', label: 'Dem Mieter angezeigt am', typ: 'datum' },
  { pfad: 'mieterAnzahl', label: 'Anzahl Mieter', typ: 'text' },
  { pfad: 'mieterNamen', label: 'Mieternamen', typ: 'text' },
  {
    pfad: 'zessionsformular',
    label: 'Zessionsformular liegt vor',
    typ: 'select',
    optionen: JA_NEIN
  },
  {
    pfad: 'aktivitaet',
    label: 'Aktivität',
    typ: 'select',
    optionen: [
      { wert: 'inaktiv', label: 'Inaktiv (Bank zieht nicht ein)' },
      { wert: 'aktiv', label: 'Aktiv (Bank zieht ein)' }
    ]
  },
  { pfad: 'notizen', label: 'Notizen', typ: 'text' }
];

// ── Zusatzsicherheiten: Kontoverpfändung (§ 1273 BGB), Z. 20021–20038 ──────
export const KONTOVERPFAENDUNG_FELDER = (immoOpt, gsOpt) => [
  { pfad: 'glaeubigerName', label: 'Gläubiger (Bank)', typ: 'text' },
  { pfad: 'immoId', label: 'Immobilie', typ: 'select', optionen: immoOpt },
  { pfad: 'grundschuldId', label: 'Zugehörige Grundschuld', typ: 'select', optionen: gsOpt },
  { pfad: 'kontoIBAN', label: 'IBAN', typ: 'text' },
  { pfad: 'kontoBezeichnung', label: 'Kontobezeichnung', typ: 'text' },
  {
    pfad: 'kontoArt',
    label: 'Kontoart',
    typ: 'select',
    optionen: [
      { wert: 'mieteingang', label: 'Mieteingangskonto' },
      { wert: 'standard', label: 'Standardkonto' }
    ]
  },
  { pfad: 'verpfaendetAm', label: 'Verpfändet am', typ: 'datum' },
  {
    pfad: 'angezeigtAnBankAm',
    label: 'Anzeige an kontoführende Bank am',
    typ: 'datum'
  },
  { pfad: 'pfandbetragMax', label: 'Pfandbetrag (max.)', typ: 'betrag' },
  { pfad: 'sperrkonto', label: 'Sperrkonto', typ: 'select', optionen: JA_NEIN },
  { pfad: 'notizen', label: 'Notizen', typ: 'text' }
];
