/**
 * ── Kundenbeziehungen · Sichtbarkeit der Partner (nur serverseitig) ─────────
 *
 * Für die Suite-Route /api/kunden/beziehungen-partner, die die Plattform-DB
 * direkt liest. Wer selbst liest, muss die Sichtbarkeit des Backends selbst
 * nachbilden. Reine Rechenstufe ohne I/O (geprüft in
 * scripts/beziehungenAssertions.mjs). Importiert mongoose, deshalb NIE aus
 * einer Komponente importieren.
 *
 * MASSSTAB ist GET /customers/overview/:id, denn dorthin führt der Link jeder
 * Zeile (easyfin-app-api, src/http/controllers/customerController.js):
 *
 *   Z. 1608-1612  Kundenrolle in req.userRole.companyId, also der AKTIVEN
 *                 Company des Aufrufers (nicht in irgendeiner seiner Companies)
 *   Z. 1644-1656  Rolle MAKLER: nur, wenn data.mediator die eigene Rolle ist
 *                 ODER parents die eigene Rolle enthält, sonst 409
 *                 „Customer Access denied"
 *
 * Die Kennungen stammen ausschließlich aus der geprüften Sitzung
 * (validate-token → roleId = req.userRole._id, roleData.companyId,
 * roleData.role; bei uns sitzung() → sitz.plattform), nie aus Query oder
 * Body. Fehlt eine davon, wird nichts gelesen (fail closed).
 *
 * Bewusst NICHT übernommen: die Listenregel von /customers/all und
 * /customers (company_user_roles.parentId, sharedWith, parents = userId). Ein
 * nur darüber gefundener Partner wäre in der Overview gesperrt, die Zeile
 * führte auf 409. Hier gilt die engere Regel: lieber ein Verweis zu wenig als
 * einer auf eine Akte, die der Makler nicht öffnen darf.
 */
import mongoose from 'mongoose';

import { VERTRIEBSROLLEN } from '../vermittler/provision/jahresauswertungRechnen.js';
import { idVon } from './beziehungen.js';

/** Rollenwert des Backends, der die Sicht auf eigene Kunden verengt. */
export const ROLLE_MAKLER = 'MAKLER';

const OBJEKT_ID = /^[0-9a-f]{24}$/i;

/**
 * Dieselbe Kennung als ObjectId UND als Zeichenkette. Das Backend speichert
 * ObjectIds; ein einzelner Altsatz mit Zeichenkette fiele sonst still heraus.
 * Keine Aufweichung: beide Werte bezeichnen dieselbe Kennung.
 */
const beideFormen = (id) => ({ $in: [new mongoose.Types.ObjectId(id), id] });

/**
 * Sichtregel des Aufrufers für die Beziehungspartner.
 *
 * @param {{companyId?:string, roleId?:string, rolle?:string}} plattform
 *        Kennungen aus der geprüften Sitzung (sitz.plattform)
 * @param {Set<string>} vertriebsCompanies Companies, in denen das Konto eine
 *        aktive Vertriebsrolle hat (mandantDesAufrufers → companies)
 * @returns {{ok:false, status:number, fehler:string}
 *         | {ok:true, companyId:string, roleId:string, rolle:string, makler:boolean,
 *            rollenFilter:object, profilFilter:object}}
 */
export function partnerSicht(plattform = {}, vertriebsCompanies = new Set()) {
  const companyId = idVon(plattform?.companyId);
  const roleId = idVon(plattform?.roleId);
  const rolle = String(plattform?.rolle ?? '')
    .trim()
    .toUpperCase();

  if (!OBJEKT_ID.test(companyId)) {
    return {
      ok: false,
      status: 403,
      fehler:
        'Zur Sitzung gehört keine aktive Company (validate-token → roleData.companyId). ' +
        'Ohne sie werden keine Beziehungspartner gelesen.'
    };
  }
  const companies = vertriebsCompanies instanceof Set ? vertriebsCompanies : new Set();
  if (!VERTRIEBSROLLEN.includes(rolle) || !companies.has(companyId)) {
    return {
      ok: false,
      status: 403,
      fehler: 'Keine aktive Vertriebsrolle in der aktiven Company.'
    };
  }
  const makler = rolle === ROLLE_MAKLER;
  if (makler && !OBJEKT_ID.test(roleId)) {
    return {
      ok: false,
      status: 403,
      fehler:
        'Rolle MAKLER ohne Rollenkennung (validate-token → roleId). Ohne sie fiele die ' +
        'Einschränkung auf eigene Kunden weg, deshalb wird nichts gelesen.'
    };
  }

  return {
    ok: true,
    companyId,
    roleId,
    rolle,
    makler,
    // Kundenrolle des Partners: aktiv und in der AKTIVEN Company (Overview Z. 1608-1612).
    rollenFilter: { role: 'CUSTOMER', deletedAt: null, companyId: beideFormen(companyId) },
    // Makler: nur eigene Kunden (Overview Z. 1644-1656). Andere Rollen: keine Verengung.
    profilFilter: makler
      ? { $or: [{ 'data.mediator': beideFormen(roleId) }, { parents: beideFormen(roleId) }] }
      : {}
  };
}

/**
 * Zweite Sicherung nach der Abfrage (dieselbe Regel in JavaScript): darf der
 * Aufrufer dieses Rohprofil als Partner sehen? Das Rohprofil braucht dafür
 * `data.mediator` und `parents` in der Projektion.
 */
export function partnerSichtbar(profil, sicht) {
  if (!sicht?.ok) return false;
  if (!sicht.makler) return true;
  if (idVon(profil?.data?.mediator) === sicht.roleId) return true;

  return (Array.isArray(profil?.parents) ? profil.parents : []).some(
    (p) => idVon(p) === sicht.roleId
  );
}
