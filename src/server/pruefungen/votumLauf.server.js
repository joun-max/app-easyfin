// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum V3 — LAUF (SERVER, mongoose). NUR aus API-Routen importieren.
//
// EINE Stelle, die für einen Plattform-Fall und EIN gewähltes Angebot alle
// Prüfketten der Suite ausführt und zu einem Votum verdichtet:
//
//   ladeCaseVoll + ladePlattformDoc  Fall-Aggregat + EP2-Body (Mandantengrenze)
//   ergaenzeAusProAkte               Pro-Akte-Listen (Verbindlichkeiten, Vermögen,
//                                    Lebenshaltung, Prüfungen) ins Aggregat
//   darlehenAusAngebot               gewähltes Angebot = Neuaufnahme am Objekt
//   antragsreife / berechneKennzahlen
//   pruefeRegulatorik → baueKreditvotum   (deterministischer Kern)
//   pruefeRichtlinien                Arena-Regelwerk mit dem Bankprofil der Bank
//   ladeRegelnProBank → pruefeBankMachbarkeit   (Bibi-Annahmeregeln der Bank)
//   ladeBankWissen → bankWissenFuerDossier      (EP2-Finanzierungskriterien, S7)
//   ladeBilanzKontext → bewerteBankBilanzen     (Finanzstärke der Bank)
//   workflowState.fallchat           Bibi-Grund-/Bankcheck-Stand
//   arenaLaeufeFuerFall              letzter Arena-Lauf (Bankvotum)
//   fuegeVotumZusammen               Ampel/Punkte/Texte (angebotVotum.js)
//   kiAufruf                         ERKLÄRENDE Schicht — Ampel/Punkte bleiben
//                                    deterministisch; ohne KI-Schlüssel oder bei
//                                    KI-Fehler kommt das Votum trotzdem.
//
// Datenschutz der KI-Schicht wie in der Antragsarena: maskiertes Dossier
// (keine Namen, Kontaktdaten, Geburtsdaten, Steuer-ID, IBAN, Straße).
// ─────────────────────────────────────────────────────────────────────────────
import { antragsreife } from '@/moduleNativ/antragsturbo/antragsreife';
import { ladeRegelnProBank } from '@/moduleNativ/antragsturbo/bankKontext.server';
import { pruefeBankMachbarkeit } from '@/moduleNativ/antragsturbo/bankMachbarkeit';
import { bankNachName, ladeBankWissen } from '@/moduleNativ/antragsturbo/bankWissen.server';
import { istObjectId, ladeCaseVoll, ladeDokumente } from '@/moduleNativ/antragsturbo/caseVoll.server';
import { bankSchluessel } from '@/moduleNativ/antragsturbo/fallchatStufen';
import { berechneKennzahlen, ergaenzeKennzahlen } from '@/moduleNativ/antragsturbo/kennzahlen';
import { berechneSignale } from '@/moduleNativ/antragsturbo/strategien';
import { bankprofilAus } from '@/server/arena/bankprofil';
import { arenaLaeufeFuerFall } from '@/server/arena/dienst.server';
import {
  bankWissenFuerDossier,
  baueDossier,
  relevanteInformationsKriterien
} from '@/server/arena/dossier';
import { pruefeRichtlinien } from '@/server/arena/richtlinien';
import { kiAufruf } from '@/server/bibiKi';
import configs from '@/configs/config';
import { angebotsAdresse, annahmewahrscheinlichkeit, holeAngebotsDetails } from '@/server/ep2/angebote';
import { holeVorgaenge } from '@/server/ep2/ereignisse';
import { ladePlattformDoc } from '@/server/plattformFall';

import {
  angebotKompakt,
  darlehenAusAngebot,
  fuegeVotumZusammen
} from './angebotVotum';
import { bewerteBankBilanzen } from './bilanzabgleich';
import { ladeBilanzKontext } from './bilanzKontext.server';
import { ergaenzeFallKontext, regulierungsKatalogLaden } from './fallKontext.server';
import { baueKreditvotum } from './kreditvotum';
import { ergaenzeAusProAkte, pruefungenAusProAkte } from './proAkteBruecke';
import { pruefeRegulatorik } from './regulatorik';

/** Pflicht-Hinweis — serverseitig erzwungen (rechtsnah; jur. Freigabe offen). */
export const PFLICHT_HINWEIS =
  'Automatisch erstellte Ersteinschätzung auf Basis der erfassten Falldaten, der ' +
  'Annahmebedingungen der Bank und der Europace-Angebotsdaten — Entscheidungsunterstützung ' +
  'für den Vermittler, kein Bankvotum und keine Kreditentscheidung.';

