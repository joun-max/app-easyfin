// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Kriterien-Anfrage — Serverseite (Datenbank, Versand, Postfach-Abgleich).
//
// Fachlogik (Status, Empfängerwahl, Antworterkennung, Fristen): ./logik.js.
// Texte (juristische Freigabe offen): ../banken/texte.js.
//
// EMPFÄNGERQUELLE (Befund 01.10.2026): In Bibi sind live weder Partnerprofile
// (Beziehungsstatus) noch Ansprechpartner gepflegt. Die belastbare Adressquelle
// ist das EP2-Darlehensgeber-Verzeichnis (lib/darlehensgeberKontakte.js, 494
// Banken / 773 Kreditbetriebs-Kontakte) — das sind genau die Partnerbanken, bei
// denen über Europace eingereicht wird. Eigene Bibi-Kontakte (Häkchen
// „Kreditentscheider", Hauptkontakt) und die Zentral-E-Mail des Profils gehen
// vor, sobald sie gepflegt sind.
//
// VERSAND: ausschließlich über das EasyConnect-Postfach des Nutzers
// (mailKonto.sendeMail) — die Mail kommt von ihm, Antworten landen bei ihm und
// werden beim Abgleich per IMAP-Sync gefunden. Kein System-Absender.
//
// NUR aus API-Routen bzw. *.server.js importieren (zieht mongoose).
// ─────────────────────────────────────────────────────────────────────────────
import { randomUUID } from 'crypto';

import { ladeBankWissen } from '@/moduleNativ/antragsturbo/bankWissen.server';
import { mandantenSicht } from '@/moduleNativ/bibi/analysen/bankZugriff.server';
import { BIBI_KRITERIEN_KATALOG } from '@/moduleNativ/bibi/banken/kriterienKatalog';
import {
  ANFRAGE_MAX_KRITERIEN,
  anfrageBetreff,
  anfrageVersandInhalt,
  nachfassInhalt
} from '@/moduleNativ/bibi/banken/texte';
import { DARLEHENSGEBER_KONTAKTE } from '@/moduleNativ/bibi/lib/darlehensgeberKontakte';
import { institutsIndex, loeseInstitutAuf } from '@/moduleNativ/bibi/lib/institutsWissen';

import { anhaengeLaden, sendeMail, signaturFuer, syncAccount } from '@/server/mailKonto';
import { s3Ablegen, s3Konfiguriert } from '@/server/s3';
import { verbinde } from '@/server/suiteDb';
import { BibiBeobachtungModell, BibiWikiEintragModell } from '@/server/modelle/Bibi';
import BibiBankModell from '@/server/modelle/BibiBank';
import BibiDokumentModell from '@/server/modelle/BibiDokument';
import BibiKriterienAnfrageModell from '@/server/modelle/BibiKriterienAnfrage';
import { BibiKontaktModell, BibiPartnerProfilModell } from '@/server/modelle/BibiPartner';
import MailAccountModell from '@/server/modelle/MailAccount';
import MailMessageModell from '@/server/modelle/MailMessage';
import UserTodoModell from '@/server/modelle/UserTodo';

import {
  MAX_NACHFASS,
  NACHFASS_TAGE,
  OFFENE_STATUS,
  STATUS,
  STUFE_LABEL,
  antwortFinden,
  empfaengerWaehlen,
  istEmail,
  kriterienZeilen,
  nachfassBetreff,
  naechsterSchritt,
  normEmail
} from './logik';

/** Versand je API-Aufruf deckeln — eine Mail dauert mit IMAP-Ablage 2–4 s. */
export const MAX_VERSAND_JE_AUFRUF = 8;

/** Im Takt das Postfach höchstens so oft abrufen (Minuten). */
const TAKT_SYNC_ABSTAND_MIN = 60;

/** Anhänge, die nie ein Kriterienkatalog sind (Logos, Signaturbilder). */
const ANHANG_IGNORIEREN = /^image\//i;
const ANHANG_MAX_BYTES = 20 * 1024 * 1024;

class AnfrageFehler extends Error {
  constructor(status, meldung) {
    super(meldung);
    this.status = status;
  }
}
export { AnfrageFehler };

const datumDe = (d) =>
  new Date(d).toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

const heuteIso = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }).slice(0, 10);

/* ── Offene Kriterien je Bank ─────────────────────────────────────────────── */

