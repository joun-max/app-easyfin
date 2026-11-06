// ─────────────────────────────────────────────────────────────────────────────
// Rückfragenliste — „Was fehlt noch" zum aktuellen Stand des Vorgangs.
//
// Martin 01./02.10.2026: „es sollte immer einen Reiter an der Seite geben, mit
// dem ich eine Rückfragenliste zu dem aktuellen Stand des Vorgangs per PDF
// machen kann. Diese muss mit der Unterlagencheckliste, die nachgefordert wird,
// abgeglichen werden aus EasyDocs, und die Hinweise aus der Rückfragenliste
// müssen dann automatisch in der Kundenansicht in EasyDocs stehen."
//
// REINE RECHENSCHICHT (läuft in Node, keine Sitzung, keine DB). Jede Zeile
// nennt einen BELEGTEN Befund aus der Akte — geraten wird nichts. Quellen:
//   · fallVollstaendigkeit (vollstaendigkeitRechnen.js): Pflichtfelder je
//     Antragsteller, Finanzierungsobjekt, Vorhaben, Bestandsobjekte
//   · selbstauskunftVollModell(daten).werte: Objekte (Darlehen ohne Sollzins/
//     Zinsbindung, Grundschulden ohne Rang, SZE fehlt, Mietabtretung nicht
//     erfasst), Beteiligungen ohne Wert/Anteil, Bürgschaften (Verbindlich-
//     keiten mit „Bürgschaft" in der Bezeichnung), Versicherungen gegen das
//     Sparten-Soll, Sozialleistungen „zu prüfen"
//   · EasyDocs-Fächer (akteDokumente): nachgeforderte Fächer ohne Seiten
//
// Vorlage: Rückfragenliste Fall 102398 (scratch was-fehlt-shtrepi.mjs,
// 01.10.2026) — dieselben Bereiche A–G, dieselbe Legende Von/Prio.
//
// Abgleich mit EasyDocs: ein Punkt mit presetId wird an das passende Fach
// (slotId) gehängt; liegt dort eine Seite, gilt der Punkt als erledigt.
// Fächer mit Status „nachgefordert/offen" ohne Seiten erzeugen Punkte im
// Bereich „dokumente" — je presetId+Antragsteller nur einmal.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { fallVollstaendigkeit } from '../../vollstaendigkeitRechnen';
import { selbstauskunftVollModell } from '../dokumente-abschluss/selbstauskunftVoll';

/** Speicherpfad im Fall (additiv, wie proAnalyse.kreditvoten). */
export const RUECKFRAGEN_PFAD = 'proAnalyse.rueckfragen';

export const BEREICHE = [
  ['antragsteller', 'A · Antragsteller — Angaben und Nachweise'],
  ['vorhaben', 'B · Finanzierungsobjekt & Vorhaben'],
  ['objekte', 'C · Bestandsimmobilien — Daten in der Akte'],
  ['beteiligungen', 'D · Firmenbeteiligungen — Anteil, Wert, Abschlüsse'],
  ['buergschaften', 'E · Bürgschaften'],
  ['versicherungen', 'F · Versicherungen, die noch in die Analyse müssen'],
  ['dokumente', 'G · Nachgeforderte Unterlagen (EasyDocs)'],
  ['formales', 'H · Formales']
];

export const BEREICH_LABEL = Object.fromEntries(BEREICHE);

/** Von wem die Antwort kommt — Kürzel wie in der Vorlage. */
export const VON_LABEL = {
  K: 'Kunde',
  SK: 'finanzierende Bank/Sparkasse (mit Kundenvollmacht)',
  StB: 'Steuerberater',
  GBA: 'Grundbuchamt/Notar',
  V: 'Versicherer/Makler',
  intern: 'intern (Pro-Akte nachtragen)'
};

export const PRIO_LABEL = {
  P1: 'entscheidet über Beleihung/Kapitaldienst — vor Einreichung zwingend',
  P2: 'Bank fragt erfahrungsgemäß nach — vor Votum',
  P3: 'Vollständigkeit'
};

const PRIO_RANG = { P1: 0, P2: 1, P3: 2 };

/** Fächer-Status, die „offen/nachgefordert" bedeuten (Suite-Backend + Portal). */
const FACH_OFFEN = new Set([
  '',
  'PENDING',
  'REQUESTED',
  'OPEN',
  'REJECTED',
  'OFFEN',
  'NACHGEFORDERT'
]);