const KI_TIMEOUT_MS = 60000;

const KI_SCHEMA = {
  type: 'object',
  properties: {
    zusammenfassung: {
      type: 'string',
      description: '3–5 deutsche Sätze: Gesamtbild für dieses Angebot bei dieser Bank'
    },
    staerken: { type: 'array', items: { type: 'string' } },
    schwaechen: { type: 'array', items: { type: 'string' } },
    auflagen: {
      type: 'array',
      items: { type: 'string' },
      description: 'Konkrete Bedingungen/Unterlagen für die Einreichung bei genau dieser Bank'
    },
    fehlendeAngaben: { type: 'array', items: { type: 'string' } },
    einreichungsempfehlung: {
      type: 'string',
      description: 'EIN Satz: einreichen / mit Nachbesserung einreichen / Bank wechseln — mit Grund'
    }
  },
  required: ['zusammenfassung', 'staerken', 'schwaechen', 'auflagen', 'einreichungsempfehlung'],
  additionalProperties: false
};

const KI_SYSTEM = [
  'Du bist ein erfahrener Kreditanalyst für deutsche Baufinanzierungen und formulierst',
  'ein internes Vermittler-Votum für EIN konkretes Europace-Angebot bei EINER Bank',
  '(KEINE Kreditentscheidung, KEIN Bankvotum).',
  '',
  'Du bekommst ein maskiertes Dossier (AT1 = Antragsteller mit dem höheren Einkommen),',
  'das gewählte Angebot (Konditionen, Europace-Machbarkeit), das Bankprofil, die',
  'Bankaussagen zu den Europace-Finanzierungskriterien, das Bibi-Annahmescoring der',
  'Bank, die Regulatorik-Befunde, die Richtlinien-Befunde (Stresszins-Haushaltsrechnung)',
  'und das DETERMINISTISCHE Ergebnis (Ampel, Punkte, Risiken, Auflagen).',
  '',
  'Regeln:',
  '- Ampel und Punkte stehen fest — du erklärst sie, du änderst sie nicht.',
  '- Argumentiere mit den Bankaussagen und dem Bankprofil, nicht mit Marktdurchschnitt.',
  '- Jede Schwäche/Auflage nennt den Beleg (Kriterium, Befund, Kennzahl).',
  '- Datenlücken NICHT raten; fehlende Kernangaben unter fehlendeAngaben.',
  '- Alle Texte deutsch, konkret, je Punkt EIN Satz; keine Namen, keine Kontaktdaten.'
].join('\n');

/**
 * Bank zum Angebot auflösen (Bibi-Bank per Anbietername) — ohne Treffer ein
 * generisches Profil. Liefert Profil + Bank-Doc (für Regeln/Wissen).
 */
async function bankZumAngebot(anbieterName) {
  const bankDoc = anbieterName ? await bankNachName(anbieterName) : null;
  const profil = bankprofilAus(bankDoc);

  return {
    bankDoc,
    profil,
    bank: {
      bankId: profil.bankId || null,
      bankName: profil.bankName || anbieterName || '',
      kategorie: profil.kategorie || '',
      profilTyp: profil.typ,
      profilTitel: profil.titel,
      besonderheiten: profil.besonderheiten,
      aufgeloest: Boolean(bankDoc?._id)
    }
  };
}

/** Letzter abgeschlossener Arena-Lauf — bevorzugt zur selben Bank. */
async function letzterArenaLauf(fallId, mandant, bankName) {
  try {
    const laeufe = await arenaLaeufeFuerFall({ fallId, mandant, limit: 10 });
    const fertig = laeufe.filter((l) => l.status === 'abgeschlossen' && l.plan);
    const passend =
      fertig.find((l) => bankName && bankSchluessel(l.bankName) === bankSchluessel(bankName)) ??
      fertig[0];
    if (!passend) return null;

    return {
      laufId: passend.laufId,
      bankName: passend.bankName || '',
      bankvotum: passend.plan?.bankvotum ?? 'keins',
      am: passend.abgeschlossenAm ?? passend.erstelltAm ?? null,
      auflagen: (passend.plan?.auflagen ?? []).slice(0, 5)
    };
  } catch (fehler) {
    console.error('[votumLauf] Arena-Läufe nicht ladbar:', fehler?.message || fehler);

    return null;
  }
}