/**
 * Katalogkriterien (69 EP2), zu denen für die Bank noch nichts vorliegt.
 * „Bekannt" ist ein Kriterium, wenn es im S7-Bankprofil steht (EP2/Annahme-
 * profil/Vermittleraussage), als Beobachtung erfasst ist oder wörtlich im
 * Bibi-Wiki der Bank vorkommt (Logik wie Reiter „Reverse Engineering").
 *
 * @returns {Promise<Map<string, Array<{name:string,bereich:string,typ:string}>>>}
 */
export async function offeneKriterienJeBank(bankIds, orgId) {
  const ids = [...new Set(bankIds.map(String))];
  const ergebnis = new Map(ids.map((id) => [id, []]));
  if (!ids.length) return ergebnis;

  const sicht = mandantenSicht(orgId);
  const [profile, beob, wiki] = await Promise.all([
    ladeBankWissen(ids, orgId),
    BibiBeobachtungModell.find({ bankId: { $in: ids }, ...sicht })
      .select('bankId parameter')
      .lean(),
    BibiWikiEintragModell.find({ bankId: { $in: ids }, ...sicht })
      .select('bankId titel inhalt')
      .lean()
  ]);

  const parameterJeBank = new Map();
  for (const b of beob) {
    const k = String(b.bankId);
    if (!parameterJeBank.has(k)) parameterJeBank.set(k, new Set());
    parameterJeBank.get(k).add(String(b.parameter ?? '').toLowerCase());
  }
  const wikiJeBank = new Map();
  for (const w of wiki) {
    const k = String(w.bankId);
    wikiJeBank.set(k, `${wikiJeBank.get(k) ?? ''}\n${w.titel}\n${w.inhalt}`.toLowerCase());
  }

  for (const id of ids) {
    const ep2 = profile[id]?.ep2 ?? {};
    const parameter = parameterJeBank.get(id) ?? new Set();
    const text = wikiJeBank.get(id) ?? '';
    ergebnis.set(
      id,
      BIBI_KRITERIEN_KATALOG.filter((k) => {
        const n = k.name.toLowerCase();

        return !ep2[k.name] && !parameter.has(n) && !text.includes(n);
      })
    );
  }

  return ergebnis;
}

/* ── Kandidaten (Banken mit Adresse) ──────────────────────────────────────── */

/**
 * Alle anschreibbaren Banken des Mandanten: EP2-Verzeichnis + eigene Kontakte.
 * Je Bank genau ein vorgeschlagener Empfänger (logik.empfaengerWaehlen).
 */
export async function kandidatenLaden(mandant) {
  await verbinde();
  const [banken, kontakte, profile, anfragen] = await Promise.all([
    BibiBankModell.find({ status: { $ne: 'archiviert' }, ...mandantenSicht(mandant.orgId) })
      .select('name notizen kategorie')
      .lean(),
    BibiKontaktModell.find({ organizationId: mandant.orgId }).lean(),
    BibiPartnerProfilModell.find({ organizationId: mandant.orgId })
      .select('bankId emailZentral bezStatus')
      .lean(),
    BibiKriterienAnfrageModell.find({ organizationId: mandant.orgId })
      .sort({ createdAt: -1 })
      .select('bankId status stufe')
      .lean()
  ]);

  const index = institutsIndex(banken);
  const bankNachId = new Map(banken.map((b) => [String(b._id), b]));
  const jeBank = new Map();
  const eintrag = (bankId) => {
    if (!jeBank.has(bankId)) {
      jeBank.set(bankId, { verzeichnis: [], bibiKontakte: [], emailZentral: '', bezStatus: '' });
    }

    return jeBank.get(bankId);
  };

  let ohneZuordnung = 0;
  for (const geber of DARLEHENSGEBER_KONTAKTE) {
    const mitMail = (geber.kontakte ?? []).filter((k) => istEmail(k.email));
    if (!mitMail.length) continue;
    const { bank } = loeseInstitutAuf(index, { name: geber.bank });
    if (!bank) {
      ohneZuordnung += 1;
      continue;
    }
    eintrag(String(bank._id)).verzeichnis.push(...mitMail);
  }
  for (const k of kontakte) eintrag(String(k.bankId)).bibiKontakte.push(k);
  for (const p of profile) {
    const e = eintrag(String(p.bankId));
    e.emailZentral = p.emailZentral || '';
    e.bezStatus = p.bezStatus || '';
  }

  const letzteAnfrage = new Map();
  for (const a of anfragen) {
    const k = String(a.bankId);
    if (!letzteAnfrage.has(k)) letzteAnfrage.set(k, a);
  }

  const kandidaten = [];
  for (const [bankId, daten] of jeBank) {
    const bank = bankNachId.get(bankId);
    if (!bank) continue;
    const empfaenger = empfaengerWaehlen(daten);
    if (!empfaenger) continue;
    const anfrage = letzteAnfrage.get(bankId);
    const alleAdressen = [
      ...daten.bibiKontakte.filter((k) => istEmail(k.email)),
      ...daten.verzeichnis
    ].map((k) => ({ name: String(k.name ?? ''), email: normEmail(k.email) }));
    kandidaten.push({
      bankId,
      bankName: bank.name,
      kategorie: bank.kategorie || '',
      bezStatus: daten.bezStatus,
      empfaenger,
      adressen: alleAdressen.filter(
        (a, i) => alleAdressen.findIndex((b) => b.email === a.email) === i
      ),
      anfrage: anfrage
        ? { id: String(anfrage._id), status: anfrage.status, stufe: anfrage.stufe }
        : null
    });
  }
  kandidaten.sort((a, b) => a.bankName.localeCompare(b.bankName, 'de'));

  return { kandidaten, ohneZuordnung };
}

