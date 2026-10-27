// ─────────────────────────────────────────────────────────────────────────────
// BHW-Bausparkasse-Vordrucke — Mapping der Pro-Analyse auf zwei Original-
// Vordrucke (gleiche Bauart wie sparkassenFormular.js/sparkassenAnlagen.js:
// reine Datenschicht, JSX-frei, läuft in API-Routen und Assertions):
//
//   1. Immobilienübersicht (927 500 805 06.25 SW0659) — je Bestandsobjekt eine
//      Seite: Objektdaten, bis zu 6 Einheiten, bis zu 5 Darlehen.
//   2. Selbstauskunft geschäftlich (927 330 102 02.24 SW 2191) — je
//      selbständigem Betrieb ein PDF; Seite 1 (Ausfertigung Bank) und Seite 4
//      (Ausfertigung Kunde) sind layoutgleich und werden identisch befüllt.
//
// Beide Vordrucke sind FLACHE PDFs ohne Formularfelder (kein AcroForm, kein
// XFA) — befüllt wird per Koordinaten-Overlay (server/pdf/overlayBefuellung.js).
// Die Koordinaten unten stammen aus dem Linien-/Beschriftungsraster des
// jeweiligen Vordruck-Content-Streams (PDF-Userspace, Ursprung unten links,
// y = Text-Baseline) und gelten exakt für die genannte Vordruck-Fassung.
//
// GRUNDREGEL (wie im gesamten Pro-Zweig): nichts raten. Fehlt eine Angabe,
// bleibt die Stelle leer und wird in `luecken` gemeldet. Betriebszahlen
// (Bilanz/BWA, Betriebsvermögen, Fremdkapital, Umsatz) erfasst die Suite
// nicht — die entsprechenden Abschnitte der Selbstauskunft geschäftlich
// bleiben bewusst leer, PRIVATE Vermögenswerte des Falls gehören dort NICHT
// hinein.
//
// KAPAZITÄT (wie Sparkassen-Anlagen): reichen die Zeilen eines Vordrucks
// nicht (7. Einheit, 6. Darlehen), entsteht ein WEITERES Exemplar derselben
// Seite — nichts wird abgeschnitten.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { datumDe } from '../dokumente-abschluss/selbstauskunftDaten';
import { aufBlaetter, atName, mietEinheiten, objektAnschrift } from './sparkassenAnlagen';
import {
  AT1,
  AT2,
  bestandsImmobilien,
  institutKlartext,
  sparkassenQuellen
} from './sparkassenFormular';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

/** Erster belegter Wert aus mehreren möglichen Feldnamen einer Position. */
const ausFeldern = (obj, felder) => {
  for (const f of felder) {
    const w = obj?.[f];
    if (w !== undefined && w !== null && String(w).trim() !== '') return w;
  }

  return '';
};

/** Betrag deutsch formatiert (Overlay druckt Text, kein Excel-Zahlformat). */
export function eurDe(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** Prozentwert mit deutschem Komma, ohne %-Zeichen (steht im Spaltenkopf). */
const prozentDe = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return String(Math.round(n * 100) / 100).replace('.', ',');
};

/** Heutiges Datum deutsch — Stichtag der Angaben. */
const heute = () => new Date().toLocaleDateString('de-DE');

/** Beide Antragsteller als Namenszeile (AT2 nur, wenn erfasst). */
function kreditnehmer(daten) {
  const namen = [atName(daten, AT1)];
  if (liesPfad(daten, `${AT2}.personData`)) namen.push(atName(daten, AT2));

  return namen.filter(Boolean).join(' / ');
}

/** Darlehen eines Objekts — Zuordnung NUR über die immoId (wie Sparkasse). */
const darlehenZuObjekt = (quellen, objekt) =>
  (quellen.immoDarlehen ?? []).filter((d) => d?.immoId && d.immoId === objekt?.id);

/** Kennungen der Vordrucke — dieselben Werte nimmt die API-Route entgegen. */
export const BHW_VORDRUCKE = [
  {
    schluessel: 'immobilienuebersicht',
    titel: 'Immobilienübersicht',
    vorlage: 'immobilienuebersicht-bhw.pdf'
  },
  {
    schluessel: 'selbstauskunftGeschaeftlich',
    titel: 'Selbstauskunft geschäftlich',
    vorlage: 'selbstauskunft-geschaeftlich-bhw.pdf'
  }
];

