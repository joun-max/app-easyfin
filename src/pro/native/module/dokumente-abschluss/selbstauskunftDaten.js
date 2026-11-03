// ─────────────────────────────────────────────────────────────────────────────
// Datensammlung für Selbstauskunft-PDF, Einreichungsschreiben und
// Vermögensauskunft — Nativ-Port von generiereSelbstauskunftPDF's DOM-Lesern
// (easybaufi-workflow.html 11694–11929) auf applicantData.
//
// Wesentlicher Unterschied zum Original: Das Original liest die Antragsteller
// über document.getElementById('at1-…') aus dem DOM (und muss deshalb erst den
// Reiter rendern). Nativ lesen wir direkt aus applicantData — kein Re-Render,
// kein setTimeout, kein Popup-Blocker-Problem durch verbrauchte User-Geste.
//
// Haushaltsbildung folgt der EP2-Regel (globale Dauerregel „genau 2 AT = 1
// Haushalt"): households[n].applicants.firstApplicant/secondApplicant. Weitere
// Haushalte sind schlicht weitere Einträge im households-Array.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { computeHaushaltBilanz, vereinigeBestandsObjekte } from '../../proAnalyseRechnen';
import {
  KG_BEAMTER,
  KG_STANDARD,
  getNebenbeschAnrechenbar,
  nettoIstJahreswert,
  nettoMonat
} from '../einkommen-kalkulatoren/einkommenRechnen';
import {
  elterngeldListe,
  nebenbeschaeftigungenListe
} from '../einkommen-kalkulatoren/einkommenListen';
import { calcKindergeldHaushalt as kgHaushaltVoll } from '../haushalte-beteiligte/haushaltsModell';
import { pvEinnahmenAusDaten } from '../bilanz-vollausbau/bilanzDatenquelle';
import {
  ANREDE_OPTIONEN,
  AUSWEIS_OPTIONEN,
  BESCHAEFTIGUNG_OPTIONEN,
  FAMILIENSTAND_OPTIONEN,
  NATIONALITAET_OPTIONEN,
  PEP_OPTIONEN
} from '../../antragstellerFelder';

const P = 'proAnalyse';

/**
 * Kindergeld § 66 EStG / Beamten-Familienzuschlag § 40 BBesG.
 * EINE Quelle für alle Ansichten und Dokumente (Martins Auftrag 30.07.) — die
 * amtlichen Werte stehen in einkommen-kalkulatoren/einkommenRechnen.js
 * (259 € ab 01.01.2026). Vorher stand hier ein eigener Stand von 250 €, womit
 * die Selbstauskunft eine andere Summe auswies als die Bilanz.
 */
export { KG_BEAMTER, KG_STANDARD };

const labelVon = (optionen, wert) =>
  optionen.find((o) => String(o.wert) === String(wert))?.label ?? '';

const txt = (v) => (v === undefined || v === null || String(v).trim() === '' ? '' : String(v));