/* ── Texte ────────────────────────────────────────────────────────────────── */

/** Grußzeile: mit hinterlegter Signatur nur der Gruß, sonst Gruß + Name. */
async function grussFuer(ownerUserId, name) {
  const sig = await signaturFuer(ownerUserId);
  if (sig.text) return 'Mit freundlichen Grüßen';

  return `Mit freundlichen Grüßen\n${String(name || '').trim()}`.trim();
}

/** Entwurf der Stufe für eine Anfrage (Erstanfrage oder Nachfassen). */
export function entwurfFuer(anfrage, stufe, gruss, offene = []) {
  if (stufe === 0) {
    return {
      betreff: anfrageBetreff(anfrage.bankName),
      text: anfrageVersandInhalt(kriterienZeilen(offene), gruss)
    };
  }
  const erst = anfrage.mails?.[0];

  return {
    betreff: nachfassBetreff(erst?.betreff || anfrageBetreff(anfrage.bankName), stufe),
    text: nachfassInhalt(stufe, gruss, erst?.text || '', datumDe(erst?.gesendetAm || new Date()))
  };
}

/* ── Anfragen lesen / anlegen / ändern ────────────────────────────────────── */

function anzeige(a) {
  return {
    id: String(a._id),
    bankId: String(a.bankId),
    bankName: a.bankName,
    empfaenger: a.empfaenger,
    status: a.status,
    stufe: a.stufe,
    stufeLabel: STUFE_LABEL[a.stufe] || `Stufe ${a.stufe}`,
    offeneKriterien: a.offeneKriterien,
    entwurf: a.entwurf,
    mails: (a.mails ?? []).map((m) => ({
      stufe: m.stufe,
      an: m.an,
      betreff: m.betreff,
      gesendetAm: m.gesendetAm
    })),
    ersterVersandAm: a.ersterVersandAm,
    letzterVersandAm: a.letzterVersandAm,
    naechsterSchrittAm:
      a.status === STATUS.WARTET && a.letzterVersandAm
        ? new Date(new Date(a.letzterVersandAm).getTime() + NACHFASS_TAGE * 86_400_000)
        : null,
    antwort: a.antwort?.datum ? a.antwort : null,
    fehler: a.fehler,
    abgeglichenAm: a.abgeglichenAm,
    aktualisiert: a.updatedAt
  };
}

export async function anfragenLaden(mandant) {
  await verbinde();
  const [anfragen, konto] = await Promise.all([
    BibiKriterienAnfrageModell.find({
      organizationId: mandant.orgId,
      ownerUserId: mandant.userId
    })
      .sort({ updatedAt: -1 })
      .limit(2000)
      .lean(),
    MailAccountModell.findOne({ ownerUserId: mandant.userId })
      .sort({ updatedAt: -1 })
      .select('email status')
      .lean()
  ]);

  return {
    anfragen: anfragen.map(anzeige),
    postfach: konto ? { email: konto.email, status: konto.status } : null,
    nachfassTage: NACHFASS_TAGE,
    maxNachfass: MAX_NACHFASS
  };
}