/* ═══════════════════════════════════════════════════════════════════════════
   1. Immobilienübersicht (public/formulare/immobilienuebersicht-bhw.pdf)

   A4 quer (841,9 × 595,3). Kästen tragen ihr Label oben links, geschrieben
   wird auf derselben Baseline dahinter bzw. rechtsbündig am Zellenrand.
   Einheiten-Tabelle: 6 Zeilen (Bänder 388,1–252,5, Höhe 22,7);
   Darlehens-Tabelle: 5 Zeilen (Bänder 220,9–107,9).
   Datum/Ort/Unterschriften unten sind Unterschriftsbereich und bleiben leer.
   ═══════════════════════════════════════════════════════════════════════════ */

export const IU_ZEILEN = { einheiten: 6, darlehen: 5 };

const IU = {
  name: { x: 90, y: 498.9, maxBreite: 310 },
  anschrift: { x: 118, y: 470.5, maxBreite: 690 },
  // Objektart-Checkboxen (Kästchen 10,8 × 10,8): Kreuz mittig ins Kästchen.
  kreuzBaugrundstueck: { x: 62.3, y: 441.9, ausrichtung: 'mitte', groesse: 9 },
  kreuzWohnung: { x: 62.3, y: 424.9, ausrichtung: 'mitte', groesse: 9 },
  kreuzWohnhaus: { x: 161.6, y: 441.9, ausrichtung: 'mitte', groesse: 9 },
  kreuzSonstige: { x: 161.6, y: 424.9, ausrichtung: 'mitte', groesse: 9 },
  einheitenZahl: { x: 229.7, y: 444.3, ausrichtung: 'mitte' },
  sonstigeText: { x: 172, y: 427.2, maxBreite: 108, groesse: 7.5 },
  // Wertekästen (Zellen 306,4|433,9|561,5|689|813,5; Baselines 442,2 / 419,5),
  // Werte rechtsbündig am Zellenrand.
  wohnflaeche: { x: 429.9, y: 442.2, ausrichtung: 'rechts' },
  gewerbeflaeche: { x: 557.5, y: 442.2, ausrichtung: 'rechts' },
  nutzflaeche: { x: 685, y: 442.2, ausrichtung: 'rechts' },
  garagen: { x: 809.5, y: 442.2, ausrichtung: 'rechts' },
  baujahr: { x: 429.9, y: 419.5, ausrichtung: 'rechts' },
  erwerbsjahr: { x: 557.5, y: 419.5, ausrichtung: 'rechts' },
  kaufpreis: { x: 685, y: 419.5, ausrichtung: 'rechts' },
  verkehrswert: { x: 809.5, y: 419.5, ausrichtung: 'rechts' },
  // Einheiten-Tabelle: Spaltenkanten 56,9|170,3|212,8|382,9|462,3|575,6|689|813,5.
  einheitenY: [373, 350.3, 327.6, 304.9, 282.2, 260],
  einheit: {
    lage: { x: 59.5, maxBreite: 108, groesse: 7.5 },
    nutzung: { x: 191.5, ausrichtung: 'mitte', groesse: 7.5 },
    mieter: { x: 215.5, maxBreite: 164, groesse: 7.5 },
    flaeche: { x: 458.3, ausrichtung: 'rechts', groesse: 7.5 },
    miete: { x: 571.6, ausrichtung: 'rechts', groesse: 7.5 },
    nebenkosten: { x: 685, ausrichtung: 'rechts', groesse: 7.5 },
    mietvertrag: { x: 692, maxBreite: 118, groesse: 7.5 }
  },
  // Darlehens-Tabelle: Spaltenkanten 56,9|170,3|261|317,7|365,9|414,1|462,3|575,6|689|813,5.
  restschuldPer: { x: 207.6, y: 228.4, ausrichtung: 'mitte', groesse: 7 },
  darlehenY: [205.7, 183, 160.4, 137.7, 115.4],
  darlehen: {
    urspruenglich: { x: 166.3, ausrichtung: 'rechts', groesse: 7.5 },
    restschuld: { x: 257, ausrichtung: 'rechts', groesse: 7.5 },
    zinsrate: { x: 313.7, ausrichtung: 'rechts', groesse: 7.5 },
    tilgungsrate: { x: 361.9, ausrichtung: 'rechts', groesse: 7.5 },
    zinssatz: { x: 410.1, ausrichtung: 'rechts', groesse: 7.5 },
    tilgungssatz: { x: 458.3, ausrichtung: 'rechts', groesse: 7.5 },
    zinsbindung: { x: 465.3, maxBreite: 108, groesse: 7.5 },
    tilgungsende: { x: 578.6, maxBreite: 108, groesse: 7.5 },
    geber: { x: 692, maxBreite: 118, groesse: 7.5 }
  }
};

