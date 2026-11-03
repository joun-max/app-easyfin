// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Firmenwert-Stand: Laden und Speichern (NUR serverseitig).
//
// Die Rechnung steht rein in ./firmenwertStand.js. Hier wird zusammengetragen,
// was sie braucht:
//   • eigene Kennung   Antragsteller Pos. 1 → Kunde → Kundenbrücke → externeKundeId
//                      (Rückfall: Case.legacyId 'easyfin-firma:<id>')
//   • Töchter          EasyBiz-Vorgänge, deren Gesellschafterliste diese Firma
//                      führt (für den NAV-Look-through)
//   • Organe           Organ-Beziehungen aus dem Firmen-VermoegensStand (für die
//                      automatische Zuordnung von Gesellschafterzeilen)
//
// RECHENUMFANG (Bauplan 30.09.2026, Abschnitt 6): alle biz-Vorgänge DER ORG
// DES VORGANGS, OHNE Besitzerfilter — sonst hinge der NAV einer Holding davon
// ab, wer gerade speichert. Sichtbar ist das Ergebnis nur über die
// Zugriffsfilter von Vorgang bzw. Vermögensstand.
//
// ORG-GRENZE (Review 30.09.2026): gerechnet wird NUR mit Daten aus der Org, in
// der das Ergebnis gespeichert wird (Org des Vorgangs) — nie über alle Orgs
// der rechnenden Person. Sonst landeten Name, Anteil und Wert einer Firma aus
// Org A im Stand eines Vorgangs in Org B, den dort jeder mit Agentur-Recht
// liest, auch ohne Mitgliedschaft in A. Die Org kommt aus der Kennung
// (Vorgang.organizationId), nie aus Query oder Body.
// ─────────────────────────────────────────────────────────────────────────────
import AntragstellerModell from '@/server/modelle/Antragsteller';
import CaseModell from '@/server/modelle/Case';
import KundeModell from '@/server/modelle/Kunde';
import KundeBrueckeModell from '@/server/modelle/KundeBruecke';
import VermoegensStandModell from '@/server/modelle/VermoegensStand';
import { eigeneOrgOids } from '@/moduleNativ/easybiz/kundenStamm';

import {
  FIRMENWERT_STAND_VERSION,
  MAX_TIEFE,
  berechneFirmenwertStand,
  hauptKennung
} from './firmenwertStand';

export const FW = 'workflowState.easybiz.firmenwert';
export const FWS = 'workflowState.easybiz.firmenwertStand';
const LEGACY_FIRMA = 'easyfin-firma:';
const MAX_TOECHTER = 50;

const text = (w) => String(w ?? '').trim();

/** Felder, die eigeneKennung am Vorgang braucht (Aufrufer selektieren sie mit). */
export const KENNUNG_FELDER =
  '_id name legacyId organizationId ownerUserId firmaRegister.name firmaRegister.hrNummer';

/**
 * Kennung der Firma eines biz-Vorgangs.
 * → { caseId, orgId, kundeId, externeKundeId, name, hrNr, brueckeOrgId,
 *     ownerUserId (Besitzer des Kunden), vorgangOwnerUserId }
 *
 * orgId = Org des Vorgangs — der Rechenumfang (siehe Kopf). Ohne orgId
 * (Vorgang ohne organizationId geladen) bleibt der Umfang leer (fail-closed).
 *
 * @param {object} [opt.vorgang]  bereits geladener Vorgang (spart eine Abfrage)
 */
export async function eigeneKennung(caseId, sitz, { vorgang = null } = {}) {
  const [fall, at] = await Promise.all([
    vorgang?._id ? vorgang : CaseModell.findById(caseId).select(KENNUNG_FELDER).lean().exec(),
    AntragstellerModell.findOne({ caseId, position: 1 })
      .select('kundeId firma nachname handelsregister')
      .lean()
      .exec()
  ]);

  const kundeId = at?.kundeId ? String(at.kundeId) : '';
  const orgId = fall?.organizationId ?? null;
  let kunde = null;
  let bruecke = null;
  if (kundeId) {
    let bruecken = [];
    [kunde, bruecken] = await Promise.all([
      KundeModell.findById(kundeId)
        .select('firmenname nachname hrNummer ownerUserId orgId')
        .lean()
        .exec(),
      KundeBrueckeModell.find({ kundeId, orgId: { $in: eigeneOrgOids(sitz) } })
        .select('externeKundeId orgId')
        .lean()
        .exec()
    ]);
    // Brücke der Vorgangs-Org zuerst.
    bruecke =
      bruecken.find((b) => orgId && String(b.orgId) === String(orgId)) ?? bruecken[0] ?? null;
  }
  const legacy = text(fall?.legacyId);
  const externeKundeId =
    text(bruecke?.externeKundeId) ||
    (legacy.startsWith(LEGACY_FIRMA) ? legacy.slice(LEGACY_FIRMA.length) : '');

  return {
    caseId: String(caseId),
    orgId,
    kundeId,
    externeKundeId,
    name:
      text(kunde?.firmenname) ||
      text(fall?.firmaRegister?.name) ||
      text(at?.firma) ||
      text(fall?.name) ||
      text(kunde?.nachname),
    hrNr: text(kunde?.hrNummer) || text(fall?.firmaRegister?.hrNummer) || text(at?.handelsregister),
    brueckeOrgId: bruecke?.orgId ?? null,
    ownerUserId: kunde?.ownerUserId ?? null,
    vorgangOwnerUserId: fall?.ownerUserId ?? null
  };
}

