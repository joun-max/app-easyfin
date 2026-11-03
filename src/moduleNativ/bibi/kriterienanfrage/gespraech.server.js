// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Gespräch mit dem Kreditentscheider — Serverseite.
//
// Fachlogik (Fragenliste, Einordnungen, Protokoll): ./gespraechLogik.js.
// Modell: src/server/modelle/BibiBankGespraech.js.
//
// SPEICHERN einer Antwort:
//   MACHBAR/VORBEHALTLICH/NICHT_MACHBAR → schreibeBankAussage (BibiBeobachtung
//     quelle 'manuell', fallReferenz 'strategie:gespraech-<id>') — höchster Rang
//     im Bankprofil, wirkt sofort im Strategie-Bankmatch und in der Arena.
//   INFORMATION → wissenSpeichern (BibiWikiEintrag typ 'kriterium', additiv).
// Beides firmenweit (Bankwissen), das Protokoll selbst mandantengebunden.
//
// NUR aus API-Routen importieren (zieht mongoose).
// ─────────────────────────────────────────────────────────────────────────────
import {
  istVokabularKriterium,
  ladeBankWissen,
  schreibeBankAussage
} from '@/moduleNativ/antragsturbo/bankWissen.server';
import { offeneWissensfragen } from '@/moduleNativ/antragsturbo/strategieBankMatch';
import { ladeStrategieKatalog } from '@/moduleNativ/antragsturbo/strategieRegeln.server';
import { mandantenSicht } from '@/moduleNativ/bibi/analysen/bankZugriff.server';

import { wissenSpeichern } from '@/server/bibiWissen';
import { verbinde } from '@/server/suiteDb';
import BibiBankModell from '@/server/modelle/BibiBank';
import BibiBankGespraechModell from '@/server/modelle/BibiBankGespraech';
import { BibiKontaktModell, BibiNotizModell } from '@/server/modelle/BibiPartner';

import { AnfrageFehler, offeneKriterienJeBank } from './anfrage.server';
import {
  AUSSAGE_EINORDNUNGEN,
  EINORDNUNG_WERTE,
  aussageText,
  fragenZusammenstellen,
  protokollText
} from './gespraechLogik';

const datumDe = (d = new Date()) =>
  new Date(d).toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

async function bankOderFehler(bankId, orgId) {
  const bank = await BibiBankModell.findOne({ _id: bankId, ...mandantenSicht(orgId) })
    .select('name kategorie')
    .lean();
  if (!bank) throw new AnfrageFehler(404, 'Bank nicht gefunden');

  return bank;
}

/** Fragenliste je Bank (Schnappschuss beim Start). */
export async function fragenFuerBank(bankId, orgId) {
  const bank = await bankOderFehler(bankId, orgId);
  const id = String(bank._id);
  const [profile, katalog, luecken] = await Promise.all([
    ladeBankWissen([id], orgId),
    ladeStrategieKatalog(orgId),
    offeneKriterienJeBank([id], orgId)
  ]);
  // Ohne sichtbares Profil: leeres Profil → alles „unbekannt" → alles fragen.
  const profil = profile[id] ?? {
    bankId: id,
    bankName: bank.name,
    kategorie: bank.kategorie || '',
    ep2: {},
    regeln: [],
    qp: {},
    stand: ''
  };
  const wissensfragen = offeneWissensfragen(katalog?.regeln ?? [], profil);

  return { bank, fragen: fragenZusammenstellen(wissensfragen, luecken.get(id) ?? []) };
}

function anzeige(g) {
  return {
    id: String(g._id),
    bankId: String(g.bankId),
    bankName: g.bankName,
    partner: g.partner,
    status: g.status,
    fragen: g.fragen,
    notizen: g.notizen,
    erstellt: g.createdAt,
    abgeschlossenAm: g.abgeschlossenAm
  };
}

const eigen = (mandant) => ({ organizationId: mandant.orgId, ownerUserId: mandant.userId });

