// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Suite-Auth + Mandanten-Auflösung (NUR aus API-Routen importieren).
//
// Gleiche Kette wie in src/moduleNativ/easyref/suiteAuth.server.js und
// src/pages/api/pro/plan-admin.js:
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
// Browser-Komponente importiert werden. Der Client spricht ausschließlich
// ./datenquelle an.
// ─────────────────────────────────────────────────────────────────────────────
import { nutzerOrg } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';

/** Bearer-Token aus dem Authorization-Header lesen. */
export function bearerAus(req) {
  const roh = String(req.headers?.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js): ein abgelaufener Access-Token
 * beendet die 30-Tage-Sitzung nicht mehr („Übernahme fehlgeschlagen: Sitzung
 * ungültig" bei der EasyMod-Übergabe).
 */
async function nutzerAusToken(token, cookie) {
  const { nutzer } = await nutzerMitRefresh(token, cookie);

  return nutzer;
}

/**
 * Verifizierter Suite-Nutzer + zugehöriger easyhypo-Mandant.
 *
 * @returns {Promise<
 *   { ok: true, email: string, name: string, userId: string, orgId: string } |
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

  const nutzer = await nutzerAusToken(token, cookie);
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
      error: `Tarif-Datenbank nicht erreichbar: ${fehler.message}`
    };
  }

  if (!org) {
    return {
      ok: false,
      status: 403,
      error: 'Zu dieser E-Mail gibt es kein easyhypo-Konto mit Mandantenzuordnung.'
    };
  }

  return {
    ok: true,
    email,
    name: String(nutzer?.name ?? '').trim(),
    userId: org.userId,
    orgId: org.orgId
  };
}