/** Overlay-Eintrag aus einer Layoutstelle + Text (leer → weggelassen). */
const stelle = (lage, text, y) =>
  txt(text) === ''
    ? null
    : { seite: 1, ...lage, ...(y !== undefined ? { y } : {}), text: txt(text) };

/**
 * Objektart-Zuordnung zu den vier Kästchen des Vordrucks. Die vierte, im
 * Vordruck unbeschriftete Checkbox trägt eine Freitextlinie — dorthin wandern
 * alle Objektarten, die keiner der drei Beschriftungen entsprechen.
 */
export function objektartKreuz(objekt) {
  const art = txt(ausFeldern(objekt, ['objektart', 'art', 'typBezeichnung']));
  if (!art) return { kreuz: '', text: '', einheiten: '' };
  const klein = art.toLowerCase();
  if (/grundst/u.test(klein)) return { kreuz: 'kreuzBaugrundstueck', text: '', einheiten: '' };
  if (/wohnung|etw/u.test(klein)) return { kreuz: 'kreuzWohnung', text: '', einheiten: '' };
  if (/haus/u.test(klein)) {
    const erfasst = objekt?.einheiten ?? objekt?.mieteinheiten;
    const anzahl =
      (Array.isArray(erfasst) && erfasst.length ? String(erfasst.length) : '') ||
      txt(objekt?.wohneinheitenAnzahl);
    // Ein Einfamilien-/Reihenhaus IST eine Einheit, ein Zweifamilienhaus sind
    // zwei — das ist Ableitung aus der Objektart, keine Schätzung. Beim
    // Mehrfamilienhaus ohne Einheitenliste bleibt die Zahl leer.
    const ausArt = /einfamilien|reihen|doppelhaus/u.test(klein)
      ? '1'
      : /zweifamilien/u.test(klein)
        ? '2'
        : '';

    return { kreuz: 'kreuzWohnhaus', text: '', einheiten: anzahl || ausArt };
  }

  return { kreuz: 'kreuzSonstige', text: art, einheiten: '' };
}

/** Nutzungskennung der Einheit laut Fußnote des Vordrucks (W/G) — nie geraten. */
export function nutzungWG(nutzung) {
  const s = txt(nutzung).toLowerCase();
  if (!s) return '';
  if (/gewerb|büro|buero|laden|praxis/u.test(s)) return 'G';
  if (/wohn|privat/u.test(s)) return 'W';

  return '';
}

/**
 * Zerlegt die erfasste Monatsrate zum Restschuld-Stichtag in Zins- und
 * Tilgungsanteil (Restschuld × Sollzins / 12). Reine Ableitung aus erfassten
 * Werten — liegt einer der drei nicht vor oder wäre der Tilgungsanteil
 * negativ, bleiben beide Spalten leer.
 */
export function rateZerlegung(restschuld, sollzins, rate) {
  const r = Number(restschuld);
  const z = Number(sollzins);
  const m = Number(rate);
  if (!(r > 0) || !(z > 0) || !(m > 0)) return { zins: '', tilgung: '' };
  const zinsMtl = Math.round(((r * z) / 100 / 12) * 100) / 100;
  const tilgungMtl = Math.round((m - zinsMtl) * 100) / 100;
  if (tilgungMtl < 0) return { zins: '', tilgung: '' };

  return { zins: eurDe(zinsMtl), tilgung: eurDe(tilgungMtl) };
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{objekte: Array<{titel: string, blaetter: object[][]}>, luecken: string[], anzahl: object}}
 */
