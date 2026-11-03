// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Firma sicherstellen (NUR serverseitig).
//
// Martin 30.09.2026: „alle Firmen müssen immer in EasyBiz angelegt werden."
// Zu einer App-API-Firma (externeKundeId = userProfileId, '@type' BUSINESS)
// wird idempotent sichergestellt:
//   1. Kundenbrücke (App-API ↔ Suite-Kunde) in den eigenen Orgs
//   2. EasyBiz-Geschäftskunde — vorhanden über die Brücke, über
//      legacyId 'easyfin-profil:<id>' oder genau EINEN starken Treffer
//      (HR-Nummer bzw. Name + PLZ); sonst Neuanlage in der primären Org
//   3. EasyBiz-Vorgang in der ORG DES KUNDEN (legeVorgangAn mit kundeId),
//      legacyId 'easyfin-firma:<id>', Register-Snapshot aus der Kundenakte
//      OHNE Registerabruf (companyId null — kein openregister, keine Kosten)
//   4. Antragsteller Pos. 1 = die Firma
// Mehrdeutige Treffer → 409 mit Kandidaten, nichts angelegt. Gelöscht wird
// nichts. Jeder Schritt meldet seinen Status; ein Fehler nach der
// Kundenanlage bricht den Rest nicht ab.
//
// SPERRE (Review 30.09.2026): Die Sperre liegt VOR der Kundenanlage — ein
// Sperr-Dokument je (primäre Org, externeKundeId) in einer eigenen
// Collection. Zwei parallele Aufrufe (Doppelklick, Nachzug `alle:true`
// gleichzeitig mit dem Anstoß aus der Kundenakte) legten sonst je einen
// Geschäftskunden an; der zweite bliebe als verwaiste Dublette stehen. Unter
// der Sperre wird der Ist-Zustand NEU gelesen und der Plan neu gefasst.
// Vorschau (nurVorschau) sperrt nicht und schreibt nichts.
// ─────────────────────────────────────────────────────────────────────────────
import AntragstellerModell from '@/server/modelle/Antragsteller';
import CaseModell from '@/server/modelle/Case';
import KundeModell from '@/server/modelle/Kunde';
import KundeBrueckeModell from '@/server/modelle/KundeBruecke';
import KundeZusatzModell from '@/server/modelle/KundeZusatz';
import {
  antragstellerAusKunde,
  legeKundenAn,
  legeVorgangAn
} from '@/moduleNativ/easybiz/datenzugriff.server';
import { kundenSichtFilter, vorgangSichtFilter } from '@/moduleNativ/easybiz/kundenSicht.server';
import { eigeneOrgOids } from '@/moduleNativ/easybiz/kundenStamm';
import { regexAus } from '@/moduleNativ/easybiz/sitzung.server';
import { verbinde } from '@/server/suiteDb';

import { ladeProfil } from '../vermoegen/fallQuelle.server';
import {
  legacyKunde,
  legacyVorgang,
  planeSicherstellung,
  starkeKandidaten
} from './sicherstellungsPlan';

export { planeSicherstellung, starkeKandidaten } from './sicherstellungsPlan';

const SPERRE_MS = 60 * 1000;
/** Sperr-Dokumente { _id: '<orgId>:<externeKundeId>', bis } — nur Suite-DB. */
const SPERR_COLLECTION = 'easybiz_sicherstellen_sperren';
const text = (w) => String(w ?? '').trim();

/**
 * Sperre setzen (atomar über den _id-Unique-Index). Abgelaufene Sperren
 * (abgebrochener Serverless-Lauf) werden übernommen. → true = gesperrt
 */
async function sperreSetzen(schluessel) {
  const col = (await verbinde()).db.collection(SPERR_COLLECTION);
  const jetzt = new Date();
  const bis = new Date(jetzt.getTime() + SPERRE_MS);
  try {
    await col.insertOne({ _id: schluessel, bis });

    return true;
  } catch (fehler) {
    if (fehler?.code !== 11000) throw fehler;
    const r = await col.updateOne({ _id: schluessel, bis: { $lte: jetzt } }, { $set: { bis } });

    return r.modifiedCount === 1;
  }
}

async function sperreFreigeben(schluessel) {
  const col = (await verbinde()).db.collection(SPERR_COLLECTION);
  await col.deleteOne({ _id: schluessel }).catch(() => null);
}

/**
 * Firmenprofil aus der App-API (Token des Aufrufers). Nur '@type' BUSINESS.
 * → { status: 200, profil } | { status: 404 | 422 | 502, error }
 */
