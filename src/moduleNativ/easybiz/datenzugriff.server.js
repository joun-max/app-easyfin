// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — DIREKTER Mongo-Zugriff auf die easyhypo-Datenbank
// (NUR aus API-Routen importieren, nie aus einer Komponente).
//
// Datenmodell (unverändert zu easyhypo):
//   • Vorgang            = Case mit modul: 'biz', zweck-Default 'Kapitalbeschaffung'
//   • Firmen-Snapshot    = Case.firmaRegister (Mixed) — case-keyed, weil der Case
//                          KEINEN kundeId-Link trägt (HANDOVER §4)
//   • Kundenstamm        = Kunde (kundentyp privatkunde|geschaeftskunde)
//   • Antragsteller      = Antragsteller (Position 1/2), Upsert aus dem Kunden
//
// NEU gegenüber dem HTML-Embed (bewusste Abweichung, dokumentiert):
// Das Embed speicherte AUSSER firmaRegister nichts („Vorschau-Modus"-Banner +
// beforeunload-Warner). Nativ wird der komplette Arbeitsstand des Vorgangs
// (Firmenwertermittlung/Gesellschafter, Bankenspiegel, Votum, Detailfragen,
// §34i/§34c-Antworten, StB-Auswahl, Anfragedaten) unter
// Case.workflowState.easybiz abgelegt — gezielt per $set auf genau diesen
// Teilpfad, damit parallele Bridge-v2-Inhalte anderer Module unangetastet
// bleiben. Das Vorschau-Banner entfällt damit ersatzlos.
//
// Mandanten-Scoping ist Pflicht und passiert in JEDER Abfrage über die
// organizationId/orgId aus sitzung.server.js. Nie aus dem Request-Body.
// Vorgänge (Martin 30.09.2026: „EasyBiz-Vorgänge werden in der ORGANISATION
// DES KUNDEN geführt"): lesen/ändern in allen eigenen Orgs über
// vorgangZugriffFilter (primäre Org ganz, übrige mit Agentur-Recht bzw. als
// Org-Admin ganz, sonst nur eigene); ANLEGEN mit Kunde in dessen Org, ohne
// Kunde in der primären Org. Kundenstamm LESEN/PRÜFEN: alle eigenen Orgs der
// Sitzung (sitz.orgOids, F1 30.09.2026 — Kunden aus POST /api/vertraege
// liegen in der Zweit-Org); Kunden ANLEGEN: primäre Org. Innerhalb der Orgs
// zusätzlich Besitzer/Agentur (Review 30.09.2026): ohne `kunden.agentur` nur
// Kunden mit ownerUserId = Sitzungsnutzer (kundenZugriffFilter +
// kundenSicht.server.js). Übernahme Kunde → Vorgang nur innerhalb derselben
// Org (pruefeUebernahmeOrg) — ein leerer eigener Vorgang zieht stattdessen
// in die Org des Kunden um, eine Kopie über Orgs gibt es nicht.
//
// Firmenwert-Stand (30.09.2026): speichereBizDaten schreibt serverseitig
// workflowState.easybiz.firmenwertStand (src/server/easybiz/firmenwertStand.js)
// und stößt danach den Vermögensstand an (vermoegensLauf.nachBizSpeichern) —
// beides blockiert das Speichern nie.
// ─────────────────────────────────────────────────────────────────────────────
import { Error as MongooseError, Types } from 'mongoose';

import AntragstellerModell from '@/server/modelle/Antragsteller';
import CaseModell from '@/server/modelle/Case';
import KundeModell from '@/server/modelle/Kunde';
import { bizDatenFuerSpeichern, standGeaendert } from '@/server/easybiz/firmenwertStand';
import {
  KENNUNG_FELDER,
  eigeneKennung,
  ermittleFirmenwertStand
} from '@/server/easybiz/firmenwertStand.server';
import { nachBizSpeichern } from '@/server/vermoegen/vermoegensLauf.server';

import { kundenSicht, vorgangSichtFilter } from './kundenSicht.server';
import {
  darfVorgangUmziehen,
  kundenZugriffFilter,
  planeKundenPatch,
  pruefeUebernahmeOrg,
  waehleVorgangOrg
} from './kundenStamm';
import { regexAus } from './sitzung.server';

/** Kunde liegt nicht in einer eigenen Org der Sitzung (nach dem Zugriffsfilter nie erwartet). */
const FEHLER_ORG_NICHT_EIGEN = 'Die Organisation des Kunden gehört nicht zu dieser Sitzung.';