/**
 * Erstanfragen als Entwürfe anlegen (Status „freigabe"). Banken mit laufender
 * Anfrage oder ohne offene Kriterien werden übersprungen (mit Grund).
 *
 * @param {Array<{bankId:string, empfaenger?:{name?:string,email?:string}}>} auswahl
 */
export async function entwuerfeAnlegen(mandant, auswahl) {
  await verbinde();
  const { kandidaten } = await kandidatenLaden(mandant);
  const nachBank = new Map(kandidaten.map((k) => [k.bankId, k]));

  const gewuenscht = (auswahl ?? []).filter((x) => nachBank.has(String(x?.bankId)));
  const laufend = await BibiKriterienAnfrageModell.find({
    organizationId: mandant.orgId,
    bankId: { $in: gewuenscht.map((x) => x.bankId) },
    status: { $in: OFFENE_STATUS }
  })
    .select('bankId')
    .lean();
  const laufendSet = new Set(laufend.map((a) => String(a.bankId)));

  const offeneJeBank = await offeneKriterienJeBank(
    gewuenscht.map((x) => x.bankId),
    mandant.orgId
  );
  const konto = await MailAccountModell.findOne({ ownerUserId: mandant.userId })
    .sort({ updatedAt: -1 })
    .select('anzeigeName')
    .lean();
  const gruss = await grussFuer(mandant.userId, konto?.anzeigeName || mandant.name);

  const angelegt = [];
  const uebersprungen = [];
  for (const x of gewuenscht) {
    const k = nachBank.get(String(x.bankId));
    if (laufendSet.has(k.bankId)) {
      uebersprungen.push({ bankName: k.bankName, grund: 'Anfrage läuft bereits' });
      continue;
    }
    const offene = (offeneJeBank.get(k.bankId) ?? []).slice(0, ANFRAGE_MAX_KRITERIEN);
    if (!offene.length) {
      uebersprungen.push({ bankName: k.bankName, grund: 'Alle Katalogkriterien bekannt' });
      continue;
    }
    const wunsch = x.empfaenger && istEmail(x.empfaenger.email) ? x.empfaenger : null;
    const empfaenger = wunsch
      ? {
          name: String(wunsch.name ?? '').trim(),
          email: normEmail(wunsch.email),
          funktion: '',
          quelle: 'manuell'
        }
      : k.empfaenger;
    const basis = { bankName: k.bankName, mails: [] };
    // eslint-disable-next-line no-await-in-loop
    const doc = await BibiKriterienAnfrageModell.create({
      organizationId: mandant.orgId,
      ownerUserId: mandant.userId,
      bankId: k.bankId,
      bankName: k.bankName,
      empfaenger,
      status: STATUS.FREIGABE,
      stufe: 0,
      offeneKriterien: offene.map((o) => o.name),
      entwurf: entwurfFuer(basis, 0, gruss, offene)
    });
    angelegt.push(anzeige(doc.toObject()));
  }

  return { angelegt, uebersprungen };
}

/** Entwurf vor der Freigabe ändern (Empfänger, Betreff, Text). */
export async function entwurfAendern(mandant, id, aenderung = {}) {
  await verbinde();
  const set = {};
  if (aenderung.empfaengerEmail !== undefined) {
    if (!istEmail(aenderung.empfaengerEmail))
      throw new AnfrageFehler(400, 'Ungültige E-Mail-Adresse');
    set['empfaenger.email'] = normEmail(aenderung.empfaengerEmail);
    set['empfaenger.name'] = String(aenderung.empfaengerName ?? '').trim();
    set['empfaenger.quelle'] = 'manuell';
  }
  if (typeof aenderung.betreff === 'string')
    set['entwurf.betreff'] = aenderung.betreff.slice(0, 300);
  if (typeof aenderung.text === 'string') set['entwurf.text'] = aenderung.text.slice(0, 20000);
  if (!Object.keys(set).length) throw new AnfrageFehler(400, 'Keine Änderung übergeben');

  const doc = await BibiKriterienAnfrageModell.findOneAndUpdate(
    {
      _id: id,
      organizationId: mandant.orgId,
      ownerUserId: mandant.userId,
      status: { $in: [STATUS.FREIGABE, STATUS.FEHLER] }
    },
    { $set: set },
    { new: true }
  ).lean();
  if (!doc) throw new AnfrageFehler(404, 'Entwurf nicht gefunden oder bereits versendet');

  return anzeige(doc);
}