const t = (w) => String(w ?? '').trim();
const euro = (n) => `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;
const zahl = (w) => (w === '' || w === null || w === undefined ? 0 : Number(w) || 0);
const liste = (w) => (Array.isArray(w) ? w : []);
const eindeutig = (arr) => [...new Set(arr.filter(Boolean))];

function slug(text) {
  return t(text)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function at1Name(daten) {
  const b = 'households.0.applicants.firstApplicant';

  return [
    liesPfad(daten, `${b}.personData.person.firstName`),
    liesPfad(daten, `${b}.personData.person.lastName`)
  ]
    .filter(Boolean)
    .join(' ');
}

/* ── Antragsteller ───────────────────────────────────────────────────────── */

const AUSWEIS_LABELS =
  /^(Ausweisart|Ausweisnummer|Ausgestellt am|Ausstellende Behörde|Gültig bis)$/i;

function punkteAntragsteller(daten, vollst) {
  const punkte = [];
  for (const h of vollst.haushalte) {
    for (const a of h.antragsteller) {
      const applicant = a.name === 'Antragsteller 2' ? 'secondApplicant' : 'firstApplicant';
      const basis = `households.${h.index}.applicants.${applicant}`;
      const wer = a.person ? `${a.name} (${a.person})` : a.name;
      const fehlt = liste(a.status?.fehlt);
      const ausweis = fehlt.filter((f) => AUSWEIS_LABELS.test(f));
      const rest = fehlt.filter((f) => !AUSWEIS_LABELS.test(f));
      if (rest.length) {
        punkte.push({
          id: `antragsteller:pflicht:${h.index}:${applicant}`,
          bereich: 'antragsteller',
          titel: `Personendaten ${wer}: ${rest.join(', ')}`,
          befund: `Profil ${a.status.prozent} % — EP2-Pflichtfelder für Export und Bankvotum.`,
          von: 'K',
          prio: 'P1',
          applicant,
          kundenHinweis: `Bitte ergänzen Sie Ihre Angaben: ${rest.join(', ')}.`
        });
      }
      if (ausweis.length) {
        punkte.push({
          id: `antragsteller:ausweis:${h.index}:${applicant}`,
          bereich: 'antragsteller',
          titel: `Ausweisdaten ${wer} (${ausweis.join(', ')})`,
          befund:
            'Legitimation für EP2 und Bank — Ausweiskopie (Vorder- und Rückseite) in die Akte.',
          von: 'K',
          prio: 'P1',
          presetId: 'Ausweis',
          applicant,
          kundenHinweis: 'Bitte laden Sie eine Kopie Ihres Ausweises (Vorder- und Rückseite) hoch.'
        });
      }
      // Staatsangehörigkeit belegt und nicht DE → Aufenthaltstitel ist Pflicht.
      const nat = t(liesPfad(daten, `${basis}.personData.nationality`)).toUpperCase();
      if (nat && nat !== 'DE' && nat !== 'DEU') {
        punkte.push({
          id: `antragsteller:aufenthalt:${h.index}:${applicant}`,
          bereich: 'antragsteller',
          titel: `Aufenthaltstitel / Niederlassungserlaubnis ${wer} (Staatsangehörigkeit ${nat})`,
          befund:
            'Pflicht für EP2 und Bank bei Nicht-EU-/Nicht-DE-Antragstellern — Titel und Einreisedatum.',
          von: 'K',
          prio: 'P1',
          presetId: 'Ausweis',
          applicant,
          kundenHinweis:
            'Bitte laden Sie Ihren Aufenthaltstitel bzw. Ihre Niederlassungserlaubnis hoch.'
        });
      }
    }
  }

  return punkte;
}

/* ── Vorhaben / Bestandsobjekte (Vollständigkeit) ────────────────────────── */

function punkteVorhaben(vollst) {
  const punkte = [];
  for (const b of vollst.fallBereiche) {
    const fehlt = liste(b.status?.fehlt);
    if (!fehlt.length) continue;
    if (/^Immobilie \(Vorhaben\)/.test(b.name)) {
      punkte.push({
        id: 'vorhaben:objekt',
        bereich: 'vorhaben',
        titel: `Finanzierungsobjekt: ${fehlt.join(', ')}`,
        befund: `Bereich „Immobilie (Vorhaben)" ${b.status.prozent} % — ohne Objekt kein Beleihungswert, kein Votum.`,
        von: 'K',
        prio: 'P1',
        kundenHinweis: `Bitte teilen Sie uns die Objektdaten mit: ${fehlt.join(', ')}.`
      });
    } else if (b.name === 'Vorhaben') {
      punkte.push({
        id: 'vorhaben:zweck',
        bereich: 'vorhaben',
        titel: `Verwendungszweck des Vorhabens`,
        befund: `Bereich „Vorhaben" ${b.status.prozent} % — bestimmt Produkt (§ 34i / § 34c), Konditionen und Unterlagenliste.`,
        von: 'K',
        prio: 'P1',
        kundenHinweis: 'Bitte nennen Sie uns den Verwendungszweck Ihrer Finanzierung.'
      });
    } else if (/^Bestandsimmobilien/.test(b.name)) {
      const objekte = eindeutig(fehlt.map((x) => x.replace(/^Obj\. \d+ \(([^)]+)\).*$/, '$1')));
      punkte.push({
        id: 'objekte:baujahr',
        bereich: 'objekte',
        titel: `Baujahr und Ausstattung: ${objekte.join(', ')}`,
        befund: `Bereich „${b.name}" ${b.status.prozent} % — Beleihungswert/Modernisierungsgrad; Energieausweise und Modernisierungsnachweise.`,
        von: 'K',
        prio: 'P3',
        presetId: 'Energieausweis',
        kundenHinweis: `Bitte nennen Sie Baujahr und Ausstattung Ihrer Objekte (${objekte.join(', ')}) — gern mit Energieausweis.`
      });
    }
  }

  return punkte;
}

