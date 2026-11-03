// ─────────────────────────────────────────────────────────────────────────────
// Dashboard/Einstellungen — Browser-Abruf gegen die eigenen /api/*-Routen.
//
// URSACHE VON „Das Kachelbrett konnte nicht geladen werden" (06./07.08.):
// mandantOderAntwort() verlangt den Bearer aus dem Authorization-Header,
// geprüft stateful gegen den sessionId-Cookie. Ein nacktes fetch() schickt nur
// den Cookie — nie den Bearer → 401 „Kein Bearer-Token übergeben", obwohl
// Logik und Datenbank sauber liefen (Smoke: 270 Fälle → 280 Chancen).
//
// Bauform 1:1 wie moduleNativ/vermittler/datenquelle.js ruf(): Bearer aus dem
// localStorage-Schlüssel `accessToken` PLUS credentials:'include'. Fehler
// werfen mit der Server-Meldung (inkl. Dev-`detail`), damit die Oberfläche die
// Ursache zeigt statt eines stummen „HTTP 500".
//
// JEDER interne API-Aufruf aus Browser-Komponenten gehört über diesen Helfer —
// nacktes fetch() ist hier grundsätzlich falsch.
// ─────────────────────────────────────────────────────────────────────────────

import configs from '@/configs/config';

const LOGIN_HINWEIS = 'Nicht angemeldet — bitte in der Suite einloggen.';

/** Läuft gerade eine Erneuerung? (verhindert einen Schwarm paralleler Aufrufe) */
let erneuerungLaeuft = null;

/** Einmal erfolglos = für diesen Seitenaufbau nicht wieder versuchen. */
let erneuerungGescheitert = false;

/**
 * Token aus der Sitzung nachholen.
 *
 * Nötig, weil ein fehlgeschlagener Login den TEXT „undefined" im localStorage
 * hinterlassen konnte — dann fehlt der Bearer und jede eigene /api/*-Route
 * antwortet 401, obwohl die Sitzung im httpOnly-Cookie gültig ist.
 * `POST {api}/auth/refresh` gibt daraus einen frischen Token aus (ohne Passwort).
 */