/**
 * Kreditvotum für einen Fall und ein Angebot erstellen.
 *
 * @param {object} p
 * @param {string} p.fallId        Plattform-Id (applications._id)
 * @param {object} [p.angebot]     EP2-Ergebniszeile (flach) — ohne: bankneutral
 * @param {Array}  [p.anmerkungen] Berater-Anmerkungen [{label, text}]
 * @param {object} p.mandant       aus mandantOderAntwort()
 * @param {boolean} [p.mitKi]      KI-Erklärung anfordern (Default true)
 * @param {Date}   [p.heute]
 * @returns {Promise<{ok:true, votum:object}|{ok:false, status:number, error:string}>}
 */
export async function erstelleKreditvotum({
  fallId,
  angebot,
  anmerkungen = [],
  mandant,
  mitKi = true,
  heute = new Date(),
  // Anfrage des Aufrufers (Bearer/Cookie) — nur für die Europace-Angebotsdetails
  // (Meldungen + Berechnungen des gewählten Angebots) nötig; ohne req entfällt
  // dieser Block, das Votum entsteht trotzdem.
  req = null
}) {
  if (!istObjectId(fallId)) return { ok: false, status: 400, error: 'Ungültige Vorgangs-ID' };

  const [fullRoh, doc] = await Promise.all([
    ladeCaseVoll(fallId, mandant),
    ladePlattformDoc(fallId, mandant, { projection: { data: 1, caseId: 1 } })
  ]);
  if (!fullRoh || !doc) return { ok: false, status: 404, error: 'Vorgang nicht gefunden' };
  const body = doc.data ?? {};

  // ── Aggregat: Pro-Akte + gewähltes Angebot als Neuaufnahme ───────────────
  const kompakt = angebotKompakt(angebot);
  const wunsch = (fullRoh.immobilien ?? []).find((i) => i?.typ === 'wunsch');
  const neueDarlehen = darlehenAusAngebot(kompakt, String(wunsch?._id ?? 'finanzierungsobjekt'));
  const mitPro = ergaenzeAusProAkte(fullRoh, body);
  const full = await ergaenzeFallKontext({
    ...mitPro,
    darlehen: [...(mitPro.darlehen ?? []), ...neueDarlehen],
    ...(kompakt?.darlehensSumme !== undefined
      ? {
          finanzierungswunsch: {
            ...(mitPro.finanzierungswunsch ?? {}),
            darlehensbetrag: kompakt.darlehensSumme,
            zinsbindungJahre: kompakt.zinsbindungJahre ?? mitPro.finanzierungswunsch?.zinsbindungJahre,
            tilgungSatz: kompakt.tilgungProzent ?? mitPro.finanzierungswunsch?.tilgungSatz
          }
        }
      : {})
  });

  const [dokumente, katalog] = await Promise.all([ladeDokumente(fallId), regulierungsKatalogLaden()]);

  // ── Kennzahlen: Darlehensbedarf/BLA aus dem Angebot (nicht geschätzt) ────
  const kennzahlenRoh = berechneKennzahlen(full, undefined, heute);
  const kennzahlen = { ...kennzahlenRoh };
  if (kompakt?.darlehensSumme !== undefined) {
    kennzahlen.darlehensbedarf = kompakt.darlehensSumme;
    const basis = kennzahlenRoh.marktwert ?? kennzahlenRoh.kaufpreis;
    kennzahlen.beleihungsauslaufProzent =
      kompakt.beleihungsauslaufProzent ??
      (basis ? Math.round((kompakt.darlehensSumme / basis) * 1000) / 10 : undefined);
    kennzahlen.geschaetzt = (kennzahlenRoh.geschaetzt ?? []).filter(
      (g) => g !== 'darlehensbedarf' && g !== 'beleihungsauslaufProzent'
    );
  }

  // ── Deterministischer Kern ───────────────────────────────────────────────
  const reife = antragsreife(full, dokumente);
  const regulatorik = pruefeRegulatorik(full, {
    dokumente,
    heute,
    katalogEintraege: katalog.eintraege,
    katalogStand: katalog.stand
  });
  const kern = baueKreditvotum(full, regulatorik, {
    heute,
    bearbeiter: mandant.name || mandant.email
  });

  // ── Bank ─────────────────────────────────────────────────────────────────
  const { bankDoc, profil, bank } = await bankZumAngebot(kompakt?.anbieter);
  const richtlinien = pruefeRichtlinien(kennzahlen, full, profil);
  const signale = berechneSignale(full);
  const relevanteKriterien = relevanteInformationsKriterien(signale);

  let machbarkeit;
  let bankWissen;
  let bankBilanz;
  const hinweise = [];
  if (bankDoc?._id) {
    const bankId = String(bankDoc._id);
    try {
      const regelnProBank = await ladeRegelnProBank([bankDoc], mandant.orgId);
      machbarkeit = pruefeBankMachbarkeit(
        ergaenzeKennzahlen(body, full, heute),
        regelnProBank[bankId] ?? [],
        { bankId, bankName: bankDoc.name, regulatorikAmpel: regulatorik.zusammenfassung.ampel, now: heute }
      );
    } catch (fehler) {
      hinweise.push(`Bank-Annahmescoring nicht berechenbar: ${fehler?.message ?? fehler}`);
    }
    try {
      const profile = await ladeBankWissen([bankId], mandant.orgId);
      bankWissen = bankWissenFuerDossier(profile[bankId], signale);
    } catch (fehler) {
      hinweise.push(`Bankwissen nicht ladbar: ${fehler?.message ?? fehler}`);
    }
    try {
      const ctx = await ladeBilanzKontext([{ bankId, bankName: bankDoc.name }], mandant.orgId);
      const bilanz = bewerteBankBilanzen([{ bankId, bankName: bankDoc.name }], { ...ctx, heute });
      bankBilanz = (bilanz?.banken ?? [])[0];
    } catch (fehler) {
      hinweise.push(`Bilanzabgleich nicht möglich: ${fehler?.message ?? fehler}`);
    }
  } else if (kompakt?.anbieter) {
    hinweise.push(`Bank „${kompakt.anbieter}" nicht in der Bibi-Bankdatenbank — generisches Profil, kein Annahmescoring.`);
  }

  // ── Bibi-Fallchat + Arena ────────────────────────────────────────────────
  const fc = full.workflowState?.fallchat ?? {};
  const fallchat = {
    grundAbgeschlossen: Boolean(fc.grund?.abgeschlossenAm),
    bankAbgeschlossen: bank.bankName
      ? Boolean(fc.banken?.[bankSchluessel(bank.bankName)]?.abgeschlossenAm)
      : null,
    bankName: bank.bankName || null
  };
  const arena = await letzterArenaLauf(fallId, mandant, bank.bankName);

  // ── Europace-Meldungen + Berechnungen des Angebots (Martin 01.10.2026) ───
  let ep2 = null;
  const adresse = angebotsAdresse(angebot);
  if (adresse && req) {
    try {
      const token = req.suiteToken || String(req.headers?.authorization ?? '').replace(/^Bearer\s+/i, '');
      const pools = await holeVorgaenge({
        apiBasis: configs.api,
        token,
        cookie: String(req.headers?.cookie ?? ''),
        loanApplicationId: fallId
      });
      const pool = pools.ok ? pools.vorgaenge.find((v) => v.vorgangsnummer === adresse.vorgangsnummer) : null;
      if (pool?.partnerId) {
        const details = await holeAngebotsDetails({
          vorgangsnummer: adresse.vorgangsnummer,
          listId: adresse.listId,
          nr: adresse.nr,
          partnerId: pool.partnerId,
          clientId: process.env.EUROPACE_CLIENT_ID,
          clientSecret: process.env.EUROPACE_CLIENT_SECRET
        });
        if (details.ok) {
          ep2 = {
            gruppen: details.gruppen,
            berechnungen: details.berechnungen,
            fehler: details.fehler,
            annahme: annahmewahrscheinlichkeit({
              machbarkeit: kompakt?.machbarkeit,
              gruppen: details.gruppen,
              haushalt: details.berechnungen?.haushaltsrechnung,
              bankScore: machbarkeit?.machbarkeitScore,
              bankRegelAnzahl: machbarkeit?.regelAnzahl,
              votumAmpel: kern.gesamteinschaetzung?.ampel
            })
          };
        } else {
          hinweise.push(`Europace-Angebotsdetails nicht ladbar: ${details.fehler}`);
        }
      } else {
        hinweise.push(pools.ok ? 'Europace-Vorgang des Angebots gehört nicht zu diesem Fall.' : `EP2-Vorgänge nicht lesbar: ${pools.fehler}`);
      }
    } catch (fehler) {
      hinweise.push(`Europace-Angebotsdetails: ${fehler?.message ?? fehler}`);
    }
  }

  // ── Zusammenführung ──────────────────────────────────────────────────────
  const pruefungen = pruefungenAusProAkte(body.proAnalyse);
  const votum = fuegeVotumZusammen({
    angebot: kompakt,
    bank,
    kern,
    regulatorik,
    richtlinien,
    machbarkeit,
    bankWissen,
    relevanteKriterien,
    bankBilanz,
    reife,
    kennzahlen,
    pruefungen,
    fallchat,
    arena,
    ep2,
    anmerkungen,
    heute,
    fallId: String(full._id)
  });
  votum.hinweise = hinweise;
  votum.hinweis = PFLICHT_HINWEIS;
  votum.vorgangsnummer = String(doc.caseId ?? full.vorgangsnummer ?? '');
  votum.proAkteBruecke = full.proAkteBruecke ?? null;

  // ── KI-Erklärung (optional, nie blockierend) ─────────────────────────────
  if (mitKi) {
    const dossier = baueDossier({
      full,
      dokumente,
      reife,
      kennzahlen,
      richtlinien,
      machbarkeit,
      profil,
      angebote: kompakt ? [kompakt] : [],
      bankWissen,
      heute
    });
    const inhalt = {
      angebot: kompakt ?? 'bankneutral (kein Angebot gewählt)',
      dossier,
      pruefungenProAkte: pruefungen,
      fallchat,
      arena,
      europaceAngebot: ep2
        ? { meldungen: ep2.gruppen, haushaltsrechnung: ep2.berechnungen?.haushaltsrechnung, beleihung: ep2.berechnungen?.beleihung, annahmewahrscheinlichkeit: ep2.annahme }
        : 'nicht abrufbar',
      deterministischesErgebnis: {
        ampel: votum.ampel,
        punkte: votum.score,
        gruende: votum.gruende,
        staerken: votum.staerken,
        risiken: votum.risiken,
        auflagen: votum.auflagen,
        fehlendeAngaben: votum.fehlendeAngaben,
        regulatorik: votum.regulatorik?.befunde?.filter((b) => b.status !== 'erfuellt'),
        bankMachbarkeit: votum.bankMachbarkeit
      },
      beraterAnmerkungen: votum.beraterAnmerkungen
    };
    const ergebnis = await kiAufruf({
      aufgabe: 'kreditvotum',
      orgId: String(mandant.orgId ?? ''),
      stufe: 'stark',
      system: KI_SYSTEM,
      inhalt:
        'Formuliere das Vermittler-Votum für dieses Angebot. Ampel und Punkte stehen fest.\n' +
        JSON.stringify(inhalt, null, 1),
      schema: KI_SCHEMA,
      effort: 'medium',
      maxTokens: 3500,
      timeoutMs: KI_TIMEOUT_MS
    });
    if (ergebnis.ok && ergebnis.daten) {
      const d = ergebnis.daten;
      votum.ki = {
        status: 'ok',
        modell: ergebnis.modell ?? null,
        zusammenfassung: String(d.zusammenfassung ?? ''),
        staerken: Array.isArray(d.staerken) ? d.staerken : [],
        schwaechen: Array.isArray(d.schwaechen) ? d.schwaechen : [],
        auflagen: Array.isArray(d.auflagen) ? d.auflagen : [],
        fehlendeAngaben: Array.isArray(d.fehlendeAngaben) ? d.fehlendeAngaben : [],
        einreichungsempfehlung: String(d.einreichungsempfehlung ?? '')
      };
      // Erklärende Texte der KI werden führend angezeigt; der deterministische
      // Satzbau bleibt unter votum.kern/… erhalten. Ampel/Punkte unverändert.
      if (votum.ki.zusammenfassung) votum.zusammenfassung = votum.ki.zusammenfassung;
      if (votum.ki.staerken.length) votum.staerken = votum.ki.staerken;
      if (votum.ki.schwaechen.length) votum.schwaechen = votum.ki.schwaechen;
      if (votum.ki.auflagen.length) votum.auflagen = votum.ki.auflagen;
      if (votum.ki.fehlendeAngaben.length) {
        votum.fehlendeAngaben = [...new Set([...votum.fehlendeAngaben, ...votum.ki.fehlendeAngaben])];
      }
      votum.einreichungsempfehlung = votum.ki.einreichungsempfehlung;
    } else {
      votum.ki = { status: 'fehlgeschlagen', modell: null, fehler: ergebnis.fehler ?? 'KI nicht verfügbar' };
    }
  }

  return { ok: true, votum };
}