/* ── Bestandsobjekte (Darlehen, Grundschulden, SZE, Mietabtretung) ───────── */

function punkteObjekte(werte) {
  const punkte = [];
  const objekte = liste(werte?.objekte);
  const mietAbtretungen = liste(werte?.roh?.mietAbtretungen);
  for (const o of objekte) {
    const start = punkte.length;
    const key = slug(o.im?.id || o.adresse) || `obj-${o.nr}`;
    const darlehen = liste(o.darlehenObjekt);
    const gs = liste(o.grundschuldenObjekt);

    const ohneZins = darlehen.filter((d) => !(zahl(d?.sollzins) > 0) || !t(d?.zinsbindungBis));
    if (ohneZins.length) {
      const konten = eindeutig(ohneZins.map((d) => t(d?.kontonummer || d?.vertragsnr)));
      punkte.push({
        id: `objekte:zins:${key}`,
        bereich: 'objekte',
        titel: `${o.adresse}: Sollzins und Zinsbindung von ${ohneZins.length} Darlehen${
          konten.length ? ` (${konten.join(', ')})` : ''
        }`,
        befund:
          'Import führt nur Geber, Konto, Rate, Restschuld — Anschlussrisiko (Lebensphasen) ohne Zinsbindung nicht rechenbar. Quelle: Darlehensverträge, Jahreskontoauszüge.',
        von: 'SK',
        prio: 'P1',
        presetId: 'Darlehensantrag',
        anzahl: ohneZins.length,
        kundenHinweis: `Bitte laden Sie die Darlehensverträge bzw. Jahreskontoauszüge für ${o.adresse} hoch (Sollzins, Zinsbindung).`
      });
    }

    const ohneRang = gs.filter((g) => !t(g?.rang));
    if (ohneRang.length) {
      punkte.push({
        id: `objekte:rang:${key}`,
        bereich: 'objekte',
        titel: `${o.adresse}: Rang der Grundschulden (${ohneRang.length} von ${gs.length} ohne Rang)`,
        befund:
          'Rang entscheidet über Verwertungsreihenfolge und freien Beleihungsraum. Quelle: Grundbuchauszug Abt. III.',
        von: 'GBA',
        prio: 'P1',
        presetId: 'Grundbuchauszug',
        anzahl: ohneRang.length,
        kundenHinweis: `Bitte laden Sie einen aktuellen Grundbuchauszug (alle Abteilungen) für ${o.adresse} hoch.`
      });
    }

    const ohneSze = gs.filter((g) => g?.szVorhanden !== true);
    if (ohneSze.length) {
      punkte.push({
        id: `objekte:sze:${key}`,
        bereich: 'objekte',
        titel: `${o.adresse}: Sicherungszweckerklärung fehlt (${ohneSze
          .map((g) => euro(g?.betrag))
          .join(', ')})`,
        befund: 'Ohne SZE ist nicht belegt, welche Darlehen die Grundschuld sichert (eng/weit).',
        von: 'SK',
        prio: 'P1',
        presetId: 'Sicherungsvereinbarung',
        anzahl: ohneSze.length,
        kundenHinweis: `Bitte laden Sie die Sicherungszweckerklärung(en) zu den Grundschulden für ${o.adresse} hoch.`
      });
    }

    // Mietabtretung: vermietetes Objekt mit Grundschuld, aber keine Abtretung erfasst.
    const vermietet = zahl(o.im?.mieteinnahmen) > 0;
    const abtretung = mietAbtretungen.some((m) => t(m?.immoId) === t(o.im?.id));
    if (vermietet && gs.length && !abtretung) {
      punkte.push({
        id: `objekte:mietabtretung:${key}`,
        bereich: 'objekte',
        titel: `${o.adresse}: Mietabtretung nicht erfasst`,
        befund:
          'Bank-Sicherheitenlisten nennen Mietabtretungen — in der Pro-Akte unter Objekt → Sicherheiten eintragen oder „keine" bestätigen.',
        von: 'K',
        prio: 'P2',
        kundenHinweis: `Besteht für ${o.adresse} eine Mietabtretung zugunsten einer Bank? Bitte kurz bestätigen oder verneinen.`
      });
    }
    // Objektbezug für den EasyDocs-Abgleich (fachPasst): ein Grundbuchauszug für
    // Objekt A darf die Rückfrage zu Objekt B nicht abhaken.
    for (let i = start; i < punkte.length; i += 1) punkte[i].objekt = o.adresse;
  }

  return punkte;
}

/* ── Beteiligungen ───────────────────────────────────────────────────────── */

function beteiligungWert(b) {
  return Math.max(zahl(b?.wert), zahl(b?.anteilswert), zahl(b?.gesamtwert));
}

