// ─────────────────────────────────────────────────────────────────────────────
// Anlagen zur Sparkassen-Selbstauskunft — Mapping der Pro-Analyse auf die drei
// Excel-Vordrucke (Mietaufstellung, Vermögensaufstellung, Bankenspiegel) und
// das XFA-Zusatzformular (F050001SKV, „pro Objekt zu befüllen").
//
// Gleiche Bauart wie sparkassenFormular.js: reine Datenschicht, JSX-frei (läuft
// auch in API-Routen und Assertions), EINE Lesestelle für Vermögen/
// Verbindlichkeiten/Darlehen über sparkassenQuellen() — Pro ∪ Klassik. Das
// Befüllen der Dateien machen server/xlsx/xlsxVorlage.js bzw.
// server/pdf/xfaBefuellung.js.
//
// GRUNDREGEL (wie im gesamten Pro-Zweig): nichts raten. Fehlt eine Angabe,
// bleibt die Zelle leer und wird in `luecken` gemeldet. Felder, die laut
// Vordruck ausdrücklich der BERATER/die Bank ausfüllt (Verkehrswert (Bank),
// Beleihungswert, Mikro-/Makrolage), bleiben grundsätzlich leer.
//
// ── KAPAZITÄT DER VORDRUCKE ─────────────────────────────────────────────────
// Jeder Vordruck hat eine feste Zeilenzahl (14 Kreditzeilen im Bankenspiegel,
// 2 Zeilen für Kapitalvermögen …). Reicht sie nicht, entsteht ein WEITERES
// EXEMPLAR desselben Vordrucks (Blatt 2, 3 …) — genau das, was ein
// Sachbearbeiter mit einem zweiten Blatt macht. Nichts wird abgeschnitten.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { datumDe } from '../dokumente-abschluss/selbstauskunftDaten';
import {
  AT1,
  AT2,
  bestandsImmobilien,
  institutKlartext,
  objektEigentuemer,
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

/** Zahl fürs Tabellenblatt — 0 und Unbrauchbares bleiben leer (nie „0,00"). */
export function betrag(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return Math.round(n * 100) / 100;
}

/** Betrag in TEUR — der Bankenspiegel fragt „Limit in TEUR" ab. */
export function teur(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return Math.round((n / 1000) * 100) / 100;
}

/** Prozentwert mit deutschem Dezimalkomma (ohne %-Zeichen — der Spaltenkopf sagt „%"). */
export function prozent(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return String(Math.round(n * 100) / 100).replace('.', ',');
}

/** Anschrift eines Bestandsobjekts in einer Zeile (Straße Nr., PLZ Ort). */
export function objektAnschrift(o) {
  const strasse = [txt(o?.str), txt(o?.nr)].filter(Boolean).join(' ');
  const ort = [txt(o?.plz), txt(o?.ort)].filter(Boolean).join(' ');

  return [strasse, ort].filter(Boolean).join(', ');
}

/** Name eines Antragstellers als „Nachname, Vorname". */
export function atName(daten, basis) {
  const vor = txt(liesPfad(daten, `${basis}.personData.person.firstName`));
  const nach = txt(liesPfad(daten, `${basis}.personData.person.lastName`));

  return [nach, vor].filter(Boolean).join(', ');
}

/** Beide Antragsteller als Kreditnehmerangabe. */
function kreditnehmer(daten) {
  const namen = [atName(daten, AT1)];
  if (liesPfad(daten, `${AT2}.personData`)) namen.push(atName(daten, AT2));

  return namen.filter(Boolean).join(' / ');
}

/** Heutiges Datum deutsch — Stichtag der Aufstellungen. */
const heute = () => new Date().toLocaleDateString('de-DE');

/**
 * Verteilt Positionen auf Exemplare eines Vordrucks.
 * Beispiel: 20 Verbindlichkeiten bei 14 Zeilen je Blatt → [14, 6].
 */
export function aufBlaetter(positionen, kapazitaet) {
  const liste = Array.isArray(positionen) ? positionen : [];
  if (!liste.length) return [[]];
  const blaetter = [];
  for (let i = 0; i < liste.length; i += kapazitaet) blaetter.push(liste.slice(i, i + kapazitaet));

  return blaetter;
}

/** Klartext der Verbindlichkeitsarten (Codes aus felderAnalyse.VERBINDLICHKEIT_FELDER). */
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

/** Label über eine Codetabelle, sonst der Rohwert (nie geraten). */
const labelOderRoh = (tabelle, wert) => {
  const s = txt(wert);
  if (!s) return '';

  return tabelle[s.toLowerCase()] ?? s;
};

/**
 * Darlehen eines Bestandsobjekts. Zugeordnet wird NUR über die immoId — ohne
 * eindeutige Zuordnung bleibt die Kreditgeberspalte leer, statt ein beliebiges
 * Darlehen an ein beliebiges Objekt zu hängen.
 */
const darlehenZuObjekt = (quellen, objekt) =>
  (quellen.immoDarlehen ?? []).filter((d) => d?.immoId && d.immoId === objekt?.id);

/* ═══════════════════════════════════════════════════════════════════════════
   1. Mietaufstellung  (public/formulare/mietaufstellung-sparkassen.xlsx)

   Zwei Objektblöcke je Blatt:
     Block A: Anschrift C3, Eigentümer C5, Einheiten Z8–Z15, Summe Z16
     Block B: Anschrift C18, Eigentümer C20, Einheiten Z23–Z30, Summe Z31
   Spalten: A Einheit-Nr. · B Lage im Gebäude · C Mieter/Leerstand · D seit ·
            E Nutzung als · F Mietfläche · G Nettokaltmiete · H NK-Vorauszahlung ·
            I Anzahl · J Stellplatzart · K monatl. Miete (Stellplatz)
   ═══════════════════════════════════════════════════════════════════════════ */

const MIET_BLOCK = [
  { anschrift: 'C3', eigentuemer: 'C5', ersteZeile: 8, summe: 16 },
  { anschrift: 'C18', eigentuemer: 'C20', ersteZeile: 23, summe: 31 }
];

/** Einheitenzeilen je Objektblock. */
export const MIET_ZEILEN = 8;

/**
 * Einheiten eines Objekts. Liegt am Objekt eine erfasste Einheitenliste vor,
 * wird sie zeilenweise übernommen; sonst entsteht EINE Zeile mit der
 * Gesamtmiete des Objekts. Eine Aufteilung auf Wohnungen wird NICHT erfunden.
 */
export function mietEinheiten(objekt) {
  const erfasst = objekt?.einheiten ?? objekt?.mieteinheiten;
  if (Array.isArray(erfasst) && erfasst.length) {
    return erfasst.map((e, i) => ({
      nr: txt(ausFeldern(e, ['einheitNr', 'nr', 'nummer', 'einheit'])) || String(i + 1),
      lage: txt(ausFeldern(e, ['lage', 'geschoss', 'etage'])),
      mieter: txt(ausFeldern(e, ['mieterName', 'mieter', 'name'])) || 'vermietet',
      seit: datumDe(ausFeldern(e, ['seit', 'mietbeginn', 'beginn'])),
      nutzung: txt(ausFeldern(e, ['nutzung', 'art', 'nutzungsart'])),
      flaeche: betrag(ausFeldern(e, ['flaeche', 'wohnflaeche', 'mietflaeche'])),
      kaltmiete: betrag(ausFeldern(e, ['sollMieteMonat', 'kaltmiete', 'nettokaltmiete', 'miete'])),
      nebenkosten: betrag(
        ausFeldern(e, ['sollNkVorauszahlungMonat', 'nebenkosten', 'nk', 'vorauszahlung'])
      )
    }));
  }

  const miete = Number(objekt?.mieteinnahmen) || 0;
  if (!miete) return [];

  return [
    {
      nr: '1',
      lage: '',
      mieter: 'vermietet',
      seit: '',
      nutzung: '',
      flaeche: betrag(objekt?.wohnflaeche),
      kaltmiete: betrag(miete),
      nebenkosten: ''
    }
  ];
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{blaetter: object[], luecken: string[], anzahl: object}}
 */
export function mietaufstellung(daten) {
  const luecken = [];
  const objekte = bestandsImmobilien(daten).filter((o) => Number(o.mieteinnahmen) > 0);
  if (!objekte.length) luecken.push('Keine vermietete Bestandsimmobilie erfasst');

  // Eigentümer nach der Fachregel: Grundbuch > erfasst > Antragsteller 1
  // (objektEigentuemer in sparkassenFormular.js — EINE Regel für alle Vordrucke).
  const blaetter = aufBlaetter(objekte, MIET_BLOCK.length).map((gruppe) => {
    const zellen = { C1: heute() };

    gruppe.forEach((objekt, index) => {
      const block = MIET_BLOCK[index];
      const anschrift = objektAnschrift(objekt);
      zellen[block.anschrift] = anschrift;
      zellen[block.eigentuemer] = objektEigentuemer(daten, objekt);
      if (!anschrift) luecken.push('Objektanschrift fehlt');

      const einheiten = mietEinheiten(objekt);
      if (einheiten.length > MIET_ZEILEN) {
        luecken.push(
          `${anschrift || 'Objekt'}: ${einheiten.length} Einheiten, nur ${MIET_ZEILEN} Zeilen im Vordruck`
        );
      }

      einheiten.slice(0, MIET_ZEILEN).forEach((einheit, i) => {
        const z = block.ersteZeile + i;
        zellen[`A${z}`] = einheit.nr;
        zellen[`B${z}`] = einheit.lage;
        zellen[`C${z}`] = einheit.mieter;
        zellen[`D${z}`] = einheit.seit;
        zellen[`E${z}`] = einheit.nutzung;
        zellen[`F${z}`] = einheit.flaeche;
        zellen[`G${z}`] = einheit.kaltmiete;
        zellen[`H${z}`] = einheit.nebenkosten;
      });
    });

    // Vorlagenfehler im ersten Block: G16/H16 stehen als feste 0 in der Datei
    // (der zweite Block hat an gleicher Stelle Summenformeln). Ohne Korrektur
    // bliebe die Nettokaltmiete-Summe des ersten Objekts auf 0, obwohl darüber
    // Werte stehen.
    zellen.G16 = '=SUM(G8:G15)';
    zellen.H16 = '=SUM(H8:H15)';

    return zellen;
  });

  return {
    blaetter,
    luecken: [...new Set(luecken)],
    anzahl: { objekte: objekte.length, blaetter: blaetter.length }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. Bankenspiegel  (public/formulare/bankenspiegel-sparkassen.xlsx)

   „Übersicht über bestehende Verbindlichkeiten per" — Stichtag F1,
   Zeilen Z6–Z19, Summe Z20.
   Spalten: A Kreditnehmer · B Kreditgeber · C Verwendungszweck ·
            D Limit in TEUR · E Restschuld/Inanspruchnahme · F Zinssatz % ·
            G Zinsbindung · H Tilgungssatz % · I Sicherheiten ·
            J monatl. Tilgungsersatz · K monatliche Rate
   EINHEITEN-FALLE: D und E führt der Vordruck in TEUR (Spaltenkopf „in TEUR"),
   K dagegen in Euro. Deshalb teur() für D/E und betrag() für K.
   ═══════════════════════════════════════════════════════════════════════════ */

/** Kreditzeilen je Blatt. */
export const BANKEN_ZEILEN = 14;

/**
 * Alle Verbindlichkeiten des Falls — Immobiliendarlehen zuerst, danach
 * Konsum-/Rahmenkredite. Quelle ist sparkassenQuellen() (Pro ∪ Klassik), also
 * dieselbe Wahrheit wie Bilanz und Selbstauskunft.
 */
export function verbindlichkeitsZeilen(daten, quellen) {
  const nehmer = kreditnehmer(daten);

  const ausDarlehen = (quellen.immoDarlehen ?? []).map((d) => ({
    kreditnehmer: nehmer,
    geber: institutKlartext(
      ausFeldern(d, ['geber', 'darlehensgeber', 'glaeubiger', 'bank', 'institut'])
    ),
    zweck: txt(ausFeldern(d, ['zweck'])) || 'Immobilienfinanzierung',
    limit: ausFeldern(d, ['darlehensbetrag', 'urspruenglich', 'betrag']),
    restschuld: ausFeldern(d, ['restschuldAktuell', 'restschuld', 'darlehensbetrag']),
    zins: ausFeldern(d, ['sollzins', 'zins']),
    zinsbindung: datumDe(ausFeldern(d, ['zinsbindungBis', 'sollzinsbindung'])),
    tilgung: ausFeldern(d, ['tilgung', 'anfangstilgung', 'tilgungssatz']),
    sicherheiten: txt(ausFeldern(d, ['sicherheit', 'sicherheiten'])),
    rate: d?.rate,
    // Herkunft für die Bankformulare (Art der Zeile, zugehöriges Objekt).
    herkunft: 'darlehen',
    immoId: d?.immoId,
    laufzeitende: datumDe(ausFeldern(d, ['laufzeitende', 'ende']))
  }));

  const ausVerbindlichkeiten = (quellen.verbindlichkeiten ?? []).map((v) => ({
    kreditnehmer: nehmer,
    geber: institutKlartext(ausFeldern(v, ['glaeubiger', 'geber', 'bank', 'institut'])),
    zweck:
      labelOderRoh(VERWENDUNG_LABEL, ausFeldern(v, ['verwendung', 'zweck'])) ||
      labelOderRoh(VERBINDLICHKEIT_LABEL, ausFeldern(v, ['typ', 'art', 'produkt'])),
    limit: ausFeldern(v, ['darlehensbetrag', 'urspruenglich', 'betrag', 'limit']),
    restschuld: ausFeldern(v, ['restschuld', 'darlehensbetrag']),
    zins: ausFeldern(v, ['sollzins', 'zins']),
    zinsbindung: '',
    tilgung: '',
    sicherheiten: '',
    rate: v?.rate,
    herkunft: 'verbindlichkeit',
    laufzeitende: datumDe(ausFeldern(v, ['laufzeitende', 'ende', 'laufzeitEnde']))
  }));

  return [...ausDarlehen, ...ausVerbindlichkeiten].filter((z) => z.restschuld || z.rate);
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{blaetter: object[], luecken: string[], anzahl: object}}
 */
export function bankenspiegel(daten, quellen = sparkassenQuellen(daten)) {
  const luecken = [];
  const zeilen = verbindlichkeitsZeilen(daten, quellen);
  if (!zeilen.length) luecken.push('Keine Verbindlichkeiten erfasst');

  const blaetter = aufBlaetter(zeilen, BANKEN_ZEILEN).map((gruppe) => {
    const zellen = { F1: heute() };
    gruppe.forEach((zeile, i) => {
      const z = 6 + i;
      zellen[`A${z}`] = zeile.kreditnehmer;
      zellen[`B${z}`] = zeile.geber;
      zellen[`C${z}`] = zeile.zweck;
      zellen[`D${z}`] = teur(zeile.limit);
      zellen[`E${z}`] = teur(zeile.restschuld);
      zellen[`F${z}`] = prozent(zeile.zins);
      zellen[`G${z}`] = zeile.zinsbindung;
      zellen[`H${z}`] = prozent(zeile.tilgung);
      zellen[`I${z}`] = zeile.sicherheiten;
      zellen[`K${z}`] = betrag(zeile.rate);
      if (!zeile.geber) luecken.push('Kreditgeber fehlt bei mindestens einer Position');
    });

    return zellen;
  });

  return {
    blaetter,
    luecken: [...new Set(luecken)],
    anzahl: { positionen: zeilen.length, blaetter: blaetter.length }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. Vermögensaufstellung  (public/formulare/vermoegensaufstellung-sparkassen.xlsx)

   Blatt 1: Kopf D3 (Name) · M3 (Stichtag)
     Teil 1 Immobilien             Z11–Z17  A Art · B selbst genutzt · C Adresse ·
                                            D Eigentümer · E Fläche · F Verkehrswert ·
                                            G Belastungen lt. Grundbuch · H Kreditgeber ·
                                            I Restschuld · K Jahresnettokaltmiete ·
                                            M Zinsen p.a. · N Tilgung p.a.
     Teil 2 Kapitalvermögen        Z26–Z27  A Art · C Institut · D Vertragsnummer ·
                                            E Guthaben/RKW · G Kreditgeber · I Restschuld
     Teil 3 Beteiligungen          Z35–Z36  A Form · C Unternehmen · E Nominal · F Verkehrswert
   Blatt 2:
     Teil 4 Sonstiges Vermögen     Z9–Z10   A Gegenstand · D Anmerkung · G Verkehrswert
     Teil 5 Sonstige Verbindlichk. Z19–Z23  A Art · D Zweck · G Sicherheiten ·
                                            I Kreditgeber · J Restschuld · K Zinsen · L Tilgung
     Teil 6 Eventualverbindlichk.  Z31–Z32  Bürgschaften o. Ä. — in der Suite nicht
                                            erfasst, bleibt deshalb leer.
   ═══════════════════════════════════════════════════════════════════════════ */

export const VERMOEGEN_TEILE = {
  immobilien: { erste: 11, zeilen: 7 },
  kapital: { erste: 26, zeilen: 2 },
  beteiligungen: { erste: 35, zeilen: 2 },
  sonstiges: { erste: 9, zeilen: 2 },
  verbindlichkeiten: { erste: 19, zeilen: 5 }
};

/** Produktbezeichnungen der Kapitalvermögensliste. */
const KAPITAL_ART = {
  bank: 'Bankguthaben',
  bauspar: 'Bausparguthaben',
  depot: 'Wertpapiere/Fonds',
  lv: 'Lebens-/Rentenversicherung'
};

const institutVon = (pos) =>
  txt(ausFeldern(pos, ['institut', 'bank', 'gesellschaft', 'gv', 'firma', 'bezeichnung', 'name']));

/** Kapitalvermögen (Teil 2) aus derselben Quelle wie Bilanz und Selbstauskunft. */
export function kapitalZeilen(quellen) {
  const zeilen = [];
  const nimm = (art, pos, betragFeld, vertragFelder) => {
    const wert = Number(pos?.[betragFeld]) || 0;
    if (!wert) return;
    zeilen.push({
      art,
      institut: institutKlartext(institutVon(pos)),
      vertragsnummer: txt(ausFeldern(pos, vertragFelder)),
      guthaben: betrag(wert)
    });
  };

  (quellen.bankKonten ?? []).forEach((k) =>
    nimm(KAPITAL_ART.bank, k, 'saldo', ['iban', 'kontonummer', 'nummer'])
  );
  (quellen.bausparVertraege ?? []).forEach((b) =>
    nimm(KAPITAL_ART.bauspar, b, 'stand', ['vertragsnummer', 'nummer', 'vsn'])
  );
  (quellen.depotVermoegen ?? []).forEach((d) =>
    nimm(KAPITAL_ART.depot, d, 'marktwert', ['depotnummer', 'nummer'])
  );
  (quellen.lvVertraege ?? []).forEach((l) =>
    nimm(KAPITAL_ART.lv, l, 'rkw', ['vertragsnummer', 'nummer', 'vsn'])
  );

  return zeilen;
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{blaetter: object[], luecken: string[], anzahl: object}}
 */
export function vermoegensaufstellung(daten, quellen = sparkassenQuellen(daten)) {
  const luecken = [];
  const immobilien = bestandsImmobilien(daten);
  const kapital = kapitalZeilen(quellen);
  const beteiligungen = quellen.beteiligungen ?? [];
  const sonstiges = [...(quellen.sachwertVermoegen ?? []), ...(quellen.fahrzeuge ?? [])];
  const verbindlichkeiten = quellen.verbindlichkeiten ?? [];

  const teile = {
    immobilien: immobilien.length,
    kapital: kapital.length,
    beteiligungen: beteiligungen.length,
    sonstiges: sonstiges.length,
    verbindlichkeiten: verbindlichkeiten.length
  };
  const anzahlBlaetter = Math.max(
    1,
    ...Object.entries(teile).map(([name, anzahl]) =>
      Math.ceil(anzahl / VERMOEGEN_TEILE[name].zeilen)
    )
  );

  const name = [atName(daten, AT1), liesPfad(daten, `${AT2}.personData`) ? atName(daten, AT2) : '']
    .filter(Boolean)
    .join(' / ');
  if (!name) luecken.push('Name des Antragstellers fehlt');

  const teilStueck = (liste, teil, seite) =>
    liste.slice(seite * teil.zeilen, (seite + 1) * teil.zeilen);

  const blaetter = [];
  for (let seite = 0; seite < anzahlBlaetter; seite += 1) {
    const b1 = { D3: name, M3: heute() };
    const b2 = {};

    // ── Teil 1: Immobilien ──────────────────────────────────────────────────
    teilStueck(immobilien, VERMOEGEN_TEILE.immobilien, seite).forEach((objekt, i) => {
      const z = VERMOEGEN_TEILE.immobilien.erste + i;
      const darlehen = darlehenZuObjekt(quellen, objekt);
      const miete = Number(objekt.mieteinnahmen) || 0;
      const anschrift = objektAnschrift(objekt);

      b1[`A${z}`] = txt(ausFeldern(objekt, ['objektart', 'art', 'typBezeichnung']));
      b1[`B${z}`] = miete > 0 ? 'nein' : 'ja';
      b1[`C${z}`] = anschrift;
      b1[`D${z}`] = objektEigentuemer(daten, objekt);
      b1[`E${z}`] = betrag(objekt.wohnflaeche);
      b1[`F${z}`] = betrag(objekt.marktwert);
      b1[`H${z}`] = darlehen
        .map((d) => institutKlartext(ausFeldern(d, ['geber', 'glaeubiger', 'bank'])))
        .filter(Boolean)
        .join(' / ');
      b1[`I${z}`] = betrag(
        darlehen.reduce(
          (s, d) => s + (Number(ausFeldern(d, ['restschuldAktuell', 'restschuld'])) || 0),
          0
        )
      );
      // Der Vordruck fragt die JAHRESnettokaltmiete ab, erfasst ist die
      // Monatsmiete — Umrechnung ×12, keine Schätzung.
      b1[`K${z}`] = betrag(miete * 12);
      if (!objekt.marktwert) luecken.push(`${anschrift || 'Objekt'}: Verkehrswert fehlt`);
    });

    // ── Teil 2: Kapitalvermögen ─────────────────────────────────────────────
    teilStueck(kapital, VERMOEGEN_TEILE.kapital, seite).forEach((pos, i) => {
      const z = VERMOEGEN_TEILE.kapital.erste + i;
      b1[`A${z}`] = pos.art;
      b1[`C${z}`] = pos.institut;
      b1[`D${z}`] = pos.vertragsnummer;
      b1[`E${z}`] = pos.guthaben;
    });

    // ── Teil 3: Beteiligungen ───────────────────────────────────────────────
    teilStueck(beteiligungen, VERMOEGEN_TEILE.beteiligungen, seite).forEach((pos, i) => {
      const z = VERMOEGEN_TEILE.beteiligungen.erste + i;
      b1[`A${z}`] = txt(ausFeldern(pos, ['form', 'rechtsform', 'art']));
      b1[`C${z}`] = txt(ausFeldern(pos, ['firma', 'unternehmen', 'name', 'bezeichnung']));
      b1[`E${z}`] = betrag(ausFeldern(pos, ['nominal', 'nominalbetrag', 'einlage']));
      b1[`F${z}`] = betrag(ausFeldern(pos, ['anteilswert', 'marktwert', 'verkehrswert']));
    });

    // ── Teil 4: Sonstiges Vermögen ──────────────────────────────────────────
    teilStueck(sonstiges, VERMOEGEN_TEILE.sonstiges, seite).forEach((pos, i) => {
      const z = VERMOEGEN_TEILE.sonstiges.erste + i;
      b2[`A${z}`] = txt(
        ausFeldern(pos, ['bezeichnung', 'beschr', 'name', 'marke', 'art', 'modell'])
      );
      b2[`D${z}`] = txt(ausFeldern(pos, ['bemerkung', 'hinweis', 'kennzeichen', 'baujahr']));
      b2[`G${z}`] = betrag(ausFeldern(pos, ['marktwert', 'wert', 'zeitwert']));
    });

    // ── Teil 5: Sonstige Verbindlichkeiten ──────────────────────────────────
    teilStueck(verbindlichkeiten, VERMOEGEN_TEILE.verbindlichkeiten, seite).forEach((pos, i) => {
      const z = VERMOEGEN_TEILE.verbindlichkeiten.erste + i;
      b2[`A${z}`] = labelOderRoh(VERBINDLICHKEIT_LABEL, ausFeldern(pos, ['typ', 'art', 'produkt']));
      b2[`D${z}`] = labelOderRoh(VERWENDUNG_LABEL, ausFeldern(pos, ['verwendung', 'zweck']));
      b2[`I${z}`] = institutKlartext(ausFeldern(pos, ['glaeubiger', 'geber', 'bank', 'institut']));
      b2[`J${z}`] = betrag(ausFeldern(pos, ['restschuld', 'darlehensbetrag']));
    });

    // Vorlagenfehler: K18 summiert SPALTE L — dort steht nichts, weil K:L
    // verbunden ist und der Wert in K liegt. Ohne Korrektur bliebe die
    // Jahresmiete-Summe immer 0.
    b1.K18 = '=SUM(K11:K17)';

    blaetter.push({ 1: b1, 2: b2 });
  }

  return {
    blaetter,
    luecken: [...new Set(luecken)],
    anzahl: { ...teile, blaetter: blaetter.length }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. Zusatzformular zur Selbstauskunft (XFA, F050001SKV) — je Objekt ein PDF

   Die Eingabefelder des Vordrucks sind NICHT an PMSDATA gebunden: sie heißen
   alle `Zelle2` und liegen positionsweise in Containern (TB_Adresse,
   TB_Nutzung …). Befüllt wird deshalb über Container + Position, nicht über
   Feldnamen — siehe server/pdf/xfaBefuellung.js#setzeContainerZellen.

   Container laut Vordruck (Beschriftungen aus dem XFA-template):
     TB_Adresse    1 Zeile   Adresse
     TB_Eigentümer 1 Zeile   Eigentümeranteil
     TB_Nutzung    4 Zeilen  Immobilienobjektart · Art der baulichen Anlage ·
                             Nutzungsart · Jahresnettokaltmiete
     TB_Fläche     6 Zeilen  Gesamtfläche · davon Wohnfläche · davon Gewerbefläche ·
                             Baujahr · Jahr der letzten Sanierung · Art der Sanierung
     TB_Werte      3 Zeilen  Verkehrswert (Kunde) · Verkehrswert (Bank)* · Beleihungswert*
     TB_Finanz     9 Zeilen  Kreditnehmer · Mittelgeber · Anteil % · (Rest)Valuta per ·
                             Zins p.a. % · Tilgungsart · Kapitaldienst p.a. TEUR ·
                             Zinsbindungsende · Fälligkeitsdatum
     TB_Lage       2 Zeilen  Mikrolage* · Makrolage*
   (* = „Angabe durch Berater" — bleibt leer.)
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{objekte: object[], luecken: string[], anzahl: object}}
 */
export function zusatzformulare(daten, quellen = sparkassenQuellen(daten)) {
  const luecken = [];
  const objekte = bestandsImmobilien(daten);
  if (!objekte.length) luecken.push('Keine Bestandsimmobilie erfasst');
  const nehmer = kreditnehmer(daten);

  const satz = objekte.map((objekt) => {
    const erstes = darlehenZuObjekt(quellen, objekt)[0] ?? {};
    const miete = Number(objekt.mieteinnahmen) || 0;
    const anschrift = objektAnschrift(objekt);
    if (!anschrift) luecken.push('Objektanschrift fehlt');
    if (!objekt.baujahr) luecken.push(`${anschrift || 'Objekt'}: Baujahr fehlt`);

    const restschuld = Number(ausFeldern(erstes, ['restschuldAktuell', 'restschuld'])) || 0;
    const rate = Number(erstes?.rate) || 0;
    const marktwert = betrag(objekt.marktwert);

    return {
      titel: anschrift || 'Objekt',
      zellen: {
        TB_Adresse: [anschrift],
        TB_Eigentümer: [objektEigentuemer(daten, objekt)],
        TB_Nutzung: [
          txt(ausFeldern(objekt, ['objektart', 'art', 'typBezeichnung'])),
          '',
          miete > 0 ? 'vermietet' : 'eigengenutzt',
          miete > 0 ? String(Math.round(miete * 12 * 100) / 100).replace('.', ',') : ''
        ],
        TB_Fläche: [
          txt(objekt.grundflaeche),
          txt(objekt.wohnflaeche),
          '',
          txt(objekt.baujahr),
          txt(ausFeldern(objekt, ['sanierungJahr', 'letzteSanierung', 'modernisierungJahr'])),
          txt(ausFeldern(objekt, ['sanierungArt', 'modernisierungArt']))
        ],
        // Verkehrswert (Bank) und Beleihungswert füllt laut Vordruck der Berater.
        TB_Werte: [marktwert === '' ? '' : String(marktwert).replace('.', ',')],
        TB_Finanz: [
          nehmer,
          institutKlartext(ausFeldern(erstes, ['geber', 'glaeubiger', 'bank', 'institut'])),
          '',
          restschuld ? `${String(betrag(restschuld)).replace('.', ',')} EUR per ${heute()}` : '',
          prozent(ausFeldern(erstes, ['sollzins', 'zins'])),
          txt(ausFeldern(erstes, ['tilgungsart'])),
          // Kapitaldienst p.a. in TEUR: Monatsrate ×12, dann /1000.
          rate ? String(teur(rate * 12)).replace('.', ',') : '',
          datumDe(ausFeldern(erstes, ['zinsbindungBis', 'sollzinsbindung'])),
          datumDe(ausFeldern(erstes, ['laufzeitende', 'ende']))
        ]
        // TB_Lage bleibt leer: Mikro-/Makrolage sind Beraterangaben.
      }
    };
  });

  return {
    objekte: satz,
    luecken: [...new Set(luecken)],
    anzahl: { objekte: satz.length }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Übersicht für die Oberfläche
   ═══════════════════════════════════════════════════════════════════════════ */

/** Kennungen der Anlagen — dieselben Werte nimmt die API-Route entgegen. */
export const ANLAGEN = [
  {
    schluessel: 'mietaufstellung',
    titel: 'Mietaufstellung',
    vorlage: 'mietaufstellung-sparkassen.xlsx',
    endung: 'xlsx'
  },
  {
    schluessel: 'vermoegensaufstellung',
    titel: 'Vermögensaufstellung',
    vorlage: 'vermoegensaufstellung-sparkassen.xlsx',
    endung: 'xlsx'
  },
  {
    schluessel: 'bankenspiegel',
    titel: 'Bankenspiegel',
    vorlage: 'bankenspiegel-sparkassen.xlsx',
    endung: 'xlsx'
  },
  {
    schluessel: 'zusatzformular',
    titel: 'Zusatzformular zur Selbstauskunft',
    vorlage: 'zusatzformular-selbstauskunft-sparkassen.pdf',
    endung: 'pdf'
  }
];

/**
 * Alle Anlagen in einem Rechengang — für die Vorschau im Prüfungen-Tab.
 * EINE Lesestelle, damit Vorschau und erzeugte Datei nicht auseinanderlaufen.
 *
 * @param {object} daten applicantData inkl. proAnalyse
 */
export function anlagenUebersicht(daten) {
  const quellen = sparkassenQuellen(daten);
  const miete = mietaufstellung(daten);
  const vermoegen = vermoegensaufstellung(daten, quellen);
  const banken = bankenspiegel(daten, quellen);
  const zusatz = zusatzformulare(daten, quellen);

  return {
    mietaufstellung: miete,
    vermoegensaufstellung: vermoegen,
    bankenspiegel: banken,
    zusatzformular: zusatz,
    luecken: [
      ...new Set([...miete.luecken, ...vermoegen.luecken, ...banken.luecken, ...zusatz.luecken])
    ]
  };
}
