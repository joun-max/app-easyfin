// ─────────────────────────────────────────────────────────────────────────────
// lebensphasen · DATENQUELLE — Akte (applicationData) → `fall` des Rechenkerns.
//
// EINZIGE Stelle, die aus der Pro-Akte liest. lebensphasenRechnen.js bleibt
// dadurch importfrei und in scripts/lebensphasenAssertions.mjs testbar; die UI
// (LebensphasenPlanung.jsx) enthält keine Feldpfade.
//
// GRUNDREGEL (Dauerregel „Akten maximal vollständig befüllen"): es wird NICHTS
// geraten. Jeder Wert kommt aus einem belegten Feld ODER er bleibt leer und
// erscheint in `luecken` — der Rechenkern rechnet ihn dann als 0,00 € und der
// Gutachten-Entwurf weist ihn als offenen Punkt aus.
//
// ── BELEGTE QUELLEN ─────────────────────────────────────────────────────────
//   Einkommen je AT   <atBasis>.financialData.monthlyIncome über nettoMonat()
//                     (Selbständigen-Jahreswert-Falle: nettoMonat teilt ÷ 12)
//   Renten je AT      proAnalyse.einkommen.<at>.rente {beginn, gesetzlich,
//                     privat, sonstiges}  (RenteneintrittBlock.jsx)
//                     ohne `beginn`: renteBeginnAbleiten(dob), §§ 35, 235 SGB VI
//   Kinder            kinderVollListe(childCapture.children, kinderZusatz)
//                     Kindergeldbetrag je Kind aus calcKindergeldHaushalt()
//   Bestandsobjekte   leseBilanzDaten(daten).immobilien (typ 'bestand')
//   Finanzierungsobj. financeObject.immobilie.*
//   Objektdarlehen    leseBilanzDaten(daten).vereint.immoDarlehen — Pro-Erfassung
//                     + Klassik-Darlehen der Bestandsobjekte und des
//                     Finanzierungsobjekts, Dubletten zusammengeführt (dieselbe
//                     Liste wie die Vermögensbilanz; Martin 01.10.2026, Fall
//                     102398: 15 Klassik-Darlehen, 0 Pro → Kapitaldienst 0).
//                     Klassik-Termine: zinsbindungBis/laufzeitende (echte
//                     Endtermine), Rate = monthlyRate, sonst analysiereDarlehen().
//   Verbindlichkeiten leseBilanzDaten(daten).vereint.verbindlichkeiten
//                     (Verbraucherkredite — disjunkt zu den Objektdarlehen,
//                     wie in der Bilanz: verbRaten = Verbraucher + Immo-Raten)
//   Fahrzeuge         proAnalyse.fahrzeuge (nur ANZAHL — Pro führt keine
//                     monatlichen Kfz-Kosten, die Vertriebseingabe wird im
//                     Modul erfasst)
//   Unterhalt         leseBilanzDaten(daten).vereint.unterhaltsverpflichtungen
//                     (Pro + Klassik); Ende = „Befristet bis", sonst die
//                     reguläre Frist aus bilanz-vollausbau/unterhaltFrist.js
//                     (Martin 30.09.2026). Ohne Frist: unbefristet + Lücke.
//   Nebenbeschäftig.  leseBilanzDaten(daten).vereint.nebenbeschaeftigungen
//                     (einkommenListen.js + Klassik, dedupliziert); angesetzt
//                     NUR getNebenbeschAnrechenbar().betrag; Ende =
//                     befristungBis / endeAm / bis (falls erfasst).
//   Elterngeld        einkommenListen.elterngeldListe — NUR bankAnerkannt;
//                     Bezug bezugVon–bezugBis (ohne Ende: bezugVon + monate),
//                     sonst nicht angesetzt + Lücke (Martin 01.10.2026).
//   Das Erwerbseinkommen (monthlyIncome) enthält beides NICHT — EP2 führt
//   Nebeneinkünfte/Elterngeld getrennt; keine Doppelzählung.
//
// ── MANUELLE ERGÄNZUNGEN (proAnalyse.lebensphasen) ──────────────────────────
//   beantragung, kfzAnzahl, kfzKosten, versicherungHaushalt,
//   versicherungFinanzierung, versicherungBestand,
//   geplanteDarlehen[] { id, label, nominal, sollzins, tilgungProzent, beginn,
//                        tilgungsbeginn, zinsbindungEnde, laufzeitEnde }
//   ereignisse[]       { id, typ, person, von, bis, faktorProzent, betrag,
//                        darlehenId, notiz }
// Alle Schreibzugriffe laufen als LEAF-WRITES über die `aendere`-Prop der
// Pro-Akte (Pfad + Wert), niemals als Objekt-Umbau.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { leseBilanzDaten } from '../bilanz-vollausbau/bilanzDatenquelle';
import {
  renteVereint,
  calcKindergeldHaushalt,
  EK,
  getNebenbeschAnrechenbar,
  nettoMonat,
  renteBeginnAbleiten
} from '../einkommen-kalkulatoren/einkommenRechnen';
import { unterhaltFrist } from '../bilanz-vollausbau/unterhaltFrist';
import { FINANZIERUNGSOBJEKT_ID } from '../bilanz-vollausbau/objektSicherheiten';
import { HERKUNFT_KLASSIK, HERKUNFT_PRO } from '../bilanz-vollausbau/klassikMatching';
import { rateMonatlich } from '../bilanz-vollausbau/bilanzRechnenVoll';
import { analysiereDarlehen } from '../../proAnalyseRechnen';
import { elterngeldListe } from '../einkommen-kalkulatoren/einkommenListen';
import { NEBENBESCH_TYPEN } from '../einkommen-kalkulatoren/nebenbeschTypen';
import {
  berechneLebensphasen,
  isoTag,
  plusMonate,
  plusTage,
  zahlOderNull
} from './lebensphasenRechnen';