function punkteBeteiligungen(werte) {
  const bet = liste(werte?.roh?.beteiligungen);
  if (!bet.length) return [];
  const punkte = [];
  const ohneWert = bet.filter((b) => !(beteiligungWert(b) > 0));
  if (ohneWert.length) {
    punkte.push({
      id: 'beteiligungen:wert',
      bereich: 'beteiligungen',
      titel: `Bewertung fehlt bei ${ohneWert.length} von ${bet.length} Beteiligungen: ${ohneWert
        .map((b) => t(b?.firma))
        .join(', ')}`,
      befund:
        'Beteiligungen ohne Wert zählen in der Vermögensbilanz mit 0 — Ertrags-/Substanzwert je Firma festlegen (Jahresabschlüsse, StB).',
      von: 'StB',
      prio: 'P1',
      presetId: 'Biz_Jahresabschluss',
      anzahl: ohneWert.length
    });
  }
  const ohneAnteil = bet.filter((b) => !(zahl(b?.anteil) > 0));
  if (ohneAnteil.length) {
    punkte.push({
      id: 'beteiligungen:anteil',
      bereich: 'beteiligungen',
      titel: `Anteil (Quote) fehlt bei ${ohneAnteil.length} Beteiligungen: ${ohneAnteil
        .map((b) => t(b?.firma))
        .join(', ')}`,
      befund:
        'Quote in der Pro-Akte 0/leer — Gesellschafterliste/Handelsregister prüfen, mittelbare Beteiligungen als solche eintragen, damit die Bewertung rechnet.',
      von: 'intern',
      prio: 'P2',
      presetId: 'Biz_Gesellschafterliste',
      anzahl: ohneAnteil.length
    });
  }

  return punkte;
}

/* ── Bürgschaften ────────────────────────────────────────────────────────── */

const BUE_MUSTER = /bürgschaft/i;
const BUE_OHNE_UNTERSCHRIFT = /unterschrift[^.;]*fehlt|urkunde fehlt|nicht unterschrieben/i;

export function buergschaftenAus(werte) {
  const verb = liste(werte?.roh?.vereint?.verbindlichkeiten ?? werte?.roh?.verbindlichkeiten);

  return verb.filter((x) => x?.typ === 'buergschaft' || BUE_MUSTER.test(t(x?.bezeichnung)));
}

function punkteBuergschaften(werte) {
  const bue = buergschaftenAus(werte);
  if (!bue.length) return [];
  const summe = bue.reduce((s, x) => s + zahl(x?.darlehensbetrag ?? x?.betrag), 0);
  const punkte = [
    {
      id: 'buergschaften:urkunden',
      bereich: 'buergschaften',
      titel: `Bürgschaftsurkunden für alle ${bue.length} Bürgschaften (${euro(summe)})`,
      befund:
        'In den Darlehensverträgen als Sicherheit gelistet — Höchstbetrag, selbstschuldnerisch, Befristung nur mit Urkunde prüfbar.',
      von: 'SK',
      prio: 'P1',
      anzahl: bue.length,
      kundenHinweis: `Bitte laden Sie die Bürgschaftsurkunden hoch (${bue.length} Bürgschaften).`
    }
  ];
  const ohneUnterschrift = bue.filter(
    (x) =>
      x?.unterschrieben === false ||
      x?.urkundeVorhanden === false ||
      BUE_OHNE_UNTERSCHRIFT.test(t(x?.bezeichnung))
  );
  if (ohneUnterschrift.length) {
    punkte.push({
      id: 'buergschaften:unterschrift',
      bereich: 'buergschaften',
      titel: `Unterschrift des Kunden fehlt bei ${ohneUnterschrift.length} Bürgschaften: ${ohneUnterschrift
        .map((x) => `${t(x?.glaeubiger)} ${euro(x?.darlehensbetrag ?? x?.betrag)}`)
        .join(', ')}`,
      befund:
        'Ohne Unterschrift ist die Eventualverbindlichkeit nicht wirksam bzw. nicht belegt — klären, ob gezeichnet.',
      von: 'K',
      prio: 'P1',
      anzahl: ohneUnterschrift.length,
      kundenHinweis: 'Bitte bestätigen Sie, ob Sie die genannten Bürgschaften unterschrieben haben.'
    });
  }

  return punkte;
}

/* ── Versicherungen (Sparten-Soll) ───────────────────────────────────────── */

const SPARTE = {
  bu: /berufsunf|bu\b|arbeitskraft|erwerbsunf/i,
  risikoLv: /risiko|restschuld|kreditabsicherung|todesfall/i,
  altersvorsorge: /rürup|ruerup|basisrente|riester|rentenvers|altersvorsorge|bav|pension/i,
  pkv: /krankenvers|pkv|krankenvoll/i,
  haftpflicht: /privathaftpflicht|haftpflicht/i,
  wohngebaeude: /wohngeb|gebäude|gebaeude|elementar/i,
  hausGrund: /haus- und grund|hausbesitzer|grundbesitzer/i,
  mietausfall: /mietausfall|mietverlust/i,
  betriebshaftpflicht: /betriebshaftpflicht/i,
  dAndO: /d&o|d & o|managerhaftpflicht|organhaftpflicht/i
};