export async function ladeFirmenProfil(api, externeKundeId) {
  const p = await ladeProfil(api, externeKundeId);
  if (!p.ok) {
    return [401, 403, 404].includes(p.status)
      ? { status: 404, error: 'Kunde nicht gefunden' }
      : { status: 502, error: `Kundenakte nicht lesbar (${p.fehler || p.status})` };
  }
  if (p.profil.typ !== 'BUSINESS') {
    return { status: 422, error: 'Kein Geschäftskunde (App-API @type ist nicht BUSINESS)' };
  }

  return { status: 200, profil: p.profil };
}

/** Registerangaben aus der Beiakte (KundeZusatz) — nur lesen. */
async function registerAusBeiakte(externeKundeId, sitz) {
  const z = await KundeZusatzModell.findOne({
    orgId: { $in: eigeneOrgOids(sitz) },
    externeKundeId
  })
    .select('register')
    .lean()
    .exec()
    .catch(() => null);

  return z?.register ?? {};
}

/** Ist-Zustand laden: Brücke, Kunde, Legacy-Kunde, Kandidaten. */
async function ladeKundenZustand({ externeKundeId, profil, register, sitz }) {
  const zugriff = await kundenSichtFilter(sitz);
  const bruecke = await KundeBrueckeModell.findOne({
    orgId: { $in: eigeneOrgOids(sitz) },
    externeKundeId
  })
    .lean()
    .exec();

  let kunde = null;
  let kundeLegacy = null;
  let kandidaten = [];
  if (bruecke) {
    kunde = await KundeModell.findOne({ $and: [{ _id: bruecke.kundeId }, zugriff] })
      .lean()
      .exec();
  } else {
    kundeLegacy = await KundeModell.findOne({
      $and: [{ legacyId: legacyKunde(externeKundeId) }, zugriff]
    })
      .lean()
      .exec();
    if (!kundeLegacy && profil.name) {
      const roh = await KundeModell.find({
        $and: [
          zugriff,
          { kundentyp: 'geschaeftskunde' },
          {
            $or: [
              { firmenname: regexAus(profil.name) },
              ...(register.hrNummer ? [{ hrNummer: regexAus(register.hrNummer) }] : [])
            ]
          }
        ]
      })
        .select('_id orgId firmenname nachname hrNummer adressen customerId ownerUserId')
        .limit(20)
        .lean()
        .exec();
      kandidaten = starkeKandidaten(roh, {
        name: profil.name,
        hrNr: register.hrNummer,
        plz: register.plz
      });
    }
  }

  return { bruecke, kunde, kundeLegacy, kandidaten };
}

/**
 * Vorgang zum Kunden: Brücke.easybizCaseId → Antragsteller → legacyId — nur
 * Vorgänge, die die Sitzung selbst sehen darf (vorgangSichtFilter).
 */
async function ladeVorgang({ externeKundeId, bruecke, kundeId, sitz }) {
  const sicht = await vorgangSichtFilter(sitz);
  const basis = { modul: 'biz' };
  const finde = (bedingung) => CaseModell.findOne({ $and: [{ ...basis, ...bedingung }, sicht] });
  if (bruecke?.easybizCaseId) {
    const fall = await finde({ _id: bruecke.easybizCaseId })
      .select('_id organizationId vorgangsnummer')
      .lean()
      .exec();
    if (fall) return fall;
  }
  if (kundeId) {
    const ats = await AntragstellerModell.find({ kundeId, position: 1 })
      .select('caseId')
      .lean()
      .exec();
    if (ats.length) {
      const fall = await finde({ _id: { $in: ats.map((a) => a.caseId) } })
        .select('_id organizationId vorgangsnummer')
        .sort('-updatedAt')
        .lean()
        .exec();
      if (fall) return fall;
    }
  }

  return finde({ legacyId: legacyVorgang(externeKundeId) })
    .select('_id organizationId vorgangsnummer')
    .lean()
    .exec();
}

/** Geschäftskunde aus dem Firmenprofil (+ Registerbeiakte). */
function kundeAusProfil(externeKundeId, profil, register) {
  const adresse =
    register.strasse || register.plz || register.ort
      ? [
          {
            art: 'Firmensitz',
            strasse: text(register.strasse),
            plz: text(register.plz),
            ort: text(register.ort)
          }
        ]
      : [];

  return {
    kundentyp: 'geschaeftskunde',
    anrede: 'Firma',
    nachname: profil.name,
    firmenname: profil.name,
    rechtsform: profil.rechtsform || text(register.rechtsformGemappt),
    hrNummer: text(register.hrNummer),
    adressen: adresse,
    legacyId: legacyKunde(externeKundeId)
  };
}

