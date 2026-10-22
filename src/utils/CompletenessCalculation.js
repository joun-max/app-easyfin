// ─────────────────────────────────────────────────────────────────────────────
// Fall-Vollständigkeit — EINE Rechenquelle für Pro (SeitenPanel) UND Klassik
// (VollstaendigkeitKachel). Martins Auftrag 18.08.2026: „Haushaltsvollständig-
// keit in klassik und pro erweitern" — die Analyse kennt jetzt HAUSHALTE:
// je Haushalt (inkl. Zusatzhaushalte households[1..]) ein Sammelwert über die
// vorhandenen Antragsteller, dazu die Fallbereiche Immobilie/Vorhaben/Bilanz.
//
// Bewusst alias-frei (nur relative Importe), damit `node` die Rechnung in
// Assertions ohne @/-Resolver laden kann.
// ─────────────────────────────────────────────────────────────────────────────
import { antragstellerFelderRelevant } from './antragstellerFelder';
import { istGefuellt, liesPfad } from './feldWerkzeuge';
import { bankAnforderungenStatus } from './module/angebote/angebotsAnforderungen';
import { bestandsobjekteStatus } from './module/objektSchaetzung/objektSchaetzung';

export const IMMO_FELDER = [
  { pfad: 'financeObject.immobilie.address.street', label: 'Objekt: Straße' },
  { pfad: 'financeObject.immobilie.address.houseNo', label: 'Objekt: Hausnummer' },
  { pfad: 'financeObject.immobilie.address.plz', label: 'Objekt: PLZ' },
  { pfad: 'financeObject.immobilie.address.ort', label: 'Objekt: Ort' },
  { pfad: 'financeObject.immobilie.typ.@type', label: 'Objektart' },
  { pfad: 'financeObject.immobilie.typ.building.constructionYear', label: 'Baujahr' }
];

export const VORHABEN_FELDER = [
  { pfad: 'financeRequirement.finPurpose.@type', label: 'Verwendungszweck' }
];

export const BILANZ_KATEGORIEN = [
  'bankKonten',
  'bausparVertraege',
  'lvVertraege',
  'depotVermoegen',
  'sachwertVermoegen',
  'fahrzeuge',
  'beteiligungen',
  'immoDarlehen',
  'verbindlichkeiten'
];

export function bereichStatus(daten, felder) {
  const fehlt = felder.filter((f) => !istGefuellt(liesPfad(daten, f.pfad)));

  return {
    prozent: Math.round(((felder.length - fehlt.length) / Math.max(felder.length, 1)) * 100),
    fehlt: fehlt.map((f) => f.label)
  };
}

// Relevanzfilter (antragstellerFelder.feldRelevant): Probezeit und Gehälter
// pro Jahr zählen nur bei Arbeitnehmern — ein Freiberufler war sonst nie
// „vollständig" und Bibi fragte Gegenstandsloses (Martin 14.09.2026).
const felderVon = (basis, daten) =>
  antragstellerFelderRelevant(basis, daten).map((f) => ({ pfad: f.pfad, label: f.label }));

const personName = (daten, basis) => {
  const vor = liesPfad(daten, `${basis}.personData.person.firstName`) ?? '';
  const nach = liesPfad(daten, `${basis}.personData.person.lastName`) ?? '';

  return [vor, nach].filter(Boolean).join(' ');
};

/**
 * Haushalts-Indizes robust lesen: `households` ist je nach Herkunft Array
 * ODER Objekt mit numerischen Schlüsseln (der Code liest überall
 * `households.['0']`).
 */
function haushaltsIndizes(applicantData) {
  const h = applicantData?.households;
  if (Array.isArray(h)) return h.map((_, i) => i);
  if (h && typeof h === 'object') {
    return Object.keys(h)
      .filter((k) => /^\d+$/.test(k))
      .map(Number)
      .sort((a, b) => a - b);
  }

  return [0];
}