function versicherungenAus(werte) {
  const roh = werte?.roh ?? {};
  const lv = liste(roh.vereint?.lvVertraege ?? roh.lvVertraege);
  const sonst = liste(roh.vereint?.sonstigeVersicherungen ?? roh.sonstigeVersicherungen);

  return [
    ...lv.map((v) => ({
      text: [v?.art, v?.gv, v?.bezeichnung].map(t).join(' '),
      quelle: 'lv',
      roh: v
    })),
    ...sonst.map((v) => ({
      text: [v?.art, v?.typ, v?.bezeichnung, v?.gesellschaft, v?.gv].map(t).join(' '),
      quelle: 'sonstige',
      roh: v
    }))
  ];
}

function hatSparte(vorhandene, muster, objektText = '') {
  return vorhandene.some(
    (v) =>
      muster.test(v.text) &&
      (!objektText || new RegExp(slug(objektText).slice(0, 12), 'i').test(slug(v.text)))
  );
}

function punkteVersicherungen(daten, werte, vollst) {
  const vorhandene = versicherungenAus(werte);
  const punkte = [];
  const P = (id, titel, befund, prio, presetId) =>
    punkte.push({
      id: `versicherungen:${id}`,
      bereich: 'versicherungen',
      titel,
      befund,
      von: 'V',
      prio,
      ...(presetId ? { presetId } : {}),
      kundenHinweis: `Bitte laden Sie die Police hoch oder bestätigen Sie, dass keine besteht: ${titel}.`
    });

  // Unvollständig erfasste LV (Art/Gesellschaft fehlen) — belegt vorhanden.
  const lvOffen = vorhandene.filter((v) => v.quelle === 'lv' && (!t(v.roh?.art) || !t(v.roh?.gv)));
  if (lvOffen.length) {
    P(
      'lv-unvollstaendig',
      `Lebens-/Rentenversicherung: Art und Gesellschaft bei ${lvOffen.length} Vertrag/Verträgen ergänzen (RKW ${lvOffen
        .map((v) => euro(v.roh?.rkw))
        .join(', ')})`,
      'Art (KLV/FLV/Rürup), Gesellschaft, Beitrag, Ablauf, Bezugsrecht, Abtretung an eine Bank?',
      'P2',
      'Altersvorsorge'
    );
  }

  // Personen: je erfasstem Antragsteller.
  const personen = vollst.haushalte.flatMap((h) => h.antragsteller.map((a) => a.person || a.name));
  const wer = personen.join(', ');
  const schulden =
    zahl(werte?.bilanz?.verbRestschuld) +
    buergschaftenAus(werte).reduce((s, x) => s + zahl(x?.darlehensbetrag ?? x?.betrag), 0);
  if (!hatSparte(vorhandene, SPARTE.bu)) {
    P(
      'bu',
      `Berufsunfähigkeit / Arbeitskraftabsicherung — ${wer}`,
      'Kapitaldienstfähigkeit bei Ausfall des Erwerbseinkommens.',
      'P2'
    );
  }
  if (schulden > 0 && !hatSparte(vorhandene, SPARTE.risikoLv)) {
    P(
      'risiko-lv',
      `Risiko-Lebensversicherung / Kreditabsicherung — Verschuldung ${euro(schulden)}`,
      'Banken fragen bei dieser Verschuldung nach Todesfallabsicherung; vorhandene Policen mit Abtretung angeben.',
      'P2',
      'Ratenschutzversicherung'
    );
  }
  if (!hatSparte(vorhandene, SPARTE.altersvorsorge)) {
    P(
      'altersvorsorge',
      `Altersvorsorge (Rürup / private RV / bAV) — ${wer}`,
      'Rentencheck: Gesamtversorgung bei Rentenbeginn; Nachweis für Bank.',
      'P2',
      'Altersvorsorge'
    );
  }
  // PKV nur, wenn ein PKV-Beitrag belegt ist, die Police aber fehlt.
  const pkvBeitrag = zahl(werte?.roh?.pkvBeitrag);
  if (pkvBeitrag > 0 && !hatSparte(vorhandene, SPARTE.pkv)) {
    P(
      'pkv',
      `Private Krankenversicherung + Pflege — ${wer} (${euro(pkvBeitrag)}/Monat lt. Akte)`,
      'Beitrag in der Ausgabenbilanz, Nachweis für Bank.',
      'P2',
      'Krankenversicherungsnachweis'
    );
  }
  if (!hatSparte(vorhandene, SPARTE.haftpflicht)) {
    P(
      'haftpflicht',
      `Privathaftpflicht — ${wer}`,
      'Vollständige Vertragsanalyse (Modul Verträge).',
      'P3'
    );
  }

  // Bestandsobjekte: Wohngebäude + Elementar, Haus-/Grundbesitzerhaftpflicht, Mietausfall.
  const objekte = liste(werte?.objekte);
  if (objekte.length) {
    const adressen = objekte.map((o) => o.adresse);
    const ohneGebaeude = adressen.filter((a) => !hatSparte(vorhandene, SPARTE.wohngebaeude, a));
    if (ohneGebaeude.length) {
      P(
        'wohngebaeude',
        `Wohngebäudeversicherung inkl. Elementar — ${ohneGebaeude.length} Objekte: ${ohneGebaeude.join('; ')}`,
        'Pflicht der finanzierenden Banken (Sicherungsschein); fehlende Elementardeckung ist ein Prüfpunkt.',
        'P2',
        'Gebaeudeversicherung'
      );
    }
    const ohneHaftpflicht = adressen.filter((a) => !hatSparte(vorhandene, SPARTE.hausGrund, a));
    if (ohneHaftpflicht.length) {
      P(
        'haus-grund',
        `Haus- und Grundbesitzerhaftpflicht — ${ohneHaftpflicht.length} Objekte`,
        'Haftung aus Verkehrssicherungspflicht.',
        'P3'
      );
    }
    const vermietet = objekte.filter((o) => zahl(o.im?.mieteinnahmen) > 0).map((o) => o.adresse);
    const ohneMietausfall = vermietet.filter((a) => !hatSparte(vorhandene, SPARTE.mietausfall, a));
    if (ohneMietausfall.length) {
      P(
        'mietausfall',
        `Mietausfall-/Mietverlustversicherung — ${ohneMietausfall.length} vermietete Objekte`,
        'Mieten tragen den Kapitaldienst — Deckung bei Leerstand nach Schaden.',
        'P3'
      );
    }
  }

  // Firmen: Betriebshaftpflicht je Firma, D&O für Kapitalgesellschaften.
  const firmen = liste(werte?.roh?.beteiligungen).map((b) => ({
    name: t(b?.firma),
    kapital: /gmbh|ug|ag|kgaa/i.test(t(b?.rechtsform) || t(b?.art))
  }));
  if (firmen.length) {
    const ohneBhp = firmen.filter(
      (f) => !hatSparte(vorhandene, SPARTE.betriebshaftpflicht, f.name)
    );
    if (ohneBhp.length) {
      P(
        'betriebshaftpflicht',
        `Betriebshaftpflicht je Firma — ${ohneBhp.map((f) => f.name).join(', ')}`,
        'Firmenverflechtung mit persönlichen Bürgschaften — Haftungsrisiken der Firmen schlagen privat durch.',
        'P3'
      );
    }
    const ohneDo = firmen.filter((f) => f.kapital && !hatSparte(vorhandene, SPARTE.dAndO, f.name));
    if (ohneDo.length) {
      P(
        'd-o',
        `D&O für den Geschäftsführer — ${ohneDo.map((f) => f.name).join(', ')}`,
        'Organhaftung der Kapitalgesellschaften.',
        'P3'
      );
    }
  }

  return punkte;
}