/* ── Freigabe = Versand ───────────────────────────────────────────────────── */

/**
 * Freigegebene Entwürfe über das Postfach des Nutzers versenden. Höchstens
 * MAX_VERSAND_JE_AUFRUF je Aufruf — die Oberfläche ruft in Runden nach.
 * Jede Anfrage wird vorher atomar auf „sendet" gesetzt (kein Doppelversand
 * bei Doppelklick oder parallelem Aufruf).
 */
export async function freigeben(mandant, ids) {
  await verbinde();
  const konto = await MailAccountModell.findOne({ ownerUserId: mandant.userId })
    .sort({ updatedAt: -1 })
    .lean();
  if (!konto) {
    throw new AnfrageFehler(
      409,
      'Kein EasyConnect-Postfach eingerichtet — bitte zuerst unter EasyConnect → Postfach dein Mailkonto verbinden.'
    );
  }

  const gesendet = [];
  const fehler = [];
  const liste = [...new Set((ids ?? []).map(String))];
  for (const id of liste.slice(0, MAX_VERSAND_JE_AUFRUF)) {
    // eslint-disable-next-line no-await-in-loop
    const a = await BibiKriterienAnfrageModell.findOneAndUpdate(
      {
        _id: id,
        organizationId: mandant.orgId,
        ownerUserId: mandant.userId,
        status: { $in: [STATUS.FREIGABE, STATUS.FEHLER] }
      },
      { $set: { status: STATUS.SENDET, fehler: '' } },
      { new: true }
    ).lean();
    if (!a) continue;

    const an = normEmail(a.empfaenger?.email);
    const betreff = String(a.entwurf?.betreff ?? '').trim();
    const text = String(a.entwurf?.text ?? '').trim();
    const zurueck = async (meldung) => {
      await BibiKriterienAnfrageModell.updateOne(
        { _id: a._id },
        { $set: { status: STATUS.FEHLER, fehler: meldung } }
      );
      fehler.push({ id, bankName: a.bankName, fehler: meldung });
    };
    if (!istEmail(an)) {
      // eslint-disable-next-line no-await-in-loop
      await zurueck('Kein gültiger Empfänger');
      continue;
    }
    if (!betreff || !text) {
      // eslint-disable-next-line no-await-in-loop
      await zurueck('Betreff oder Text fehlt');
      continue;
    }

    // Nachfassen antwortet auf die letzte eigene Mail → bleibt im Thread.
    const vorher = (a.mails ?? []).at(-1)?.messageId || '';
    // eslint-disable-next-line no-await-in-loop
    const r = await sendeMail(konto, {
      an: [an],
      betreff,
      text,
      ...(vorher ? { inReplyTo: vorher } : {})
    });
    if (!r.ok) {
      // eslint-disable-next-line no-await-in-loop
      await zurueck(`Versand fehlgeschlagen: ${r.fehler}`);
      continue;
    }

    const jetzt = new Date();
    // eslint-disable-next-line no-await-in-loop
    await BibiKriterienAnfrageModell.updateOne(
      { _id: a._id },
      {
        $set: {
          status: STATUS.WARTET,
          accountId: konto._id,
          letzterVersandAm: jetzt,
          ...(a.ersterVersandAm ? {} : { ersterVersandAm: jetzt }),
          entwurf: { betreff: '', text: '' }
        },
        $push: {
          mails: {
            stufe: a.stufe,
            an,
            betreff,
            text,
            messageId: r.messageId || '',
            gesendetAm: jetzt
          }
        }
      }
    );
    gesendet.push({ id, bankName: a.bankName, stufe: a.stufe });
  }

  return { gesendet, fehler, rest: Math.max(0, liste.length - MAX_VERSAND_JE_AUFRUF) };
}

/** Anfragen beenden (kein weiteres Nachfassen). */
export async function abbrechen(mandant, ids) {
  await verbinde();
  const r = await BibiKriterienAnfrageModell.updateMany(
    {
      _id: { $in: ids },
      organizationId: mandant.orgId,
      ownerUserId: mandant.userId,
      status: { $in: OFFENE_STATUS }
    },
    { $set: { status: STATUS.ABGEBROCHEN, entwurf: { betreff: '', text: '' } } }
  );

  return { geaendert: r.modifiedCount ?? 0 };
}