/** Register-Snapshot für den Vorgang — bewusst OHNE Registerabruf. */
function snapshotAusProfil(profil, register) {
  return {
    gefunden: true,
    companyId: null,
    name: profil.name,
    rechtsform: profil.rechtsform || text(register.rechtsformRoh),
    hrNummer: text(register.hrNummer),
    registerGericht: text(register.registerGericht),
    strasse: text(register.strasse),
    plzOrt: [text(register.plz), text(register.ort)].filter(Boolean).join(' '),
    quelle: 'Kundenakte (kein Registerabruf)',
    abgefragtAm: new Date().toISOString()
  };
}

/**
 * Firma sicherstellen.
 *
 * @param {object}  p
 * @param {string}  p.externeKundeId
 * @param {object}  p.sitz          Sitzung (sitzung() bzw. easybizSitz)
 * @param {object}  p.api           App-API-Zugang (apiZugang.server.js)
 * @param {boolean} [p.nurVorschau] nur den Plan melden, nichts schreiben
 * @returns {Promise<{status:number, daten:object}>}
 */
export async function sicherstelleEasyBizVorgang({
  externeKundeId,
  sitz,
  api,
  nurVorschau = false
}) {
  const id = text(externeKundeId);
  const geladen = await ladeFirmenProfil(api, id);
  if (geladen.status !== 200) return { status: geladen.status, daten: { error: geladen.error } };
  const { profil } = geladen;
  const register = await registerAusBeiakte(id, sitz);

  if (nurVorschau) return fuehreAus({ id, profil, register, sitz, nurVorschau: true });

  const schluessel = `${String(sitz?.orgOid ?? '')}:${id}`;
  if (!(await sperreSetzen(schluessel))) {
    return {
      status: 409,
      daten: { externeKundeId: id, status: 'laeuft', error: 'Sicherstellung läuft bereits' }
    };
  }
  try {
    return await fuehreAus({ id, profil, register, sitz, nurVorschau: false });
  } finally {
    await sperreFreigeben(schluessel);
  }
}