const AT1_BASIS = 'households.0.applicants.firstApplicant';
const AT2_BASIS = 'households.0.applicants.secondApplicant';

/** Wurzel aller manuellen Ergänzungen dieses Moduls. */
export const LP_BASIS = 'proAnalyse.lebensphasen';

export const LP_PFAD = {
  beantragung: `${LP_BASIS}.beantragung`,
  kfzAnzahl: `${LP_BASIS}.kfzAnzahl`,
  kfzKosten: `${LP_BASIS}.kfzKosten`,
  versicherungHaushalt: `${LP_BASIS}.versicherungHaushalt`,
  versicherungFinanzierung: `${LP_BASIS}.versicherungFinanzierung`,
  versicherungBestand: `${LP_BASIS}.versicherungBestand`,
  geplanteDarlehen: `${LP_BASIS}.geplanteDarlehen`,
  ereignisse: `${LP_BASIS}.ereignisse`,
  bankRegelId: `${LP_BASIS}.bankRegelId`
};

const z = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};

const alsListe = (v) => (Array.isArray(v) ? v : []);

const text = (v) => String(v ?? '').trim();

/** Adresszeile eines Objekts (leer, wenn nichts erfasst ist). */
const adresse = (o) =>
  [
    text(o?.str) + (text(o?.nr) ? ` ${text(o.nr)}` : ''),
    [text(o?.plz), text(o?.ort)].filter(Boolean).join(' ')
  ]
    .filter(Boolean)
    .join(', ');

/**
 * Monatsrate eines Objektdarlehens: die erfasste Rate (Pro `rate`, Klassik
 * monthlyRate) hat Vorrang. Fehlt sie, rechnet analysiereDarlehen() sie aus
 * Betrag, Sollzins und Laufzeit — bei Klassik-Darlehen („Ersatzdarlehen ab
 * heute", abHeuteGerechnet) auf die AKTUELLE Restschuld und die Restlaufzeit
 * (identisch zu zinsAnalyse.normalisiereKlassikDarlehen), sonst würde der
 * Ursprungsbetrag auf die Restlaufzeit verteilt. Ohne rechenbare Rate: null
 * (der Rechenkern fällt dann auf die Zinsrate zurück, Lücke wird gemeldet).
 */
export function objektDarlehenRate(d) {
  const erfasst = zahlOderNull(d?.rate);
  if (erfasst !== null && erfasst > 0) return { rate: erfasst, quelle: 'erfasst' };
  const basis = d?.abHeuteGerechnet
    ? { ...d, darlehensbetrag: z(d?.restschuldAktuell) || z(d?.darlehensbetrag) }
    : d;
  const a = analysiereDarlehen(basis);
  if (a?.ok && z(a.rate) > 0) return { rate: Math.round(a.rate * 100) / 100, quelle: 'berechnet' };

  return { rate: null, quelle: 'fehlt' };
}

/**
 * Ein Objektdarlehen der Vermögensbilanz (Pro ODER Klassik) → Darlehen des
 * Rechenkerns. Zinsbindungs- und Laufzeitende: das erfasste DATUM hat Vorrang
 * (Pro `bindEnd`, Klassik `zinsbindungBis` = interestRateFixedUntil bzw.
 * `laufzeitende` = endOfTerm), sonst Zinsbindungsbeginn + Jahre × 12
 * (identische Vorrangregel wie darlehenLive() in DarlehenEditor.jsx).
 * Darlehen am Finanzierungsobjekt (immoId FINANZIERUNGSOBJEKT_ID) gehören in
 * den Topf „finanzierung" — sie werden mit dessen Kaltmiete genettet.
 */