async function tokenErneuern() {
  // Bremse gegen den Erneuerungssturm: Wer ausgeloggt ist (kein userData) oder
  // schon einmal ohne Erfolg erneuert hat, fragt nicht weiter nach — sonst
  // löst JEDER Aufruf der Seite einen /auth/refresh aus und der authLimiter
  // des Backends sperrt mit 429 („Zu viele Anmeldeversuche").
  if (erneuerungGescheitert) return '';
  const angemeldet = (() => {
    try {
      const roh = window.localStorage.getItem('userData');

      return Boolean(roh && roh !== 'undefined' && roh !== 'null');
    } catch {
      return false;
    }
  })();
  if (!angemeldet) return '';
  if (erneuerungLaeuft) return erneuerungLaeuft;
  erneuerungLaeuft = (async () => {
    try {
      const antwort = await fetch(`${configs.api}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (!antwort.ok) {
        erneuerungGescheitert = true;

        return '';
      }
      const d = await antwort.json().catch(() => ({}));
      const neu = d?.data?.accessToken ?? d?.accessToken ?? d?.data?.tokens?.accessToken ?? '';
      if (neu) window.localStorage.setItem('accessToken', JSON.stringify(neu));
      else erneuerungGescheitert = true;

      return neu || '';
    } catch {
      erneuerungGescheitert = true;

      return '';
    } finally {
      erneuerungLaeuft = null;
    }
  })();

  return erneuerungLaeuft;
}

/**
 * Name des Auth-Cookies der Plattform (seit dem dmaxos-Cookie-Umbau vom
 * 27.08.2026): eine UUID-Markierung „angemeldet", JS-lesbar, Domain .easyfin.io.
 * Genau dieses Cookie liest context/AuthContext.js beim Start (initAuth). Das
 * Backend authentifiziert seitdem NUR über Cookies (`_easyfin24SessionId` +
 * `_easyfin24DeviceId`) und ignoriert den Authorization-Header. Gleicher Name
 * wie AUTH_COOKIE in server/suiteSitzung.js — hier bewusst nicht importiert,
 * weil diese Datei im Browser läuft und der Server-Helfer nicht.
 */
const AUTH_COOKIE = '_easyfin24AuthId';

/**
 * Wert des Auth-Cookies (Browser) — nur als Hinweis „Cookie-Sitzung vorhanden",
 * NIE als Bearer. Cookie-NAME am Anfang bzw. nach dem Trennzeichen, nie ein
 * beliebiges Vorkommen.
 *
 * Hintergrund (Live-Befund 03.09.2026): Wer über die Website in die Suite kommt,
 * hat KEINEN accessToken im localStorage — die Plattform meldet ihn nur noch
 * per Cookie an, und /auth/refresh lehnt diese Sitzung ab. Ohne diese Erkennung
 * versuchte jeder eigene /api-Aufruf vergeblich /auth/refresh; die eigenen
 * Routen prüfen die Cookie-Sitzung inzwischen selbst (suiteSitzung.js), der
 * Browser muss nur die Cookies mitschicken (credentials: 'include').
 */
function authCookieToken() {
  if (typeof document === 'undefined') return '';
  try {
    const treffer = new RegExp(`(?:^|;\\s*)${AUTH_COOKIE}=([^;]*)`).exec(
      String(document.cookie ?? '')
    );
    if (!treffer) return '';
    let wert = treffer[1].trim();
    try {
      wert = decodeURIComponent(wert);
    } catch {
      // roh weiterverwenden
    }
    wert = wert.replace(/^"+|"+$/g, '').trim();
    if (!wert || wert === 'undefined' || wert === 'null') return '';

    return wert;
  } catch {
    return '';
  }
}

/**
 * Gibt es im Browser eine Suite-Anmeldung — Bearer im localStorage ODER die
 * Cookie-Sitzung der Plattform? Für Komponenten, die vor einem eigenen
 * /api-Aufruf „Nicht angemeldet" melden wollen: die reine Token-Prüfung
 * sperrte Website-Logins aus, obwohl die Route per Cookie angenommen hätte
 * (Live-Befund 03.09.2026: Wertlauf-Karte, Zinsanalyse-Snapshot, MCP-Freigabe).
 */
export function hatBrowserSitzung() {
  return Boolean(suiteToken() || authCookieToken());
}

/**
 * Kopfzeilen für einen eigenen /api-Aufruf per fetch: Authorization NUR mit
 * echtem Bearer (nie `Bearer null`); die Cookies schickt `credentials: 'include'`.
 *
 * @param {object} [zusatz] weitere Kopfzeilen (Content-Type …)
 */
export function sitzungsKopf(zusatz = {}) {
  const token = suiteToken();

  return { ...zusatz, ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

/** Bearer-Token des eingeloggten Suite-Nutzers (localStorage, nur im Browser). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh) return '';
    // Auch NACH dem Parsen prüfen: `"undefined"` (JSON-verpackt) wird zum
    // wahrheitswerten String „undefined" — der ging vorher als Token durch,
    // landete als `Bearer undefined` am Server und die Erneuerung lief nie an.
    let wert;
    try {
      wert = JSON.parse(roh);
    } catch {
      wert = roh;
    }
    const text = String(wert ?? '').trim();
    if (!text || text === 'undefined' || text === 'null') return '';

    return text;
  } catch {
    return '';
  }
}

/**
 * Ein Aufruf gegen die eigenen Routen.
 *
 * @param {string} pfad z. B. '/api/dashboard/kacheln?auswahl=…'
 * @param {{method?:string, body?:object}} [opt]
 * @returns {Promise<object|null>} geparster JSON-Körper (204 → null)
 * @throws Error mit Server-Meldung (`detail` vor `error`) und `status`
 */
export async function suiteTokenBesorgen() {
  let token = suiteToken();
  if (!token && typeof window !== 'undefined') {
    // Kaputten Eintrag („undefined"/„null") wegräumen.
    window.localStorage.removeItem('accessToken');
    // Cookie-Sitzung der Plattform (Website-Login seit 27.08.2026): es gibt
    // keinen Bearer, die eigenen Routen und Shivs API prüfen die Cookies —
    // ein /auth/refresh liefe hier ins Leere (401) und zählte nur gegen den
    // authLimiter. Nur ohne Auth-Cookie wird aus der Sitzung erneuert.
    if (!authCookieToken()) token = await tokenErneuern();
  }

  return token;
}

export async function suiteAbruf(pfad, { method = 'GET', body } = {}, schonErneuert = false) {
  const token = await suiteTokenBesorgen();
  const antwort = await fetch(pfad, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (antwort.status === 204) return null;
  const d = await antwort.json().catch(() => ({}));
  if (antwort.status === 401 && !schonErneuert && typeof window !== 'undefined') {
    // Kern der „Sitzung ungültig"-Welle vom 25.08.: der Access-Token lebt nur
    // Minuten, die Sitzung (sessionId-Cookie) 30 Tage. Bisher wurde NUR bei
    // FEHLENDEM Token erneuert — ein vorhandener, aber abgelaufener Token
    // lief ungebremst in den 401. Deshalb hier: einmal über die Sitzung
    // erneuern und den Aufruf wiederholen; erst der zweite 401 ist endgültig.
    window.localStorage.removeItem('accessToken');
    const frisch = await tokenErneuern();
    if (frisch) return suiteAbruf(pfad, { method, body }, true);
  }
  if (antwort.status === 401) {
    // Bei 401 den Token-Zustand als DIAGNOSE mitzeigen. Seit 03.09.2026 ist ein
    // fehlender localStorage-Token für sich genommen KEIN Fehlergrund mehr: die
    // eigenen Routen nehmen auch das Auth-Cookie `_easyfin24AuthId` und das
    // Sitzungs-Cookie an (suiteSitzung.js). Ein 401 heißt jetzt „keine gültige
    // Sitzung"; der Speicherzustand hilft nur noch beim Einordnen. Nur
    // Länge/Anfang, nie der Wert.
    const roh = typeof window === 'undefined' ? '' : window.localStorage.getItem('accessToken');
    const cookieZustand = authCookieToken() ? 'Auth-Cookie vorhanden' : 'kein Auth-Cookie';
    const zustand = !roh
      ? `kein accessToken im Browserspeicher, ${cookieZustand}`
      : roh === 'undefined' || roh === 'null' || roh === '"undefined"'
        ? `accessToken ist der Text ${roh}, ${cookieZustand}`
        : `accessToken vorhanden (${String(roh).length} Zeichen, beginnt mit ${String(roh).slice(0, 6)}), ${cookieZustand}`;
    throw new Error(`${d?.detail || d?.error || LOGIN_HINWEIS} (Diagnose: ${zustand})`);
  }
  if (!antwort.ok) {
    const fehler = new Error(d?.detail || d?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    fehler.daten = d;
    throw fehler;
  }

  return d;
}

export default suiteAbruf;
