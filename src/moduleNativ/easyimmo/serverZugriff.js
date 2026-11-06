// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo — SERVERSEITIGER Zugriffskontext (nur in API-Routen importieren!)
//
// Diese Datei enthält bewusst KEINE React-/Browser-Anteile und darf niemals aus
// einer Komponente importiert werden — sie zieht mongoose (über @/server/suiteDb)
// ins Bundle. Muster: src/pages/api/easyref/* importiert seinen Serverteil
// ebenfalls aus dem Modulordner.
//
// Aufgabe: aus dem Suite-Bearer-Token den easyhypo-Mandanten auflösen.
//   1) Token gegen die EasyFin-API prüfen  (POST <configs.api>/validate-token,
//      identisch zu src/pages/api/pro/plan-admin.js) → verifizierte E-Mail
//   2) E-Mail → easyhypo-Nutzer → orgId    (nutzerOrg aus @/server/suiteDb)
//   3) Anzeigename des easyhypo-Nutzers laden (users.name) — er landet in
//      `betreuer` (Objekt) bzw. `vermittler` (Kunde), genau wie session.name in
//      den easyhypo-Originalrouten.
//
// Die orgId kommt AUSSCHLIESSLICH aus dieser Auflösung, nie aus dem Request —
// sonst könnte jeder Aufrufer fremde Mandanten lesen.
//
// Seit 25.08.2026 läuft Schritt 1 über @/server/suiteSitzung (nutzerMitRefresh):
// ein abgelaufener Access-Token wird über das sessionId-Cookie erneuert, das
// frische Token hängt für Upstream-Aufrufe an req.suiteToken.
// ─────────────────────────────────────────────────────────────────────────────

import { Types, isValidObjectId } from 'mongoose';

import { nutzerOrg, verbinde } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';

/** Bearer-Token aus dem Authorization-Header lesen (Muster plan-admin.js). */
export function bearerAus(req) {
  const roh = String(req?.headers?.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js). Das (ggf. frische) Token wird an
 * `req.suiteToken` gehängt, damit Upstream-Aufrufe nicht mit dem abgelaufenen
 * Browser-Bearer weiterarbeiten.
 *
 * @param {string} token  Bearer aus dem Authorization-Header
 * @param {string} [cookie] Cookie-Kopf des Aufrufs (trägt das sessionId-Cookie)
 * @param {object} [req]   Anfrage, an die das frische Token gehängt wird
 */
export async function suiteNutzerAusToken(token, cookie, req) {
  const { nutzer, token: gueltig } = await nutzerMitRefresh(token, cookie);
  if (req && gueltig) req.suiteToken = gueltig;

  return nutzer;
}

/**
 * Anzeigename + Login-Mail des easyhypo-Nutzers.
 * Bewusst über die rohe Collection (wie nutzerOrg in suiteDb.js): der komplette
 * User-Schema-Port wäre für zwei Felder unnötiger Ballast.
 */
async function hypoProfil(userId) {
  try {
    const conn = await verbinde();
    const doc = await conn.db
      .collection('users')
      .findOne({ _id: new Types.ObjectId(String(userId)) }, { projection: { name: 1, email: 1 } });

    return { name: String(doc?.name ?? ''), email: String(doc?.email ?? '') };
  } catch {
    return { name: '', email: '' };
  }
}

/**
 * Kompletter Zugriffskontext einer EasyImmo-API-Route.
 *
 * @returns {Promise<{fehler?: {status:number,error:string}, orgId?:string,
 *   userId?:string, name?:string, email?:string, suiteNutzer?:object}>}
 *
 * Rückgabe im Fehlerfall NUR `{ fehler }` — die Route gibt das über
 * fehlerAntwort() aus und bricht ab.
 */
export async function zugriff(req) {
  const token = bearerAus(req);
  const cookie = String(req?.headers?.cookie ?? '');
  // Bearer ODER Sitzungs-Cookie genügt (Muster easytax/suiteAuth.server.js):
  // SSO-Partner haben nur das httpOnly-`sessionId`-Cookie, keinen accessToken im
  // localStorage. nutzerMitRefresh erneuert daraus serverseitig einen Token.
  if (!token && !hatSitzungsCookie(cookie)) {
    // 401 ist hier wichtig: die Modulseite schaltet darauf in den Demo-Modus
    // (siehe ApiFehler-Behandlung in datenquelle.js).
    return { fehler: { status: 401, error: 'Nicht angemeldet — keine gültige Suite-Sitzung' } };
  }

  const nutzer = await suiteNutzerAusToken(token, cookie, req);
  if (!nutzer) {
    return { fehler: { status: 401, error: 'Sitzung ungültig oder abgelaufen' } };
  }

  const mail = String(nutzer.email ?? '')
    .toLowerCase()
    .trim();
  if (!mail.includes('@')) {
    return { fehler: { status: 403, error: 'Suite-Konto ohne hinterlegte E-Mail-Adresse' } };
  }

  let org = null;
  try {
    org = await nutzerOrg(mail);
  } catch (e) {
    console.error('[easyimmo/zugriff] Mongo-Verbindung', e);

    return {
      fehler: {
        status: 503,
        error:
          'Die easyhypo-Datenbank ist nicht erreichbar. Bitte EASYFIN_SUITE_MONGODB_URI prüfen ' +
          '(lokal .env.local, live Amplify-Umgebung).'
      }
    };
  }

  if (!org) {
    return {
      fehler: {
        status: 403,
        error: `Kein easyhypo-Konto mit Mandantenzuordnung zu ${mail} gefunden`
      }
    };
  }

  const profil = await hypoProfil(org.userId);

  return {
    orgId: org.orgId,
    userId: org.userId,
    name: profil.name || String(nutzer.name ?? '') || mail,
    email: profil.email || mail,
    suiteNutzer: nutzer
  };
}

/** Einheitliche Fehlerausgabe (Antwortform { error } wie in easyhypo). */
export function fehlerAntwort(res, fehler) {
  res.setHeader('Cache-Control', 'no-store');

  return res.status(fehler.status).json({ error: fehler.error });
}

/**
 * Prüft eine ID aus der URL. Verhindert Cast-Fehler (500) bei Pfaden wie
 * `.../immo-objekte/calendar.ics`, die auf die [id]-Route fallen.
 */
export function istObjektId(id) {
  return Boolean(id) && isValidObjectId(String(id));
}