function objektDarlehen(d, index, objektIdProImmoId, luecken) {
  const klassik = d?.herkunft === HERKUNFT_KLASSIK;
  const marke =
    (text(d?.geber) || text(d?.art) || `Objektdarlehen ${index + 1}`) +
    (klassik ? ' (Bestandserfassung)' : '');
  const bindStart = isoTag(d?.bindStart);
  const bindJahre = z(d?.zinsbindungJahre);
  const laufJahre = z(d?.laufzeitJahre);
  const restschuld = zahlOderNull(d?.restschuldAktuell) ?? zahlOderNull(d?.restschuldImportiert);
  if (restschuld === null && z(d?.darlehensbetrag) > 0) {
    luecken.push(
      `${marke}: keine aktuelle Restschuld erfasst — gerechnet wird mit dem Darlehensbetrag ` +
        `${z(d.darlehensbetrag).toLocaleString('de-DE')} €. Die Restschuld wirkt direkt auf den ` +
        'Anschluss-Stresstest.'
    );
  }
  const r = objektDarlehenRate(d);
  if (r.quelle === 'berechnet') {
    luecken.push(
      `${marke}: keine Monatsrate erfasst — gerechnet wird mit der Annuität ` +
        `${r.rate.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € ` +
        'aus Restschuld, Sollzins und Laufzeit.'
    );
  } else if (r.quelle === 'fehlt' && (restschuld ?? z(d?.darlehensbetrag)) > 0) {
    luecken.push(
      `${marke}: keine Monatsrate erfasst und aus Sollzins/Laufzeit nicht berechenbar — ` +
        'die Rechnung setzt nur die Zinsrate an.'
    );
  }
  const immoId = text(d?.immoId);
  const istFo = immoId === FINANZIERUNGSOBJEKT_ID;

  return {
    id: text(d?.id) || `objdarl-${index}`,
    label: marke,
    neu: false,
    herkunft: klassik ? HERKUNFT_KLASSIK : HERKUNFT_PRO,
    nominal: z(d?.darlehensbetrag),
    sollzins: z(d?.sollzins),
    rate: r.rate,
    restschuldStart: restschuld ?? z(d?.darlehensbetrag),
    zinsbindungEnde:
      isoTag(d?.bindEnd) ||
      isoTag(d?.zinsbindungBis) ||
      (bindStart && bindJahre > 0 ? plusMonate(bindStart, bindJahre * 12) : ''),
    laufzeitEnde:
      isoTag(d?.laufzeitende) ||
      (bindStart && laufJahre > 0 ? plusMonate(bindStart, laufJahre * 12) : ''),
    topf: istFo ? 'finanzierung' : (objektIdProImmoId.get(immoId) ?? null),
    objektId: istFo ? 'fin' : immoId || null
  };
}

/**
 * Eine Verbindlichkeit (Ratenkredit, Leasing, Privatkredit …) → Darlehen.
 * Verbindlichkeiten sind KEINEM Objekt zugeordnet (topf null) und nehmen daher
 * nicht am Objektnetting teil — sie belasten den Haushalt in voller Höhe.
 * Pro führt in der Verbindlichkeit KEINE Zins- und Zinsbindungsfelder
 * (felderBilanzVoll.js: „Pro führt KEINE Zins-…felder in der Verbindlichkeit").
 * Deshalb wird hier NICHTS geschätzt: ohne Sollzins gibt es keinen
 * Restschuldverlauf, die Rate läuft bis zum erfassten Laufzeitende.
 */
function verbindlichkeitAlsDarlehen(v, index) {
  const marke = text(v?.glaeubiger) || `Verbindlichkeit ${index + 1}`;

  return {
    id: text(v?.id) || `verb-${index}`,
    label: marke,
    neu: false,
    nominal: z(v?.darlehensbetrag),
    sollzins: z(v?.sollzins),
    // Intervall normalisieren wie die Bilanz (quartalsweise ÷ 3, jährlich ÷ 12).
    rate: zahlOderNull(v?.rate) === null ? null : rateMonatlich(v.rate, v?.intervall),
    restschuldStart: zahlOderNull(v?.restschuld) ?? z(v?.darlehensbetrag),
    zinsbindungEnde: '',
    laufzeitEnde: isoTag(v?.laufzeitende),
    topf: null,
    objektId: null
  };
}

/** Ein manuell erfasstes geplantes Darlehen → Darlehen (neu:true). */
function geplantesDarlehen(g, index) {
  return {
    id: text(g?.id) || `geplant-${index}`,
    label: text(g?.label) || `Geplantes Darlehen ${index + 1}`,
    neu: true,
    nominal: z(g?.nominal),
    sollzins: z(g?.sollzins),
    tilgungProzent: z(g?.tilgungProzent),
    rate: zahlOderNull(g?.rate),
    beginn: isoTag(g?.beginn),
    tilgungsbeginn: isoTag(g?.tilgungsbeginn) || isoTag(g?.beginn),
    zinsbindungEnde: isoTag(g?.zinsbindungEnde),
    laufzeitEnde: isoTag(g?.laufzeitEnde),
    topf: 'finanzierung',
    objektId: 'fin'
  };
}