/** Antwort kam auf anderem Weg (Telefon, Portal) — von Hand als beantwortet setzen. */
export async function alsBeantwortet(mandant, id, notiz = '') {
  await verbinde();
  const doc = await BibiKriterienAnfrageModell.findOneAndUpdate(
    { _id: id, organizationId: mandant.orgId, ownerUserId: mandant.userId },
    {
      $set: {
        status: STATUS.BEANTWORTET,
        entwurf: { betreff: '', text: '' },
        antwort: {
          von: '',
          betreff: '',
          datum: new Date(),
          snippet: String(notiz).slice(0, 500),
          anhaenge: [],
          dokumentIds: [],
          erkannt: 'manuell'
        }
      }
    },
    { new: true }
  ).lean();
  if (!doc) throw new AnfrageFehler(404, 'Anfrage nicht gefunden');

  return anzeige(doc);
}

/* ── Abgleich: Antworten erkennen, nachfassen, eskalieren ─────────────────── */

/** Anhänge einer Antwort als BibiDokument („Kriterien") an die Bank legen. */
async function anhaengeUebernehmen(anfrage, mailMessageId) {
  if (!s3Konfiguriert()) return [];
  const r = await anhaengeLaden(mailMessageId, anfrage.ownerUserId);
  if (!r.ok) {
    console.warn('[kriterienanfrage] Anhänge nicht ladbar:', r.fehler);

    return [];
  }
  const ids = [];
  for (const a of r.anhaenge) {
    if (ANHANG_IGNORIEREN.test(a.contentType) || a.size > ANHANG_MAX_BYTES) continue;
    const sicher = String(a.filename)
      .replace(/[^\w.\-äöüÄÖÜß ]+/g, '_')
      .slice(0, 120);
    const key = `bibi/${anfrage.bankId}/kriterien/${randomUUID()}-${sicher}`;
    try {
      // eslint-disable-next-line no-await-in-loop
      await s3Ablegen(key, a.content, a.contentType);
      // eslint-disable-next-line no-await-in-loop
      const doc = await BibiDokumentModell.create({
        bankId: anfrage.bankId,
        name: a.filename,
        kategorie: 'Kriterien',
        s3Key: key,
        dateiGroesse: a.size,
        mimeType: a.contentType,
        quelle: 'mail',
        stand: heuteIso(),
        organizationId: anfrage.organizationId
      });
      ids.push(doc._id);
    } catch (e) {
      console.warn('[kriterienanfrage] Anhang nicht abgelegt:', a.filename, e?.message);
    }
  }

  return ids;
}

async function eskalieren(anfrage) {
  const todo = await UserTodoModell.create({
    userId: String(anfrage.ownerUserId),
    orgId: String(anfrage.organizationId),
    titel: `Kriterienkatalog ${anfrage.bankName}: keine Antwort nach ${MAX_NACHFASS + 1} Mails — anrufen?`,
    faellig: heuteIso(),
    notiz: `Bibi hat am ${datumDe(anfrage.ersterVersandAm)} an ${anfrage.empfaenger?.email} geschrieben und ${MAX_NACHFASS}× nachgefasst. Nächster Schritt: Kreditentscheider/Vertriebsbetreuer direkt ansprechen (Bibi → Anbieter-Kartei → ${anfrage.bankName} → Gespräch).`,
    prioritaet: 'normal',
    ord: Date.now()
  });
  await BibiKriterienAnfrageModell.updateOne(
    { _id: anfrage._id },
    { $set: { status: STATUS.ESKALIERT, todoId: String(todo._id) } }
  );
}

/**
 * Postfach-Abgleich für laufende Anfragen.
 *
 * @param {{orgId?:string, userId?:string, imap?:boolean|'auto', jetzt?:Date}} optionen
 *   imap true   = Postfach jetzt abrufen (Knopf „Jetzt abgleichen")
 *   imap 'auto' = nur, wenn der letzte Abgleich > TAKT_SYNC_ABSTAND_MIN her ist (Takt)
 *   ohne orgId  = alle Mandanten (Takt)
 */
