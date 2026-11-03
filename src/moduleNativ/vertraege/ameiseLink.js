/**
 * ── Sprung in die blau direkt AMEISE („In der AMEISE öffnen") ────────────────
 *
 * Martins Auftrag 06.08.2026: SSO bzw. Login in die AMEISE aus EasyFin heraus.
 * Der saubere SSO-Weg wäre ein eigener OAuth-Client bei blau direkt
 * (authorization_code gegen auth.dionera.com) — den will blau direkt NICHT
 * vergeben. Dieser Baustein ist der Workaround, der ohne jede Freigabe
 * funktioniert und ohne dass wir je Zugangsdaten sehen.
 *
 * BEFUND (verifiziert 06.08.2026 an den öffentlichen Endpunkten):
 * Die AMEISE-Web-App (https://ameise.app — Ziel des 302 von
 * www.maklerinfo.biz/maklerportal) ist selbst nur ein OIDC-Client am
 * Dionera-Identity-Provider. Vor ihr sitzt ein Session-Proxy:
 *
 *   GET /.session/login?r=<zielpfad>   startet den Login und leitet nach
 *                                      erfolgreicher Anmeldung auf <zielpfad>
 *   GET /.session/logout               beendet die Sitzung
 *
 * Ein Aufruf ohne Sitzung landet auf id.dionera.com/login?login_challenge=… —
 * das Standardmuster von Ory Hydra. Hat der Makler im selben Browser bereits
 * eine Sitzung beim Identity-Provider (nach dem ersten Login des Tages der
 * Normalfall), ist der Sprung klickfrei; sonst erscheint EINMAL die
 * AMEISE-Anmeldemaske und danach das gewünschte Ziel.
 *
 * ⚠️ ZWEI PUNKTE SIND NOCH NICHT AM ECHTEN BESTAND VERIFIZIERT (dafür braucht
 * es einen AMEISE-Login):
 *   (1) ob `r` beliebige Zielpfade annimmt (belegt ist nur `r=/resume-session`),
 *   (2) ob die Kunden-/Vertrags-Id der Web-App identisch mit der Id des
 *       MitarbeiterWebservice ist — die Web-App spricht eine ANDERE API
 *       (/apis/maklerportal/v1) als unser Bestandsimport.
 * Trifft das Ziel nicht, landet der Makler auf der AMEISE-Startseite (dann
 * immerhin angemeldet). Zum Nachjustieren genügen ZIELE bzw. die Env-Variable
 * NEXT_PUBLIC_AMEISE_URL — kein weiterer Code muss angefasst werden.
 *
 * Bewusst OHNE Imports: so kann das Assertions-Skript die Datei direkt laden.
 */

/** Basis der AMEISE-Web-App, ohne abschliessenden Schrägstrich. */
export const AMEISE_BASIS = String(
  process.env.NEXT_PUBLIC_AMEISE_URL || 'https://ameise.app'
).replace(/\/+$/, '');

/**
 * Session-Proxy der AMEISE — NICHT MEHR BENUTZT.
 *
 * Nachgemessen am 17.08.2026: der Endpunkt antwortet auf JEDEN Aufruf mit
 * HTTP 400 — auch auf das im Kopfkommentar als belegt notierte
 * `?r=/resume-session` und selbst ohne Parameter. Der Sprung landete deshalb
 * immer auf einer Fehlerseite (Chrome zeigt dann „www.ameise.app" als
 * Tippfehler-Vermutung, was zusätzlich in die Irre führte).
 *
 * Die Konstante bleibt nur als Merkposten, damit niemand den Weg erneut
 * einbaut. Gebaut wird jetzt direkt der SPA-Pfad — siehe ameiseLoginLink.
 */
export const LOGIN_PFAD = '/.session/login';

/** Präfix, mit dem der Bestandsimport AMEISE-Datensätze markiert (sync.js). */
export const LEGACY_PREFIX = 'blaudirekt:';

/** Zielrouten der AMEISE-SPA (aus dem ausgelieferten Bundle, Stand 06.08.2026). */
export const ZIELE = {
  kunde: (id) => `/customers/${encodeURIComponent(id)}`,
  vertrag: (id) => `/contracts/${encodeURIComponent(id)}`
};

/** AMEISE-Id aus einer legacyId („blaudirekt:<id>") — sonst null. */
export function ameiseIdVon(legacyId) {
  const s = String(legacyId ?? '');
  if (!s.startsWith(LEGACY_PREFIX)) return null;
  const id = s.slice(LEGACY_PREFIX.length).trim();

  return id || null;
}

/**
 * Login-Link auf ein Ziel INNERHALB der AMEISE.
 *
 * Der Zielpfad muss ein AMEISE-eigener Pfad sein: führender Schrägstrich, kein
 * „//" (das wäre eine protokollrelative Fremd-URL) und keine Zeichen, die die
 * Query zerreissen (? # & Leerraum). Sonst wäre `r` ein offenes
 * Weiterleitungsziel — ein präparierter Link könnte den Makler nach dem
 * AMEISE-Login auf eine fremde Seite schicken. Ungültige Ziele → null
 * (die Oberfläche blendet den Knopf dann aus).
 *
 * Der Pfad wird NICHT zusätzlich kodiert: `?r=/resume-session` ist die Form,
 * die die AMEISE selbst verwendet. Die Id ist über ZIELE bereits kodiert.
 */
export function ameiseLoginLink(zielPfad) {
  const p = String(zielPfad ?? '');
  if (!p.startsWith('/') || p.startsWith('//')) return null;
  if (/[?#&\s]/.test(p)) return null;

  // Direkt auf den SPA-Pfad. Der frühere Umweg über /.session/login?r=… gibt
  // seit spätestens 17.08.2026 durchgängig HTTP 400 (siehe LOGIN_PFAD).
  // Die AMEISE ist selbst ein OIDC-Client: besteht im Browser schon eine
  // Sitzung beim Identity-Provider, öffnet der Pfad direkt das Ziel; sonst
  // leitet die App selbst zur Anmeldung und danach hierher zurück.
  // Nachgemessen: /, /customers/<id> und /contracts/<id> liefern je HTTP 200.
  return `${AMEISE_BASIS}${p}`;
}

/** „In der AMEISE öffnen" für einen Kunden — null, wenn er nicht aus dem Bestand kommt. */
export function ameiseKundeLink(legacyId) {
  const id = ameiseIdVon(legacyId);

  return id ? ameiseLoginLink(ZIELE.kunde(id)) : null;
}

/** „In der AMEISE öffnen" für einen Vertrag — null bei eigenen/manuellen Verträgen. */
export function ameiseVertragLink(legacyId) {
  const id = ameiseIdVon(legacyId);

  return id ? ameiseLoginLink(ZIELE.vertrag(id)) : null;
}