/**
 * Normalisierter Fall für berechneLebensphasen().
 *
 * @param {object} daten applicationData der Pro-Akte
 * @param {{bankLogikName?:string, bankLogikStand?:string}} [kontext]
 * @returns {object} fall + `luecken` (Datenlücken für die Warnungsliste)
 */
export function baueLebensphasenFall(daten, kontext = {}) {
  const luecken = [];
  const quellen = [];
  const heute = isoTag(new Date());
  const lp = liesPfad(daten, LP_BASIS) ?? {};
  const beantragung = isoTag(lp.beantragung) || heute;

  /* ── Antragsteller ────────────────────────────────────────────────────── */
  const at2Vorhanden = !!liesPfad(daten, `${AT2_BASIS}.personData`);
  const person = (basis, schluessel, fallbackName) => {
    const beschaeftEnum = liesPfad(daten, `${basis}.financialData.occupation.@type`);
    const netto = nettoMonat(
      liesPfad(daten, `${basis}.financialData.monthlyIncome`),
      beschaeftEnum
    );
    const name =
      [
        liesPfad(daten, `${basis}.personData.person.firstName`),
        liesPfad(daten, `${basis}.personData.person.lastName`)
      ]
        .filter(Boolean)
        .join(' ') || fallbackName;
    const rente = renteVereint(daten, schluessel);
    const geburtsdatum = liesPfad(daten, `${basis}.personData.dob`);
    const abgeleitet = renteBeginnAbleiten(geburtsdatum);
    const renteBeginn = isoTag(rente.beginn) || (rente.manuell ? '' : abgeleitet);

    if (!(netto > 0)) {
      luecken.push(`${name}: kein monatliches Nettoeinkommen erfasst.`);
    }
    if (!renteBeginn) {
      luecken.push(
        `${name}: kein Rentenbeginn — weder erfasst noch aus dem Geburtsdatum ableitbar. ` +
          'Der Renteneintritt kann nicht als Stützstelle geprüft werden.'
      );
    } else if (!(z(rente.gesetzlich) > 0)) {
      luecken.push(
        `${name}: Rentenbeginn ${renteBeginn}, aber keine gesetzliche Rente erfasst — die Phasen ` +
          'ab Renteneintritt rechnen mit 0,00 € Renteneinkommen (Renteninformation der DRV nachreichen).'
      );
    }

    return {
      schluessel,
      name,
      geburtsdatum: isoTag(geburtsdatum),
      erwerbseinkommen: netto,
      renteBeginn,
      renteBeginnAbgeleitet: !isoTag(rente.beginn) && !!abgeleitet,
      renteGesetzlich: z(rente.gesetzlich),
      rentePrivat: z(rente.privat),
      renteSonstiges: z(rente.sonstiges)
    };
  };

  const personen = [person(AT1_BASIS, 'at1', 'Antragsteller 1')];
  if (at2Vorhanden) personen.push(person(AT2_BASIS, 'at2', '2. Antragsteller'));
  quellen.push(
    'Nettoeinkommen: Erfassung Antragsteller (monthlyIncome, bei Selbständigen Jahreswert ÷ 12)'
  );
  quellen.push('Renten: Block „Situation nach Renteneintritt" der Pro-Akte');

  /* ── Kinder ───────────────────────────────────────────────────────────── */
  const bilanz = leseBilanzDaten(daten);
  const kgBeschaeft = liesPfad(daten, `${EK}.kindergeld.beschaeftigung`);
  // Beamten-Gate wie in Haushaltsrechnung und Bilanz (Martin 04.08.): steckt der
  // Familienzuschlag in den Bezügen, zählt er hier NICHT zusätzlich als Einnahme.
  const kg = calcKindergeldHaushalt(bilanz.kinder, kgBeschaeft, {
    inBezuegenEnthalten: liesPfad(daten, `${EK}.kindergeld.inBezuegenEnthalten`) === true
  });
  // calcKindergeldHaushalt() spreizt das Kind in seine Detailzeile
  // (`detail.push({ ...k, rang, betrag, … })`) — der Index aus kinderVollListe
  // bleibt damit erhalten und ist der eindeutige Schlüssel (Namen können doppelt
  // vorkommen oder fehlen).
  const betragProKind = new Map();
  alsListe(kg.detail).forEach((d) => {
    betragProKind.set(String(d?.index), z(d?.betrag));
  });
  const kinder = alsListe(bilanz.kinder).map((k, i) => {
    if (!k?.geb) {
      luecken.push(
        `${k?.name || `Kind ${i + 1}`}: kein Geburtsdatum — Kindergeld-Ende und Auszug lassen sich ` +
          'nicht datieren, das Kind zählt dauerhaft im Existenzminimum.'
      );
    }

    return {
      name: k?.name || `Kind ${i + 1}`,
      geb: isoTag(k?.geb),
      kindergeld: !!k?.kindergeld,
      betrag: betragProKind.get(String(k?.index ?? i)) ?? 0,
      imHaushalt: k?.wohnhaft !== false
    };
  });
  if (kinder.length) quellen.push('Kinder + Kindergeld: gemeinsame Kinderliste der Akte');

  /* ── Objekte: Finanzierungsobjekt + Bestandsportfolio ─────────────────── */
  const finKaltmiete = z(
    liesPfad(
      daten,
      'financeObject.immobilie.typ.building.use.reside.typeOfUse.rentalIncomeNetColdMonthly'
    )
  );
  const finAdresse =
    [
      [
        text(liesPfad(daten, 'financeObject.immobilie.address.street')),
        text(liesPfad(daten, 'financeObject.immobilie.address.houseNo'))
      ]
        .filter(Boolean)
        .join(' '),
      [
        text(liesPfad(daten, 'financeObject.immobilie.address.plz')),
        text(liesPfad(daten, 'financeObject.immobilie.address.ort'))
      ]
        .filter(Boolean)
        .join(' ')
    ]
      .filter(Boolean)
      .join(', ') || 'Finanzierungsobjekt';

  const objekte = [
    {
      id: 'fin',
      label: `Finanzierungsobjekt${finAdresse === 'Finanzierungsobjekt' ? '' : ` ${finAdresse}`}`,
      topf: 'finanzierung',
      kaltmiete: finKaltmiete,
      versicherungsrate: z(lp.versicherungFinanzierung)
    }
  ];

  const bestandsObjekte = alsListe(bilanz.immobilien).filter((o) => o?.typ !== 'wunsch');
  bestandsObjekte.forEach((o, i) => {
    objekte.push({
      id: text(o?.id) || `bestand-${i}`,
      label: adresse(o) || `Bestandsobjekt ${i + 1}`,
      topf: 'bestand',
      kaltmiete: z(o?.mieteinnahmen),
      // Die objektbezogene Versicherungsrate liegt nur EINMAL für das gesamte
      // Bestandsportfolio vor — das Netting aggregiert den Topf ohnehin, daher
      // trägt sie das erste Bestandsobjekt.
      versicherungsrate: i === 0 ? z(lp.versicherungBestand) : 0
    });
  });
  if (bestandsObjekte.length) {
    quellen.push('Bestandsobjekte + Kaltmieten: Bestandserfassung, in der Analyse übersteuerbar');
  }

  const objektIdProImmoId = new Map(objekte.map((o) => [o.id, o.topf]));

  /* ── Darlehen ─────────────────────────────────────────────────────────── */
  const darlehen = [];
  // VEREINTE Liste (Pro + Klassik, Dubletten zusammengeführt) — dieselbe
  // Grundgesamtheit wie Verbindlichkeiten/Kreditraten der Vermögensbilanz.
  const objektDarlehenListe = alsListe(bilanz.vereint?.immoDarlehen);
  objektDarlehenListe.forEach((d, i) => {
    darlehen.push(objektDarlehen(d, i, objektIdProImmoId, luecken));
  });
  if (objektDarlehenListe.length) {
    const anzahlKlassik = objektDarlehenListe.filter((d) => d?.herkunft === HERKUNFT_KLASSIK)
      .length;
    const anzahlPro = objektDarlehenListe.length - anzahlKlassik;
    quellen.push(
      `Objektdarlehen: Vermögensbilanz — ${anzahlPro} aus der Pro-Erfassung, ${anzahlKlassik} aus ` +
        'der Bestandserfassung (Klassik); doppelt erfasste Darlehen sind zusammengeführt. ' +
        'Zinsbindungs- und Laufzeitende der Klassik-Darlehen = erfasste Endtermine.'
    );
  }
  const foBestand = darlehen.filter((d) => d.topf === 'finanzierung' && !d.neu);
  if (foBestand.length && alsListe(lp.geplanteDarlehen).length) {
    luecken.push(
      `${foBestand.length} bestehende(s) Darlehen am Finanzierungsobjekt und ein geplantes ` +
        'Darlehen erfasst — löst das geplante Darlehen das Bestandsdarlehen ab (Anschluss-' +
        'finanzierung/Umschuldung), bitte dessen Laufzeitende in der Vermögensbilanz auf den ' +
        'Ablösetermin setzen, sonst zählen ab Auszahlung beide Raten.'
    );
  }

  let abgeloest = 0;
  alsListe(bilanz.vereint?.verbindlichkeiten).forEach((v, i) => {
    // Mit der Finanzierung abgelöste Verbindlichkeiten belasten die künftigen
    // Phasen nicht mehr (identische Regel wie in der Haushaltsrechnung —
    // bilanzRechnenVoll wertet true/'true'; 'ja' bleibt als Altwert erkannt).
    if (v?.abloesen === true || v?.abloesen === 'true' || v?.abloesen === 'ja') {
      abgeloest += 1;

      return;
    }
    if (!(z(v?.rate) > 0)) return; // ohne Rate keine Belastung
    darlehen.push(verbindlichkeitAlsDarlehen(v, i));
    if (!isoTag(v?.laufzeitende)) {
      luecken.push(
        `${text(v?.glaeubiger) || `Verbindlichkeit ${i + 1}`}: kein Laufzeitende erfasst — die Rate ` +
          'läuft in der Rechnung über den gesamten Horizont weiter.'
      );
    }
  });
  if (abgeloest > 0) {
    quellen.push(
      `${abgeloest} mit der Finanzierung abgelöste Verbindlichkeit(en) sind ab dem ` +
        'Beantragungszeitpunkt nicht mehr enthalten.'
    );
  }

  const geplante = alsListe(lp.geplanteDarlehen);
  geplante.forEach((g, i) => {
    const d = geplantesDarlehen(g, i);
    if (!(d.nominal > 0)) return;
    if (!d.beginn) {
      luecken.push(`${d.label}: kein Auszahlungsdatum — das Darlehen wird nicht mitgerechnet.`);

      return;
    }
    darlehen.push(d);
  });
  if (geplante.length) quellen.push('Geplantes Darlehen: manuelle Erfassung in diesem Modul');
  else {
    luecken.push(
      'Kein geplantes Darlehen erfasst — die Lebensphasen zeigen nur die Bestandsbelastung. ' +
        'Das Neugeschäft unten mit Nominal, Sollzins, Tilgung, Tilgungsbeginn und Zinsbindungsende erfassen.'
    );
  }

  /* ── Unterhaltsverpflichtungen (zeitabhängig) ─────────────────────────── */
  // Martin 30.09.2026: „beim Unterhalt immer die reguläre Frist berechnen …,
  // ist für die Lebensphasenplanung wichtig". Die Zahlung belastet jede Phase
  // bis einschließlich der effektiven Frist (erfasstes „Befristet bis", sonst
  // berechnet) und entfällt danach. Ohne Frist läuft sie durch (Lücke).
  const unterhalt = [];
  alsListe(bilanz.vereint?.unterhaltsverpflichtungen).forEach((u, i) => {
    const betrag = z(u?.betrag);
    if (!(betrag > 0)) return;
    const frist = unterhaltFrist(u, { kinder: bilanz.kinder, heute });
    const label = text(u?.empfaenger) || frist.artLabel || `Unterhalt ${i + 1}`;
    unterhalt.push({
      id: text(u?.id) || `unterhalt-${i}`,
      label,
      art: frist.art,
      betrag,
      bis: frist.effektiv,
      bisQuelle: frist.quelle,
      grundlage: frist.grundlage,
      volljaehrig: frist.volljaehrig
    });
    if (frist.luecke) luecken.push(`${label}: ${frist.luecke}`);
  });
  if (unterhalt.length) {
    quellen.push(
      'Unterhalt: Ausgabenseite der Vermögensbilanz — Ende laut „Befristet bis", sonst ' +
        'reguläre Frist (Kindesunterhalt bis zum 25., Betreuungsunterhalt bis zum 3. Geburtstag; ' +
        'Planannahmen)'
    );
  }

  /* ── Befristete Einkommen: Elterngeld + Nebenbeschäftigungen ──────────── */
  // Martin 01.10.2026: beides gehört in die Lebensphasen — Elterngeld nur
  // bankanerkannt und nur im Bezugszeitraum, Nebenbeschäftigungen nur mit dem
  // bankanrechenbaren Betrag (dieselbe Regel wie Bilanz/Einkommensbereich).
  const atName = (at) => personen.find((p) => p.schluessel === at)?.name ?? '';
  const manuell = alsListe(lp.ereignisse);
  const elterngeld = [];
  let egNichtAnerkannt = 0;
  elterngeldListe(daten).forEach((e, i) => {
    if (!(z(e?.betrag) > 0)) return;
    const name = text(e?.bezieherName) || atName(e?.bezieher) || `Elterngeld ${i + 1}`;
    if (e?.bankAnerkannt !== true) {
      egNichtAnerkannt += 1;

      return;
    }
    const von = isoTag(e?.bezugVon);
    const monate = z(e?.monate);
    const bisErfasst = isoTag(e?.bezugBis);
    const bis = bisErfasst || (von && monate > 0 ? plusTage(plusMonate(von, monate), -1) : '');
    if (!bis) {
      luecken.push(
        `${name}: Elterngeld ohne Bezugsende (weder „Bezug bis" noch Beginn + Monate) — ` +
          'es wird in der Lebensphasenplanung NICHT angesetzt.'
      );

      return;
    }
    elterngeld.push({
      id: text(e?.id) || `eg-${i}`,
      label: name,
      person: text(e?.bezieher) || null,
      betrag: z(e.betrag),
      von,
      bis,
      bisAbgeleitet: !bisErfasst,
      rueckkehrGeplant: e?.rueckkehrGeplant === true || e?.rueckkehrGeplant === 'true',
      rueckkehrDatum: isoTag(e?.rueckkehrDatum)
    });
    // Läuft das Erwerbseinkommen des Beziehers im Bezug ungekürzt weiter?
    const at = text(e?.bezieher);
    const elternzeit = manuell.some(
      (m) => m?.typ === 'elternzeit' && (!m.person || m.person === at || m.person === 'haushalt')
    );
    if ((at === 'at1' || at === 'at2') && !elternzeit) {
      luecken.push(
        `${name}: im Elterngeld-Bezug läuft das Erwerbseinkommen ungekürzt weiter — entfällt ` +
          'es während der Elternzeit, unten das Ereignis „Elternzeit" erfassen.'
      );
    }
  });
  if (elterngeld.length) {
    quellen.push(
      'Elterngeld: Einkommensbereich, nur „von der Bank anerkannt" — befristet auf den ' +
        'Bezugszeitraum'
    );
  }
  if (egNichtAnerkannt > 0) {
    quellen.push(
      `${egNichtAnerkannt} Elterngeld-Eintrag/-Einträge ohne Bankanerkennung — nicht angesetzt.`
    );
  }

  const nebenbeschaeftigungen = [];
  alsListe(bilanz.vereint?.nebenbeschaeftigungen).forEach((n, i) => {
    const a = getNebenbeschAnrechenbar(n);
    if (!(a.brutto > 0) && !(a.betrag > 0)) return;
    const art =
      NEBENBESCH_TYPEN[n?.typ]?.label ||
      (n?.herkunft === HERKUNFT_KLASSIK ? 'Bestandserfassung' : '') ||
      text(n?.art);
    const taetigkeit = text(n?.bezeichnung) || text(n?.taetigkeit) || text(n?.arbeitgeber);
    const wer = n?.at === 'at1' || n?.at === 'at2' ? atName(n.at) : '';
    // Befristung: Katalog „Befristung bis" (nur bei unbefristet = nein),
    // Werkvertrag „Vertragsende", Kurzerfassung „bis".
    const bis =
      (n?.unbefristet === 'nein' ? isoTag(n?.befristungBis) : '') ||
      isoTag(n?.endeAm) ||
      isoTag(n?.bis);
    nebenbeschaeftigungen.push({
      id: text(n?.id) || `nb-${i}`,
      label: [taetigkeit || art || `Nebenbeschäftigung ${i + 1}`, wer].filter(Boolean).join(' · '),
      person: text(n?.at) || null,
      brutto: z(a.brutto),
      betrag: z(a.betrag),
      von: isoTag(n?.beginnAm ?? n?.seit),
      bis,
      hinweis: a.betrag < a.brutto ? `bankanrechenbar ${Math.round(a.faktor * 100)} % — ${a.hinweis}` : a.hinweis
    });
  });
  if (nebenbeschaeftigungen.length) {
    quellen.push(
      'Nebenbeschäftigungen: Einkommensbereich/Vermögensbilanz (+ Bestandserfassung) — ' +
        'angesetzt nur der bankanrechenbare Betrag'
    );
  }

  /* ── Kfz, Versicherung, Existenzminimum-Basis ─────────────────────────── */
  const fahrzeugAnzahl = alsListe(bilanz.fahrzeuge).length;
  const kfzAnzahl = zahlOderNull(lp.kfzAnzahl) ?? fahrzeugAnzahl;
  const kfzKosten = z(lp.kfzKosten);
  if (kfzAnzahl > 0 && !(kfzKosten > 0)) {
    luecken.push(
      `${kfzAnzahl} Fahrzeug(e) erfasst, aber keine monatlichen Kfz-Kosten als Vertriebseingabe — ` +
        'gerechnet wird mit der Mindestpauschale der Prüflogik.'
    );
  }

  return {
    haushaltName:
      personen
        .map((p) => p.name)
        .filter(Boolean)
        .join(' und ') || 'Haushalt',
    beantragung,
    heute,
    erwachsene: at2Vorhanden ? 2 : 1,
    personen,
    kinder,
    objekte,
    darlehen,
    kfzAnzahl,
    kfzKosten,
    versicherungsrate: z(lp.versicherungHaushalt),
    unterhalt,
    elterngeld,
    nebenbeschaeftigungen,
    manuelleEreignisse: alsListe(lp.ereignisse),
    fahrzeugAnzahl,
    bankLogikName: text(kontext.bankLogikName),
    bankLogikStand: text(kontext.bankLogikStand),
    quellen,
    luecken
  };
}

