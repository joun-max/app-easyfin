// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Suite-Auth + Mandanten-Auflösung (NUR aus API-Routen importieren).
//
// Kette (Muster: src/pages/api/pro/plan-admin.js, gleiche Umsetzung wie
// src/moduleNativ/easyref/suiteAuth.server.js):
//   1. Bearer aus dem Authorization-Header lesen.
//   2. POST <configs.api>/validate-token → verifizierte E-Mail des Suite-Nutzers.
//      WICHTIG: Die EasyFin-App-API prüft stateful — der Bearer allein genügt
//      nicht, der beim /auth/signin gesetzte `sessionId`-Cookie muss mitlaufen
//      (sonst 401 AUTH_FAILED). Deshalb wird req.headers.cookie mitgereicht.
//   3. nutzerOrg(email) aus suiteDb.js → { userId, orgId } des easyhypo-Kontos.
//      Ohne Treffer gibt es kein Mandanten-Scoping → 403, niemals ungefilterte
//      Daten.
//
// Die E-Mail stammt IMMER aus der serverseitigen Token-Prüfung, nie aus dem
// Request-Body — sonst wäre die Mandantentrennung per Hand umgehbar.
//
// Diese Datei importiert mongoose (über suiteDb) und darf deshalb NIE aus einer
// Browser-Komponente importiert werden.
// ─────────────────────────────────────────────────────────────────────────────
import { nutzerOrg } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';

import { FEHLER } from './texte';

/** Bearer-Token aus dem Authorization-Header lesen. */
export function bearerAus(req) {
  const roh = String(req?.headers?.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js): ein abgelaufener Access-Token
 * kappt die Kachelbrett-/Aftersales-Routen nicht mehr.
 *
 * Nebenwirkung mit Absicht: das (ggf. frische) Token wird an `req.suiteToken`
 * gehängt, damit Routen mit eigenen Upstream-Aufrufen (checkliste.js →
 * easyfinGet) nicht mit dem abgelaufenen Browser-Bearer weiterarbeiten.
 */
async function nutzerAusToken(token, cookie, req) {
  const { nutzer, token: gueltig } = await nutzerMitRefresh(token, cookie);
  if (req && gueltig) req.suiteToken = gueltig;

  return nutzer;
}

/**
 * Kennungen des PLATTFORM-Kontos (easyfinappdb), so wie sie in der
 * serverseitigen Token-Prüfung stehen — NIE aus Body oder Query.
 *
 * Beleg: commonController.validateToken antwortet mit
 *   user.roleId              = req.user.lastRoleId (Z. 347)
 *   user.roleData.companyId  = userRole.companyId  (Z. 239)
 *   user.roleData.role       = userRole.role       (Z. 240)
 * und die Middleware isRoleActive lädt genau diese Rolle als `req.userRole`
 * (isRoleActive.js Z. 19-30, `_id: req.user.lastRoleId`). `roleId` ist damit
 * dasselbe wie `req.userRole._id`.
 *
 * Gebraucht wird das, wo die Suite die Plattform-Datenbank direkt liest und die
 * Sichtbarkeitsregeln des Backends selbst nachbilden muss
 * (src/server/plattformFaelle.js → mandantenFilterFaelle).
 */
export function plattformKennungen(nutzer) {
  return {
    userId: String(nutzer?.id ?? ''),
    roleId: String(nutzer?.roleId ?? ''),
    companyId: String(nutzer?.roleData?.companyId ?? ''),
    rolle: String(nutzer?.roleData?.role ?? '')
  };
}

/**
 * Verifizierter Suite-Nutzer + zugehöriger easyhypo-Mandant.
 *
 * @returns {Promise<{ok:true, email:string, name:string, userId:string, orgId:string,
 *                    plattform:{userId:string, roleId:string, companyId:string, rolle:string}}
 *                  | {ok:false, status:number, error:string}>}
 */
export async function mandantAusAnfrage(req) {
  const token = bearerAus(req);
  const cookie = String(req?.headers?.cookie ?? '');
  // Bearer ODER Sitzungs-Cookie genügt (Muster easytax/suiteAuth.server.js):
  // Partner kommen über den SSO-Weg der Website in die Suite (/verify?token=…);
  // dabei wird nur das httpOnly-`sessionId`-Cookie gesetzt, kein accessToken im
  // localStorage. Ein früher Abbruch auf den fehlenden Header sperrte sie aus,
  // obwohl die Sitzung gültig ist. nutzerMitRefresh holt sich über das Cookie
  // einen frischen Token und validiert ihn weiterhin serverseitig.
  if (!token && !hatSitzungsCookie(cookie)) {
    return { ok: false, status: 401, error: FEHLER.keineSitzung };
  }

  const nutzer = await nutzerAusToken(token, cookie, req);
  const email = String(nutzer?.email ?? '')
    .toLowerCase()
    .trim();
  if (!email.includes('@')) return { ok: false, status: 401, error: FEHLER.sitzung };

  let org;
  try {
    org = await nutzerOrg(email);
  } catch (fehler) {
    return {
      ok: false,
      status: 503,
      error: `easyhypo-Datenbank nicht erreichbar: ${fehler.message}`
    };
  }

  if (!org) return { ok: false, status: 403, error: FEHLER.keinKonto };

  return {
    ok: true,
    email,
    name: String(nutzer?.name ?? '').trim(),
    userId: org.userId,
    orgId: org.orgId,
    plattform: plattformKennungen(nutzer)
  };
}

/**
 * Standard-Vorspann jeder Antragsturbo-Route: Methode prüfen, Mandant auflösen.
 * Gibt bei Fehlern direkt die Antwort aus und liefert null zurück.
 *
 * @returns {Promise<object|null>} Mandant oder null (Antwort bereits gesendet)
 */
export async function mandantOderAntwort(req, res, erlaubteMethoden) {
  if (!erlaubteMethoden.includes(req.method)) {
    res.setHeader('Allow', erlaubteMethoden);
    res.status(405).json({ error: `Methode ${req.method} nicht erlaubt` });

    return null;
  }
  const mandant = await mandantAusAnfrage(req);
  if (!mandant.ok) {
    res.status(mandant.status).json({ error: mandant.error });

    return null;
  }

  return mandant;
}
