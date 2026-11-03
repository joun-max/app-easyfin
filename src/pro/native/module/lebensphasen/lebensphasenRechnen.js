// ─────────────────────────────────────────────────────────────────────────────
// lebensphasen · RECHENKERN der Lebensphasenplanung (BHW-Verfahren).
//
// Martins Auftrag (verbatim): „die Lebensphasenplanung so detailliert wie bei
// der BHW machen, ggf. etwas umfangreicher, allerdings prüfen die Banken die
// Lebensphasen unterschiedlich. ein und ausklappbar das modul und wieder nach
// bankauswahl per dropdownmenü die bank auswählbar …, das dann wieder als
// Sachverständigen gutachten erzeugbar."
//
// ── KERNPRINZIP (aus BHW_Lebensphasenplanung.pdf, „Nur für den internen
//    Gebrauch“, 9 Seiten, 12 Phasen exakt nachgerechnet) ────────────────────
// Ereignisgetriebene Kapitaldienstfähigkeits-Rechnung: KEINE biografische
// Planung, sondern STÜTZSTELLEN entlang der Darlehens-Lebenszyklen. Je
// Stützstelle die KOMPLETTE Haushaltsrechnung (alle Positionen, auch
// ausgelaufene mit 0,00 €). Zwischen Stützstellen gilt der Zustand konstant.
//
// ── VERIFIZIERTE BHW-REGELN ─────────────────────────────────────────────────
//   Es verbleiben       = Summe Einkommen − Summe Ausgaben − Existenzminimum
//   Mietanrechnung      = Vertriebseingabe × 80 %
//   Objektnetting       Aufwandsminderung = min(Σ angerechnete Kaltmieten des
//                       Topfes; Σ objektbezogene Raten inkl. Versicherungsrate);
//                       Mietüberschuss = Σ Mieten − Aufwandsminderung (nie
//                       negativ); ungedeckter Rest bleibt in Summe Ausgaben.
//                       GETRENNTE TÖPFE: Finanzierungsobjekt einzeln,
//                       Bestandsportfolio aggregiert.
//   Kfz                 Vertriebseingabe wird auf die Mindestpauschale
//                       HOCHGESETZT (höherer Wert gewinnt), Gegenzeile
//                       „bereits im Existenzminimum enthalten“ negativ.
//   Anschluss-Stresstest ab Zinsbindungsende gilt
//                       max(bisherige Rate; Restschuld × Stresszins / 12)
//                       und wirkt in allen Folgephasen fort.
//   Existenzminimum     zeitvariabel (Beispiel 1.650 € → 1.500 € nach Wegfall
//                       eines Kindes ≈ 150 €/Kind, 2 Erwachsene ≈ 1.500 €).
//
// ── UNSERE ERWEITERUNGEN (Martin: „ggf. etwas umfangreicher“) ───────────────
//   · Renteneintritt je Antragsteller ist eine eigene Stützstelle (BHW hat
//     dafür KEIN Ereignis — Modellierungslücke).
//   · Kind-Ereignisse (Kindergeld-Ende, Auszug) sind eigene Stützstellen und
//     verändern Kindergeld bzw. Existenzminimum.
//   · Unterhaltsverpflichtungen belasten jede Phase bis einschließlich ihrer
//     effektiven Frist (erfasstes „Befristet bis", sonst reguläre Frist aus
//     bilanz-vollausbau/unterhaltFrist.js); das Ende ist eine eigene
//     Stützstelle (Martin 30.09.2026).
//   · Restschuld-Nulldurchgang beendet die Rate automatisch. BHW lässt die Rate
//     bis zum Laufzeitende-DATUM stehen, auch wenn die Restschuld schon 0 ist —
//     diese bekannte Inkonsistenz wird BEWUSST NICHT nachgebaut.
//   · Horizont bis Volltilgung UND mindestens bis Renteneintritt (BHW endet am
//     letzten Darlehensereignis und prüft die Rente gar nicht).
//   · Ampel je Phase, deltaZurVorphase mit Ursache, Kapitaldienstquote,
//     Annahmen-Offenlegung.
//
// KEINE IMPORTE — Browser (LebensphasenPlanung.jsx) und
// scripts/lebensphasenAssertions.mjs laden dieselbe Datei direkt.
// Die Bank-Parameter kommen als `logik` herein (BankRegel 'Lebensphasenplanung',
// geparst von moduleNativ/antragsturbo/lebensphasenLogik.js); fehlende Werte
// füllt LP_STANDARD.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Standard-Näherung, abgeleitet aus dem BHW-Beispiel 06/2026.
 * KEINE Bankvorgabe: solange keine Banklogik gewählt ist, rechnet das Modul mit
 * diesen offen ausgewiesenen Annahmen. Jeder Wert ist je Bank überschreibbar.
 */
export const LP_STANDARD = {
  mietanrechnungsQuote: 80,
  anschlussStressZins: 9.0,
  anschlussRatenRegel: 'maxAusBestandUndStress',
  kfzPauschaleProFahrzeug: 580,
  kfzAnteilImExistenzminimum: 290,
  existenzminimumEinePerson: 1100,
  existenzminimumErwachsene: 1500,
  existenzminimumProKind: 150,
  mindestUeberschuss: 0,
  horizont: 'volltilgungUndRente',
  kindergeldBisAlter: 18,
  haushaltBisAlter: 25
};

/** Pflicht-Disclaimer — steht wörtlich in JEDEM erzeugten Text. */
/** Bezugsbasis der Kapitaldienstquote (Anzeige/Infotext, Martin 01.10.2026). */
export const KDQ_BASIS_KURZ = 'KDQ bezogen auf Erwerbs- und angerechnete Mieteinnahmen';
export const ANSCHLUSS_QUOTE_LABEL =
  'Anschlussrate bezogen auf Erwerbs- und angerechnete Mieteinnahmen';
/** Erläuterung der Anschluss-Zeile (Tragfähigkeit, Selbstauskunft). */
export const ANSCHLUSS_ERKLAERUNG =
  'Anschlussrate = Kapitaldienst der ersten Lebensphase „Ende Zinsbindung": das auslaufende ' +
  'Darlehen mit dem höheren Wert aus bisheriger Rate und Stressrate auf die Restschuld, alle ' +
  'übrigen Darlehen mit ihrer laufenden Rate. Quote auf Erwerbs-/Renteneinkommen, sonstige ' +
  'anerkannte Einkünfte und angerechnete Mieteinnahmen derselben Phase.';
export const KDQ_BASIS_TEXT =
  'Kapitaldienstquote = Kapitaldienst (alle Darlehensraten inkl. objektbezogener ' +
  'Versicherungsraten) ÷ (Erwerbs-/Renteneinkommen + anerkannte sonstige Einkünfte + ' +
  'angerechnete Mieteinnahmen derselben Phase). Mieten zählen mit der Mietanrechnungsquote ' +
  '(brutto vor Objektnetting) — bankübliche Haushaltsrechnung; fallen Mieten weg, sinkt ' +
  'auch der Nenner.';

export const LEBENSPHASEN_DISCLAIMER =
  'ENTWURF — interne Vertriebs-Näherung, keine Finanzierungszusage und keine Rechts- oder ' +
  'Anlageberatung. Maßgeblich sind die Kreditwürdigkeitsprüfung der Bank (§ 505a BGB) und ' +
  'deren Haushaltsrechnung.';

/** Obergrenze der Monatssimulation (50 Jahre) — schützt vor Endlosschleifen. */
export const LP_MAX_MONATE = 600;

/** Ereignistypen in Sortierreihenfolge bei taggleichen Ereignissen. */
export const EREIGNIS_RANG = {
  vorBeantragung: 0,
  beantragung: 1,
  tilgungsbeginn: 2,
  zinsbindungEnde: 3,
  volltilgung: 4,
  laufzeitEnde: 5,
  renteneintritt: 6,
  kindergeldEnde: 7,
  auszugKind: 8,
  elternzeitBeginn: 9,
  elternzeitEnde: 10,
  teilzeit: 11,
  gehaltssprung: 12,
  sondertilgung: 13,
  sonstig: 14,
  unterhaltEnde: 15,
  // Befristete Einkommen (Martin 01.10.2026): Elterngeld nur bankanerkannt,
  // Nebenbeschäftigungen mit dem bankanrechenbaren Betrag.
  elterngeldBeginn: 16,
  elterngeldEnde: 17,
  nebenbeschBeginn: 18,
  nebenbeschEnde: 19
};

/** Manuelle Ereignistypen (Ablage proAnalyse.lebensphasen.ereignisse[].typ). */
export const MANUELLE_EREIGNIS_TYPEN = [
  'elternzeit',
  'teilzeit',
  'gehaltssprung',
  'sondertilgung',
  'sonstig'
];

export const MANUELLE_EREIGNIS_LABEL = {
  elternzeit: 'Elternzeit (Einkommensfaktor von–bis)',
  teilzeit: 'Teilzeit ab Datum (Einkommensfaktor)',
  gehaltssprung: 'Gehaltssprung ab Datum (Betrag)',
  sondertilgung: 'Sondertilgung (Betrag zum Datum)',
  sonstig: 'Sonstige Position (+ Einnahme / − Ausgabe)'
};

/* ═══════════════════════════════════════════════════════════════════════════
   Zahlen- und Datumshelfer
   ═══════════════════════════════════════════════════════════════════════════ */

const z = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};

/** Zahl oder null — unterscheidet „nicht erfasst“ von „0,00 €“. */
export const zahlOderNull = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);

  return Number.isFinite(n) ? n : null;
};

/** Auf Cent runden (alle Geldbeträge laufen hierüber). */
export const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const euroLp = (n) =>
  `${(Number(n) || 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} €`;

export const prozentLp = (n) =>
  n === null || n === undefined
    ? '–'
    : `${(Number(n) || 0).toLocaleString('de-DE', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      })} %`;

/** ISO/Date/TT.MM.JJJJ → Date (oder null). */
export function zuDatum(v) {
  if (!v) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  const s = String(v).trim();
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) return new Date(Number(de[3]), Number(de[2]) - 1, Number(de[1]));
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const d = new Date(s);

  return Number.isNaN(d.getTime()) ? null : d;
}

