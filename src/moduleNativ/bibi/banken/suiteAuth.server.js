// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Suite-Auth + Mandanten-Auflösung.
// NUR aus API-Routen importieren (zieht mongoose über suiteDb herein).
//
// Kette wie src/pages/api/pro/plan-admin.js und
// src/moduleNativ/bibi/avatar/suiteAuth.server.js:
//   1. Bearer aus dem Authorization-Header lesen.
//   2. POST <configs.api>/validate-token → verifizierte E-Mail + Name.
//      WICHTIG: Die EasyFin-App-API prüft stateful — der Bearer allein genügt
//      nicht, der beim /auth/signin gesetzte `sessionId`-Cookie muss mitlaufen
//      (sonst 401 AUTH_FAILED). Deshalb wird req.headers.cookie mitgereicht.
//   3. nutzerOrg(email) → { userId, orgId } des easyhypo-Kontos.
//
// Zwei Sichtbarkeiten, bewusst getrennt:
//   • FIRMENWEIT (kein orgId-Filter): BibiBank, BibiWikiEintrag,
//     BibiBeobachtung, BibiDokument, BibiBilanz, BibiZinsraster,
//     BibiKriterium. Begründung steht im Kopf von modelle/Bibi.js —
//     Bibi-Wissen ist Firmenwissen, jeder Authentifizierte sieht alles.
//   • MANDANTENGEBUNDEN (orgId Pflicht): BibiPartnerProfil, BibiKontakt,
//     BibiNotiz, BibiProdukt — das sind die Vertriebsdaten des Vermittlers.
//
// Das Original-Modul kannte einen zweiten, WERTLOSEN Login: LoginModal prüfte
// nur die E-Mail gegen eine localStorage-Adminliste, ohne Passwort. Der wird
// NICHT nachgebaut. Maßgeblich ist allein die Suite-Sitzung; die Rolle aus
// validate-token (roleData.role) steuert, wer löschen darf.
//
// Seit 25.08.2026 läuft Schritt 2 über @/server/suiteSitzung (nutzerMitRefresh):
// ein abgelaufener Access-Token wird über das sessionId-Cookie erneuert, das
// frische Token hängt für Upstream-Aufrufe an req.suiteToken.
// ─────────────────────────────────────────────────────────────────────────────
import { nutzerOrg } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';

/** Rollen, die in der Kartei löschen dürfen (Original: role === 'superadmin'). */
const LOESCH_ROLLEN = ['OWNER', 'ADMIN'];

/** Bearer-Token aus dem Authorization-Header lesen. */
export function bearerAus(req) {
  const roh = String(req.headers?.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js). Das (ggf. frische) Token wird an
 * `req.suiteToken` gehängt, damit Upstream-Aufrufe nicht mit dem abgelaufenen
 * Browser-Bearer weiterarbeiten.
 */
async function nutzerAusToken(token, cookie, req) {
  const { nutzer, token: gueltig } = await nutzerMitRefresh(token, cookie);
  if (req && gueltig) req.suiteToken = gueltig;

  return nutzer;
}

/**
 * Verifizierter Suite-Nutzer + zugehöriger easyhypo-Mandant.
 *
 * @returns {Promise<
 *   { ok: true, email: string, name: string, rolle: string, darfLoeschen: boolean,
 *     userId: string, orgId: string } |
 *   { ok: false, status: number, error: string }
 * >}
 */
export async function mandantAusAnfrage(req) {
  const token = bearerAus(req);
  const cookie = String(req.headers?.cookie ?? '');
  // Bearer ODER Sitzungs-Cookie genügt (Muster easytax/suiteAuth.server.js):
  // SSO-Partner haben nur das httpOnly-`sessionId`-Cookie, keinen accessToken im
  // localStorage. nutzerMitRefresh erneuert daraus serverseitig einen Token.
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

  let org;
  try {
    org = await nutzerOrg(email);
  } catch (fehler) {
    // Fehlende/kaputte Verbindungszeichenfolge → klare Konfigurationsmeldung
    // statt eines nichtssagenden 500ers.
    return {
      ok: false,
      status: 503,
      error: `Bibi-Datenbank nicht erreichbar: ${fehler.message}`
    };
  }

  if (!org) {
    return {
      ok: false,
      status: 403,
      error: 'Zu dieser E-Mail gibt es kein easyhypo-Konto mit Mandantenzuordnung.'
    };
  }

  const rolle = String(nutzer?.roleData?.role || nutzer?.role || '').toUpperCase();

  return {
    ok: true,
    email,
    name: String(nutzer?.name ?? '').trim(),
    rolle,
    darfLoeschen: LOESCH_ROLLEN.includes(rolle),
    userId: org.userId,
    orgId: org.orgId
  };
}

/** 24-stellige Mongo-Kennung. */
export const ID_MUSTER = /^[0-9a-fA-F]{24}$/;

/** Query-Parameter als getrimmter String (Arrays → erster Wert). */
export function param(req, name) {
  const v = req.query?.[name];

  return String(Array.isArray(v) ? (v[0] ?? '') : (v ?? '')).trim();
}

/** Gültige bankId aus der Anfrage oder ''. */
export function bankIdAus(req) {
  const id = param(req, 'bankId');

  return ID_MUSTER.test(id) ? id : '';
}