export function immobilienUebersicht(daten, quellen = sparkassenQuellen(daten)) {
  const luecken = [];
  const objekte = bestandsImmobilien(daten);
  if (!objekte.length) luecken.push('Keine Bestandsimmobilie erfasst');
  const name = kreditnehmer(daten);
  if (!name) luecken.push('Name des Antragstellers fehlt');

  let blaetterGesamt = 0;
  const satz = objekte.map((objekt) => {
    const anschrift = objektAnschrift(objekt);
    if (!anschrift) luecken.push('Objektanschrift fehlt');
    if (!objekt.baujahr) luecken.push(`${anschrift || 'Objekt'}: Baujahr fehlt`);
    if (!objekt.marktwert) luecken.push(`${anschrift || 'Objekt'}: Verkehrswert fehlt`);

    const art = objektartKreuz(objekt);
    if (!art.kreuz) luecken.push(`${anschrift || 'Objekt'}: Objektart fehlt`);

    const kaufpreis = ausFeldern(objekt, ['kaufpreis', 'purchasePrice']);
    const erwerbsjahr = ausFeldern(objekt, ['erwerbsjahr', 'kaufjahr', 'erwerbJahr']);
    if (!kaufpreis && !erwerbsjahr) {
      luecken.push(`${anschrift || 'Objekt'}: Kaufpreis/Erwerbsjahr fehlen`);
    }

    const kopf = [
      stelle(IU.name, txt(objekt.eigentuemer) || name),
      stelle(IU.anschrift, anschrift),
      art.kreuz ? stelle(IU[art.kreuz], 'X') : null,
      stelle(IU.einheitenZahl, art.einheiten),
      stelle(IU.sonstigeText, art.text),
      stelle(IU.wohnflaeche, eurDe(objekt.wohnflaeche)),
      stelle(IU.gewerbeflaeche, eurDe(ausFeldern(objekt, ['gewerbeflaeche']))),
      stelle(IU.nutzflaeche, eurDe(ausFeldern(objekt, ['nutzflaeche']))),
      stelle(IU.garagen, ausFeldern(objekt, ['stellplaetze', 'garagen', 'stellplatzAnzahl'])),
      stelle(IU.baujahr, objekt.baujahr),
      stelle(IU.erwerbsjahr, erwerbsjahr),
      stelle(IU.kaufpreis, eurDe(kaufpreis)),
      stelle(IU.verkehrswert, eurDe(objekt.marktwert))
    ];

    const einheiten = mietEinheiten(objekt);
    const darlehen = darlehenZuObjekt(quellen, objekt).map((d) => {
      const restschuld = ausFeldern(d, ['restschuldAktuell', 'restschuld']);
      const zins = ausFeldern(d, ['sollzins', 'zins']);
      const anteil = rateZerlegung(restschuld, zins, d?.rate);
      const geber = institutKlartext(
        ausFeldern(d, ['geber', 'darlehensgeber', 'glaeubiger', 'bank', 'institut'])
      );
      if (!geber) luecken.push(`${anschrift || 'Objekt'}: Darlehensgeber fehlt`);

      return {
        urspruenglich: eurDe(ausFeldern(d, ['darlehensbetrag', 'urspruenglich', 'betrag'])),
        restschuld: eurDe(restschuld),
        zinsrate: anteil.zins,
        tilgungsrate: anteil.tilgung,
        zinssatz: prozentDe(zins),
        tilgungssatz: prozentDe(ausFeldern(d, ['tilgung', 'anfangstilgung', 'tilgungssatz'])),
        zinsbindung: datumDe(ausFeldern(d, ['zinsbindungBis', 'sollzinsbindung'])),
        tilgungsende: datumDe(ausFeldern(d, ['laufzeitende', 'ende'])),
        geber
      };
    });

    // Mehr Einheiten/Darlehen als Zeilen → weitere Exemplare derselben Seite.
    const einheitenBlaetter = aufBlaetter(einheiten, IU_ZEILEN.einheiten);
    const darlehenBlaetter = aufBlaetter(darlehen, IU_ZEILEN.darlehen);
    const anzahlBlaetter = Math.max(einheitenBlaetter.length, darlehenBlaetter.length);

    const blaetter = [];
    for (let b = 0; b < anzahlBlaetter; b += 1) {
      const eintraege = [...kopf];

      (einheitenBlaetter[b] ?? []).forEach((e, i) => {
        const y = IU.einheitenY[i];
        eintraege.push(
          stelle(IU.einheit.lage, e.lage || (e.nr && `Einheit ${e.nr}`), y),
          stelle(IU.einheit.nutzung, nutzungWG(e.nutzung), y),
          stelle(IU.einheit.mieter, e.mieter, y),
          stelle(IU.einheit.flaeche, eurDe(e.flaeche), y),
          stelle(IU.einheit.miete, eurDe(e.kaltmiete), y),
          stelle(IU.einheit.nebenkosten, eurDe(e.nebenkosten), y),
          stelle(IU.einheit.mietvertrag, e.seit, y)
        );
      });

      const darlehenBlatt = darlehenBlaetter[b] ?? [];
      if (darlehenBlatt.some((d) => d.restschuld)) {
        eintraege.push(stelle(IU.restschuldPer, heute()));
      }
      darlehenBlatt.forEach((d, i) => {
        const y = IU.darlehenY[i];
        Object.entries(IU.darlehen).forEach(([feld, lage]) => {
          eintraege.push(stelle(lage, d[feld], y));
        });
      });

      blaetter.push(eintraege.filter(Boolean));
    }

    blaetterGesamt += blaetter.length;

    return { titel: anschrift || 'Objekt', blaetter };
  });

  return {
    objekte: satz,
    luecken: [...new Set(luecken)],
    anzahl: { objekte: satz.length, blaetter: blaetterGesamt }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. Selbstauskunft geschäftlich (public/formulare/selbstauskunft-geschaeftlich-bhw.pdf)

   A4 hoch (595,3 × 841,9), 6 Seiten = zwei layoutgleiche Ausfertigungen
   (Seiten 1–3 Bank, 4–6 Kunde). Befüllt werden die Kopf-/Firmenfelder der
   Seiten 1 und 4. Die Betriebszahlen-Abschnitte (Stichtage, Vermögen,
   Fremdkapital, wirtschaftliche Entwicklung, Bankverbindungen des BETRIEBS,
   Steuerberater) erfasst die Suite nicht — sie bleiben leer und werden als
   EINE Sammellücke gemeldet. Private Positionen des Falls gehören dort nicht
   hinein.
   ═══════════════════════════════════════════════════════════════════════════ */

const SA = {
  at1Name: { x: 59.6, y: 641.5, maxBreite: 144 },
  at2Name: { x: 239.7, y: 641.5, maxBreite: 144 },
  auskunftVom: { x: 419.9, y: 645.5 },
  firma: { x: 59.6, y: 598.5, maxBreite: 220 },
  inhaber: { x: 59.6, y: 507.7, maxBreite: 220 },
  inhaberZeile2: { x: 59.6, y: 485.6, maxBreite: 220 },
  gruendungsjahr: { x: 343.1, y: 595.9 },
  branche: { x: 343.1, y: 527.9, maxBreite: 220 },
  telefon: { x: 343.1, y: 505.2, maxBreite: 220 }
};

/** Beide Ausfertigungen (Bank = Seite 1, Kunde = Seite 4) identisch befüllen. */
const AUSFERTIGUNGEN = [1, 4];

/** Beschäftigungsarten mit eigenem Betrieb (EP2-Schreibweise). */
const SELBSTAENDIG_ARTEN = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

/** Firmen-/Tätigkeitsangaben eines Antragstellers (Klassik-Pfad zuerst). */
function betriebVon(daten, basis) {
  const g = (rest) => txt(liesPfad(daten, `${basis}.${rest}`));

  const art = g('financialData.occupation.@type').toUpperCase();
  if (!SELBSTAENDIG_ARTEN.includes(art)) return null;

  const seit =
    g('financialData.occupation.employmentType.employedSince') ||
    g('financialData.occupation.employedSince');

  return {
    name: atName(daten, basis),
    firma:
      g('financialData.occupation.employmentType.employer.name') ||
      g('financialData.occupation.employer.name'),
    branche:
      g('financialData.occupation.employmentType.employer.branch') ||
      g('financialData.occupation.employer.branch') ||
      g('financialData.occupation.profession'),
    // „Selbständig seit" trägt das Jahr der Aufnahme der Tätigkeit — das ist
    // das Gründungsjahr des Betriebs aus Sicht des Antragstellers.
    gruendungsjahr: /^\d{4}/.test(seit) ? seit.slice(0, 4) : '',
    telefon:
      g('contactInfo.businessPhone') ||
      [g('contactInfo.telephone.phonePrefix'), g('contactInfo.telephone.phoneNumber')]
        .filter(Boolean)
        .join(' ')
  };
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{betriebe: Array<{titel: string, eintraege: object[]}>, luecken: string[], anzahl: object}}
 */
export function selbstauskunftGeschaeftlich(daten) {
  const luecken = [];
  const kandidaten = [betriebVon(daten, AT1), betriebVon(daten, AT2)].filter(Boolean);
  if (!kandidaten.length) {
    return {
      betriebe: [],
      luecken: ['Kein selbständiger Antragsteller im Fall'],
      anzahl: { betriebe: 0 }
    };
  }

  // Beide Antragsteller selbständig im SELBEN Betrieb → ein gemeinsames PDF;
  // verschiedene Firmen → je Betrieb ein eigenes.
  const gleicheFirma =
    kandidaten.length === 2 &&
    kandidaten[0].firma &&
    kandidaten[0].firma.toLowerCase() === kandidaten[1].firma.toLowerCase();
  const betriebsListe = gleicheFirma
    ? [{ ...kandidaten[0], name: kandidaten.map((k) => k.name).join(' / ') }]
    : kandidaten;

  const at1 = atName(daten, AT1);
  const at2 = liesPfad(daten, `${AT2}.personData`) ? atName(daten, AT2) : '';
  if (!at1) luecken.push('Name des Antragstellers fehlt');

  const betriebe = betriebsListe.map((betrieb) => {
    if (!betrieb.firma) luecken.push(`${betrieb.name || 'Antragsteller'}: Firmenname fehlt`);
    if (!betrieb.gruendungsjahr) {
      luecken.push(`${betrieb.name || 'Antragsteller'}: Gründungsjahr (selbständig seit) fehlt`);
    }
    if (!betrieb.branche) luecken.push(`${betrieb.name || 'Antragsteller'}: Branche fehlt`);

    const seite = [
      stelle(SA.at1Name, at1),
      stelle(SA.at2Name, at2),
      stelle(SA.auskunftVom, heute()),
      stelle(SA.firma, betrieb.firma),
      stelle(SA.inhaber, betrieb.name),
      stelle(SA.gruendungsjahr, betrieb.gruendungsjahr),
      stelle(SA.branche, betrieb.branche),
      stelle(SA.telefon, betrieb.telefon)
    ].filter(Boolean);

    return {
      titel: betrieb.firma || betrieb.name || 'Betrieb',
      eintraege: AUSFERTIGUNGEN.flatMap((nr) => seite.map((e) => ({ ...e, seite: nr })))
    };
  });

  luecken.push(
    'Rechtsform und Geschäftsadresse werden in der Suite nicht erfasst',
    'Betriebszahlen (Bilanz/BWA, Vermögen, Fremdkapital, Umsatz, Bankverbindungen des Betriebs) werden in der Suite nicht erfasst'
  );

  return {
    betriebe,
    luecken: [...new Set(luecken)],
    anzahl: { betriebe: betriebe.length }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Übersicht für die Oberfläche — EINE Lesestelle, damit Vorschau und erzeugte
   Datei nicht auseinanderlaufen (gleiche Mechanik wie anlagenUebersicht).
   ═══════════════════════════════════════════════════════════════════════════ */

/** @param {object} daten applicantData inkl. proAnalyse */
export function bhwUebersicht(daten) {
  const immobilien = immobilienUebersicht(daten);
  const geschaeftlich = selbstauskunftGeschaeftlich(daten);

  return {
    immobilienuebersicht: immobilien,
    selbstauskunftGeschaeftlich: geschaeftlich,
    luecken: [...new Set([...immobilien.luecken, ...geschaeftlich.luecken])]
  };
}
