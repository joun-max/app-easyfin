// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Sicht auf den Kundenstamm: eigener Bestand vs. Agenturbestand
// (NUR aus API-Routen/Server-Modulen importieren, nie aus einer Komponente).
//
// Review 30.09.2026: Untervermittler (MAKLER/TIPGIVER) ankern in der Org des
// Obervermittlers (kontoAnker.server.js). Die Org allein trennt deshalb NICHT
// den eigenen Bestand vom Agenturbestand — das leisten ownerUserId und das
// Recht `kunden.agentur` (Martin 18.08.2026: „untervermittler broker haben
// aber keinen zugriff auf die Bestandskunden des Obervermittlers und
// Mitarbeiter aber schon").
//
// Aufgelöst wird serverseitig, NIE aus Query/Body:
//   • Recht: Datensatz aus `agenturrechte` (rechteEintragFuerIdentitaet) +
//     Rolle der geprüften Sitzung (Token: roleData.role), ersatzweise aus
//     company_user_roles (suiteRolleFuerIdentitaet) — dieselbe Auflösung wie
//     /api/rechte/eigene, nur ohne Anzeige-Rückfall.
//   • Org-Admin: Mitgliedschaft mit Rolle firma_admin/masteradmin in einer
//     der eigenen Orgs → dort der ganze Stamm (kundenStamm.agenturOrgOids).
//
// FAIL-CLOSED: Ist das Recht nicht auflösbar (DB-Fehler), gilt „nur eigener
// Bestand" — anders als die Rechte-ANZEIGE, die bei Störung auf den
// Rollenstandard fällt. Hier geht es um Datenzugriff, nicht um Menüpunkte.
// ─────────────────────────────────────────────────────────────────────────────
import { siehtAgenturBestand } from '@/moduleNativ/rechte/rechteRegeln';
import {
  rechteEintragFuerIdentitaet,
  suiteRolleFuerIdentitaet
} from '@/moduleNativ/rechte/rechteVerwaltung.server';
import { verbinde } from '@/server/suiteDb';

import {
  ORG_ADMIN_ROLLEN,
  agenturOrgOids,
  eigeneOrgOids,
  kundenZugriffFilter,
  vorgangZugriffFilter
} from './kundenStamm';

/** Hat die Sitzung das Agentur-Recht `kunden.agentur`? */
async function agenturRechtAus(sitz) {
  const email = String(sitz?.email ?? '')
    .toLowerCase()
    .trim();
  const partnerId = String(sitz?.plattform?.roleId ?? '').trim();
  if (!email.includes('@') && !partnerId) return false;

  const rolleSitzung = String(sitz?.plattform?.rolle ?? '').trim();
  const [eintrag, rolle] = await Promise.all([
    rechteEintragFuerIdentitaet({ email, partnerId }),
    rolleSitzung || suiteRolleFuerIdentitaet({ email, partnerId })
  ]);

  return siehtAgenturBestand(eintrag, rolle);
}

/** Org-Admin-Mitgliedschaften der Sitzung in ihren eigenen Orgs. */
async function adminMitgliedschaften(sitz) {
  const eigene = eigeneOrgOids(sitz);
  if (!eigene.length || !sitz?.userOid) return [];

  const conn = await verbinde();
  const rollen = await conn.db
    .collection('roles')
    .find({ key: { $in: ORG_ADMIN_ROLLEN } }, { projection: { _id: 1, key: 1 } })
    .toArray();
  if (!rollen.length) return [];

  const keyJeId = new Map(rollen.map((r) => [String(r._id), String(r.key)]));
  const mitglied = await conn.db
    .collection('memberships')
    .find(
      { userId: sitz.userOid, orgId: { $in: eigene }, roleId: { $in: rollen.map((r) => r._id) } },
      { projection: { orgId: 1, roleId: 1 } }
    )
    .toArray();

  return mitglied.map((m) => ({
    orgId: String(m.orgId),
    rolle: keyJeId.get(String(m.roleId)) ?? ''
  }));
}

/**
 * Sicht der Sitzung auf den Kundenstamm.
 *
 * @returns {Promise<{agenturRecht:boolean, agenturOrgOids:any[]}>}
 *          agenturOrgOids ⊆ eigeneOrgOids(sitz); Eingabe für kundenZugriffFilter
 */
export async function kundenSicht(sitz) {
  const [recht, mitglied] = await Promise.allSettled([
    agenturRechtAus(sitz),
    adminMitgliedschaften(sitz)
  ]);

  if (recht.status === 'rejected') {
    console.warn('[easybiz] kunden.agentur nicht auflösbar — nur eigener Bestand:', recht.reason);
  }
  if (mitglied.status === 'rejected') {
    console.warn('[easybiz] Org-Admin-Rollen nicht lesbar:', mitglied.reason);
  }

  const agenturRecht = recht.status === 'fulfilled' && recht.value === true;
  const mitgliedschaften = mitglied.status === 'fulfilled' ? mitglied.value : [];

  return {
    agenturRecht,
    agenturOrgOids: agenturOrgOids(sitz, { agenturRecht, mitgliedschaften })
  };
}

/**
 * Sicht je Sitzungsobjekt nur EINMAL auflösen: ein Request prüft Vorgang,
 * Kunde und Vermögensstand oft mehrfach (Rechte + Mitgliedschaften = 2–3
 * Abfragen je Aufruf). Der Schlüssel ist das Sitzungsobjekt selbst — es lebt
 * nur so lange wie der Request.
 */
const SICHT_JE_SITZUNG = new WeakMap();

export function sichtDerSitzung(sitz) {
  if (!sitz || typeof sitz !== 'object') return kundenSicht(sitz);
  if (!SICHT_JE_SITZUNG.has(sitz)) SICHT_JE_SITZUNG.set(sitz, kundenSicht(sitz));

  return SICHT_JE_SITZUNG.get(sitz);
}

/** Zugriffsfilter für Vorgänge (Case) — siehe kundenStamm.vorgangZugriffFilter. */
export async function vorgangSichtFilter(sitz) {
  return vorgangZugriffFilter(sitz, await sichtDerSitzung(sitz));
}

/** Zugriffsfilter für Kunden bzw. Vermögensstände (orgId/ownerUserId). */
export async function kundenSichtFilter(sitz) {
  return kundenZugriffFilter(sitz, await sichtDerSitzung(sitz));
}