/** Laufendes Gespräch + frühere Gespräche + Kontakte (Partnerauswahl) einer Bank. */
export async function gespraecheLaden(mandant, bankId) {
  await verbinde();
  await bankOderFehler(bankId, mandant.orgId);
  const [liste, kontakte] = await Promise.all([
    BibiBankGespraechModell.find({ ...eigen(mandant), bankId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    BibiKontaktModell.find({ organizationId: mandant.orgId, bankId })
      .sort({ kreditentscheider: -1, hauptkontakt: -1, name: 1 })
      .select('name funktion kreditentscheider')
      .lean()
  ]);

  return {
    laufend: liste.find((g) => g.status === 'offen')
      ? anzeige(liste.find((g) => g.status === 'offen'))
      : null,
    frueher: liste
      .filter((g) => g.status !== 'offen')
      .map((g) => ({
        id: String(g._id),
        partner: g.partner,
        abgeschlossenAm: g.abgeschlossenAm,
        beantwortet: g.fragen.filter((f) => f.status === 'beantwortet').length
      })),
    kontakte: kontakte.map((k) => ({
      name: k.name,
      funktion: k.funktion || (k.kreditentscheider ? 'Kreditentscheider' : '')
    }))
  };
}

/** Neues Gespräch starten (läuft schon eins, wird es fortgesetzt). */
export async function gespraechStarten(mandant, bankId, partner = {}) {
  await verbinde();
  const laufend = await BibiBankGespraechModell.findOne({
    ...eigen(mandant),
    bankId,
    status: 'offen'
  }).lean();
  if (laufend) return anzeige(laufend);

  const { bank, fragen } = await fragenFuerBank(bankId, mandant.orgId);
  const doc = await BibiBankGespraechModell.create({
    ...eigen(mandant),
    bankId: bank._id,
    bankName: bank.name,
    partner: {
      name: String(partner.name ?? '')
        .trim()
        .slice(0, 120),
      funktion: String(partner.funktion ?? '')
        .trim()
        .slice(0, 120)
    },
    fragen
  });

  return anzeige(doc.toObject());
}

async function gespraechOderFehler(mandant, id) {
  const g = await BibiBankGespraechModell.findOne({ _id: id, ...eigen(mandant) }).lean();
  if (!g) throw new AnfrageFehler(404, 'Gespräch nicht gefunden');
  if (g.status !== 'offen') throw new AnfrageFehler(409, 'Gespräch ist bereits abgeschlossen');

  return g;
}

/**
 * Antwort zu einer Frage festhalten und sofort als Bankwissen speichern.
 *
 * @param {{key:string, antwort:string, einordnung:string}} eingabe
 */
export async function antwortErfassen(mandant, id, { key, antwort, einordnung }) {
  await verbinde();
  const g = await gespraechOderFehler(mandant, id);
  const frage = g.fragen.find((f) => f.key === key);
  if (!frage) throw new AnfrageFehler(404, 'Frage nicht gefunden');
  const text = String(antwort ?? '').trim();
  if (!text) throw new AnfrageFehler(400, 'Antwort fehlt');
  if (!EINORDNUNG_WERTE.includes(einordnung)) {
    throw new AnfrageFehler(400, `Einordnung muss eine von ${EINORDNUNG_WERTE.join(', ')} sein`);
  }

  const beleg = aussageText({ antwort: text, partner: g.partner, datum: datumDe() });
  let beobachtungId = '';
  let wikiId = '';
  if (AUSSAGE_EINORDNUNGEN.includes(einordnung) && istVokabularKriterium(frage.kriterium)) {
    const r = await schreibeBankAussage({
      bankId: String(g.bankId),
      kriterium: frage.kriterium,
      status: einordnung,
      text: beleg,
      caseId: `gespraech-${g._id}`,
      mandant
    });
    beobachtungId = r.beobachtungId;
  } else {
    // INFORMATION oder Kriterium außerhalb des Vokabulars: Banktext ins Wiki.
    const r = await wissenSpeichern({
      typ: 'kriterium',
      titel: `${frage.kriterium} — Aussage der Bank`,
      bankId: String(g.bankId),
      anbieter: g.bankName,
      inhalt: `${frage.frage}\n\n${beleg}${einordnung !== 'INFORMATION' ? `\nEinordnung: ${einordnung}` : ''}`,
      quelle: { art: 'manuell', referenz: `gespraech:${g._id}` },
      stand: new Date().toISOString().slice(0, 10),
      erstelltVon: mandant.email,
      tags: ['gespraech', 'kreditentscheider']
    });
    wikiId = String(r?.eintrag?._id ?? '');
  }

  const doc = await BibiBankGespraechModell.findOneAndUpdate(
    { _id: g._id, 'fragen.key': key },
    {
      $set: {
        'fragen.$.status': 'beantwortet',
        'fragen.$.antwort': text.slice(0, 4000),
        'fragen.$.einordnung': einordnung,
        'fragen.$.beobachtungId': beobachtungId,
        'fragen.$.wikiId': wikiId,
        'fragen.$.beantwortetAm': new Date()
      }
    },
    { new: true }
  ).lean();

  return anzeige(doc);
}

export async function frageUeberspringen(mandant, id, key) {
  await verbinde();
  const g = await gespraechOderFehler(mandant, id);
  const doc = await BibiBankGespraechModell.findOneAndUpdate(
    { _id: g._id, fragen: { $elemMatch: { key, status: { $ne: 'beantwortet' } } } },
    { $set: { 'fragen.$.status': 'uebersprungen' } },
    { new: true }
  ).lean();

  return anzeige(doc ?? g);
}

/** Übersprungene Frage wieder in die Reihe holen. */
export async function frageWiederOeffnen(mandant, id, key) {
  await verbinde();
  const g = await gespraechOderFehler(mandant, id);
  const doc = await BibiBankGespraechModell.findOneAndUpdate(
    { _id: g._id, fragen: { $elemMatch: { key, status: 'uebersprungen' } } },
    { $set: { 'fragen.$.status': 'offen' } },
    { new: true }
  ).lean();

  return anzeige(doc ?? g);
}

export async function notizHinzufuegen(mandant, id, text) {
  await verbinde();
  const g = await gespraechOderFehler(mandant, id);
  const sauber = String(text ?? '')
    .trim()
    .slice(0, 4000);
  if (!sauber) throw new AnfrageFehler(400, 'Notiz ist leer');
  const doc = await BibiBankGespraechModell.findOneAndUpdate(
    { _id: g._id },
    { $push: { notizen: { text: sauber, am: new Date() } } },
    { new: true }
  ).lean();

  return anzeige(doc);
}

/** Gespräch beenden: Protokoll als Bank-Notiz (Reiter „Notizen") ablegen. */
export async function gespraechAbschliessen(mandant, id) {
  await verbinde();
  const g = await gespraechOderFehler(mandant, id);
  const notiz = await BibiNotizModell.create({
    bankId: g.bankId,
    text: protokollText(g, datumDe()),
    tag: 'Gespräch Kreditentscheider',
    autor: mandant.name || mandant.email,
    organizationId: mandant.orgId
  });
  const doc = await BibiBankGespraechModell.findOneAndUpdate(
    { _id: g._id },
    { $set: { status: 'abgeschlossen', abgeschlossenAm: new Date(), notizId: String(notiz._id) } },
    { new: true }
  ).lean();

  return anzeige(doc);
}