/**
 * Gewählte Prüflogik der Lebensphasenplanung. Gespeichert wird in der Akte NUR
 * die Regel-Id (proAnalyse.lebensphasen.bankRegelId, LP_PFAD.bankRegelId); die
 * Regel selbst (Stresszins, Mietanrechnung, Pauschalen …) liegt in den
 * Bank-Regeln (/api/antragsturbo/bank-regeln, Kriterium Lebensphasenplanung)
 * und wird von lebensphasenLogikenLaden() geliefert.
 *
 * @param {object} daten   applicationData
 * @param {Array}  logiken geladene Regeln [{regelId, bankName, stand, wert}]
 * @returns {{regelId,bankName,stand,wert}|null} null = Standard-Näherung
 */
export function gewaehlteLebensphasenLogik(daten, logiken) {
  const id = text(liesPfad(daten, LP_PFAD.bankRegelId));
  if (!id) return null;

  return alsListe(logiken).find((l) => String(l?.regelId ?? '') === id) ?? null;
}

/** Hat die Akte eine Prüflogik gewählt (unabhängig davon, ob sie ladbar ist)? */
export const lebensphasenRegelGewaehlt = (daten) => !!text(liesPfad(daten, LP_PFAD.bankRegelId));

/**
 * Anschluss-Kennzahlen aus der Lebensphasenplanung (Martin 01.10.2026) —
 * EINE Quelle für die Zeile „Anschluss (Stresszins …)" in der Tragfähigkeits-
 * tabelle des Einkommensbereichs und in der vollständigen Selbstauskunft.
 * Phase = erste Stützstelle „Ende Zinsbindung" (vereinte Darlehen, Pro +
 * Klassik). Rate = Kapitaldienst dieser Phase: das auslaufende Darlehen mit der
 * Anschlussrate nach der Bankregel (Standard: höherer Wert aus bisheriger Rate
 * und Stressrate auf die Restschuld), alle übrigen mit ihrer laufenden Rate.
 * Nenner/Quote = kdqNenner/kapitaldienstquote DERSELBEN Phase. Ohne
 * Zinsbindungsende: vorhanden=false (Anzeige „–", nicht 0 €).
 *
 * Bankregel (Martin 01.10.2026, „Bankregel nachziehen"): es gilt die in der
 * Lebensphasenplanung GEWÄHLTE Prüflogik (gewaehlteLebensphasenLogik) —
 * Stresszins, Ratenregel, Mietanrechnung, Pauschalen; die Standard-Näherung nur
 * als Rückfall. `regelNichtGeladen` meldet eine gewählte, aber (noch) nicht
 * verfügbare Regel.
 *
 * @param {object} daten
 * @param {{regelId?,bankName?,stand?,wert?}|null} [regel] gewählte Regel
 */