/** Rechenumfang einer Kennung: nur die Org des Vorgangs (fail-closed []). */
export function rechenOrgs(kennung) {
  return kennung?.orgId ? [kennung.orgId] : [];
}

/** Gesellschafterzeile der Tochter, die auf diese Firma zeigt. */
function zeileFuer(gesellschafter, eigene) {
  return (Array.isArray(gesellschafter) ? gesellschafter : []).find(
    (z) =>
      (eigene.externeKundeId && text(z?.externeKundeId) === eigene.externeKundeId) ||
      (eigene.kundeId && text(z?.kundeId) === eigene.kundeId)
  );
}

/**
 * Töchter einer Holding: biz-Vorgänge DER ORG DER HOLDING, deren
 * Gesellschafterliste die Holding führt. Stand je Tochter = ihr gespeicherter
 * firmenwertStand; fehlt er (Altbestand), wird er ohne eigenen Look-through
 * gerechnet — MIT der echten Kennung der Tochter (eigeneKennung). Sonst
 * überschnitte sich ihr Altbestand-Stand mit keinem Stand derselben Firma
 * und die Tochter zählte doppelt (Review 30.09.2026). HR-Nummer und Name
 * gehen zusätzlich mit (Dubletten ohne gemeinsame Id).
 */
export async function ladeToechter(eigene, sitz) {
  const orgs = rechenOrgs(eigene);
  if (!orgs.length) return [];
  const oder = [];
  if (eigene?.externeKundeId) {
    oder.push({ [`${FW}.gesellschafter.externeKundeId`]: eigene.externeKundeId });
  }
  if (eigene?.kundeId) oder.push({ [`${FW}.gesellschafter.kundeId`]: eigene.kundeId });
  if (!oder.length) return [];

  const faelle = await CaseModell.find({
    modul: 'biz',
    organizationId: { $in: orgs },
    ...(eigene.caseId ? { _id: { $ne: eigene.caseId } } : {}),
    $or: oder
  })
    .select(`${KENNUNG_FELDER} updatedAt ${FW} ${FWS}`)
    .sort('-updatedAt')
    .limit(MAX_TOECHTER)
    .lean()
    .exec();

  const toechter = [];
  for (const f of faelle) {
    const biz = f.workflowState?.easybiz ?? {};
    const zeile = zeileFuer(biz.firmenwert?.gesellschafter, eigene);
    let stand = biz.firmenwertStand ?? null;
    let hrNr = text(f.firmaRegister?.hrNummer);
    if (!stand) {
      // eslint-disable-next-line no-await-in-loop
      const kennung = await eigeneKennung(f._id, sitz, { vorgang: f });
      hrNr = hrNr || kennung.hrNr;
      stand = berechneFirmenwertStand({ firmenwert: biz.firmenwert, eigene: kennung });
    }

    toechter.push({
      externeKundeId: stand?.externeKundeId ?? null,
      kundeId: stand?.kundeId ?? null,
      caseId: String(f._id),
      name: stand?.name || f.firmaRegister?.name || f.name || '',
      hrNr,
      anteil: zeile?.anteil ?? '',
      stand: stand
        ? {
            gesamt: stand.gesamt,
            vollstaendig: stand.vollstaendig,
            pfad: stand.pfad ?? [],
            tiefe: stand.tiefe ?? 0
          }
        : null
    });
  }

  return toechter;
}

/**
 * Organ-Beziehungen der Firma aus ihrem Vermögensstand (letzter App-API-Lauf)
 * — nur aus der Org des Vorgangs.
 */
export async function ladeOrgane(eigene) {
  const orgs = rechenOrgs(eigene);
  if (!eigene?.externeKundeId || !orgs.length) return [];
  const stand = await VermoegensStandModell.findOne({
    orgId: { $in: orgs },
    externeKundeId: eigene.externeKundeId,
    kundentyp: 'firma'
  })
    .select('beziehungen')
    .sort('-berechnetAm')
    .lean()
    .exec();

  return Array.isArray(stand?.beziehungen) ? stand.beziehungen : [];
}