/* ── Sozialleistungen „zu prüfen" ────────────────────────────────────────── */

function punkteSozialleistungen(werte) {
  const pruefen = liste(werte?.sozialleistungen).filter((e) => e?.status === 'pruefen');
  if (!pruefen.length) return [];

  return [
    {
      id: 'antragsteller:sozialleistungen',
      bereich: 'antragsteller',
      titel: `Sozialleistungen zu prüfen (${pruefen.length}): ${pruefen.map((e) => t(e?.name)).join(', ')}`,
      befund: 'Geführter Check ohne Antwort — Anspruch/Bezug klären, Bescheide in die Akte.',
      von: 'intern',
      prio: 'P3',
      anzahl: pruefen.length
    }
  ];
}

/* ── Formales ────────────────────────────────────────────────────────────── */

function punkteFormales(punkte) {
  const dritte = eindeutig(
    punkte.map((p) => p.von).filter((v) => ['SK', 'GBA', 'StB'].includes(v))
  );
  if (!dritte.length) return [];

  return [
    {
      id: 'formales:vollmacht',
      bereich: 'formales',
      titel: `Kundenvollmacht zur Einholung von Unterlagen (${dritte.map((v) => VON_LABEL[v]).join(', ')})`,
      befund: 'Voraussetzung für alle mit SK / GBA / StB gekennzeichneten Punkte.',
      von: 'K',
      prio: 'P1',
      presetId: 'Legitimationspruefung',
      kundenHinweis:
        'Bitte unterschreiben Sie die Vollmacht, damit wir Unterlagen bei Bank, Grundbuchamt und Steuerberater anfordern dürfen.'
    }
  ];
}

/* ── EasyDocs-Abgleich ───────────────────────────────────────────────────── */

/** Fach-Status offen/nachgefordert? (Katalogfächer ohne Status gelten als angefordert.) */
export function fachOffen(fach) {
  return FACH_OFFEN.has(t(fach?.status).toUpperCase());
}