/** Ist-Zustand lesen, planen, ausführen — beim Schreiben unter der Sperre. */
async function fuehreAus({ id, profil, register, sitz, nurVorschau }) {
  const zustand = await ladeKundenZustand({ externeKundeId: id, profil, register, sitz });
  const kundeVorab =
    zustand.kunde ??
    zustand.kundeLegacy ??
    (zustand.kandidaten.length === 1 ? zustand.kandidaten[0] : null);
  const vorgangVorab = await ladeVorgang({
    externeKundeId: id,
    bruecke: zustand.bruecke,
    kundeId: kundeVorab?._id ?? null,
    sitz
  });
  const atVorab = vorgangVorab
    ? await AntragstellerModell.findOne({ caseId: vorgangVorab._id, position: 1 })
        .select('kundeId')
        .lean()
        .exec()
    : null;
  const plan = planeSicherstellung({ ...zustand, vorgang: vorgangVorab, antragsteller: atVorab });
  const kopf = { externeKundeId: id, firma: profil.name, plan };

  if (plan.kunde === 'fremd') {
    return { status: 404, daten: { ...kopf, error: 'Kunde gehört zu einem fremden Bestand' } };
  }
  if (plan.kunde === 'mehrdeutig') {
    return {
      status: 409,
      daten: {
        ...kopf,
        error: 'Mehrere passende Geschäftskunden — bitte zuordnen, es wurde nichts angelegt.',
        kandidaten: zustand.kandidaten.map((k) => ({
          kundeId: String(k._id),
          firmenname: k.firmenname || k.nachname || '',
          customerId: k.customerId ?? null,
          plz: (k.adressen ?? []).map((a) => a?.plz).find(Boolean) ?? null
        }))
      }
    };
  }
  if (nurVorschau) {
    return {
      status: 200,
      daten: { ...kopf, status: 'vorschau', caseId: vorgangVorab ? String(vorgangVorab._id) : null }
    };
  }

  const schritte = {};
  // ── 2. Kunde ────────────────────────────────────────────────────────────────
  let kunde = kundeVorab;
  if (plan.kunde === 'anlegen') {
    const angelegt = await legeKundenAn(kundeAusProfil(id, profil, register), sitz);
    if (angelegt.status !== 201) {
      return {
        status: 502,
        daten: { ...kopf, error: angelegt.daten?.error || 'Kundenanlage fehlgeschlagen' }
      };
    }
    kunde = angelegt.daten;
  }
  schritte.kunde = plan.kunde;

  // ── 1. Brücke (additiv, nie überschreiben) ─────────────────────────────────
  let bruecke = zustand.bruecke;
  if (!bruecke) {
    bruecke = await KundeBrueckeModell.findOneAndUpdate(
      { orgId: kunde.orgId, externeKundeId: id },
      {
        $setOnInsert: {
          orgId: kunde.orgId,
          externeKundeId: id,
          kundeId: kunde._id,
          kundeNummer: String(kunde.customerId ?? ''),
          bezeichnung: profil.name,
          herkunft: 'easybiz-sicherstellen',
          zugeordnetAm: new Date(),
          legacyId: text(kunde.legacyId),
          erstelltVon: text(sitz.email)
        }
      },
      { upsert: true, new: true }
    )
      .lean()
      .exec();
    if (String(bruecke.kundeId) !== String(kunde._id)) {
      // Parallel entstandene Brücke gewinnt; der eben angelegte Kunde bleibt
      // unverknüpft stehen (nichts löschen) und wird gemeldet.
      console.warn('[easybiz] sicherstellen.bruecke_parallel', id);
      schritte.hinweis = 'bruecke_parallel';
      kunde = await KundeModell.findById(bruecke.kundeId).lean().exec();
    }
    schritte.bruecke = 'angelegt';
  } else {
    schritte.bruecke = 'vorhanden';
  }

  // ── 3. Vorgang in der Org des Kunden ─────────────────────────────────────
  let vorgang = await ladeVorgang({
    externeKundeId: id,
    bruecke,
    kundeId: kunde._id,
    sitz
  });
  if (vorgang) {
    schritte.vorgang = 'vorhanden';
  } else {
    const angelegt = await legeVorgangAn(
      {
        name: profil.name || 'Firma',
        bearbeiter: text(sitz.name),
        adresse: [
          text(register.strasse),
          [text(register.plz), text(register.ort)].filter(Boolean).join(' ')
        ]
          .filter(Boolean)
          .join(', '),
        firmaRegister: snapshotAusProfil(profil, register),
        kundeId: String(kunde._id)
      },
      sitz,
      // legacyId nur über den internen Parameter (nie aus einem Body).
      { legacyId: legacyVorgang(id) }
    );
    if (angelegt.status !== 201) {
      return {
        status: angelegt.status === 404 ? 404 : 502,
        daten: { ...kopf, schritte, error: angelegt.daten?.error || 'Vorgang nicht angelegt' }
      };
    }
    vorgang = angelegt.daten;
    schritte.vorgang = 'angelegt';
    schritte.antragsteller = angelegt.daten?.antragstellerUebernahme?.ok ? 'gesetzt' : 'fehler';
  }
  await KundeBrueckeModell.updateOne(
    { _id: bruecke._id },
    { $set: { easybizCaseId: vorgang._id } }
  ).exec();

  // ── 4. Antragsteller Pos. 1 ──────────────────────────────────────────────
  if (!schritte.antragsteller) {
    const at = await AntragstellerModell.findOne({ caseId: vorgang._id, position: 1 })
      .select('kundeId')
      .lean()
      .exec();
    if (at && String(at.kundeId ?? '') === String(kunde._id)) {
      schritte.antragsteller = 'vorhanden';
    } else if (at?.kundeId) {
      // Position 1 ist mit einem anderen Kunden belegt — nicht überschreiben.
      schritte.antragsteller = 'belegt';
    } else {
      const r = await antragstellerAusKunde(
        String(vorgang._id),
        { kundeId: String(kunde._id), position: 1 },
        sitz
      );
      schritte.antragsteller = r.status === 200 ? 'gesetzt' : `fehler:${r.status}`;
    }
  }

  console.info(
    '[easybiz] sicherstellen',
    JSON.stringify({ externeKundeId: id, caseId: String(vorgang._id), schritte })
  );

  return {
    status: 200,
    daten: {
      ...kopf,
      status: 'sichergestellt',
      schritte,
      kundeId: String(kunde._id),
      caseId: String(vorgang._id),
      orgId: String(vorgang.organizationId ?? '')
    }
  };
}