/**
 * Firmenwert-Stand für einen Vorgang mit den übergebenen Arbeitsdaten.
 *
 * @param {object} [opt.kennung]  Ergebnis von eigeneKennung (sonst geladen)
 * @param {Array}  [opt.organe]   frische Organe (Vermögenslauf), sonst aus dem Stand
 */
export async function ermittleFirmenwertStand(caseId, bizDaten, sitz, opt = {}) {
  const eigene = opt.kennung ?? (await eigeneKennung(caseId, sitz));
  const fw = bizDaten?.firmenwert;
  const [toechter, organe] = await Promise.all([
    fw?.lookThrough === true ? ladeToechter(eigene, sitz) : [],
    Array.isArray(opt.organe) ? opt.organe : ladeOrgane(eigene)
  ]);

  return berechneFirmenwertStand({ firmenwert: fw, eigene, toechter, organe });
}

/**
 * Holdings OBERHALB einer Firma neu rechnen (ihr NAV enthält den Wert der
 * Firma). Holdings = Firmen aus der Gesellschafterliste mit lookThrough:true,
 * NUR in der Org der Firma (dieselbe Org-Grenze wie ladeToechter — eine
 * Holding in einer anderen Org rechnet diese Firma ohnehin nicht ein).
 * Geschrieben wird ein rein serverseitig aus der DB gerechneter Stand (keine
 * Eingabe des Aufrufers) — deshalb ohne Besitzerfilter, sonst hinge der NAV
 * davon ab, wer die Tochter gespeichert hat.
 * Geschrieben wird GEZIELT nur workflowState.easybiz.firmenwertStand — die
 * Arbeitsdaten der Holding bleiben unberührt. Rekursiv nach oben, mit Menge
 * `besucht` und höchstens MAX_TIEFE Ebenen.
 *
 * @param {{kennung:object, gesellschafter:Array}} firma
 * @returns {Promise<Array<{kennung:object, stand:object}>>} neu gerechnete Holdings
 */
export async function aktualisiereHoldings(
  { kennung, gesellschafter },
  sitz,
  { besucht = new Set(), tiefe = 0 } = {}
) {
  const schluessel = hauptKennung(kennung);
  if (tiefe >= MAX_TIEFE || !schluessel || besucht.has(schluessel)) return [];
  besucht.add(schluessel);

  const orgs = rechenOrgs(kennung);
  if (!orgs.length) return [];
  const zeilen = Array.isArray(gesellschafter) ? gesellschafter : [];
  const extIds = [...new Set(zeilen.map((z) => text(z?.externeKundeId)).filter(Boolean))];
  const kdIds = [...new Set(zeilen.map((z) => text(z?.kundeId)).filter(Boolean))];
  if (!extIds.length && !kdIds.length) return [];

  const oder = [];
  if (extIds.length) oder.push({ [`${FWS}.externeKundeId`]: { $in: extIds } });
  if (kdIds.length) oder.push({ [`${FWS}.kundeId`]: { $in: kdIds } });
  const holdings = await CaseModell.find({
    modul: 'biz',
    organizationId: { $in: orgs },
    [`${FW}.lookThrough`]: true,
    $or: oder
  })
    .select(`${KENNUNG_FELDER} workflowState.easybiz`)
    .limit(MAX_TOECHTER)
    .lean()
    .exec();

  const ergebnis = [];
  for (const h of holdings) {
    const biz = h.workflowState?.easybiz ?? {};
    // eslint-disable-next-line no-await-in-loop
    const hKennung = await eigeneKennung(h._id, sitz, { vorgang: h });
    // eslint-disable-next-line no-await-in-loop
    const stand = await ermittleFirmenwertStand(h._id, biz, sitz, { kennung: hKennung });
    // eslint-disable-next-line no-await-in-loop
    await CaseModell.updateOne(
      { _id: h._id, organizationId: h.organizationId },
      { $set: { [FWS]: stand } }
    ).exec();
    ergebnis.push({ kennung: hKennung, stand });
    // eslint-disable-next-line no-await-in-loop
    const weiter = await aktualisiereHoldings(
      { kennung: hKennung, gesellschafter: biz.firmenwert?.gesellschafter },
      sitz,
      { besucht, tiefe: tiefe + 1 }
    );
    ergebnis.push(...weiter);
  }

  return ergebnis;
}

/** Braucht der gespeicherte Stand eine Neuberechnung (fehlend/alte Version/veraltet)? */
export function standVeraltet(stand) {
  return !stand || stand.veraltet === true || Number(stand.version ?? 0) < FIRMENWERT_STAND_VERSION;
}
