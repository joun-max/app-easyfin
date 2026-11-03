// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Suite-Auth + Mandanten-Auflösung (NUR aus API-Routen importieren).
//
// Gleiche Kette wie in den übrigen nativen Modulen (Muster:
// src/pages/api/pro/plan-admin.js, src/moduleNativ/antragsturbo/suiteAuth.server.js,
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
//
// ⚑ Bewusste Kopie: Der Bau-Auftrag beschränkt neue Dateien auf diesen Ordner.
//   Sobald weitere Bibi-Bereiche entstehen, gehört die Datei eine Ebene höher
//   nach src/moduleNativ/bibi/ — offener Punkt für den Integrations-Agenten.
//
// Seit 25.08.2026 läuft Schritt 2 über @/server/suiteSitzung (nutzerMitRefresh):
// ein abgelaufener Access-Token wird über das sessionId-Cookie erneuert, das
// frische Token hängt für Upstream-Aufrufe an req.suiteToken.
// ─────────────────────────────────────────────────────────────────────────────
import { nutzerOrg } from '@/server/suiteDb';
import { nutzerMitRefresh, hatSitzungsCookie } from '@/server/suiteSitzung';

const FEHLER = {
  // Seit 03.09.2026 deckt der Wächter beide Wege ab (Bearer ODER sessionId-Cookie);
  // der Text nennt deshalb die fehlende SITZUNG, nicht den fehlenden Header.
  keineSitzung: 'Nicht angemeldet — keine gültige Suite-Sitzung',
  sitzung: 'Sitzung ungültig oder abgelaufen',
  keinKonto: 'Kein easyhypo-Konto zu dieser E-Mail'
};

/** Bearer-Token aus dem Authorization-Header lesen. */
export function bearerAus(req) {
  const roh = String(req?.headers?.authorization ?? '');

  return roh.toLowerCase().startsWith('bearer ') ? roh.slice(7).trim() : '';
}

/**
 * Verifiziert den Suite-Token bei der EasyFin-API — seit 25.08. MIT Erneuerung
 * über das Sitzungs-Cookie (suiteSitzung.js). Das (ggf. frische) Token wird an
 * `req.suiteToken` gehängt, damit Routen mit eigenen Upstream-Aufrufen
 * (opportunities/lauf, wertlauf/lauf) nicht mit dem abgelaufenen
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
 * @returns {Promise<{ok:true, email:string, name:string, userId:string, orgId:string,
 *                    orgIds:string[]} | {ok:false, status:number, error:string}>}
 */
export async function mandantAusAnfrage(req) {
  const token = bearerAus(req);
  const cookie = String(req?.headers?.cookie ?? '');
  // Bearer ODER Sitzungs-Cookie genügt (Muster easytax/suiteAuth.server.js):
  // SSO-Partner haben nur das httpOnly-`sessionId`-Cookie, keinen accessToken im
  // localStorage. nutzerMitRefresh erneuert daraus serverseitig einen Token.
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
    // Alle Orgs (primär zuerst) — additiv, z. B. für eigene EasyBiz-Vorgänge
    // in der Org des Kunden (Dashboard).
    orgIds: Array.isArray(org.orgIds) && org.orgIds.length ? org.orgIds : [org.orgId]
  };
}

/**
 * Standard-Vorspann jeder Analysen-Route: Methode prüfen, Mandant auflösen.
 * Gibt bei Fehlern direkt die Antwort aus und liefert null zurück.
 *
 * @param {object} req
 * @param {object} res
 * @param {string[]} erlaubteMethoden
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