/** Adresse → Vergleichsschlüssel „strasse+nr" (klein, ß→ss, nur a–z0–9). */
export function objektSchluessel(adresse) {
  const norm = String(adresse ?? '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue');
  const m = /^(.*?\d+\s*[a-z]?)\b/.exec(norm);

  return (m ? m[1] : norm).replace(/[^a-z0-9]/g, '');
}

/**
 * Passt ein EasyDocs-Fach zu einem Punkt?
 * · Dokumenttyp (presetId) muss gleich sein.
 * · Antragsteller: wenn beide gesetzt, gleich.
 * · Objekt: trägt der Punkt einen Objektbezug, muss die Fachgruppe dasselbe
 *   Objekt nennen (Straße + Nr.). Ein Fach ohne Objektbezug passt dann NICHT —
 *   sonst hakt ein einziger Grundbuchauszug alle Objekte ab.
 */
function fachPasst(fach, punkt) {
  if (t(fach?.presetId) !== t(punkt.presetId)) return false;
  if (punkt.applicant && t(fach?.applicant) && t(fach.applicant) !== t(punkt.applicant))
    return false;
  if (punkt.objekt) {
    const soll = objektSchluessel(punkt.objekt);
    const ist = objektSchluessel(fach?.gruppeName);
    if (!soll || !ist) return false;

    return ist.includes(soll) || soll.includes(ist);
  }

  return true;
}

/**
 * Punkte an die Fächer der Akte hängen und offene Fächer als Punkte ergänzen.
 * @param {Array} punkte  berechnete Punkte
 * @param {Array} faecher akteDokumente().faecher
 */
export function mitEasyDocsAbgleichen(punkte, faecher = []) {
  const fl = liste(faecher);
  const ergebnis = punkte.map((p) => {
    if (!p.presetId) return p;
    const passende = fl.filter((f) => fachPasst(f, p));
    if (!passende.length) return p;
    const mitSeiten = passende.find((f) => zahl(f?.seiten) > 0);
    const fach = mitSeiten ?? passende[0];

    return {
      ...p,
      slotId: t(fach.slotId),
      fachName: t(fach.name || fach.presetName),
      ...(mitSeiten ? { erledigtDurch: 'easydocs', seiten: zahl(mitSeiten.seiten) } : {})
    };
  });

  // Nachgeforderte Fächer ohne Seiten → Bereich „dokumente" (ein Punkt je presetId+AT).
  const gesehen = new Set(
    ergebnis.filter((p) => p.presetId).map((p) => `${p.presetId}|${p.applicant ?? ''}`)
  );
  for (const f of fl) {
    if (!fachOffen(f) || zahl(f?.seiten) > 0) continue;
    const preset = t(f?.presetId);
    const applicant = t(f?.applicant);
    const key = `${preset || t(f?.slotId)}|${applicant}`;
    if (gesehen.has(key) || gesehen.has(`${preset}|`)) continue;
    gesehen.add(key);
    const name = t(f?.name || f?.presetName) || preset || 'Unterlage';
    ergebnis.push({
      id: `dokumente:${preset || slug(name)}:${applicant || 'fall'}`,
      bereich: 'dokumente',
      titel: `${name}${f?.gruppeName ? ` — ${f.gruppeName}` : ''}`,
      befund: `In EasyDocs angefordert (Status ${t(f?.status) || 'offen'}), noch keine Datei im Fach.`,
      von: 'K',
      prio: 'P2',
      ...(preset ? { presetId: preset } : {}),
      slotId: t(f?.slotId),
      fachName: name,
      ...(applicant ? { applicant } : {}),
      kundenHinweis: `Bitte laden Sie „${name}" hoch.`
    });
  }

  return ergebnis;
}

/* ── Hauptfunktion ───────────────────────────────────────────────────────── */

function sortiere(punkte) {
  const bereichRang = Object.fromEntries(BEREICHE.map(([id], i) => [id, i]));

  return [...punkte].sort(
    (a, b) =>
      (bereichRang[a.bereich] ?? 99) - (bereichRang[b.bereich] ?? 99) ||
      (PRIO_RANG[a.prio] ?? 9) - (PRIO_RANG[b.prio] ?? 9) ||
      a.id.localeCompare(b.id, 'de')
  );
}

/**
 * Rückfragenliste aus dem Fall.
 *
 * @param {object} daten   EP2-Kundenangaben-Body (households, proAnalyse, …)
 * @param {{ faecher?: Array }} [opt]  EasyDocs-Fächer des Falls (akteDokumente)
 * @returns {{ punkte: Array, zusammenfassung: object }}
 */