/** Vorgangsfelder, die die Oberfläche filtern darf (Spiegel easyhypo/api/cases). */
const FILTER_FELDER = ['stage', 'zweck', 'bearbeiter', 'vorgangsnummer', 'modul'];

/**
 * Module, die diese Route bedient. 'mod' kam am 07.08.2026 dazu (EasyMod-
 * Fallübersicht, Auftrag Martin: „die Easybiz und easymod Fallübersicht
 * genauso designen wie Easybaufi Ansicht") — gleiche Case-Collection, gleiches
 * Mandanten-Scoping, nur ein anderer modul-Stempel.
 */
const MODULE = ['biz', 'mod'];
const MODUL_FILTER = { $in: MODULE };

/**
 * Felder, die ein PATCH setzen darf. Positivliste statt Sperrliste: EasyBiz
 * schreibt nur diese, alles andere (insbesondere organizationId/ownerUserId)
 * bliebe sonst manipulierbar.
 */
const PATCH_ERLAUBT = [
  'name',
  'zweck',
  'stage',
  'bearbeiter',
  'adresse',
  'firmaRegister',
  'hidden',
  'archived'
];

/**
 * Felder, die POST cases aus dem Body übernimmt (Review 30.09.2026 —
 * Mass-Assignment): PATCH_ERLAUBT plus modul/zweck/vorgangsnummer. NICHT
 * dabei: legacyId (Vertrauensanker „easyfin-firma:<id>" für Firmen-Kennung,
 * Vermögenslauf und Sicherstellen — setzt nur der Server über `intern`),
 * workflowState (darin firmenwertStand, den der Vermögenskern ungeprüft
 * übernähme), organizationId/ownerUserId/_id.
 */
export const ANLAGE_ERLAUBT = [...PATCH_ERLAUBT, 'modul', 'vorgangsnummer'];

/** legacyId-Formen, die der Server intern setzen darf (sicherstelleVorgang). */
const INTERN_LEGACY = /^easyfin-firma:[a-f0-9]{24}$/i;

/** Query-Wert → erster Eintrag (Next liefert bei Mehrfachparametern ein Array). */
function ersterWert(v) {
  return Array.isArray(v) ? v[0] : v;
}

/** Zahl aus der Query mit Grenzen; ungültige/fehlende Werte → `standard`. */
function zahl(roh, standard, min, max) {
  const n = Number(ersterWert(roh));
  if (!Number.isFinite(n)) return standard;

  return Math.min(max, Math.max(min, Math.trunc(n)));
}

/**
 * Filter für EINEN Vorgang dieser Route: Id + Modul + Zugriffsfilter der
 * Sitzung (alle eigenen Orgs, Besitzer/Agentur). $and, weil der
 * Zugriffsfilter selbst ein $or sein kann.
 */
async function einVorgang(id, sitz) {
  return { $and: [{ _id: id, modul: MODUL_FILTER }, await vorgangSichtFilter(sitz)] };
}

// ===== Vorgänge (Case, modul: 'biz') ========================================

/**
 * GET cases — Fallliste.
 * Antwort: { data, page, limit, total, totalPages }; jede Zeile zusätzlich mit
 * `antragsteller: [{ name, email, telefon }]` wie in easyhypos GET /api/cases.
 */
