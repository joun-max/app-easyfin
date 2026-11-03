// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Suite-Auth (NUR aus API-Routen importieren).
//
// Warum überhaupt: die Muster-Routen der Suite (api/pro/kreditvotum.js,
// api/easyref/ki-text.js) prüfen KEINE Sitzung. Für eine Chat-Route ist das
// nicht tragbar — wer den Pfad kennt, verbrennt den Anthropic-Schlüssel. Das
// easyhypo-Original war über requireAuth geschützt; diese Datei zieht die
// Suite-Kette nach.
//
// Kette (Muster: src/pages/api/pro/plan-admin.js und
// src/moduleNativ/easyref/suiteAuth.server.js):
//   1. Bearer aus dem Authorization-Header lesen.
//   2. POST <configs.api>/validate-token → verifizierte E-Mail + Name.
//      WICHTIG: Die EasyFin-App-API prüft stateful — der Bearer allein genügt
//      nicht, der beim /auth/signin gesetzte `sessionId`-Cookie muss mitlaufen
//      (sonst 401 AUTH_FAILED). Deshalb wird req.headers.cookie mitgereicht.
//   3. nutzerOrg(email) → { userId, orgId } des easyhypo-Kontos.
//
// Unterschied zu easyref: die Org-Auflösung ist hier WEICH. Ohne easyhypo-Konto
// darf der Nutzer weiter mit Bibi sprechen — er bekommt dann nur das statisch
// portierte Bibi-Wissen, keine Treffer aus der Wissensdatenbank (die ist
// mandantengebunden und wird ohne orgId NIE ungefiltert gelesen).
//
// Diese Datei importiert mongoose (über suiteDb) und darf NIE aus einer
// Browser-Komponente importiert werden.
//
// Seit 25.08.2026 läuft Schritt 2 über @/server/suiteSitzung (nutzerMitRefresh):
// ein abgelaufener Access-Token wird über das sessionId-Cookie erneuert, das
// frische Token hängt für Upstream-Aufrufe an req.suiteToken.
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
 * Verifizierte Suite-Sitzung; Mandant (orgId) optional.
 *
 * @returns {Promise<
 *   { ok: true, email: string, name: string, rolle: string,
 *     userId: string, orgId: string } |
 *   { ok: false, status: number, error: string }
 * >}
 */
export async function sitzungAusAnfrage(req) {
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

  // Org-Auflösung darf das Gespräch nicht kippen: fehlt sie, bleibt Bibi beim
  // statischen Wissen. Fehler werden geschluckt (kein 503 wegen Wissensdatenbank).
  let org = null;
  try {
    org = await nutzerOrg(email);
  } catch (fehler) {
    console.warn('[bibi/avatar] Mandanten-Auflösung fehlgeschlagen:', fehler?.message || fehler);
  }

  return {
    ok: true,
    email,
    name: String(nutzer?.name ?? '').trim(),
    rolle: String(nutzer?.roleData?.role || nutzer?.role || '').toUpperCase(),
    userId: org?.userId ?? '',
    orgId: org?.orgId ?? ''
  };
}