/**
 * Vollständigkeit des ganzen Falls.
 *
 * → { gesamt, haushalte: [{ index, name, personen, prozent, antragsteller:
 *      [{ name, status }] }], fallBereiche: [{ name, status }], bankScoring? }
 *
 * Haushalt 1: AT1 zählt immer (wie bisher), AT2 nur wenn erfasst.
 * Zusatzhaushalte: nur tatsächlich erfasste Antragsteller; ganz leere
 * Haushalte erscheinen nicht. Der Gesamtwert ist das Mittel über alle
 * angezeigten Bereiche — für Fälle ohne Zusatzhaushalt identisch zum
 * bisherigen Panel-Verhalten.
 *
 * BANKANFORDERUNGEN (Martin 30.08.2026): Wird `opts.bankScoring` übergeben —
 * die Antwort von /api/pro/angebots-scoring zu den GEMERKTEN Angeboten —,
 * kommt ein weiterer Fallbereich „Bankanforderungen (gemerkte Angebote)"
 * hinzu und zählt gleichberechtigt in den Gesamtwert. Dann misst die Analyse
 * nicht mehr nur die statische Feldliste, sondern das, was die gewählten
 * Banken laut Bibi-Annahmescoring wirklich verlangen. Ohne Merkliste (oder
 * ohne den Parameter) bleibt das Ergebnis unverändert zum bisherigen Stand —
 * die Klassik-Kachel ruft weiterhin einstellig auf.
 *
 * @param {object} applicantData EP2-Kundenangaben-Body des Falls
 * @param {{bankScoring?: object}} [opts]
 */
export function fallVollstaendigkeit(applicantData, opts = {}) {
  const haushalte = [];
  for (const i of haushaltsIndizes(applicantData)) {
    const at1 = `households.${i}.applicants.firstApplicant`;
    const at2 = `households.${i}.applicants.secondApplicant`;
    const at1Da = i === 0 || istGefuellt(liesPfad(applicantData, `${at1}.personData`));
    const at2Da = istGefuellt(liesPfad(applicantData, `${at2}.personData`));
    if (!at1Da && !at2Da) continue;

    const antragsteller = [];
    if (at1Da) {
      antragsteller.push({
        name: 'Antragsteller 1',
        person: personName(applicantData, at1),
        status: bereichStatus(applicantData, felderVon(at1, applicantData))
      });
    }
    if (at2Da) {
      antragsteller.push({
        name: 'Antragsteller 2',
        person: personName(applicantData, at2),
        status: bereichStatus(applicantData, felderVon(at2, applicantData))
      });
    }

    const werte = antragsteller.map((a) => a.status.prozent);
    const personen = antragsteller.map((a) => a.person).filter(Boolean);
    haushalte.push({
      index: i,
      name: `Haushalt ${i + 1}`,
      personen: personen.join(' und '),
      prozent: werte.length ? Math.round(werte.reduce((s, w) => s + w, 0) / werte.length) : 0,
      antragsteller
    });
  }

  const bilanzBefuellt = BILANZ_KATEGORIEN.filter(
    (k) => (liesPfad(applicantData, `proAnalyse.${k}`) ?? []).length > 0
  ).length;
  const fallBereiche = [
    { name: 'Immobilie (Vorhaben)', status: bereichStatus(applicantData, IMMO_FELDER) },
    { name: 'Vorhaben', status: bereichStatus(applicantData, VORHABEN_FELDER) },
    {
      name: 'Vermögensbilanz',
      status: {
        prozent: Math.round((bilanzBefuellt / BILANZ_KATEGORIEN.length) * 100),
        fehlt: bilanzBefuellt === 0 ? ['noch keine Positionen erfasst'] : []
      }
    }
  ];

  // Baujahr & Ausstattung aller Bestandsobjekte sind Pflicht (Martin
  // 30.09.2026). Geschätzte Werte zählen als befüllt, stehen aber gelb in
  // `geschaetzt` („bitte bestätigen"). Ohne Bestandsobjekte kein Bereich.
  const bestand = bestandsobjekteStatus(applicantData, 0);
  if (bestand) {
    fallBereiche.push({ name: 'Bestandsimmobilien (Baujahr & Ausstattung)', status: bestand });
  }

  // Bankanforderungen aus der Angebotsmerkung — nur wenn wirklich Banken
  // gemerkt sind. `bankAnforderungenStatus` gibt sonst null zurück, damit eine
  // leere Merkliste die Analyse nicht künstlich ins Rote zieht.
  const bankStatus = bankAnforderungenStatus(opts?.bankScoring);
  if (bankStatus) {
    fallBereiche.push({
      name: `Bankanforderungen (${bankStatus.bankAnzahl} gemerkte${
        bankStatus.bankAnzahl === 1 ? 's Angebot' : ' Angebote'
      })`,
      status: { prozent: bankStatus.prozent, fehlt: bankStatus.fehlt },
      herkunft: 'bibi-annahmescoring'
    });
  }

  const alleWerte = [
    ...haushalte.flatMap((h) => h.antragsteller.map((a) => a.status.prozent)),
    ...fallBereiche.map((b) => b.status.prozent)
  ];
  const gesamt = alleWerte.length
    ? Math.round(alleWerte.reduce((s, w) => s + w, 0) / alleWerte.length)
    : 0;

  return { gesamt, haushalte, fallBereiche, bankAnforderungen: bankStatus };
}