export async function listeVorgaenge(query, sitz) {
  const q = typeof ersterWert(query.q) === 'string' ? String(ersterWert(query.q)).trim() : '';

  const basis = { modul: MODUL_FILTER };
  for (const feld of FILTER_FELDER) {
    const v = ersterWert(query[feld]);
    if (v !== undefined) basis[feld] = v;
  }
  // modul aus der Query nur innerhalb der Positivliste — ein fremder Wert
  // (z. B. 'baufi') fiele sonst aus dem EasyBiz/EasyMod-Scope dieser Route.
  if (typeof basis.modul === 'string' && !MODULE.includes(basis.modul)) {
    basis.modul = MODUL_FILTER;
  }
  // Standard wie easyhypo: Versteckte/Archivierte bleiben draußen.
  const einbeziehen = (name) => query[name] === '1' || query[name] === 'true';
  if (!einbeziehen('includeHidden')) basis.hidden = { $ne: true };
  if (!einbeziehen('includeArchived')) basis.archived = { $ne: true };
  if (q) {
    const rx = regexAus(q);
    basis.$or = [{ vorgangsnummer: rx }, { name: rx }, { adresse: rx }, { bearbeiter: rx }];
  }
  // Alle eigenen Orgs (Vorgänge liegen in der Org des Kunden). $and, weil
  // Zugriffsfilter und Suche beide ein $or sein können.
  const filter = { $and: [await vorgangSichtFilter(sitz), basis] };

  const page = zahl(query.page, 1, 1, 10_000);
  const limit = zahl(query.limit, 100, 1, 200);
  const sort =
    typeof ersterWert(query.sort) === 'string' ? String(ersterWert(query.sort)) : '-updatedAt';

  const [roh, total] = await Promise.all([
    CaseModell.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec(),
    CaseModell.countDocuments(filter).exec()
  ]);

  const ids = roh.map((c) => c._id);
  const ast = ids.length
    ? await AntragstellerModell.find({ caseId: { $in: ids } })
        .select('caseId position vorname nachname firma email telefon')
        .sort({ position: 1 })
        .lean()
        .exec()
    : [];
  const jeCase = new Map();
  for (const a of ast) {
    const k = String(a.caseId);
    if (!jeCase.has(k)) jeCase.set(k, []);
    jeCase.get(k).push({
      name: `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim() || a.firma || '',
      email: a.email,
      telefon: a.telefon
    });
  }

  return {
    data: roh.map((c) => ({ ...c, antragsteller: jeCase.get(String(c._id)) ?? [] })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1
  };
}

/**
 * POST cases — neuen Vorgang anlegen.
 * Vorgangsnummer würfelt der Server (100000–999999), bei Unique-Kollision bis zu
 * 5 Versuche → sonst 409, wörtlich wie easyhypo.
 *
 * Mit `kundeId` (30.09.2026, Martin: Vorgang in der Org des Kunden): der
 * Kunde wird über den Besitzer-/Agenturfilter geprüft (sonst 404), der
 * Vorgang entsteht in SEINER Org, gehört seinem Besitzer und bekommt ihn im
 * selben Aufruf als Antragsteller Pos. 1 (`antragstellerUebernahme` in der
 * Antwort). Ohne `kundeId` wie bisher in der primären Org.
 */
export async function legeVorgangAn(body, sitz, intern = {}) {
  const roh = body && typeof body === 'object' ? body : {};
  const nutzlast = {};
  for (const feld of ANLAGE_ERLAUBT) {
    if (Object.prototype.hasOwnProperty.call(roh, feld) && roh[feld] !== undefined) {
      nutzlast[feld] = roh[feld];
    }
  }
  // legacyId nur aus einem SERVER-Aufruf (drittes Argument), nie aus dem Body.
  if (typeof intern?.legacyId === 'string' && INTERN_LEGACY.test(intern.legacyId)) {
    nutzlast.legacyId = intern.legacyId;
  }
  const kundeId = roh.kundeId ? String(roh.kundeId) : '';
  nutzlast.organizationId = sitz.orgOid;
  nutzlast.ownerUserId = sitz.userOid;

  if (kundeId) {
    if (!Types.ObjectId.isValid(kundeId)) {
      return { status: 400, daten: { error: 'Ungültige Kunden-ID' } };
    }
    const kunde = await KundeModell.findOne({
      $and: [{ _id: kundeId }, kundenZugriffFilter(sitz, await kundenSicht(sitz))]
    })
      .select('_id orgId ownerUserId')
      .lean()
      .exec();
    if (!kunde) return { status: 404, daten: { error: 'Kunde nicht gefunden' } };
    const org = waehleVorgangOrg(sitz, kunde);
    if (!org) return { status: 409, daten: { error: FEHLER_ORG_NICHT_EIGEN } };
    nutzlast.organizationId = org;
    nutzlast.ownerUserId = kunde.ownerUserId ?? sitz.userOid;
  }

  // Positivliste statt Fixwert: EasyMod legt über dieselbe Route 'mod'-Vorgänge
  // an; alles außerhalb der Liste bleibt 'biz' (nie den Body durchreichen).
  nutzlast.modul = MODULE.includes(nutzlast.modul) ? nutzlast.modul : 'biz';
  if (!nutzlast.zweck)
    nutzlast.zweck = nutzlast.modul === 'mod' ? 'Modernisierung' : 'Kapitalbeschaffung';

  const hatteNummer = !!nutzlast.vorgangsnummer;
  for (let versuch = 0; ; versuch++) {
    if (!hatteNummer) {
      nutzlast.vorgangsnummer = String(100000 + Math.floor(Math.random() * 900000));
    }
    try {
      const erzeugt = await CaseModell.create(nutzlast);
      const daten = erzeugt.toObject();
      if (kundeId) {
        // Ein Fehler hier darf die Anlage nicht verlieren — der Vorgang steht,
        // die Übernahme lässt sich in der Akte wiederholen.
        const at = await antragstellerAusKunde(
          String(daten._id),
          { kundeId, position: 1 },
          sitz
        ).catch((e) => ({ status: 500, daten: { error: e?.message || 'Fehler' } }));
        daten.antragstellerUebernahme =
          at.status === 200
            ? { ok: true, kundeId }
            : { ok: false, grund: at.daten?.error || `HTTP ${at.status}` };
      }

      return { status: 201, daten };
    } catch (e) {
      const doppelt = e?.code === 11000;
      if (!doppelt || hatteNummer || versuch >= 4) {
        if (doppelt) return { status: 409, daten: { error: 'Vorgangsnummer bereits vergeben' } };
        throw e;
      }
    }
  }
}

/**
 * GET cases/:id — Vorgang inkl. Antragsteller und EasyBiz-Arbeitsstand.
 * Entspricht dem, was das Embed über GET /api/cases/:id/full gelesen hat.
 */
export async function holeVorgang(id, sitz) {
  const doc = await CaseModell.findOne(await einVorgang(id, sitz))
    .lean()
    .exec();
  if (!doc) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  const antragsteller = await AntragstellerModell.find({ caseId: doc._id })
    .sort({ position: 1 })
    .lean()
    .exec();

  return {
    status: 200,
    daten: {
      ...doc,
      antragsteller,
      bizDaten: doc.workflowState?.easybiz ?? null,
      // EasyMod liest seinen Arbeitsstand aus demselben Vorgang, nur unter
      // einem eigenen Schlüssel — die beiden Module teilen sich die Route,
      // nie den Datentopf (Bridge-v2-Regel: gezielte Teilpfade, kein Ersatz).
      modDaten: doc.workflowState?.easymod ?? null
    }
  };
}

/** PATCH cases/:id — Teil-Update auf der Positivliste PATCH_ERLAUBT. */
export async function aktualisiereVorgang(id, body, sitz) {
  const patch = {};
  for (const feld of PATCH_ERLAUBT) {
    if (body && Object.prototype.hasOwnProperty.call(body, feld)) patch[feld] = body[feld];
  }
  if (!Object.keys(patch).length) {
    return { status: 400, daten: { error: 'Keine änderbaren Felder übergeben' } };
  }

  const aktualisiert = await CaseModell.findOneAndUpdate(
    await einVorgang(id, sitz),
    { $set: patch },
    { new: true, runValidators: true }
  )
    .lean()
    .exec();
  if (!aktualisiert) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  return { status: 200, daten: aktualisiert };
}

/**
 * PUT cases/:id/firma-register — Handelsregister-Snapshot am Vorgang ablegen.
 * Entspricht saveFirmaRegister() im Embed (dort PUT /api/cases/:id/full mit
 * { firmaRegister }), nur ohne den Umweg über den Voll-Speicherpfad.
 */
export async function speichereFirmaRegister(id, firmaRegister, sitz) {
  if (!firmaRegister || typeof firmaRegister !== 'object') {
    return { status: 400, daten: { error: 'firmaRegister fehlt' } };
  }
  const aktualisiert = await CaseModell.findOneAndUpdate(
    await einVorgang(id, sitz),
    { $set: { firmaRegister } },
    { new: true }
  )
    .select('_id firmaRegister')
    .lean()
    .exec();
  if (!aktualisiert) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  return { status: 200, daten: { firmaRegister: aktualisiert.firmaRegister } };
}

/**
 * PUT cases/:id/biz-daten — Arbeitsstand des Vorgangs.
 * Gezieltes $set auf workflowState.easybiz: andere Schlüssel in workflowState
 * (Bridge v2) bleiben unangetastet, es findet KEIN Voll-Ersatz statt.
 *
 * Firmenwert-Stand (30.09.2026): VOR dem $set rechnet der Server
 * workflowState.easybiz.firmenwertStand aus den mitgeschickten Eingaben
 * (firmenwertStand.js — identische Formeln, Holding-Look-through). Ein vom
 * Client mitgeschickter Stand wird verworfen: der Autosave schickt den ganzen
 * biz-Zustand, darin der Stand vom letzten Laden. Scheitert die Rechnung,
 * bleibt der alte Stand mit `veraltet: true` stehen — gespeichert wird immer.
 * NACH dem $set (try/catch, nie blockierend): Holdings oberhalb nachziehen,
 * Firmen-Vermögensstand schreiben, beteiligte Personen als veraltet markieren
 * → Antwort `vermoegen.nachrechnen` (der Browser stößt den Lauf an).
 */
export async function speichereBizDaten(id, bizDaten, sitz) {
  if (!bizDaten || typeof bizDaten !== 'object') {
    return { status: 400, daten: { error: 'bizDaten fehlen' } };
  }
  const filter = await einVorgang(id, sitz);
  const alt = await CaseModell.findOne(filter)
    .select(`${KENNUNG_FELDER} modul workflowState.easybiz.firmenwertStand`)
    .lean()
    .exec();
  if (!alt) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  let stand = null;
  let kennung = null;
  if ((alt.modul ?? 'biz') === 'biz') {
    try {
      kennung = await eigeneKennung(alt._id, sitz, { vorgang: alt });
      stand = await ermittleFirmenwertStand(alt._id, bizDaten, sitz, { kennung });
    } catch (fehler) {
      console.warn('[easybiz] firmenwertStand.fehler', String(alt._id), fehler?.message || fehler);
      const vorher = alt.workflowState?.easybiz?.firmenwertStand;
      stand = vorher ? { ...vorher, veraltet: true } : null;
    }
  }

  const aktualisiert = await CaseModell.findOneAndUpdate(
    filter,
    {
      $set: {
        'workflowState.easybiz': {
          ...bizDatenFuerSpeichern(bizDaten, stand),
          gespeichertAm: new Date().toISOString()
        }
      }
    },
    { new: true }
  )
    .select('_id workflowState')
    .lean()
    .exec();
  if (!aktualisiert) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  // Folgearbeit nur, wenn sich der Firmenwert-Stand wirklich bewegt hat —
  // der Autosave speichert sonst im Sekundentakt dieselbe Zahl.
  let vermoegen = { nachrechnen: [] };
  const geaendert = standGeaendert(alt.workflowState?.easybiz?.firmenwertStand, stand);
  if (stand && kennung && !stand.veraltet && geaendert) {
    try {
      vermoegen = await nachBizSpeichern({
        kennung,
        stand,
        gesellschafter: bizDaten?.firmenwert?.gesellschafter,
        sitz
      });
    } catch (fehler) {
      console.warn('[easybiz] vermoegen.nachSpeichern', String(alt._id), fehler?.message || fehler);
    }
  }

  return {
    status: 200,
    daten: { bizDaten: aktualisiert.workflowState?.easybiz ?? null, vermoegen }
  };
}

/**
 * PUT cases/:id/mod-daten — Arbeitsstand der EasyMod-Vorgangsakte.
 *
 * Gleiche Bauform wie speichereBizDaten, nur auf workflowState.easymod. Zwei
 * getrennte Teilpfade statt eines gemeinsamen Topfs: ein Vorgang kann per ⇄
 * zwischen EasyBiz und EasyMod übernommen werden, und dabei darf der
 * Arbeitsstand des einen Moduls den des anderen nicht überschreiben.
 */
export async function speichereModDaten(id, modDaten, sitz) {
  if (!modDaten || typeof modDaten !== 'object') {
    return { status: 400, daten: { error: 'modDaten fehlen' } };
  }
  const aktualisiert = await CaseModell.findOneAndUpdate(
    await einVorgang(id, sitz),
    { $set: { 'workflowState.easymod': { ...modDaten, gespeichertAm: new Date().toISOString() } } },
    { new: true }
  )
    .select('_id workflowState')
    .lean()
    .exec();
  if (!aktualisiert) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  return { status: 200, daten: { modDaten: aktualisiert.workflowState?.easymod ?? null } };
}

// ===== Kundenstamm ==========================================================

/**
 * GET kunden — mandanten-skopierter Kundenstamm mit ?q=-Suche.
 * Liest über ALLE eigenen Orgs der Sitzung (F1): Kunden aus der Zweit-Org
 * müssen in der Kundenauswahl und in MCP firmen_suchen auftauchen — ohne
 * `kunden.agentur` aber nur der eigene Bestand (ownerUserId, Review 30.09.2026).
 */
export async function listeKunden(query, sitz) {
  // $and statt Einzelschlüssel: der Zugriffsfilter kann selbst ein $or sein
  // und darf von der Suche (ebenfalls $or) nie überschrieben werden.
  const bedingungen = [kundenZugriffFilter(sitz, await kundenSicht(sitz))];
  const q = typeof ersterWert(query.q) === 'string' ? String(ersterWert(query.q)).trim() : '';
  if (q) {
    const rx = regexAus(q);
    bedingungen.push({
      $or: [
        { vorname: rx },
        { nachname: rx },
        { firmenname: rx },
        { customerId: rx },
        { 'kontakte.wert': rx }
      ]
    });
  }
  const typ = ersterWert(query.kundentyp);
  if (typ === 'privatkunde' || typ === 'geschaeftskunde') bedingungen.push({ kundentyp: typ });
  const filter = bedingungen.length === 1 ? bedingungen[0] : { $and: bedingungen };

  const page = zahl(query.page, 1, 1, 10_000);
  const limit = zahl(query.limit, 25, 1, 100);

  const [data, total] = await Promise.all([
    KundeModell.find(filter)
      .sort('-updatedAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec(),
    KundeModell.countDocuments(filter).exec()
  ]);

  return { data, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/**
 * POST kunden — Neuanlage im Kundenstamm.
 *
 * customerId: fortlaufend ab 61001, ermittelt aus dem GLOBAL höchsten Wert —
 * nicht je Mandant. Bewusst wie in easyhypo: customerId trägt dort einen
 * Unique-Index über alle Organisationen.
 */
export async function legeKundenAn(body, sitz) {
  const nutzlast = { ...(body ?? {}) };
  nutzlast.orgId = sitz.orgOid;
  nutzlast.ownerUserId = sitz.userOid;
  delete nutzlast._id;
  if (!nutzlast.vermittler) nutzlast.vermittler = sitz.name;

  const hatteNummer = !!nutzlast.customerId;
  for (let versuch = 0; ; versuch++) {
    if (!hatteNummer) {
      const letzte = await KundeModell.findOne({})
        .sort('-customerId')
        .select('customerId')
        .lean()
        .exec();
      nutzlast.customerId = String(
        Math.max(61000, Number(letzte?.customerId ?? 61000) || 61000) + 1 + versuch
      );
    }
    try {
      const erzeugt = await KundeModell.create(nutzlast);

      return { status: 201, daten: erzeugt.toObject() };
    } catch (e) {
      const doppelt = e?.code === 11000;
      if (!doppelt || hatteNummer || versuch >= 4) {
        if (doppelt) return { status: 409, daten: { error: 'Kundennummer bereits vergeben' } };
        throw e;
      }
    }
  }
}

/**
 * PATCH kunden/:id — Geschäftskunden-Stammdaten ergänzen (F2, 30.09.2026).
 *
 * Positivliste + „nur leere Felder" stehen in kundenStamm.js (planeKundenPatch);
 * mit `ueberschreiben` wird jedes übergebene Feld der Positivliste gesetzt.
 * Mandantenprüfung über ALLE eigenen Orgs der Sitzung — die Org des Kunden
 * bleibt, wie sie ist (orgId/customerId/kundentyp stehen nicht auf der Liste).
 *
 * Besitzer (Review 30.09.2026): ohne `kunden.agentur` bzw. Org-Admin-Rolle nur
 * Kunden mit ownerUserId = Sitzungsnutzer — ein Untervermittler, der in der
 * Org des Obervermittlers ankert, ändert NICHT dessen Bestand (fremde Kunden
 * → 404, wie nicht vorhanden). Jede Änderung wird mit Nutzer und Feldliste
 * protokolliert (ohne Werte — keine Personendaten im Log).
 *
 * Antwort 200: { kunde, geschrieben, uebersprungen, abgelehnt }.
 */
export async function aktualisiereKunde(id, body, sitz, { ueberschreiben = false } = {}) {
  if (!Types.ObjectId.isValid(String(id ?? ''))) {
    return { status: 400, daten: { error: 'Ungültige Kunden-ID' } };
  }

  const sicht = await kundenSicht(sitz);
  const zugriff = kundenZugriffFilter(sitz, sicht);
  const kunde = await KundeModell.findOne({ $and: [{ _id: id }, zugriff] })
    .lean()
    .exec();
  if (!kunde) return { status: 404, daten: { error: 'Kunde nicht gefunden' } };

  const plan = planeKundenPatch(kunde, body, { ueberschreiben });
  if (!plan.erkannt) {
    return {
      status: 400,
      daten: { error: 'Keine änderbaren Felder übergeben', abgelehnt: plan.abgelehnt }
    };
  }

  const ergebnis = {
    geschrieben: plan.geschrieben,
    uebersprungen: plan.uebersprungen,
    abgelehnt: plan.abgelehnt
  };
  if (!plan.geschrieben.length) return { status: 200, daten: { kunde, ...ergebnis } };

  const aktualisiert = await KundeModell.findOneAndUpdate(
    { $and: [{ _id: kunde._id, orgId: kunde.orgId }, zugriff] },
    { $set: plan.set },
    { new: true, runValidators: true }
  )
    .lean()
    .exec();
  if (!aktualisiert) return { status: 404, daten: { error: 'Kunde nicht gefunden' } };

  console.info(
    '[easybiz] kunde.patch',
    JSON.stringify({
      kundeId: String(kunde._id),
      orgId: String(kunde.orgId),
      userId: String(sitz?.userOid ?? ''),
      zugriff:
        String(kunde.ownerUserId ?? '') === String(sitz?.userOid ?? '') ? 'eigen' : 'agentur',
      felder: plan.geschrieben,
      ueberschreiben: Boolean(ueberschreiben),
      am: new Date().toISOString()
    })
  );

  return { status: 200, daten: { kunde: aktualisiert, ...ergebnis } };
}

// ===== Kunde → Antragsteller ===============================================

/**
 * Kunde für die Übernahme in einen Vorgang laden und prüfen.
 *
 * Sichtbar nach kundenZugriffFilter (eigene Orgs, ohne `kunden.agentur` nur
 * der eigene Bestand) UND in derselben Org wie der Vorgang.
 *
 * Review 30.09.2026 — Org-Grenze: Name, Geburtsdatum, Einkommen, Steuer-ID und
 * Adresse dürfen nicht über eine Org-Grenze kopiert werden. Martins
 * Entscheidung 30.09.2026: Vorgänge werden in der ORG DES KUNDEN geführt
 * (legeVorgangAn mit kundeId). Für einen bestehenden Vorgang in einer anderen
 * Org gilt: ist er leer und eigen (darfVorgangUmziehen), zieht er in die Org
 * des Kunden um; sonst 409 — nie eine Kopie.
 *
 * → { status: 200, kunde, umgezogen? } oder { status: 400|404|409, daten: { error } }
 */
async function kundeFuerUebernahme(kundeId, sitz, vorgang = null) {
  const sichtbar = await sichtbarerKunde(kundeId, sitz);
  if (sichtbar.status !== 200) return sichtbar;
  const { kunde } = sichtbar;
  if (!vorgang) return { status: 200, kunde };

  const andereOrg = pruefeUebernahmeOrg(kunde, vorgang.organizationId);
  if (!andereOrg) return { status: 200, kunde };

  const ziel = waehleVorgangOrg(sitz, kunde);
  const antragstellerAnzahl = await AntragstellerModell.countDocuments({
    caseId: vorgang._id
  }).exec();
  if (ziel && darfVorgangUmziehen(vorgang, { antragstellerAnzahl, sitz })) {
    const umgezogen = await CaseModell.updateOne(
      { _id: vorgang._id, organizationId: vorgang.organizationId, ownerUserId: sitz.userOid },
      { $set: { organizationId: ziel } }
    ).exec();
    if (umgezogen.modifiedCount === 1) {
      console.info(
        '[easybiz] vorgang.umzug',
        JSON.stringify({
          caseId: String(vorgang._id),
          von: String(vorgang.organizationId),
          nach: String(ziel),
          userId: String(sitz?.userOid ?? '')
        })
      );

      return { status: 200, kunde, umgezogen: true };
    }
  }

  return { status: andereOrg.status, daten: { error: andereOrg.error } };
}

/** Kunde über den Besitzer-/Agenturfilter lesen → { status: 200, kunde } | 400/404. */
async function sichtbarerKunde(kundeId, sitz) {
  if (!Types.ObjectId.isValid(String(kundeId ?? ''))) {
    return { status: 400, daten: { error: 'Ungültige Kunden-ID' } };
  }

  const kunde = await KundeModell.findOne({
    $and: [{ _id: kundeId }, kundenZugriffFilter(sitz, await kundenSicht(sitz))]
  })
    .lean()
    .exec();
  if (!kunde) return { status: 404, daten: { error: 'Kunde nicht gefunden' } };

  return { status: 200, kunde };
}

/**
 * Vorabprüfung für Anlage-Wege mit Kunden (MCP easybiz_vorgang_anlegen): nur
 * noch „Kunde sichtbar?" (404) — die Org-Frage entfällt, weil legeVorgangAn
 * mit kundeId in der Org des Kunden anlegt. → { status: 200, daten: { ok } }.
 */
export async function pruefeKundenUebernahme(kundeId, sitz) {
  const { status, daten } = await kundeFuerUebernahme(kundeId, sitz);

  return status === 200 ? { status, daten: { ok: true } } : { status, daten };
}

/**
 * POST cases/:id/antragsteller-aus-kunde — Kunde als Antragsteller übernehmen.
 * Portiert aus easyhypo/pages/api/cases/[id]/antragsteller-aus-kunde.ts,
 * Upsert auf { caseId, position }.
 *
 * ABWEICHUNG (Fehlerkorrektur, dokumentiert): das Original schrieb die Steuer-ID
 * in das Feld `steuerId`, das im Antragsteller-Schema nicht existiert — der Wert
 * ging durch Mongoose-strict verloren. Hier wird korrekt `steuerIdNummer`
 * gesetzt (so heißt das Feld in models/Antragsteller.ts).
 *
 * Kunden-Prüfung (Besitzer + gleiche Org wie der Vorgang): kundeFuerUebernahme.
 */
export async function antragstellerAusKunde(caseId, body, sitz) {
  const kundeId = body?.kundeId ? String(body.kundeId) : '';
  const position = Number(body?.position);
  if (!kundeId || ![1, 2].includes(position)) {
    return { status: 400, daten: { error: 'kundeId und position (1|2) erforderlich' } };
  }

  const vorgang = await CaseModell.findOne(await einVorgang(caseId, sitz))
    .select('_id organizationId ownerUserId workflowState.easybiz workflowState.easymod')
    .lean()
    .exec();
  if (!vorgang) return { status: 404, daten: { error: 'Vorgang nicht gefunden' } };

  const gefunden = await kundeFuerUebernahme(kundeId, sitz, vorgang);
  if (gefunden.status !== 200) return { status: gefunden.status, daten: gefunden.daten };
  const { kunde } = gefunden;

  const kontakte = kunde.kontakte ?? [];
  const adressen = kunde.adressen ?? [];
  const haupt = adressen.find((a) => a.art === 'Hauptwohnsitz') ?? adressen[0] ?? {};
  const jahresSumme =
    [
      kunde.einkommenUnselbststaendig,
      kunde.einkommenSelbststaendig,
      kunde.einkommenKapital,
      kunde.einkommenSonstig
    ].reduce((s, v) => s + (Number(v) || 0), 0) / 12;
  // EasyBiz erfasst das Netto direkt monatlich — sonst aus den Jahreswerten mitteln.
  const nettoMtl = Number(kunde.einkommenNettoMtl) || Math.round(jahresSumme);

  const istFirma = kunde.kundentyp === 'geschaeftskunde';
  const felder = {
    kundeId,
    art: istFirma ? 'firma' : 'person',
    vorname: kunde.vorname,
    nachname: kunde.nachname,
    email: kontakte.find((x) => x.typ === 'email')?.wert ?? '',
    telefon: kontakte.find((x) => x.typ === 'mobil' || x.typ === 'telefon')?.wert ?? '',
    geburtsdatum: kunde.geburtsdatum,
    familienstand: kunde.familienstand,
    beschaeftigungsart: kunde.beschaeftigungsart,
    nettoeinkommen: nettoMtl || undefined,
    beruf: kunde.beruf,
    arbeitgeberName: kunde.arbeitgeber,
    arbeitgeberSeit: kunde.beschaeftigtSeit,
    branche: kunde.branche,
    beziehungGeschaeftstaetigkeit: kunde.beziehungGeschaeftstaetigkeit,
    strasse: haupt.strasse ?? '',
    hausnr: haupt.nr ?? '',
    plz: haupt.plz ?? '',
    ort: haupt.ort ?? '',
    steuerIdNummer: kunde.steuerId
  };
  if (istFirma) {
    // Geschäftskunde: Firmenfelder mitführen (art='firma' im Antragsteller-Schema)
    felder.firma = kunde.firmenname;
    felder.rechtsform = kunde.rechtsform;
    felder.handelsregister = kunde.hrNummer;
    felder.ustId = kunde.ustId;
  }

  const at = await AntragstellerModell.findOneAndUpdate(
    { caseId, position },
    { $set: felder, $setOnInsert: { caseId, position } },
    { new: true, upsert: true }
  )
    .lean()
    .exec();

  return { status: 200, daten: at };
}

/**
 * Übersetzt Mongo-/Mongoose-Fehler in die Antworten, die easyhypo geliefert hat.
 * Alles andere bleibt ein 500 mit generischer Meldung (kein Stacktrace nach außen).
 */
export function fehlerAntwort(fehler) {
  if (fehler instanceof MongooseError.CastError) {
    return { status: 400, daten: { error: 'Ungültige Vorgangs-ID' } };
  }
  if (fehler instanceof MongooseError.ValidationError) {
    return { status: 400, daten: { error: fehler.message } };
  }

  return { status: 500, daten: { error: 'Interner Serverfehler' } };
}