/** Datum ISO → TT.MM.JJJJ (leerer String bleibt leer). */
export function datumDe(iso) {
  const s = String(iso ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return txt(iso);
  const [j, m, t] = s.split('-');
  return `${t}.${m}.${j}`;
}

/**
 * Jahreswert-Erkennung und ÷12-Umrechnung laufen AUSSCHLIESSLICH über die
 * zentralen Helfer aus einkommen-kalkulatoren/einkommenRechnen.js — dort liegt
 * die einzige Artenliste (NETTO_JAHRESBASIS, versteht die EP2-Enums über
 * beschaeftSchluessel()). KEINE eigene Liste und kein eigenes ÷12 hier: jede
 * Abweichung wäre genau ein Faktor 12 in den Selbstauskunft-Dokumenten.
 */

/** true, wenn das Nettoeinkommen dieses AT als Jahreswert erfasst ist. */
export function atNettoIstJahreswert(daten, basis) {
  return nettoIstJahreswert(liesPfad(daten, `${basis}.financialData.occupation.@type`));
}

/** Monatliches Nettoeinkommen (Jahreswerte werden durch 12 geteilt). */
export function atNettoMonat(daten, basis) {
  return nettoMonat(
    liesPfad(daten, `${basis}.financialData.monthlyIncome`),
    liesPfad(daten, `${basis}.financialData.occupation.@type`)
  );
}

export function atName(daten, basis) {
  return [
    liesPfad(daten, `${basis}.personData.person.firstName`),
    liesPfad(daten, `${basis}.personData.person.lastName`)
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/** Ein AT gilt als vorhanden, sobald Name, Netto oder Beruf gefüllt sind. */
export function hatAt(daten, basis) {
  return !!(
    atName(daten, basis) ||
    liesPfad(daten, `${basis}.financialData.monthlyIncome`) ||
    liesPfad(daten, `${basis}.financialData.occupation.profession`)
  );
}

/** Zeilenpaare der Antragsteller-Tabelle — Reihenfolge wie Original (11720). */
export function atZeilen(daten, basis) {
  const g = (rest) => txt(liesPfad(daten, `${basis}.${rest}`));
  const netto = Number(liesPfad(daten, `${basis}.financialData.monthlyIncome`)) || 0;
  const jahres = atNettoIstJahreswert(daten, basis);
  const adresse = [
    [g('livingSituation.address.street'), g('livingSituation.address.houseNo')]
      .filter(Boolean)
      .join(' '),
    [g('livingSituation.address.plz'), g('livingSituation.address.ort')].filter(Boolean).join(' ')
  ]
    .filter(Boolean)
    .join(', ');
  const telefon = [g('contactInfo.telephone.phonePrefix'), g('contactInfo.telephone.phoneNumber')]
    .filter(Boolean)
    .join(' ');

  return [
    ['Anrede', labelVon(ANREDE_OPTIONEN, liesPfad(daten, `${basis}.personData.person.gender`))],
    ['Name', atName(daten, basis)],
    ['Telefon', telefon],
    ['E-Mail', g('contactInfo.email')],
    ['Geburtsdatum', datumDe(g('personData.dob'))],
    ['Geburtsort', g('personData.birthPlace')],
    ['Anschrift', adresse],
    ['Wohnhaft seit', datumDe(g('livingSituation.residenseSince'))],
    [
      'Familienstand',
      labelVon(FAMILIENSTAND_OPTIONEN, liesPfad(daten, `${basis}.personData.maritalStatus.@type`))
    ],
    [
      'Staatsangehörigkeit',
      labelVon(NATIONALITAET_OPTIONEN, liesPfad(daten, `${basis}.personData.nationality`))
    ],
    ['Steuer-ID', g('financialData.taxId')],
    ['PEP-Status', labelVon(PEP_OPTIONEN, liesPfad(daten, `${basis}.additionalInfo.pep`))],
    [
      'Art der Beschäftigung',
      labelVon(BESCHAEFTIGUNG_OPTIONEN, liesPfad(daten, `${basis}.financialData.occupation.@type`))
    ],
    [
      'Nettoeinkommen',
      netto
        ? jahres
          ? `${netto.toLocaleString('de-DE')} € p.a. (≈ ${Math.round(netto / 12).toLocaleString('de-DE')} € mtl.)`
          : `${netto.toLocaleString('de-DE')} €`
        : ''
    ],
    ['Beruf', g('financialData.occupation.profession')],
    // Klassik erfasst den Arbeitgeber unter employmentType.* (Mapping-Audit 18.08.2026).
    [
      'Arbeitgeber',
      g('financialData.occupation.employmentType.employer.name') ||
        g('financialData.occupation.employer.name')
    ],
    [
      'Ausweis',
      [
        labelVon(
          AUSWEIS_OPTIONEN,
          liesPfad(daten, `${basis}.additionalInfo.identificationData.idType.@type`)
        ),
        g('additionalInfo.identificationData.idNumber')
      ]
        .filter(Boolean)
        .join(' · ')
    ]
  ];
}

/** Alle Haushalte des Falls (EP2-Regel: je Haushalt max. 2 Antragsteller). */
export function haushalte(daten) {
  const hh = Array.isArray(daten?.households) ? daten.households : [];
  const liste = hh.length ? hh : [{}];
  return liste.map((_h, i) => {
    const basis = `households.${i}.applicants`;
    return {
      nr: i + 1,
      index: i,
      at1: `${basis}.firstApplicant`,
      at2: `${basis}.secondApplicant`,
      at2Vorhanden: hatAt(daten, `${basis}.secondApplicant`)
    };
  });
}

/**
 * Bilanz-Rohdaten je Haushalt (Nativ-Pendant zu getHaushalteBilanzData).
 * Vermögenspositionen liegen fallweit unter proAnalyse.* — dort ist der
 * Inhaber je Position vermerkt (Feld `inhaber`), eine haushaltsscharfe
 * Aufteilung ist derzeit nur für Haushalt 1 belegt; weitere Haushalte tragen
 * ausschließlich ihre Einkommen bei (Kennzeichnung `nurEinkommen`).
 */
export function haushalteBilanzDaten(daten) {
  const arr = (k) => liesPfad(daten, `${P}.${k}`) ?? [];
  const immobilien = vereinigeBestandsObjekte(
    liesPfad(daten, 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'),
    liesPfad(daten, `${P}.objektZusatz`)
  );

  return haushalte(daten).map((h) => {
    const ersterHaushalt = h.index === 0;
    const data = ersterHaushalt
      ? {
          bankKonten: arr('bankKonten'),
          bausparVertraege: arr('bausparVertraege'),
          lvVertraege: arr('lvVertraege'),
          depotVermoegen: arr('depotVermoegen'),
          sachwertVermoegen: arr('sachwertVermoegen'),
          fahrzeuge: arr('fahrzeuge'),
          beteiligungen: arr('beteiligungen'),
          immobilien,
          immoDarlehen: arr('immoDarlehen'),
          verbindlichkeiten: arr('verbindlichkeiten'),
          at1Netto: atNettoMonat(daten, h.at1),
          at2Netto: atNettoMonat(daten, h.at2)
        }
      : {
          at1Netto: atNettoMonat(daten, h.at1),
          at2Netto: atNettoMonat(daten, h.at2)
        };

    return {
      ...h,
      nurEinkommen: !ersterHaushalt,
      name:
        [atName(daten, h.at1), h.at2Vorhanden ? atName(daten, h.at2) : '']
          .filter(Boolean)
          .join(' und ') || '–',
      data,
      bilanz: computeHaushaltBilanz(data)
    };
  });
}

/** Kinder des Haushalts 1 (Suite-Struktur childCapture.children). */
export function kinderListe(daten) {
  const k = liesPfad(daten, 'households.0.childCapture.children');
  return Array.isArray(k) ? k : [];
}

/**
 * Kindergeld/Familienleistungen des Haushalts.
 *
 * Reiner Durchgriff auf haushaltsModell.calcKindergeldHaushalt — dieselbe
 * Rechnung wie KindergeldBlock, Einkommensübersicht und Vermögensbilanz:
 * vereinigte Kinderliste (kinderVollListe aus EP2-childCapture + Pro-Zusatz
 * proAnalyse.einkommen.kinderZusatz inkl. Altpfad-Rückfall) statt nur des
 * EP2-Felds childBenefit. Vorher zählte ein NUR im Pro-Block gesetztes
 * Kindergeld hier 0 € — Selbstauskunft, Sparkassen-Vordruck
 * (EINNAHMEN_KINDERGELD3) und Einreichungsschreiben wichen von der Bilanz ab.
 * Die Beträge kommen unverändert allein aus KG_STANDARD/KG_BEAMTER; die
 * Kindergeldart bestimmt die KG-Beschäftigungskette (Wahl im Kindergeld-Block,
 * sonst Beschäftigung AT1), nicht mehr ein eigener Beamten-Scan über alle ATs.
 */
export function calcKindergeldHaushalt(daten) {
  return kgHaushaltVoll(daten);
}

/**
 * Bankanrechenbare Nebeneinkünfte — EINE Lesestelle (einkommenListen:
 * kanonisch proAnalyse.einkommen.nebenbeschaeftigungen, Altpfad
 * proAnalyse.nebenbeschaeftigungen inkl. Original-Feldern atIndex/
 * anrechenbarMonat) und EINE Rechenregel (getNebenbeschAnrechenbar) wie
 * Einkommensbereich und Vermögensbilanz. Kein Raten von Beträgen.
 * @param {number} [atIndex] 1 = AT1, 2 = AT2; ohne Angabe alle.
 */
export function getNebenbeschAnrechenbarSumme(daten, atIndex) {
  const at = atIndex ? `at${Number(atIndex) === 2 ? 2 : 1}` : '';
  return nebenbeschaeftigungenListe(daten)
    .filter((n) => (at ? String(n?.at ?? 'at1') === at : true))
    .reduce((s, n) => s + (Number(getNebenbeschAnrechenbar(n).betrag) || 0), 0);
}

/**
 * Einkommens-Zusammensetzung (monatlich) — Original 11793–11801.
 * Reihenfolge und Beschriftungen 1:1.
 */
export function einkommensZusammensetzung(daten) {
  const hh = haushalte(daten);
  const at1 = hh[0]?.at1 ?? 'households.0.applicants.firstApplicant';
  const at2 = hh[0]?.at2 ?? 'households.0.applicants.secondApplicant';
  const immobilien = vereinigeBestandsObjekte(
    liesPfad(daten, 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'),
    liesPfad(daten, `${P}.objektZusatz`)
  );
  const mietMon = immobilien.reduce((s, i) => s + (Number(i?.mieteinnahmen) || 0), 0);
  const zeilen = [];

  const n1 = atNettoMonat(daten, at1);
  if (n1 > 0)
    zeilen.push([
      `Nettoeinkommen ${atName(daten, at1) || 'Antragsteller 1'}${atNettoIstJahreswert(daten, at1) ? ' (Jahresnetto ÷ 12)' : ''}`,
      n1
    ]);
  const n2 = atNettoMonat(daten, at2);
  if (n2 > 0)
    zeilen.push([
      `Nettoeinkommen ${atName(daten, at2) || 'Antragsteller 2'}${atNettoIstJahreswert(daten, at2) ? ' (Jahresnetto ÷ 12)' : ''}`,
      n2
    ]);
  // Weitere Haushalte tragen nur Einkommen bei
  hh.slice(1).forEach((h) => {
    const w1 = atNettoMonat(daten, h.at1);
    if (w1 > 0) zeilen.push([`Nettoeinkommen ${atName(daten, h.at1) || `Haushalt ${h.nr}`}`, w1]);
    const w2 = atNettoMonat(daten, h.at2);
    if (w2 > 0) zeilen.push([`Nettoeinkommen ${atName(daten, h.at2) || `Haushalt ${h.nr}`}`, w2]);
  });

  if (mietMon > 0)
    zeilen.push([
      `Mieteinnahmen (${immobilien.filter((i) => (Number(i?.mieteinnahmen) || 0) > 0).length} Objekte)`,
      mietMon
    ]);
  const kg = calcKindergeldHaushalt(daten).total;
  if (kg > 0) zeilen.push(['Kindergeld / Familienleistungen', kg]);
  const eg = elterngeldListe(daten)
    .filter((e) => e?.bankAnerkannt === true)
    .reduce((s, e) => s + (Number(e?.betrag) || 0), 0);
  if (eg > 0) zeilen.push(['Elterngeld (bankanerkannt)', eg]);
  const nb = getNebenbeschAnrechenbarSumme(daten);
  if (nb > 0) zeilen.push(['Nebeneinkünfte (bankanrechenbar)', nb]);
  // Photovoltaik (Pro-Positionen, EP2 kennt sie nicht — Akten-Export ja).
  // Nur von der Bank anerkannte Beträge, dieselbe Rechnung wie die Pro-Bilanz.
  const pv = pvEinnahmenAusDaten(daten);
  if (pv.einspeisung.angesetzt > 0) {
    zeilen.push(['Einspeisevergütung Photovoltaik (bankanerkannt)', pv.einspeisung.angesetzt]);
  }
  if (pv.gewerbe.angesetzt !== 0) {
    zeilen.push([
      'Einkünfte aus Gewerbebetrieb Photovoltaik (Gewinn, bankanerkannt)',
      pv.gewerbe.angesetzt
    ]);
  }

  return { zeilen, summe: zeilen.reduce((s, z) => s + z[1], 0) };
}

/**
 * Eckdaten des Vorhabens (Nativ-Pendant zu sammleVorgangsDaten) — Basis für
 * das Einreichungsschreiben. Alle Werte kommen aus der Akte, nichts geraten;
 * fehlende Angaben bleiben leer/0 und werden vom Schreiben ausgelassen.
 */
export function vorgangsDaten(daten) {
  const at1 = 'households.0.applicants.firstApplicant';
  const at2 = 'households.0.applicants.secondApplicant';
  const adr = [
    [
      liesPfad(daten, 'financeObject.immobilie.address.street'),
      liesPfad(daten, 'financeObject.immobilie.address.houseNo')
    ]
      .filter(Boolean)
      .join(' '),
    [
      liesPfad(daten, 'financeObject.immobilie.address.plz'),
      liesPfad(daten, 'financeObject.immobilie.address.ort')
    ]
      .filter(Boolean)
      .join(' ')
  ]
    .filter(Boolean)
    .join(', ');

  const kaufpreis =
    Number(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice')) ||
    Number(liesPfad(daten, 'financeObject.immobilie.purchasePrice')) ||
    0;
  const darlehensbetrag = Number(liesPfad(daten, 'financeRequirement.loanAmount')) || 0;
  const eigenkapital = Number(liesPfad(daten, 'financeRequirement.ownFunds')) || 0;
  const basis = kaufpreis || darlehensbetrag + eigenkapital;

  return {
    at1: { name: atName(daten, at1) || 'Antragsteller 1' },
    at2: { name: atName(daten, at2) },
    objekt: {
      adresse: adr,
      kaufpreis,
      beleihungsauslauf:
        basis > 0 && darlehensbetrag > 0 ? Math.round((darlehensbetrag / basis) * 1000) / 10 : 0
    },
    finanz: {
      darlehensbetrag,
      eigenkapital,
      ekQuote: basis > 0 && eigenkapital > 0 ? Math.round((eigenkapital / basis) * 1000) / 10 : 0
    }
  };
}
