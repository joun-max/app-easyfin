// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Suite-Authentifizierung + Mandanten-Auflösung
// (NUR aus API-Routen importieren, nie aus einer Komponente).
//
// Gleiches Muster wie src/moduleNativ/easykredit/sitzung.server.js und
// src/pages/api/pro/plan-admin.js:
//   1. Wer ruft?        Bearer-Token der Suite gegen die EasyFin-API prüfen
//                       (POST <configs.api>/validate-token). Die API prüft
//                       STATEFUL — der beim /auth/signin gesetzte
//                       `sessionId`-Cookie muss mitlaufen, deshalb wird der
//                       Cookie des Browsers durchgereicht.
//   2. Welcher Mandant? Verifizierte E-Mail → easyhypo-User → orgId
//                       (nutzerOrg() aus src/server/suiteDb.js, 10-Min-Cache).
//
// Vereinfachung gegenüber easyhypo (bewusst, dokumentiert): easyhypos
// resolveScope() kennt vier Abstufungen (masteradmin, Org + Unterorgs, Org +
// eigener Owner, nur eigener Owner). Die Suite kennt diese Rechtematrix nicht,
// deshalb wird hier IMMER auf die eigene Organisation gefiltert. Das ist die
// engste sinnvolle Auslegung — es sieht niemand mehr als vorher, allenfalls
// weniger (Unter-Mandanten eines Master-Kontos fehlen).
//
// Fail-closed: ohne gültige Sitzung 401, ohne easyhypo-Konto zur E-Mail 403.
//
// Seit 25.08.2026 läuft Schritt 1 über @/server/suiteSitzung (nutzerMitRefresh):
// ein abgelaufener Access-Token wird über das sessionId-Cookie erneuert, das
// frische Token hängt für Upstream-Aufrufe an req.suiteToken.
// ─────────────────────────────────────────────────────────────────────────────
import { Types } from 'mongoose';

import { nutzerOrg, verbinde } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';
import { plattformKennungen } from '@/moduleNativ/antragsturbo/suiteAuth.server';

/** Bearer-Token aus dem Authorization-Header lesen. */
function bearerAus(req) {
  const roh = String(req.headers.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js). Das (ggf. frische) Token wird an
 * `req.suiteToken` gehängt, damit Routen mit eigenen Upstream-Aufrufen
 * (blaudirekt/abgleich, kunden/*) nicht mit dem abgelaufenen Browser-Bearer
 * weiterarbeiten.
 */
async function nutzerAusToken(token, cookie, req) {
  const { nutzer, token: gueltig } = await nutzerMitRefresh(token, cookie);
  if (req && gueltig) req.suiteToken = gueltig;

  return nutzer;
}

/** Anzeigename des Suite-Nutzers (wird als `vermittler`/`bearbeiter` gesetzt). */
function anzeigeName(nutzer) {
  const zusammen = [nutzer?.firstName, nutzer?.lastName].filter(Boolean).join(' ').trim();

  return String(nutzer?.name || zusammen || '').trim();
}

/**
 * Ermittelt Aufrufer + Mandant für eine EasyBiz-Route.
 *
 * → { ok: true, email, name, userId, orgId, orgOid, userOid, orgIds, orgOids }
 * → { ok: false, status, error }
 *
 * `orgOid`/`userOid` sind die ObjectId-Fassungen für Mongo-Filter; easyhypo
 * speichert organizationId/orgId/ownerUserId als ObjectId, ein String-Filter
 * träfe nichts.
 *
 * `orgOids` = ALLE Organisationen des Nutzers (primär zuerst) — für
 * LESE-Filter mit { orgId: { $in: sitz.orgOids } }. Hintergrund 06.08.2026:
 * der blaudirekt-Bestand liegt in Martins Zweit-Org; nur-primär-Filter fand
 * ihn nie. Schreibzugriffe wählen weiterhin gezielt EINE Org.
 */
export async function sitzung(req) {
  const token = bearerAus(req);
  const cookie = String(req.headers.cookie ?? '');

  // Das httpOnly-`sessionId`-Cookie genügt jetzt IMMER (03.09.2026, vorher nur
  // auf ausdrücklichen Wunsch der Route über `cookieGenuegt`). Grund: Partner
  // kommen über den SSO-Weg der Website in die Suite (/verify?token=…); dabei
  // wird das Cookie gesetzt, aber kein `accessToken` im localStorage abgelegt.
  // Der frühere Abbruch sperrte sie aus, obwohl die Sitzung gültig ist —
  // dasselbe Fehlerbild wie beim Kachelbrett und beim Aftersales-Hinweis.
  // Sicherheit unverändert: nutzerMitRefresh('', cookie) holt über
  // POST <api>/auth/refresh einen frischen Access-Token und validiert ihn
  // serverseitig. Ohne Bearer UND ohne gültiges Cookie bleibt es bei 401.
  //
  // Der frühere Schalter `cookieGenuegt` ist damit gegenstandslos und entfällt.
  if (!token && !hatSitzungsCookie(cookie)) {
    return { ok: false, status: 401, error: 'Nicht angemeldet — keine gültige Suite-Sitzung' };
  }

  const nutzer = await nutzerAusToken(token, cookie, req);
  const email = String(nutzer?.email ?? '')
    .toLowerCase()
    .trim();
  if (!email.includes('@')) {
    return { ok: false, status: 401, error: 'Sitzung ungültig oder abgelaufen' };
  }

  let org = null;
  try {
    await verbinde();
    org = await nutzerOrg(email);
  } catch (fehler) {
    return {
      ok: false,
      status: 503,
      error: `Die easyhypo-Datenbank ist nicht erreichbar: ${fehler.message}`
    };
  }

  if (!org) {
    return {
      ok: false,
      status: 403,
      error: 'Kein easyhypo-Konto (oder keine Organisation) zu dieser E-Mail'
    };
  }

  const orgIds = Array.isArray(org.orgIds) && org.orgIds.length ? org.orgIds : [org.orgId];

  return {
    ok: true,
    email,
    name: anzeigeName(nutzer),
    userId: org.userId,
    orgId: org.orgId,
    orgOid: new Types.ObjectId(org.orgId),
    userOid: new Types.ObjectId(org.userId),
    orgIds,
    orgOids: orgIds.map((id) => new Types.ObjectId(id)),
    // Plattform-Kennungen (userId/roleId/companyId/rolle) aus der geprüften
    // Sitzung — für Routen, die die Plattform-DB direkt lesen und deren
    // Sichtbarkeitsregeln nachbilden (plattformFaelle.js), z. B. der
    // EP2-Nachzieher statt des ausgefallenen Kanban-Endpunkts (04.09.2026).
    plattform: plattformKennungen(nutzer)
  };
}

/** Regex-Fluchtung für Volltextsuchen (identisch zu easyhypo). */
export function regexAus(q) {
  return new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}