export function rueckfragenAusAkte(daten = {}, { faecher = [] } = {}) {
  const d = daten ?? {};
  const vollst = fallVollstaendigkeit(d);
  const werte = selbstauskunftVollModell(d, {}).werte;

  let punkte = [
    ...punkteAntragsteller(d, vollst),
    ...punkteSozialleistungen(werte),
    ...punkteVorhaben(vollst),
    ...punkteObjekte(werte),
    ...punkteBeteiligungen(werte),
    ...punkteBuergschaften(werte),
    ...punkteVersicherungen(d, werte, vollst)
  ];
  punkte = [...punkte, ...punkteFormales(punkte)];
  punkte = sortiere(mitEasyDocsAbgleichen(punkte, faecher));

  const at1 = vollst.haushalte[0]?.antragsteller?.[0];
  const jeBereich = Object.fromEntries(BEREICHE.map(([id]) => [id, 0]));
  const jePrio = { P1: 0, P2: 0, P3: 0 };
  for (const p of punkte) {
    jeBereich[p.bereich] = (jeBereich[p.bereich] ?? 0) + 1;
    jePrio[p.prio] = (jePrio[p.prio] ?? 0) + 1;
  }

  return {
    punkte,
    zusammenfassung: {
      gesamt: punkte.length,
      durchEasyDocsErledigt: punkte.filter((p) => p.erledigtDurch === 'easydocs').length,
      jeBereich,
      jePrio,
      at1Name: at1?.person || at1Name(d) || '',
      at1Prozent: at1?.status?.prozent ?? 0,
      vollstaendigkeitGesamt: vollst.gesamt,
      objekte: liste(werte?.objekte).length,
      beteiligungen: liste(werte?.roh?.beteiligungen).length,
      buergschaften: buergschaftenAus(werte).length,
      versicherungenErfasst: versicherungenAus(werte).length,
      versicherungenSoll: punkte.filter((p) => p.bereich === 'versicherungen').length
    }
  };
}

/* ── Persistenz-Merge ────────────────────────────────────────────────────── */

/**
 * Berechnete Punkte mit dem gespeicherten Stand (proAnalyse.rueckfragen)
 * zusammenführen: erledigt bleibt erledigt, bis der Berater den Punkt wieder
 * öffnet; ein Fach mit Seiten erledigt automatisch. Punkte, deren Befund nicht
 * mehr auftaucht, verschwinden aus der Liste (Verlauf bleibt).
 *
 * @returns {{ punkte: Array, offen: Array, erledigt: Array }}
 */
export function rueckfragenZusammenfuehren(berechnet = [], gespeichert = null) {
  const stand = new Map(liste(gespeichert?.punkte).map((p) => [t(p?.id), p]));
  const punkte = liste(berechnet).map((p) => {
    const alt = stand.get(p.id);
    const autoErledigt = p.erledigtDurch === 'easydocs';
    const status = autoErledigt || alt?.status === 'erledigt' ? 'erledigt' : 'offen';

    return {
      ...p,
      status,
      erledigtAm:
        status === 'erledigt'
          ? alt?.erledigtAm || (autoErledigt ? new Date().toISOString() : '')
          : '',
      kommentar: t(alt?.kommentar),
      ...(status === 'erledigt' && !p.erledigtDurch ? { erledigtDurch: 'berater' } : {})
    };
  });

  return {
    punkte,
    offen: punkte.filter((p) => p.status === 'offen'),
    erledigt: punkte.filter((p) => p.status === 'erledigt')
  };
}

/** Gespeicherter Stand aus den gemergten Punkten (nur das Nötige). */
export function rueckfragenStand(punkte, verlauf = [], stand = new Date().toISOString()) {
  return {
    stand,
    punkte: liste(punkte).map((p) => ({
      id: p.id,
      status: p.status ?? 'offen',
      erledigtAm: p.erledigtAm ?? '',
      kommentar: p.kommentar ?? '',
      titel: p.titel,
      bereich: p.bereich,
      prio: p.prio,
      von: p.von,
      ...(p.presetId ? { presetId: p.presetId } : {}),
      ...(p.slotId ? { slotId: p.slotId } : {}),
      ...(p.applicant ? { applicant: p.applicant } : {}),
      ...(p.kundenHinweis ? { kundenHinweis: p.kundenHinweis } : {})
    })),
    verlauf: liste(verlauf).slice(-200)
  };
}

/** Verlaufseintrag anhängen (neueste zuletzt). */
export function verlaufEintrag(verlauf, { id, aktion, text, am = new Date().toISOString() }) {
  return [...liste(verlauf), { am, id: t(id), aktion: t(aktion), text: t(text) }];
}

/**
 * Hinweise für die Kundenansicht (Portal): nur offene Punkte, die der Kunde
 * beantworten kann (von K oder mit Fach), in Kundensprache.
 * @returns {{ jeSlot: Record<string, Array>, allgemein: Array }}
 */
export function kundenHinweise(gespeichert) {
  const offen = liste(gespeichert?.punkte).filter(
    (p) => p?.status !== 'erledigt' && (p?.von === 'K' || p?.slotId)
  );
  const jeSlot = {};
  const allgemein = [];
  for (const p of offen) {
    const hinweis = {
      id: p.id,
      titel: t(p.titel),
      text: t(p.kundenHinweis || p.befund),
      prio: p.prio
    };
    if (t(p.slotId)) {
      (jeSlot[t(p.slotId)] ??= []).push(hinweis);
    } else {
      allgemein.push(hinweis);
    }
  }

  return { jeSlot, allgemein };
}