/** Beliebiges Datum → 'YYYY-MM-DD' (oder ''). Ortszeit, kein UTC-Versatz. */
export function isoTag(v) {
  const d = zuDatum(v);
  if (!d) return '';

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

/** 'YYYY-MM-DD' → 'TT.MM.JJJJ' (BHW-Kopfzeilenformat). */
export function deTag(v) {
  const d = zuDatum(v);
  if (!d) return '';

  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}.${d.getFullYear()}`;
}

export function plusTage(v, tage) {
  const d = zuDatum(v);
  if (!d) return '';

  return isoTag(new Date(d.getFullYear(), d.getMonth(), d.getDate() + z(tage)));
}

export function plusMonate(v, monate) {
  const d = zuDatum(v);
  if (!d) return '';
  const ziel = new Date(d.getFullYear(), d.getMonth() + z(monate), 1);
  const letzterTag = new Date(ziel.getFullYear(), ziel.getMonth() + 1, 0).getDate();
  ziel.setDate(Math.min(d.getDate(), letzterTag));

  return isoTag(ziel);
}

export function plusJahre(v, jahre) {
  const d = zuDatum(v);
  if (!d) return '';

  return isoTag(new Date(d.getFullYear() + z(jahre), d.getMonth(), d.getDate()));
}

/** Ganze Monate zwischen zwei Daten (negativ, wenn bis < von). */
export function monateZwischen(von, bis) {
  const a = zuDatum(von);
  const b = zuDatum(bis);
  if (!a || !b) return 0;
  let m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) m -= 1;

  return m;
}

/** −1 · 0 · 1 — vergleicht zwei Datumsangaben; leere Werte sortieren nach hinten. */
export function vergleicheTag(a, b) {
  const x = isoTag(a);
  const y = isoTag(b);
  if (!x && !y) return 0;
  if (!x) return 1;
  if (!y) return -1;

  return x < y ? -1 : x > y ? 1 : 0;
}

const vorOderGleich = (a, b) => {
  const x = isoTag(a);
  const y = isoTag(b);

  return !!x && !!y && x <= y;
};

/** Alter (in Jahren) zu einem Stichtag. */
export function alterAm(geburtsdatum, stichtag) {
  const g = zuDatum(geburtsdatum);
  const s = zuDatum(stichtag);
  if (!g || !s) return null;
  let a = s.getFullYear() - g.getFullYear();
  const m = s.getMonth() - g.getMonth();
  if (m < 0 || (m === 0 && s.getDate() < g.getDate())) a -= 1;

  return a;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Banklogik + Standard-Näherung zusammenführen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Effektive Parameter = Standard-Näherung, überschrieben von den tatsächlich
 * gepflegten Bankwerten. Zusätzlich wird je Feld festgehalten, WOHER der Wert
 * kommt — der Annahmen-Block im UI und im Gutachten zeigt das offen an.
 *
 * @param {object|null} logik geparste BankRegel (lebensphasenLogik.js)
 * @returns {object} { …parameter, herkunft:{feld:'bank'|'standard'}, bankParameter:string[] }
 */
export function logikMitStandard(logik) {
  const l = logik && typeof logik === 'object' ? logik : {};
  const aus = { ...LP_STANDARD };
  const herkunft = {};
  const bankParameter = [];

  Object.keys(LP_STANDARD).forEach((feld) => {
    const wert = l[feld];
    const gesetzt =
      wert !== undefined &&
      wert !== null &&
      wert !== '' &&
      (typeof wert !== 'number' || Number.isFinite(wert));
    if (gesetzt) {
      aus[feld] = wert;
      herkunft[feld] = 'bank';
      bankParameter.push(feld);
    } else {
      herkunft[feld] = 'standard';
    }
  });

  aus.herkunft = herkunft;
  aus.bankParameter = bankParameter;
  aus.unterlagen = Array.isArray(l.unterlagen) ? l.unterlagen : [];
  aus.freitext = typeof l.freitext === 'string' ? l.freitext : '';

  return aus;
}

/** Ampel je Phase — Schwellwert aus der Banklogik (Default 0 ⇒ nur grün/rot). */
export function lpAmpel(esVerbleiben, mindestUeberschuss) {
  const v = z(esVerbleiben);
  const s = z(mindestUeberschuss);
  if (v < 0) return { stufe: 'rot', farbe: '#dc2626', label: 'nicht tragfähig' };
  if (s > 0 && v < s) {
    return { stufe: 'gelb', farbe: '#f59e0b', label: 'unter Mindestüberschuss' };
  }

  return {
    stufe: 'gruen',
    farbe: '#16a34a',
    label: s > 0 ? 'tragfähig' : 'tragfähig (ohne Schwellwert)'
  };
}

/** Schlechteste Ampel einer Phasenliste (rot > gelb > grün). */
export function schlechtesteAmpel(phasen) {
  const liste = Array.isArray(phasen) ? phasen : [];
  if (liste.some((p) => p?.ampel?.stufe === 'rot')) {
    return { stufe: 'rot', farbe: '#dc2626', label: 'nicht tragfähig' };
  }
  if (liste.some((p) => p?.ampel?.stufe === 'gelb')) {
    return { stufe: 'gelb', farbe: '#f59e0b', label: 'unter Mindestüberschuss' };
  }
  if (liste.length) return { stufe: 'gruen', farbe: '#16a34a', label: 'tragfähig' };

  return { stufe: 'leer', farbe: '#6b7280', label: 'keine Phasen' };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Darlehen — Monatssimulation
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Angerechnete Rate ab Zinsbindungsende.
 * WICHTIGSTE BHW-REGEL, am Beispiel exakt verifiziert:
 *   Restschuld 255.502,64 € × 9 % / 12 = 1.916,27 €  →  gewinnt gegen 1.550,78 €
 *   Restschuld 119.636,95 € × 9 % / 12 =   897,28 €  →  verliert gegen 1.384,00 €
 * Der so ermittelte Wert wirkt in ALLEN Folgephasen fort.
 */
export function stressRate(restschuld, stressZinsProzent) {
  return r2((z(restschuld) * (z(stressZinsProzent) / 100)) / 12);
}

export function anschlussRate(bisherigeRate, restschuld, logik) {
  const l = logik ?? LP_STANDARD;
  const bestand = r2(bisherigeRate);
  const stress = stressRate(restschuld, l.anschlussStressZins);
  const regel = l.anschlussRatenRegel ?? LP_STANDARD.anschlussRatenRegel;
  if (regel === 'bestandBleibt') return bestand;
  if (regel === 'nurStress') return stress;

  return Math.max(bestand, stress);
}

/** Tilgungsfreie Vorlaufrate = Nominal × Sollzins / 12. */
export function vorlaufRate(nominal, sollzinsProzent) {
  return r2((z(nominal) * (z(sollzinsProzent) / 100)) / 12);
}

/** Annuität = Nominal × (Sollzins + Tilgung) / 12. */
export function annuitaet(nominal, sollzinsProzent, tilgungProzent) {
  return r2((z(nominal) * ((z(sollzinsProzent) + z(tilgungProzent)) / 100)) / 12);
}

/**
 * Monatsplan eines Darlehens ab dem Anker (bekannter Restschuldstand).
 *
 * Ankerlogik:
 *   · Neudarlehen (`neu:true`)  → Anker = Tilgungsbeginn bzw. Beginn, Restschuld
 *     = Nominal. Vor dem Tilgungsbeginn läuft die tilgungsfreie Vorlaufrate,
 *     die Restschuld bleibt auf dem Nominal stehen.
 *   · Bestandsdarlehen          → Anker = Stichtag „heute“, Restschuld =
 *     erfasste Restschuld (sonst Nominal). Es wird NICHT zurückgerechnet, damit
 *     der vom Vermittler erfasste Stand führend bleibt.
 *
 * @returns {{id:string,label:string,anker:string,monate:Array,volltilgung:string}}
 */
export function baueDarlehensplan(darlehen, logik, sondertilgungen = [], bisTag = '') {
  const l = logik ?? LP_STANDARD;
  const d = darlehen ?? {};
  const nominal = z(d.nominal);
  const sollzins = z(d.sollzins);
  const neu = d.neu === true;

  const tilgungsbeginn = isoTag(d.tilgungsbeginn) || isoTag(d.beginn);
  const anker = neu ? isoTag(d.beginn) || tilgungsbeginn : isoTag(d.heute) || isoTag(d.beginn);
  const startRestschuld = neu ? nominal : (zahlOderNull(d.restschuldStart) ?? nominal);

  // Rate: erfasste Rate hat Vorrang; sonst Annuität aus Nominal/Zins/Tilgung.
  const rateErfasst = zahlOderNull(d.rate);
  const rateRegulaer =
    rateErfasst !== null && rateErfasst > 0
      ? r2(rateErfasst)
      : annuitaet(nominal, sollzins, d.tilgungProzent);

  const zinsbindungEnde = isoTag(d.zinsbindungEnde);
  const laufzeitEnde = isoTag(d.laufzeitEnde);

  const monate = [];
  let restschuld = r2(startRestschuld);
  let rateNachBindung = null; // einmal am Bindungsende ermittelt, wirkt fort
  let volltilgung = '';

  const grenzeMonate = (() => {
    if (!anker) return 0;
    const zielTag = isoTag(bisTag);
    if (!zielTag) return LP_MAX_MONATE;

    return Math.max(1, Math.min(LP_MAX_MONATE, monateZwischen(anker, zielTag) + 13));
  })();

  const sonder = (Array.isArray(sondertilgungen) ? sondertilgungen : [])
    .map((s) => ({ tag: isoTag(s?.at ?? s?.von), betrag: z(s?.betrag) }))
    .filter((s) => s.tag && s.betrag > 0)
    .sort((a, b) => vergleicheTag(a.tag, b.tag));
  let sonderIndex = 0;

  for (let m = 0; m < grenzeMonate; m += 1) {
    const tag = plusMonate(anker, m);
    if (!tag) break;

    // Sondertilgungen zu Monatsbeginn.
    while (sonderIndex < sonder.length && vorOderGleich(sonder[sonderIndex].tag, tag)) {
      restschuld = r2(Math.max(0, restschuld - sonder[sonderIndex].betrag));
      sonderIndex += 1;
    }

    const vorTilgungsbeginn = !!tilgungsbeginn && tag < tilgungsbeginn;
    const nachLaufzeit = !!laufzeitEnde && tag > laufzeitEnde;
    const getilgt = restschuld <= 0.005;

    if (getilgt && !volltilgung) volltilgung = tag;

    const aktiv = !getilgt && !nachLaufzeit;

    // Angerechnete Rate: vor Tilgungsbeginn Vorlaufrate, ab Bindungsende der
    // fortwirkende Anschlusswert, sonst die reguläre Rate.
    let rateEingabe = vorTilgungsbeginn ? vorlaufRate(nominal, sollzins) : rateRegulaer;
    if (zinsbindungEnde && tag >= zinsbindungEnde && rateNachBindung === null) {
      rateNachBindung = anschlussRate(rateRegulaer, restschuld, l);
    }
    let rateAngerechnet = rateNachBindung !== null ? rateNachBindung : rateEingabe;
    if (!aktiv) {
      rateEingabe = 0;
      rateAngerechnet = 0;
    }

    monate.push({
      monat: m,
      tag,
      aktiv,
      restschuld: aktiv ? restschuld : 0,
      rateEingabe,
      rateAngerechnet,
      phase: vorTilgungsbeginn ? 'tilgungsfrei' : rateNachBindung !== null ? 'anschluss' : 'bindung'
    });

    if (!aktiv) {
      // Ausgelaufen: Folgemonate bleiben 0,00 € — die Zeile bleibt sichtbar.
      continue;
    }

    if (vorTilgungsbeginn) continue; // Restschuld bleibt auf dem Nominal

    const zinsAnteil = r2((restschuld * (sollzins / 100)) / 12);
    const tilgungsAnteil = r2(rateAngerechnet - zinsAnteil);
    if (tilgungsAnteil <= 0) continue; // Rate deckt den Zins nicht — keine Tilgung
    restschuld = r2(Math.max(0, restschuld - tilgungsAnteil));
    if (restschuld <= 0.005 && !volltilgung) volltilgung = plusMonate(anker, m + 1);
  }

  return {
    id: String(d.id ?? ''),
    label: String(d.label ?? d.geber ?? 'Darlehen'),
    neu,
    topf: d.topf ?? null,
    objektId: d.objektId ?? null,
    nominal,
    sollzins,
    anker,
    tilgungsbeginn,
    zinsbindungEnde,
    laufzeitEnde,
    rateRegulaer,
    monate,
    volltilgung
  };
}

/** Stand eines Plans zu einem Stichtag (Zustand gilt bis zur nächsten Stützstelle). */
export function standZum(plan, stichtag) {
  const leer = { aktiv: false, restschuld: 0, rateEingabe: 0, rateAngerechnet: 0, phase: 'vor' };
  if (!plan || !Array.isArray(plan.monate) || !plan.monate.length) return leer;
  const tag = isoTag(stichtag);
  if (!tag) return leer;
  if (tag < plan.monate[0].tag) {
    // Ein NEUDARLEHEN existiert vor seinem Beginn nicht → alles 0,00 €.
    // Ein BESTANDSDARLEHEN läuft dagegen schon: sein Anker ist nur der Stichtag
    // des erfassten Restschuldstands. Ohne diese Unterscheidung stünde in der
    // ersten Stützstelle „Vor Beantragung" (Beantragung − 1 Tag, also VOR dem
    // Anker „heute") jede Bestandsrate mit 0,00 € — die Ausgangslage wäre falsch
    // zu gut gerechnet.
    return plan.neu ? leer : plan.monate[0];
  }
  let treffer = plan.monate[0];
  let index = 0;
  for (let i = 0; i < plan.monate.length; i += 1) {
    if (plan.monate[i].tag <= tag) {
      treffer = plan.monate[i];
      index = i;
    } else break;
  }

  // Monatsraster vs. Endtermin: Der Plan läuft im Tagesraster des Ankers
  // („heute"), Zinsbindungsenden liegen oft auf dem Monatsletzten (Klassik
  // interestRateFixedUntil, z. B. 30.06.2029). Ist das Zinsbindungsende am
  // Stichtag schon erreicht, die Rasterzeile aber noch „bindung", gilt die
  // folgende Anschlusszeile — sonst zeigte die Phase „Ende Zinsbindung" die
  // alte Rate und der Stresstest wirkte erst eine Stützstelle später.
  const zbEnde = isoTag(plan.zinsbindungEnde);
  if (zbEnde && tag >= zbEnde && treffer.aktiv && treffer.phase === 'bindung') {
    const folge = plan.monate[index + 1];
    if (folge && folge.phase === 'anschluss') return folge;
  }

  return treffer;
}

/** Alle Darlehensplaene eines Falls (Sondertilgungen aus den Ereignissen). */
export function baueDarlehensplaene(fall, logik, bisTag = '') {
  const f = fall ?? {};
  const heute = isoTag(f.heute) || isoTag(f.beantragung) || isoTag(new Date());
  const ereignisse = Array.isArray(f.manuelleEreignisse) ? f.manuelleEreignisse : [];

  return (Array.isArray(f.darlehen) ? f.darlehen : []).map((d) => {
    const sonder = ereignisse.filter(
      (e) =>
        e?.typ === 'sondertilgung' &&
        (!e.darlehenId || String(e.darlehenId) === String(d?.id ?? ''))
    );

    return baueDarlehensplan({ ...d, heute }, logik, sonder, bisTag);
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   Stützstellen
   ═══════════════════════════════════════════════════════════════════════════ */

/** Ist ein manuelles Ereignis am Stichtag wirksam? */
export function ereignisWirksam(ereignis, stichtag) {
  const e = ereignis ?? {};
  const von = isoTag(e.von ?? e.at);
  const bis = isoTag(e.bis);
  const tag = isoTag(stichtag);
  if (!tag || !von) return false;
  if (tag < von) return false;

  return !bis || tag <= bis;
}

/**
 * Alle Stützstellen eines Falls: Ereignisse sammeln, sortieren, TAGGLEICHE
 * MERGEN. Vor dem Beantragungszeitpunkt liegende Ereignisse sind im Zustand des
 * Beantragungszeitpunkts bereits enthalten und werden verworfen (gezählt).
 *
 * @param {object} fall  normalisierte Falldaten (lebensphasenQuelle.js)
 * @param {object} logik effektive Parameter (logikMitStandard)
 * @returns {{stuetzstellen:Array,plaene:Array,verworfen:number,warnungen:string[]}}
 */
export function baueStuetzstellen(fall, logik) {
  const l = logik?.herkunft ? logik : logikMitStandard(logik);
  const f = fall ?? {};
  const warnungen = [];

  const beantragung = isoTag(f.beantragung) || isoTag(f.heute) || isoTag(new Date());
  const vorher = plusTage(beantragung, -1);

  // Erste Planrunde ohne Zielhorizont — daraus ergeben sich Volltilgungstermine.
  const plaene = baueDarlehensplaene(f, l);

  const roh = [];
  const schiebe = (typ, tag, label, extra = {}) => {
    const t = isoTag(tag);
    if (!t) return;
    roh.push({ typ, tag: t, label, ...extra });
  };

  schiebe('vorBeantragung', vorher, 'Vor Beantragung');
  schiebe('beantragung', beantragung, 'Beantragungszeitpunkt');

  // ── Darlehensereignisse ──────────────────────────────────────────────────
  // BHW identifiziert Darlehen ÜBER DEN NOMINALBETRAG (ambig, sobald zwei
  // Darlehen gleich hoch sind). Wir führen eigene IDs und ein sprechendes
  // Label und nennen den Nominalbetrag zusätzlich — wie im BHW-Ausdruck.
  plaene.forEach((p) => {
    const marke = `${p.label} ${euroLp(p.nominal)}`;
    if (p.tilgungsbeginn && p.tilgungsbeginn > beantragung) {
      schiebe('tilgungsbeginn', p.tilgungsbeginn, `Tilgungsbeginn ${marke}`, {
        darlehenId: p.id
      });
    }
    if (p.zinsbindungEnde) {
      schiebe('zinsbindungEnde', p.zinsbindungEnde, `Ende Zinsbindung ${marke}`, {
        darlehenId: p.id
      });
    }
    if (p.laufzeitEnde) {
      schiebe('laufzeitEnde', p.laufzeitEnde, `Ende Laufzeit ${marke}`, { darlehenId: p.id });
    }
    // Unsere Ergänzung: der Restschuld-Nulldurchgang beendet die Rate.
    if (p.volltilgung && (!p.laufzeitEnde || p.volltilgung < p.laufzeitEnde)) {
      schiebe('volltilgung', p.volltilgung, `Volltilgung ${marke} (Restschuld 0,00 €)`, {
        darlehenId: p.id
      });
    }
  });

  // ── Renteneintritt je Antragsteller ──────────────────────────────────────
  (Array.isArray(f.personen) ? f.personen : []).forEach((p) => {
    if (p?.renteBeginn) {
      schiebe('renteneintritt', p.renteBeginn, `Renteneintritt ${p.name ?? p.schluessel}`, {
        person: p.schluessel
      });
    }
  });

  // ── Kind-Ereignisse ──────────────────────────────────────────────────────
  (Array.isArray(f.kinder) ? f.kinder : []).forEach((k, i) => {
    const name = k?.name || `Kind ${i + 1}`;
    if (!k?.geb) return;
    const kgEnde = plusJahre(k.geb, l.kindergeldBisAlter);
    const auszug = plusJahre(k.geb, l.haushaltBisAlter);
    if (k.kindergeld) {
      schiebe(
        'kindergeldEnde',
        kgEnde,
        `Kindergeld endet ${name} (${l.kindergeldBisAlter}. Geburtstag)`,
        { kindIndex: i }
      );
    }
    schiebe(
      'auszugKind',
      auszug,
      `${name} nicht mehr im Haushalt (${l.haushaltBisAlter}. Geburtstag)`,
      { kindIndex: i }
    );
  });

  // ── Unterhaltsende (Martin 30.09.2026) ───────────────────────────────────
  // `bis` ist die EFFEKTIVE Frist (erfasstes „Befristet bis", sonst die
  // reguläre Frist aus unterhaltFrist.js) und inklusive: die Zahlung entfällt
  // ab dem Folgetag. Ohne `bis` läuft der Unterhalt über den Horizont.
  (Array.isArray(f.unterhalt) ? f.unterhalt : []).forEach((u, i) => {
    const bis = isoTag(u?.bis);
    if (!bis) return;
    const name = String(u?.label ?? '').trim() || `Unterhalt ${i + 1}`;
    const grund =
      u?.bisQuelle === 'berechnet' && u?.grundlage ? u.grundlage : 'Befristet bis, erfasst';
    schiebe('unterhaltEnde', plusTage(bis, 1), `Unterhalt entfällt — ${name} (${grund})`, {
      unterhaltId: u?.id ?? `unterhalt-${i}`
    });
  });

  // ── Elterngeld (nur bankanerkannt, Martin 01.10.2026) ───────────────────
  // Bezugszeitraum von–bis (inklusive): Beginn und Ende (Folgetag) sind
  // Stützstellen; danach entfällt das Elterngeld. „Vollzeitrückkehr geplant"
  // erscheint als Hinweis im Ende-Ereignis.
  (Array.isArray(f.elterngeld) ? f.elterngeld : []).forEach((e, i) => {
    const name = String(e?.label ?? '').trim() || `Elterngeld ${i + 1}`;
    const von = isoTag(e?.von);
    const bis = isoTag(e?.bis);
    if (von) {
      schiebe('elterngeldBeginn', von, `Elterngeld beginnt — ${name} (${euroLp(z(e.betrag))})`, {
        elterngeldId: e?.id ?? `eg-${i}`
      });
    }
    if (bis) {
      const rueckkehr = e?.rueckkehrGeplant
        ? ` · Vollzeitrückkehr geplant${isoTag(e?.rueckkehrDatum) ? ` ab ${deTag(e.rueckkehrDatum)}` : ''}`
        : '';
      schiebe('elterngeldEnde', plusTage(bis, 1), `Elterngeld endet — ${name}${rueckkehr}`, {
        elterngeldId: e?.id ?? `eg-${i}`,
        rueckkehrGeplant: !!e?.rueckkehrGeplant
      });
    }
  });

  // ── Nebenbeschäftigungen (bankanrechenbarer Betrag) ──────────────────────
  // Befristete Tätigkeiten enden als Stützstelle (Folgetag des Endes); ein
  // künftiger Beginn ist ebenfalls eine Stützstelle. Spätestens endet die
  // Tätigkeit mit dem Renteneintritt des Ausübenden (nebenbeschEnde).
  (Array.isArray(f.nebenbeschaeftigungen) ? f.nebenbeschaeftigungen : []).forEach((n, i) => {
    const name = String(n?.label ?? '').trim() || `Nebenbeschäftigung ${i + 1}`;
    const von = isoTag(n?.von);
    const ende = nebenbeschEnde(n, f.personen);
    const bis = ende.bis;
    if (von && von > beantragung) {
      schiebe('nebenbeschBeginn', von, `Nebenbeschäftigung beginnt — ${name}`, {
        nebenbeschId: n?.id ?? `nb-${i}`
      });
    }
    if (bis) {
      const text =
        ende.grund === 'rente'
          ? `Nebenbeschäftigung endet (Renteneintritt) — ${name}${
              ende.bisErfasst ? ` · bis Rente angesetzt, erfasst bis ${deTag(ende.bisErfasst)}` : ''
            }`
          : `Nebenbeschäftigung endet — ${name}`;
      schiebe('nebenbeschEnde', plusTage(bis, 1), text, {
        nebenbeschId: n?.id ?? `nb-${i}`,
        grund: ende.grund
      });
    }
  });

  // ── Manuelle Ereignisse ──────────────────────────────────────────────────
  (Array.isArray(f.manuelleEreignisse) ? f.manuelleEreignisse : []).forEach((e, i) => {
    const notiz = String(e?.notiz ?? '').trim();
    const von = isoTag(e?.von ?? e?.at);
    const bis = isoTag(e?.bis);
    const marke = notiz || MANUELLE_EREIGNIS_LABEL[e?.typ] || 'Ereignis';
    if (!von) {
      warnungen.push(`Manuelles Ereignis ${i + 1} („${marke}“) ohne Datum — nicht berücksichtigt.`);

      return;
    }
    if (e.typ === 'elternzeit') {
      schiebe('elternzeitBeginn', von, `Beginn Elternzeit — ${marke}`, { ereignisId: e.id });
      if (bis) {
        schiebe('elternzeitEnde', plusTage(bis, 1), `Ende Elternzeit — ${marke}`, {
          ereignisId: e.id
        });
      }
    } else if (e.typ === 'teilzeit') {
      schiebe('teilzeit', von, `Teilzeit — ${marke}`, { ereignisId: e.id });
      if (bis) {
        schiebe('teilzeit', plusTage(bis, 1), `Ende Teilzeit — ${marke}`, { ereignisId: e.id });
      }
    } else if (e.typ === 'gehaltssprung') {
      schiebe('gehaltssprung', von, `Gehaltsänderung — ${marke}`, { ereignisId: e.id });
    } else if (e.typ === 'sondertilgung') {
      schiebe('sondertilgung', von, `Sondertilgung ${euroLp(z(e.betrag))} — ${marke}`, {
        ereignisId: e.id
      });
    } else {
      schiebe('sonstig', von, `Sonstiges — ${marke}`, { ereignisId: e.id });
      if (bis) {
        schiebe('sonstig', plusTage(bis, 1), `Ende sonstige Position — ${marke}`, {
          ereignisId: e.id
        });
      }
    }
  });

  // ── Vergangene Ereignisse verwerfen ──────────────────────────────────────
  const verworfen = roh.filter((e) => e.tag < vorher).length;
  let liste = roh.filter((e) => e.tag >= vorher);

  // ── Horizont ─────────────────────────────────────────────────────────────
  const letztesDarlehen = liste
    .filter((e) => ['laufzeitEnde', 'volltilgung', 'zinsbindungEnde'].includes(e.typ))
    .reduce((max, e) => (e.tag > max ? e.tag : max), '');
  const letzteRente = liste
    .filter((e) => e.typ === 'renteneintritt')
    .reduce((max, e) => (e.tag > max ? e.tag : max), '');

  if (l.horizont === 'volltilgung' && letztesDarlehen) {
    const weg = liste.filter((e) => e.tag > letztesDarlehen);
    if (weg.some((e) => e.typ === 'renteneintritt')) {
      warnungen.push(
        'Horizont „bis zum letzten Darlehensereignis“ (BHW-Verhalten): der Renteneintritt liegt ' +
          'danach und wird NICHT geprüft.'
      );
    }
    liste = liste.filter((e) => e.tag <= letztesDarlehen);
  } else if (l.horizont === 'rente' && letzteRente) {
    const weg = liste.filter((e) => e.tag > letzteRente);
    if (weg.length) {
      warnungen.push(
        `Horizont „bis zum letzten Renteneintritt“: ${weg.length} spätere Darlehensereignisse ` +
          'werden nicht dargestellt.'
      );
    }
    liste = liste.filter((e) => e.tag <= letzteRente);
  } else if (!letzteRente && (Array.isArray(f.personen) ? f.personen : []).length) {
    warnungen.push(
      'Kein Rentenbeginn erfasst — der Horizont endet am letzten Darlehensereignis. ' +
        'Rentenbeginn im Block „Situation nach Renteneintritt“ ergänzen.'
    );
  }

  // ── Sortieren + taggleiche Ereignisse mergen ─────────────────────────────
  liste.sort((a, b) => {
    const d = vergleicheTag(a.tag, b.tag);
    if (d !== 0) return d;

    return (EREIGNIS_RANG[a.typ] ?? 99) - (EREIGNIS_RANG[b.typ] ?? 99);
  });

  const stuetzstellen = [];
  liste.forEach((e) => {
    const letzte = stuetzstellen[stuetzstellen.length - 1];
    if (letzte && letzte.tag === e.tag) {
      letzte.ereignisse.push(e);
      letzte.label = letzte.ereignisse.map((x) => x.label).join(' · ');

      return;
    }
    stuetzstellen.push({ tag: e.tag, label: e.label, ereignisse: [e] });
  });

  // Zweite Planrunde mit bekanntem Horizont (spart Monate bzw. verlängert).
  const horizontTag = stuetzstellen.length ? stuetzstellen[stuetzstellen.length - 1].tag : '';
  const plaeneFinal = horizontTag ? baueDarlehensplaene(f, l, horizontTag) : plaene;

  return { stuetzstellen, plaene: plaeneFinal, verworfen, warnungen };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Eine Phase rechnen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Effektives Ende einer Nebenbeschäftigung (inklusive). Martin 01.10.2026:
 * Standard = Tag vor dem Renteneintritt des AUSÜBENDEN Antragstellers; ein
 * früheres erfasstes Ende gilt, ein SPÄTERES nicht (Hinweis „bis Rente
 * angesetzt, erfasst bis …“). Gemeinschaft/ohne Zuordnung: der früheste
 * Renteneintritt (vorsichtiger Bankansatz). Ohne Rentenbeginn: erfasstes Ende.
 * @returns {{bis:string, grund:'erfasst'|'rente'|'', bisErfasst:string}}
 */
export function nebenbeschEnde(n, personen) {
  const erfasst = isoTag(n?.bis);
  const liste = Array.isArray(personen) ? personen : [];
  const at = String(n?.person ?? '').trim();
  const ausuebend = liste.filter((p) => p?.schluessel === at);
  const kandidaten = (ausuebend.length ? ausuebend : liste)
    .map((p) => isoTag(p?.renteBeginn))
    .filter(Boolean)
    .sort();
  const rente = kandidaten[0] ?? '';
  if (!rente) return { bis: erfasst, grund: erfasst ? 'erfasst' : '', bisErfasst: '' };
  const bisRente = plusTage(rente, -1);
  if (erfasst && erfasst <= bisRente) return { bis: erfasst, grund: 'erfasst', bisErfasst: '' };

  return { bis: bisRente, grund: 'rente', bisErfasst: erfasst };
}

/** Wirkung der manuellen Ereignisse auf eine Person zum Stichtag. */
function personWirkung(fall, stichtag, personSchluessel) {
  let faktor = 1;
  let zuschlag = 0;
  const gruende = [];
  (Array.isArray(fall?.manuelleEreignisse) ? fall.manuelleEreignisse : []).forEach((e) => {
    if (!['elternzeit', 'teilzeit', 'gehaltssprung'].includes(e?.typ)) return;
    if (!ereignisWirksam(e, stichtag)) return;
    const ziel = String(e.person ?? '').trim();
    if (ziel && ziel !== 'haushalt' && ziel !== personSchluessel) return;
    const fp = zahlOderNull(e.faktorProzent);
    if (fp !== null) {
      faktor *= fp / 100;
      gruende.push(`${MANUELLE_EREIGNIS_LABEL[e.typ]} ${fp} %`);
    }
    const betrag = zahlOderNull(e.betrag);
    if (betrag !== null && betrag !== 0) {
      zuschlag += betrag;
      gruende.push(`${MANUELLE_EREIGNIS_LABEL[e.typ]} ${euroLp(betrag)}`);
    }
  });

  return { faktor, zuschlag, gruende };
}

/** Existenzminimum zum Stichtag (zeitvariabel — Kinder fallen weg). */
export function existenzminimumZum(fall, stichtag, logik) {
  const l = logik?.herkunft ? logik : logikMitStandard(logik);
  const erwachsene = Math.max(1, Math.round(z(fall?.erwachsene) || 1));
  const spanne = Math.max(0, l.existenzminimumErwachsene - l.existenzminimumEinePerson);
  const basis =
    erwachsene <= 1
      ? l.existenzminimumEinePerson
      : l.existenzminimumErwachsene + (erwachsene - 2) * spanne;

  const kinderImHaushalt = (Array.isArray(fall?.kinder) ? fall.kinder : []).filter((k) => {
    if (k?.imHaushalt === false) return false;
    if (!k?.geb) return true; // erfasst, aber ohne Geburtsdatum → zählt weiter
    const alter = alterAm(k.geb, stichtag);

    return alter === null || alter < l.haushaltBisAlter;
  });

  return {
    betrag: r2(basis + kinderImHaushalt.length * l.existenzminimumProKind),
    basis: r2(basis),
    erwachsene,
    kinderAnzahl: kinderImHaushalt.length,
    proKind: l.existenzminimumProKind,
    herleitung:
      `${erwachsene} Erwachsene ${euroLp(basis)}` +
      (kinderImHaushalt.length
        ? ` + ${kinderImHaushalt.length} × ${euroLp(l.existenzminimumProKind)} je Kind`
        : '')
  };
}

/**
 * KOMPLETTE Haushaltsrechnung zu EINEM Stichtag.
 * Jede Position führt Vertriebseingabe UND angerechneten Wert; ausgelaufene
 * Positionen bleiben mit 0,00 € sichtbar (BHW-Darstellung).
 *
 * @param {{fall:object,plaene?:Array}} zustand
 * @param {string} stichtag ISO-Tag
 * @param {object} logik effektive Parameter
 */
export function rechnePhase(zustand, stichtag, logik) {
  const l = logik?.herkunft ? logik : logikMitStandard(logik);
  const fall = zustand?.fall ?? zustand ?? {};
  const plaene = Array.isArray(zustand?.plaene) ? zustand.plaene : baueDarlehensplaene(fall, l);
  const tag = isoTag(stichtag);
  const quote = l.mietanrechnungsQuote / 100;

  /* ── Einkommen ──────────────────────────────────────────────────────────── */
  const einkommen = [];
  (Array.isArray(fall.personen) ? fall.personen : []).forEach((p) => {
    const name = p?.name || p?.schluessel || 'Antragsteller';
    const imRuhestand = !!p?.renteBeginn && vorOderGleich(p.renteBeginn, tag);
    const w = personWirkung(fall, tag, p?.schluessel);
    const erwerb = z(p?.erwerbseinkommen);
    const erwerbAngerechnet = imRuhestand ? 0 : r2(Math.max(0, erwerb * w.faktor + w.zuschlag));

    einkommen.push({
      art: 'erwerb',
      label: `Regelmäßiges Einkommen ${name}`,
      eingabe: r2(erwerb),
      angerechnet: erwerbAngerechnet,
      hinweis: imRuhestand
        ? 'entfällt ab Renteneintritt'
        : w.gruende.length
          ? w.gruende.join(' · ')
          : ''
    });

    // Rentenzeilen existieren IMMER (BHW: 0,00 € bis zum Renteneintritt).
    einkommen.push({
      art: 'renteGesetzlich',
      label: `Gesetzliche Rente ${name}`,
      eingabe: r2(z(p?.renteGesetzlich)),
      angerechnet: imRuhestand ? r2(z(p?.renteGesetzlich)) : 0,
      hinweis: p?.renteBeginn ? `ab ${deTag(p.renteBeginn)}` : 'Rentenbeginn nicht erfasst'
    });
    if (z(p?.rentePrivat) > 0) {
      einkommen.push({
        art: 'rentePrivat',
        label: `Private Rente ${name}`,
        eingabe: r2(z(p.rentePrivat)),
        angerechnet: imRuhestand ? r2(z(p.rentePrivat)) : 0,
        hinweis: p?.renteBeginn ? `ab ${deTag(p.renteBeginn)}` : ''
      });
    }
    if (z(p?.renteSonstiges) > 0) {
      einkommen.push({
        art: 'renteSonstiges',
        label: `Sonstiges Einkommen im Ruhestand ${name}`,
        eingabe: r2(z(p.renteSonstiges)),
        angerechnet: imRuhestand ? r2(z(p.renteSonstiges)) : 0,
        hinweis: p?.renteBeginn ? `ab ${deTag(p.renteBeginn)}` : ''
      });
    }
  });

  // Kindergeld — zeitvariabel (endet mit kindergeldBisAlter).
  const kinder = Array.isArray(fall.kinder) ? fall.kinder : [];
  const kgEingabe = kinder.reduce((s, k) => s + (k?.kindergeld ? z(k.betrag) : 0), 0);
  const kgAngerechnet = kinder.reduce((s, k) => {
    if (!k?.kindergeld) return s;
    const alter = k?.geb ? alterAm(k.geb, tag) : null;
    if (alter !== null && alter >= l.kindergeldBisAlter) return s;

    return s + z(k.betrag);
  }, 0);
  if (kgEingabe > 0 || kgAngerechnet > 0) {
    einkommen.push({
      art: 'kindergeld',
      label: 'Kindergeld / Familienzuschlag',
      eingabe: r2(kgEingabe),
      angerechnet: r2(kgAngerechnet),
      hinweis: `bis zum ${l.kindergeldBisAlter}. Geburtstag je Kind`
    });
  }

  // Befristete Einkommen: aktiv von–bis (inklusive). Ohne Beginn ab sofort,
  // ohne Ende über den Horizont (nur Nebenbeschäftigung — Elterngeld ohne
  // Ende liefert die Datenquelle gar nicht erst, s. lebensphasenQuelle.js).
  const befristetAktiv = (x) => {
    const von = isoTag(x?.von);
    const bis = isoTag(x?.bis);
    if (von && tag < von) return false;

    return !bis || tag <= bis;
  };
  (Array.isArray(fall.elterngeld) ? fall.elterngeld : []).forEach((e, i) => {
    const aktiv = befristetAktiv(e);
    const bis = isoTag(e?.bis);
    einkommen.push({
      art: 'elterngeld',
      label: `Elterngeld ${String(e?.label ?? '').trim() || i + 1}`,
      eingabe: r2(z(e?.betrag)),
      angerechnet: aktiv ? r2(z(e?.betrag)) : 0,
      hinweis: aktiv
        ? `bankanerkannt${bis ? `, bis ${deTag(bis)}` : ''}${e?.rueckkehrGeplant ? ' · Vollzeitrückkehr geplant' : ''}`
        : bis && tag > bis
          ? `entfallen seit ${deTag(plusTage(bis, 1))}`
          : `ab ${deTag(e?.von)}`
    });
  });
  (Array.isArray(fall.nebenbeschaeftigungen) ? fall.nebenbeschaeftigungen : []).forEach((n, i) => {
    const ende = nebenbeschEnde(n, fall.personen);
    const bis = ende.bis;
    const aktiv = befristetAktiv({ von: n?.von, bis });
    const grundText = ende.grund === 'rente' ? ' (Renteneintritt)' : '';
    einkommen.push({
      art: 'nebenbeschaeftigung',
      label: `Nebenbeschäftigung ${String(n?.label ?? '').trim() || i + 1}`,
      // Eingabe = Brutto/Monat, angerechnet NUR der bankanrechenbare Betrag.
      eingabe: r2(z(n?.brutto)),
      angerechnet: aktiv ? r2(z(n?.betrag)) : 0,
      hinweis: !aktiv
        ? bis && tag > bis
          ? `entfallen seit ${deTag(plusTage(bis, 1))}${grundText}`
          : `ab ${deTag(n?.von)}`
        : [
            n?.hinweis,
            bis
              ? ende.grund === 'rente'
                ? `bis Renteneintritt ${deTag(plusTage(bis, 1))}${
                    ende.bisErfasst ? ` (erfasst bis ${deTag(ende.bisErfasst)})` : ''
                  }`
                : `befristet bis ${deTag(bis)}`
              : ''
          ]
            .filter(Boolean)
            .join(' · ')
    });
  });

  (Array.isArray(fall.sonstigeEinnahmen) ? fall.sonstigeEinnahmen : []).forEach((e) => {
    const aktiv = e?.von || e?.bis ? ereignisWirksam(e, tag) : true;
    einkommen.push({
      art: 'sonstigeEinnahme',
      label: String(e?.label ?? 'Sonstige Einnahme'),
      eingabe: r2(z(e?.betrag)),
      angerechnet: aktiv ? r2(z(e?.betrag)) : 0,
      hinweis: e?.hinweis ?? ''
    });
  });

  // Manuelle „sonstig"-Ereignisse mit positivem Betrag = Einnahme.
  (Array.isArray(fall.manuelleEreignisse) ? fall.manuelleEreignisse : []).forEach((e) => {
    if (e?.typ !== 'sonstig') return;
    const betrag = z(e.betrag);
    if (betrag <= 0) return;
    einkommen.push({
      art: 'sonstigeEinnahme',
      label: String(e.notiz || 'Sonstige Einnahme (Ereignis)'),
      eingabe: r2(betrag),
      angerechnet: ereignisWirksam(e, tag) ? r2(betrag) : 0,
      hinweis: 'manuell erfasstes Ereignis'
    });
  });

  /* ── Objekte: Kaltmieten-Herleitung + Netting je Topf ───────────────────── */
  const objekte = Array.isArray(fall.objekte) ? fall.objekte : [];
  const kaltmieten = objekte.map((o) => ({
    id: o?.id ?? '',
    label: String(o?.label ?? 'Objekt'),
    topf: o?.topf === 'finanzierung' ? 'finanzierung' : 'bestand',
    eingabe: r2(z(o?.kaltmiete)),
    angerechnet: r2(z(o?.kaltmiete) * quote)
  }));

  const darlehenZeilen = plaene.map((p) => {
    const stand = standZum(p, tag);

    return {
      art: 'rate',
      id: p.id,
      label: `Rate ${p.label}`,
      topf: p.topf,
      objektId: p.objektId,
      eingabe: r2(stand.rateEingabe),
      angerechnet: r2(stand.rateAngerechnet),
      restschuld: r2(stand.restschuld),
      aktiv: stand.aktiv,
      phase: stand.phase,
      hinweis:
        stand.phase === 'anschluss'
          ? `Anschluss-Stresstest ${prozentLp(l.anschlussStressZins)} p. a.`
          : stand.phase === 'tilgungsfrei'
            ? 'tilgungsfreie Vorlaufrate'
            : stand.phase === 'vor'
              ? 'noch nicht ausgezahlt'
              : stand.aktiv
                ? ''
                : 'ausgelaufen'
    };
  });

  const versicherungZeilen = objekte
    .filter((o) => z(o?.versicherungsrate) > 0)
    .map((o) => ({
      art: 'versicherung',
      label: `Versicherungsrate ${o.label}`,
      topf: o?.topf === 'finanzierung' ? 'finanzierung' : 'bestand',
      objektId: o?.id ?? '',
      eingabe: r2(z(o.versicherungsrate)),
      angerechnet: r2(z(o.versicherungsrate))
    }));

  const netting = {};
  ['finanzierung', 'bestand'].forEach((topf) => {
    const mieten = r2(
      kaltmieten.filter((k) => k.topf === topf).reduce((s, k) => s + k.angerechnet, 0)
    );
    const raten = r2(
      darlehenZeilen.filter((d) => d.topf === topf).reduce((s, d) => s + d.angerechnet, 0) +
        versicherungZeilen.filter((v) => v.topf === topf).reduce((s, v) => s + v.angerechnet, 0)
    );
    const aufwandsminderung = r2(Math.min(mieten, raten));
    netting[topf] = {
      mietenAngerechnet: mieten,
      objektRaten: raten,
      aufwandsminderung,
      mietueberschuss: r2(Math.max(0, mieten - aufwandsminderung)),
      ungedeckt: r2(Math.max(0, raten - aufwandsminderung))
    };
  });

  if (netting.finanzierung.mietenAngerechnet > 0 || netting.finanzierung.objektRaten > 0) {
    einkommen.push({
      art: 'mietueberschuss',
      label: 'Mietüberschuss Finanzierungsobjekt',
      eingabe: r2(
        kaltmieten.filter((k) => k.topf === 'finanzierung').reduce((s, k) => s + k.eingabe, 0)
      ),
      angerechnet: netting.finanzierung.mietueberschuss,
      hinweis: `Mieten ${euroLp(netting.finanzierung.mietenAngerechnet)} − Aufwandsminderung ${euroLp(
        netting.finanzierung.aufwandsminderung
      )}`
    });
  }
  if (netting.bestand.mietenAngerechnet > 0 || netting.bestand.objektRaten > 0) {
    einkommen.push({
      art: 'mietueberschuss',
      label: 'Mietüberschuss Bestandsobjekt(e)',
      eingabe: r2(
        kaltmieten.filter((k) => k.topf === 'bestand').reduce((s, k) => s + k.eingabe, 0)
      ),
      angerechnet: netting.bestand.mietueberschuss,
      hinweis: `Mieten ${euroLp(netting.bestand.mietenAngerechnet)} − Aufwandsminderung ${euroLp(
        netting.bestand.aufwandsminderung
      )}`
    });
  }

  /* ── Ausgaben ───────────────────────────────────────────────────────────── */
  const ausgaben = [...darlehenZeilen, ...versicherungZeilen];

  if (z(fall.versicherungsrate) > 0) {
    ausgaben.push({
      art: 'versicherung',
      label: 'Versicherungsrate Haushalt',
      topf: null,
      eingabe: r2(z(fall.versicherungsrate)),
      angerechnet: r2(z(fall.versicherungsrate))
    });
  }

  // Kfz-Pauschalregel: der HÖHERE Wert gewinnt, Gegenzeile negativ.
  const kfzAnzahl = Math.max(0, Math.round(z(fall.kfzAnzahl)));
  if (kfzAnzahl > 0 || z(fall.kfzKosten) > 0) {
    const eingabe = r2(z(fall.kfzKosten));
    const pauschale = r2(kfzAnzahl * l.kfzPauschaleProFahrzeug);
    const angerechnet = r2(Math.max(eingabe, pauschale));
    ausgaben.push({
      art: 'kfz',
      label: `Kosten für Kfz${kfzAnzahl ? ` (${kfzAnzahl})` : ''}`,
      topf: null,
      eingabe,
      angerechnet,
      hinweis:
        angerechnet > eingabe
          ? `auf Mindestpauschale ${euroLp(l.kfzPauschaleProFahrzeug)} je Fahrzeug hochgesetzt`
          : 'Vertriebseingabe liegt über der Mindestpauschale'
    });
    const gegen = r2(-kfzAnzahl * l.kfzAnteilImExistenzminimum);
    if (gegen !== 0) {
      ausgaben.push({
        art: 'kfzGegen',
        label: 'Kosten für Kfz bereits im Existenzminimum enthalten',
        topf: null,
        eingabe: gegen,
        angerechnet: gegen,
        hinweis: `${euroLp(l.kfzAnteilImExistenzminimum)} je Fahrzeug`
      });
    }
  }

  ['finanzierung', 'bestand'].forEach((topf) => {
    const n = netting[topf];
    if (n.aufwandsminderung <= 0) return;
    ausgaben.push({
      art: 'aufwandsminderung',
      label:
        topf === 'finanzierung'
          ? 'Aufwandsminderung Finanzierungsobjekt'
          : 'Aufwandsminderung Bestandsobjekt(e)',
      topf,
      eingabe: r2(-n.aufwandsminderung),
      angerechnet: r2(-n.aufwandsminderung),
      hinweis:
        n.ungedeckt > 0 ? `ungedeckter Rest ${euroLp(n.ungedeckt)} bleibt in den Ausgaben` : ''
    });
  });

  // Unterhaltsverpflichtungen — zeitabhängig bis zur effektiven Frist
  // (inklusive); danach bleibt die Zeile mit 0,00 € sichtbar (BHW-Darstellung).
  (Array.isArray(fall.unterhalt) ? fall.unterhalt : []).forEach((u, i) => {
    const bis = isoTag(u?.bis);
    const aktiv = !bis || !tag || tag <= bis;
    const betrag = r2(z(u?.betrag));
    const quelleText = u?.bisQuelle === 'berechnet' ? `regulär, ${u?.grundlage ?? ''}` : 'erfasst';
    const volljaehrigText =
      aktiv && u?.volljaehrig && isoTag(u.volljaehrig) <= tag
        ? ' · volljährig — Betrag ggf. neu berechnen'
        : '';
    ausgaben.push({
      art: 'unterhalt',
      label: `Unterhalt ${String(u?.label ?? '').trim() || i + 1}`,
      topf: null,
      eingabe: betrag,
      angerechnet: aktiv ? betrag : 0,
      hinweis: !bis
        ? 'unbefristet (keine Frist erfasst oder berechenbar)'
        : aktiv
          ? `bis ${deTag(bis)} (${quelleText})${volljaehrigText}`
          : `entfallen seit ${deTag(plusTage(bis, 1))}`
    });
  });

  (Array.isArray(fall.sonstigeAusgaben) ? fall.sonstigeAusgaben : []).forEach((a) => {
    const aktiv = a?.von || a?.bis ? ereignisWirksam(a, tag) : true;
    ausgaben.push({
      art: 'sonstigeAusgabe',
      label: String(a?.label ?? 'Sonstige Ausgabe'),
      topf: null,
      eingabe: r2(z(a?.betrag)),
      angerechnet: aktiv ? r2(z(a?.betrag)) : 0,
      hinweis: a?.hinweis ?? ''
    });
  });

  // Manuelle „sonstig"-Ereignisse mit negativem Betrag = Ausgabe.
  (Array.isArray(fall.manuelleEreignisse) ? fall.manuelleEreignisse : []).forEach((e) => {
    if (e?.typ !== 'sonstig') return;
    const betrag = z(e.betrag);
    if (betrag >= 0) return;
    const wert = r2(Math.abs(betrag));
    ausgaben.push({
      art: 'sonstigeAusgabe',
      label: String(e.notiz || 'Sonstige Ausgabe (Ereignis)'),
      topf: null,
      eingabe: wert,
      angerechnet: ereignisWirksam(e, tag) ? wert : 0,
      hinweis: 'manuell erfasstes Ereignis'
    });
  });

  /* ── Summen + Kennzahlen ───────────────────────────────────────────────── */
  const summeEinkommen = r2(einkommen.reduce((s, e) => s + e.angerechnet, 0));
  const summeAusgaben = r2(ausgaben.reduce((s, a) => s + a.angerechnet, 0));
  const exmin = existenzminimumZum(fall, tag, l);
  const esVerbleiben = r2(summeEinkommen - summeAusgaben - exmin.betrag);
  const kapitaldienst = r2(
    darlehenZeilen.reduce((s, d) => s + d.angerechnet, 0) +
      versicherungZeilen.reduce((s, v) => s + v.angerechnet, 0)
  );
  // KDQ-Nenner (Martin 01.10.2026, Fall 102398: 223 % bei 15 Bestands-
  // darlehen): bankübliche Haushaltsrechnung — Erwerbs-/Renteneinkommen und
  // anerkannte sonstige Einkünfte DIESER Phase plus die ANGERECHNETEN
  // Mieteinnahmen (Kaltmiete × Mietanrechnungsquote, brutto vor Netting).
  // Der Kapitaldienst enthält die Objektraten brutto — im Nenner steht deshalb
  // statt des genetteten Mietüberschusses die angerechnete Miete. Ohne Mieten
  // ist der Nenner = Summe Einkommen (unverändert).
  const mietueberschussSumme = einkommen
    .filter((e) => e.art === 'mietueberschuss')
    .reduce((s, e) => s + e.angerechnet, 0);
  const mietenAngerechnet =
    netting.finanzierung.mietenAngerechnet + netting.bestand.mietenAngerechnet;
  const kdqNenner = r2(summeEinkommen - mietueberschussSumme + mietenAngerechnet);

  return {
    tag,
    einkommen,
    ausgaben,
    kaltmieten,
    netting,
    summeEinkommen,
    summeAusgaben,
    existenzminimum: exmin.betrag,
    existenzminimumHerleitung: exmin.herleitung,
    kinderImHaushalt: exmin.kinderAnzahl,
    esVerbleiben,
    kapitaldienst,
    kdqNenner,
    kapitaldienstquote:
      kdqNenner > 0 ? Math.round((kapitaldienst / kdqNenner) * 1000) / 10 : null,
    restschuldGesamt: r2(darlehenZeilen.reduce((s, d) => s + d.restschuld, 0)),
    ampel: lpAmpel(esVerbleiben, l.mindestUeberschuss)
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Gesamtlauf
   ═══════════════════════════════════════════════════════════════════════════ */

/** Ursachentext des Deltas: die Ereignisse der Stützstelle. */
function deltaUrsache(stelle) {
  return (stelle?.ereignisse ?? []).map((e) => e.label).join(' · ');
}

/**
 * Vollständige Lebensphasenplanung.
 *
 * @param {object} fall  normalisierte Falldaten (module/lebensphasen/lebensphasenQuelle.js)
 * @param {object|null} logik geparste BankRegel oder null (Standard-Näherung)
 * @returns {{annahmen:object, phasen:Array, warnungen:string[]}}
 */
export function berechneLebensphasen(fall, logik) {
  const l = logikMitStandard(logik);
  const f = fall ?? {};
  const { stuetzstellen, plaene, verworfen, warnungen } = baueStuetzstellen(f, l);
  const meldungen = [...warnungen];

  if (!Array.isArray(f.personen) || !f.personen.length) {
    meldungen.push('Kein Antragsteller mit Einkommen erfasst — die Rechnung bleibt leer.');
  }
  if (!Array.isArray(f.darlehen) || !f.darlehen.length) {
    meldungen.push(
      'Kein Darlehen erfasst — ohne Darlehen entstehen nur die Stützstellen aus Rente und Kindern. ' +
        'Geplantes Darlehen unten erfassen oder Bestandsdarlehen in der Vermögensbilanz pflegen.'
    );
  }
  (Array.isArray(f.darlehen) ? f.darlehen : []).forEach((d, i) => {
    const marke = d?.label || d?.geber || `Darlehen ${i + 1}`;
    if (!isoTag(d?.zinsbindungEnde)) {
      meldungen.push(
        `${marke}: Zinsbindungsende fehlt — der Anschluss-Stresstest kann nicht gerechnet werden.`
      );
    }
    if (!(z(d?.sollzins) > 0)) {
      meldungen.push(`${marke}: Sollzins fehlt — Restschuldverlauf ist nicht belastbar.`);
    }
  });
  if (verworfen > 0) {
    meldungen.push(
      `${verworfen} Ereignis(se) liegen vor dem Beantragungszeitpunkt und sind im Zustand ` +
        'des Beantragungszeitpunkts bereits enthalten.'
    );
  }

  const zustand = { fall: f, plaene };
  let vorherige = null;
  const phasen = stuetzstellen.map((stelle, i) => {
    const p = rechnePhase(zustand, stelle.tag, l);
    const delta = vorherige === null ? null : r2(p.esVerbleiben - vorherige);
    vorherige = p.esVerbleiben;

    return {
      nummer: i + 1,
      tag: stelle.tag,
      datumDe: deTag(stelle.tag),
      ereignis: stelle.label,
      ereignisse: stelle.ereignisse,
      deltaZurVorphase: delta,
      deltaUrsache: delta === null ? '' : deltaUrsache(stelle),
      ...p
    };
  });

  const annahmen = {
    stand: isoTag(new Date()),
    haushaltName: String(f.haushaltName ?? ''),
    beantragung: isoTag(f.beantragung) || isoTag(f.heute),
    bankLogik: f.bankLogikName ? String(f.bankLogikName) : '',
    bankLogikStand: f.bankLogikStand ? String(f.bankLogikStand) : '',
    parameter: {
      mietanrechnungsQuote: l.mietanrechnungsQuote,
      anschlussStressZins: l.anschlussStressZins,
      anschlussRatenRegel: l.anschlussRatenRegel,
      kfzPauschaleProFahrzeug: l.kfzPauschaleProFahrzeug,
      kfzAnteilImExistenzminimum: l.kfzAnteilImExistenzminimum,
      existenzminimumEinePerson: l.existenzminimumEinePerson,
      existenzminimumErwachsene: l.existenzminimumErwachsene,
      existenzminimumProKind: l.existenzminimumProKind,
      mindestUeberschuss: l.mindestUeberschuss,
      horizont: l.horizont,
      kindergeldBisAlter: l.kindergeldBisAlter,
      haushaltBisAlter: l.haushaltBisAlter
    },
    herkunft: l.herkunft,
    bankParameter: l.bankParameter,
    unterlagen: l.unterlagen,
    freitext: l.freitext,
    darlehen: plaene.map((p) => ({
      label: p.label,
      nominal: p.nominal,
      sollzins: p.sollzins,
      zinsbindungEnde: p.zinsbindungEnde,
      laufzeitEnde: p.laufzeitEnde,
      volltilgung: p.volltilgung,
      rateRegulaer: p.rateRegulaer,
      topf: p.topf
    })),
    unterhalt: (Array.isArray(f.unterhalt) ? f.unterhalt : []).map((u) => ({
      label: String(u?.label ?? ''),
      betrag: r2(z(u?.betrag)),
      bis: isoTag(u?.bis),
      bisQuelle: u?.bisQuelle ?? '',
      grundlage: u?.grundlage ?? '',
      volljaehrig: isoTag(u?.volljaehrig)
    })),
    // Befristete Einkommen (Martin 01.10.2026) — für Gutachten/Selbstauskunft.
    elterngeld: (Array.isArray(f.elterngeld) ? f.elterngeld : []).map((e) => ({
      label: String(e?.label ?? ''),
      betrag: r2(z(e?.betrag)),
      von: isoTag(e?.von),
      bis: isoTag(e?.bis),
      rueckkehrGeplant: !!e?.rueckkehrGeplant
    })),
    nebenbeschaeftigungen: (Array.isArray(f.nebenbeschaeftigungen) ? f.nebenbeschaeftigungen : []).map(
      (n) => ({
        label: String(n?.label ?? ''),
        brutto: r2(z(n?.brutto)),
        anrechenbar: r2(z(n?.betrag)),
        bis: isoTag(n?.bis)
      })
    ),
    quellen: Array.isArray(f.quellen) ? f.quellen : [],
    ohneSchwellwert: !(z(l.mindestUeberschuss) > 0)
  };

  return { annahmen, phasen, warnungen: meldungen, gesamtAmpel: schlechtesteAmpel(phasen) };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Gutachten-Entwurf (Text)
   ═══════════════════════════════════════════════════════════════════════════ */

const HORIZONT_TEXT = {
  volltilgungUndRente: 'bis Volltilgung UND mindestens bis Renteneintritt',
  volltilgung: 'bis zum letzten Darlehensereignis (BHW-Verhalten)',
  rente: 'bis zum letzten Renteneintritt'
};

const ANSCHLUSS_TEXT = {
  maxAusBestandUndStress: 'höherer Wert aus bisheriger Rate und Stressrate',
  nurStress: 'immer die Stressrate auf die Restschuld',
  bestandBleibt: 'bisherige Rate bleibt (kein Anschluss-Stresstest)'
};

const AMPEL_TEXT = {
  gruen: 'GRÜN — Überschuss vorhanden',
  gelb: 'GELB — Überschuss unter dem geforderten Mindestüberschuss',
  rot: 'ROT — Unterdeckung',
  leer: 'OHNE BEFUND — keine Phasen berechenbar'
};

/**
 * Strukturierter Gutachten-ENTWURF als reiner Text.
 * Der Pflicht-Disclaimer steht im KOPF UND im FUSS — damit er auch beim
 * Kopieren von Teilstücken mitgeht.
 *
 * BEWUSST KEIN PDF: eine PDF-Ausgabe sähe wie ein Sachverständigengutachten im
 * Rechtssinne aus (RDG-Risiko). Identische Entscheidung wie beim Rentencheck
 * (module/pruefungen/rentencheck.js baueGutachtenText).
 *
 * @param {object} ergebnis  Rückgabe von berechneLebensphasen
 * @param {object} kontext   { fallId?, ersteller?, objekt?, bankName? }
 */
export function baueGutachtenText(ergebnis, kontext = {}) {
  const erg = ergebnis ?? { annahmen: {}, phasen: [], warnungen: [] };
  const a = erg.annahmen ?? {};
  const p = Array.isArray(erg.phasen) ? erg.phasen : [];
  const heute = new Date().toLocaleDateString('de-DE');
  const wert = (v) => (v === null || v === undefined || v === '' ? 'unbekannt' : String(v));
  const zeilen = [];

  zeilen.push('Lebensphasenplanung (Entwurf)');
  zeilen.push('='.repeat(78));
  zeilen.push(LEBENSPHASEN_DISCLAIMER);
  zeilen.push('');
  zeilen.push(`Erstellt am: ${heute}`);
  zeilen.push(`Haushalt: ${wert(a.haushaltName)}`);
  if (kontext.fallId) zeilen.push(`Akte: ${wert(kontext.fallId)}`);
  if (kontext.objekt) zeilen.push(`Objekt: ${wert(kontext.objekt)}`);
  if (kontext.ersteller) zeilen.push(`Ersteller: ${wert(kontext.ersteller)}`);
  zeilen.push(`Beantragungszeitpunkt: ${a.beantragung ? deTag(a.beantragung) : 'unbekannt'}`);
  zeilen.push(
    `Prüflogik: ${
      a.bankLogik
        ? `${a.bankLogik}${a.bankLogikStand ? ` (Stand ${a.bankLogikStand})` : ''}`
        : 'Standard-Näherung (keine Bankvorgabe gepflegt)'
    }`
  );
  zeilen.push(`Phasen: ${p.length}`);
  zeilen.push(`Gesamteinschätzung: ${AMPEL_TEXT[erg.gesamtAmpel?.stufe] ?? '–'}`);
  zeilen.push('');

  /* 1. Annahmen */
  zeilen.push('1. ANNAHMEN UND RECHENREGELN');
  zeilen.push('-'.repeat(78));
  const par = a.parameter ?? {};
  const quelle = (feld) => (a.herkunft?.[feld] === 'bank' ? 'Bankvorgabe' : 'Standard-Näherung');
  zeilen.push(
    `· Mietanrechnung: ${prozentLp(par.mietanrechnungsQuote)} der Kaltmiete (${quelle(
      'mietanrechnungsQuote'
    )})`
  );
  zeilen.push(
    `· Anschluss-Stresstest ab Zinsbindungsende: ${prozentLp(par.anschlussStressZins)} p. a., ` +
      `${ANSCHLUSS_TEXT[par.anschlussRatenRegel] ?? par.anschlussRatenRegel} (${quelle(
        'anschlussStressZins'
      )})`
  );
  zeilen.push(
    `· Kfz: Mindestpauschale ${euroLp(par.kfzPauschaleProFahrzeug)} je Fahrzeug, davon ` +
      `${euroLp(par.kfzAnteilImExistenzminimum)} bereits im Existenzminimum (${quelle(
        'kfzPauschaleProFahrzeug'
      )})`
  );
  zeilen.push(
    `· Existenzminimum: ${euroLp(par.existenzminimumEinePerson)} (1 Erwachsener) / ` +
      `${euroLp(par.existenzminimumErwachsene)} (2 Erwachsene) + ` +
      `${euroLp(par.existenzminimumProKind)} je Kind im Haushalt (${quelle(
        'existenzminimumErwachsene'
      )})`
  );
  zeilen.push(
    `· Kindergeld bis zum ${par.kindergeldBisAlter}. Geburtstag, Kind im Haushalt bis zum ` +
      `${par.haushaltBisAlter}. Geburtstag`
  );
  zeilen.push(
    `· Geforderter Mindestüberschuss: ${euroLp(par.mindestUeberschuss)}` +
      (a.ohneSchwellwert ? ' — ohne Schwellwert: die Ampel kennt nur grün und rot' : '')
  );
  zeilen.push(`· Betrachtungshorizont: ${HORIZONT_TEXT[par.horizont] ?? par.horizont}`);
  zeilen.push(
    '· Objektnetting mit Nullgrenze und getrennten Töpfen: Aufwandsminderung = ' +
      'min(angerechnete Kaltmieten; objektbezogene Raten inkl. Versicherungsrate); ' +
      'ein Mietüberschuss wird nie negativ, ein ungedeckter Rest bleibt in den Ausgaben sichtbar.'
  );
  zeilen.push(
    '· Es verbleiben = Summe Einkommen − Summe Ausgaben − Existenzminimum. Zwischen zwei ' +
      'Stützstellen gilt der Zustand unverändert.'
  );
  if (Array.isArray(a.darlehen) && a.darlehen.length) {
    zeilen.push('');
    zeilen.push('Darlehen der Rechnung:');
    a.darlehen.forEach((d) => {
      zeilen.push(
        `· ${d.label}: Nominal ${euroLp(d.nominal)} · Sollzins ${prozentLp(d.sollzins)} · ` +
          `Rate ${euroLp(d.rateRegulaer)} · Zinsbindung bis ${
            d.zinsbindungEnde ? deTag(d.zinsbindungEnde) : 'unbekannt'
          } · Laufzeitende ${d.laufzeitEnde ? deTag(d.laufzeitEnde) : 'unbekannt'}` +
          (d.volltilgung ? ` · Volltilgung ${deTag(d.volltilgung)}` : '')
      );
    });
  }
  if (Array.isArray(a.unterhalt) && a.unterhalt.length) {
    zeilen.push('');
    zeilen.push(
      'Unterhaltsverpflichtungen der Rechnung (Ende laut „Befristet bis", sonst reguläre Frist ' +
        'als Planannahme):'
    );
    a.unterhalt.forEach((u) => {
      const ende = !u.bis
        ? 'unbefristet (keine Frist erfasst oder berechenbar)'
        : u.bisQuelle === 'berechnet'
          ? `regulär bis ${deTag(u.bis)} (${u.grundlage})`
          : `befristet bis ${deTag(u.bis)} (erfasst)`;
      zeilen.push(
        `· ${u.label || 'Unterhalt'}: ${euroLp(u.betrag)} mtl. · ${ende}` +
          (u.volljaehrig ? ` · volljährig ${deTag(u.volljaehrig)}` : '')
      );
    });
  }
  if (Array.isArray(a.quellen) && a.quellen.length) {
    zeilen.push('');
    zeilen.push('Datenherkunft:');
    a.quellen.forEach((q) => zeilen.push(`· ${q}`));
  }
  if (Array.isArray(a.unterlagen) && a.unterlagen.length) {
    zeilen.push('');
    zeilen.push('Von der Bank verlangte Unterlagen:');
    a.unterlagen.forEach((u) => zeilen.push(`· ${u.label} (${u.anforderung})`));
  }
  if (a.freitext) {
    zeilen.push('');
    zeilen.push(`Hinweis der Bank: ${a.freitext}`);
  }
  zeilen.push('');

  /* 2. Phasen */
  zeilen.push('2. PHASEN');
  zeilen.push('-'.repeat(78));
  if (!p.length) {
    zeilen.push('Keine Phasen berechenbar.');
  }
  p.forEach((ph) => {
    zeilen.push(`${ph.datumDe} — ${ph.ereignis}`);
    zeilen.push(
      `   Einkommen ${euroLp(ph.summeEinkommen)} · Ausgaben ${euroLp(ph.summeAusgaben)} · ` +
        `Existenzminimum ${euroLp(ph.existenzminimum)} · Es verbleiben ${euroLp(ph.esVerbleiben)} ` +
        `[${(ph.ampel?.stufe ?? '').toUpperCase()}]`
    );
    zeilen.push(
      `   Kapitaldienst ${euroLp(ph.kapitaldienst)} (Quote ${prozentLp(
        ph.kapitaldienstquote
      )} auf ${euroLp(ph.kdqNenner)} Erwerbs- und angerechnete Mieteinnahmen) · Restschuld ${euroLp(ph.restschuldGesamt)} · Existenzminimum: ${
        ph.existenzminimumHerleitung
      }`
    );
    if (ph.deltaZurVorphase !== null && ph.deltaZurVorphase !== undefined) {
      const vz = ph.deltaZurVorphase >= 0 ? '+' : '−';
      zeilen.push(
        `   Veränderung zur Vorphase: ${vz}${euroLp(Math.abs(ph.deltaZurVorphase))} — ` +
          `${ph.deltaUrsache}`
      );
    }
    // Auffällige Befunde der Phase
    const befunde = [];
    if (ph.esVerbleiben < 0) {
      befunde.push(`Unterdeckung von ${euroLp(Math.abs(ph.esVerbleiben))}`);
    } else if (ph.ampel?.stufe === 'gelb') {
      befunde.push(
        `Überschuss unter dem geforderten Mindestüberschuss von ${euroLp(par.mindestUeberschuss)}`
      );
    }
    (ph.ausgaben ?? [])
      .filter((x) => x.art === 'rate' && x.phase === 'anschluss' && x.angerechnet > x.eingabe)
      .forEach((x) =>
        befunde.push(
          `${x.label}: angerechnete Rate ${euroLp(x.angerechnet)} statt ${euroLp(x.eingabe)} ` +
            `(Anschluss-Stresstest auf Restschuld ${euroLp(x.restschuld)})`
        )
      );
    (ph.ausgaben ?? [])
      .filter((x) => x.art === 'kfz' && x.angerechnet > x.eingabe)
      .forEach((x) =>
        befunde.push(
          `${x.label}: auf ${euroLp(x.angerechnet)} hochgesetzt (Vertriebseingabe ${euroLp(
            x.eingabe
          )})`
        )
      );
    ['finanzierung', 'bestand'].forEach((topf) => {
      const n = ph.netting?.[topf];
      if (n && n.ungedeckt > 0) {
        befunde.push(
          `${topf === 'finanzierung' ? 'Finanzierungsobjekt' : 'Bestandsobjekte'}: ` +
            `${euroLp(n.ungedeckt)} objektbezogene Kosten sind nicht durch Miete gedeckt`
        );
      }
    });
    if (ph.kapitaldienstquote !== null && ph.kapitaldienstquote > 45) {
      befunde.push(`Kapitaldienstquote ${prozentLp(ph.kapitaldienstquote)} über 45 %`);
    }
    befunde.forEach((b) => zeilen.push(`   ! ${b}`));
    zeilen.push('');
  });

  /* 3. Offene Punkte */
  zeilen.push('3. OFFENE PUNKTE UND DATENLÜCKEN');
  zeilen.push('-'.repeat(78));
  const w = Array.isArray(erg.warnungen) ? erg.warnungen : [];
  if (w.length) w.forEach((x, i) => zeilen.push(`${i + 1}. ${x}`));
  else zeilen.push('Keine.');
  zeilen.push('');

  /* 4. Hinweis */
  zeilen.push('4. HINWEIS');
  zeilen.push('-'.repeat(78));
  zeilen.push(LEBENSPHASEN_DISCLAIMER);
  zeilen.push(
    'Die Auswertung beruht ausschließlich auf den in der Akte erfassten Angaben. Nicht erfasste ' +
      'Werte wurden NICHT geschätzt; sie erscheinen als 0,00 € bzw. in den offenen Punkten. ' +
      'Zwischen zwei Stützstellen gilt der Zustand unverändert — laufende Veränderungen ' +
      '(Gehaltsentwicklung, Inflation, Mietanpassungen) sind bewusst nicht modelliert.'
  );

  return zeilen.join('\n');
}

export default berechneLebensphasen;