export async function abgleichen({ orgId, userId, imap = true, jetzt = new Date() } = {}) {
  await verbinde();
  const filter = {
    status: { $in: [STATUS.WARTET, STATUS.FREIGABE, STATUS.FEHLER] },
    'mails.0': { $exists: true },
    ...(orgId ? { organizationId: orgId } : {}),
    ...(userId ? { ownerUserId: userId } : {})
  };
  const offen = await BibiKriterienAnfrageModell.find(filter).limit(3000).lean();

  const bericht = {
    geprueft: offen.length,
    beantwortet: [],
    nachfassEntwuerfe: [],
    eskaliert: [],
    fehler: []
  };
  const jeKonto = new Map();
  for (const a of offen) {
    const k = String(a.accountId ?? '');
    if (!k) continue;
    if (!jeKonto.has(k)) jeKonto.set(k, []);
    jeKonto.get(k).push(a);
  }

  for (const [accountId, liste] of jeKonto) {
    const zuletzt = Math.max(...liste.map((a) => new Date(a.abgeglichenAm ?? 0).getTime()));
    const abrufen =
      imap === true ||
      (imap === 'auto' && jetzt.getTime() - zuletzt > TAKT_SYNC_ABSTAND_MIN * 60_000);
    if (abrufen) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const s = await syncAccount(accountId);
        if (!s.ok) bericht.fehler.push(`Postfach-Abruf: ${s.fehler}`);
      } catch (e) {
        bericht.fehler.push(`Postfach-Abruf: ${e?.message ?? e}`);
      }
    }

    const ab = new Date(Math.min(...liste.map((a) => new Date(a.ersterVersandAm).getTime())));
    // eslint-disable-next-line no-await-in-loop
    const eingang = await MailMessageModell.find({
      accountId,
      richtung: 'ein',
      datum: { $gte: ab }
    })
      .select('messageId inReplyTo von datum betreff snippet anhaenge')
      .sort({ datum: 1 })
      .limit(5000)
      .lean();

    // Takt-Anfragen: Gruß aus dem Konto (keine Sitzung vorhanden).
    // eslint-disable-next-line no-await-in-loop
    const konto = await MailAccountModell.findById(accountId).select('anzeigeName').lean();

    for (const a of liste) {
      const treffer = antwortFinden(a, eingang);
      if (treffer) {
        // eslint-disable-next-line no-await-in-loop
        const dokumentIds = treffer.anhaenge?.length
          ? await anhaengeUebernehmen(a, treffer._id)
          : [];
        // eslint-disable-next-line no-await-in-loop
        await BibiKriterienAnfrageModell.updateOne(
          { _id: a._id },
          {
            $set: {
              status: STATUS.BEANTWORTET,
              entwurf: { betreff: '', text: '' },
              abgeglichenAm: jetzt,
              antwort: {
                mailMessageId: treffer._id,
                von: treffer.von?.adresse || '',
                betreff: treffer.betreff || '',
                datum: treffer.datum,
                snippet: treffer.snippet || '',
                anhaenge: (treffer.anhaenge ?? []).map((x) => x.filename),
                dokumentIds,
                erkannt: 'automatisch'
              }
            }
          }
        );
        bericht.beantwortet.push(a.bankName);
        continue;
      }

      const schritt = naechsterSchritt(a, jetzt);
      if (schritt === 'nachfassen') {
        const stufe = Number(a.stufe ?? 0) + 1;
        // eslint-disable-next-line no-await-in-loop
        const gruss = await grussFuer(a.ownerUserId, konto?.anzeigeName);
        // eslint-disable-next-line no-await-in-loop
        await BibiKriterienAnfrageModell.updateOne(
          { _id: a._id, status: STATUS.WARTET },
          {
            $set: {
              status: STATUS.FREIGABE,
              stufe,
              entwurf: entwurfFuer(a, stufe, gruss),
              abgeglichenAm: jetzt
            }
          }
        );
        bericht.nachfassEntwuerfe.push(a.bankName);
      } else if (schritt === 'eskalieren') {
        // eslint-disable-next-line no-await-in-loop
        await eskalieren(a);
        bericht.eskaliert.push(a.bankName);
      } else if (abrufen) {
        // eslint-disable-next-line no-await-in-loop
        await BibiKriterienAnfrageModell.updateOne(
          { _id: a._id },
          { $set: { abgeglichenAm: jetzt } }
        );
      }
    }
  }

  return bericht;
}