export function anschlussAusLebensphasen(daten, regel = null) {
  const wert = regel?.wert ?? null;
  const regelName = wert ? text(regel?.bankName) || 'Bankregel' : 'Standard';
  const ergebnis = berechneLebensphasen(
    baueLebensphasenFall(daten, {
      bankLogikName: wert ? regelName : '',
      bankLogikStand: wert ? text(regel?.stand) : ''
    }),
    wert
  );
  const phasen = alsListe(ergebnis.phasen);
  const phase = phasen.find((p) =>
    alsListe(p?.ereignisse).some((e) => e?.typ === 'zinsbindungEnde')
  );
  const stressZins = z(ergebnis.annahmen?.parameter?.anschlussStressZins);
  const basis = {
    stressZins,
    regelName,
    regelId: wert ? text(regel?.regelId) : '',
    regelNichtGeladen: !wert && lebensphasenRegelGewaehlt(daten)
  };
  if (!phase) {
    return { ...basis, vorhanden: false, rate: null, nenner: null, quote: null, tag: '', datumDe: '' };
  }

  return {
    ...basis,
    vorhanden: true,
    rate: phase.kapitaldienst,
    nenner: phase.kdqNenner,
    quote: phase.kapitaldienstquote,
    tag: phase.tag,
    datumDe: phase.datumDe,
    ereignis: phase.ereignis
  };
}

/** Beschriftung „Anschluss (Stresszins 9 % · Standard)" bzw. „… · Sparkasse". */
export function anschlussLabel(a) {
  const zins = (Number(a?.stressZins) || 0).toLocaleString('de-DE', { maximumFractionDigits: 2 });

  return `Anschluss (Stresszins ${zins} % · ${a?.regelName || 'Standard'})`;
}

export default baueLebensphasenFall;
