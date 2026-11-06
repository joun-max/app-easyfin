// ─────────────────────────────────────────────────────────────────────────────
// Vermögensstand anstoßen — Browser-Seite (fire-and-forget).
//
// Martin 30.09.2026: „Das bereinigte Gesamtvermögen muss nach vollständiger
// Dateneingabe immer automatisch ermittelt werden." Nach dem Speichern eines
// Falls, einer EasyBiz-Akte oder einer Firmenanlage stößt der Browser den
// Vermögenslauf an (POST /api/kunden/vermoegen-lauf bzw.
// /api/easybiz/sicherstellen). Das Speichern selbst wartet NIE darauf:
// kein await, kein Toast, Fehler werden verschluckt, `keepalive` trägt die
// Anfrage auch über einen Seitenwechsel.
//
// Entprellung je Kunde: der Fall-Autosave speichert alle ~1,5 s — gerechnet
// wird erst 20 s nach der letzten Änderung, je Aufruf höchstens 5 Kunden.
//
// profileIdsAusFall ist rein und wird auch serverseitig (MCP) genutzt.
// ─────────────────────────────────────────────────────────────────────────────

const HEX24 = /^[a-f0-9]{24}$/i;
const MAX_JE_AUFRUF = 5;

/**
 * App-API-Kunden eines Falls: profileId von AT1/AT2 aller Haushalte plus der
 * Fallkunde (customerId). Nur gültige 24-stellige Hex-Ids, jede einmal.
 */
export function profileIdsAusFall(application, customerId) {
  const ids = [];
  const h = application?.households;
  const haushalte = Array.isArray(h) ? h : h && typeof h === 'object' ? Object.values(h) : [];
  for (const haus of haushalte) {
    for (const slot of ['firstApplicant', 'secondApplicant']) {
      const at = haus?.applicants?.[slot];
      const id = String(at?.profileId ?? at?.personData?.person?.profileId ?? '').trim();
      if (HEX24.test(id)) ids.push(id);
    }
  }
  const kunde = String(customerId ?? '').trim();
  if (HEX24.test(kunde)) ids.push(kunde);

  return [...new Set(ids)];
}

/** Bearer wie in der Kundenliste (localStorage accessToken, JSON-kodiert). */
function kopfzeilen() {
  let token = '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    token = roh && roh !== 'undefined' ? JSON.parse(roh) : '';
  } catch {
    token = '';
  }

  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

/** POST an eine eigene Route; nie werfend. → JSON oder null */
async function sende(pfad, body, { keepalive = false } = {}) {
  if (typeof window === 'undefined') return null;
  try {
    const antwort = await fetch(pfad, {
      method: 'POST',
      credentials: 'include',
      keepalive,
      headers: kopfzeilen(),
      body: JSON.stringify(body)
    });

    return antwort.ok ? await antwort.json().catch(() => null) : null;
  } catch {
    return null;
  }
}

/**
 * Sofortiger Lauf (höchstens 5 Ids) — für die Kundenliste, die danach einmal
 * neu liest. → Antwort der Route oder null.
 */
export function vermoegenLaufJetzt(ids, { anlass = 'liste' } = {}) {
  const liste = [...new Set((ids ?? []).map(String).filter((id) => HEX24.test(id)))].slice(
    0,
    MAX_JE_AUFRUF
  );
  if (!liste.length) return Promise.resolve(null);

  return sende('/api/kunden/vermoegen-lauf', { externeKundeIds: liste, anlass });
}

// Entprellung je Id (Modulzustand, lebt so lange wie der Browser-Tab).
const wartend = new Map();
const faellig = new Map();
let sendeTimer = null;

function sendeFaellige() {
  sendeTimer = null;
  const ids = [...faellig.keys()];
  const anlass = faellig.get(ids[0]) ?? 'client';
  faellig.clear();
  for (let i = 0; i < ids.length; i += MAX_JE_AUFRUF) {
    sende(
      '/api/kunden/vermoegen-lauf',
      { externeKundeIds: ids.slice(i, i + MAX_JE_AUFRUF), anlass },
      { keepalive: true }
    );
  }
}

/**
 * Vermögenslauf entprellt anstoßen (fire-and-forget).
 *
 * @param {string[]} ids
 * @param {{anlass?:string, verzoegerungMs?:number}} [opt]
 */
export function stosseVermoegensLaufAn(ids, { anlass = 'client', verzoegerungMs = 20000 } = {}) {
  if (typeof window === 'undefined') return;
  for (const id of new Set((ids ?? []).map(String))) {
    if (!HEX24.test(id)) continue;
    clearTimeout(wartend.get(id));
    wartend.set(
      id,
      setTimeout(() => {
        wartend.delete(id);
        faellig.set(id, anlass);
        if (!sendeTimer) sendeTimer = setTimeout(sendeFaellige, 50);
      }, verzoegerungMs)
    );
  }
}

/** Firma in EasyBiz sicherstellen (nach der Firmenanlage) — fire-and-forget. */
export function stosseEasyBizSicherstellungAn(externeKundeId) {
  const id = String(externeKundeId ?? '').trim();
  if (!HEX24.test(id)) return;
  sende('/api/easybiz/sicherstellen', { externeKundeId: id }, { keepalive: true });
}

/**
 * Login-Wächter: einmal je Browser-Sitzung veraltete Stände nachrechnen
 * (höchstens 10). Verzögert, damit der Seitenaufbau Vorrang hat.
 */
export function stosseVermoegensWaechterAn({ verzoegerungMs = 30000 } = {}) {
  if (typeof window === 'undefined') return;
  const MERKER = 'easyfin.vermoegenWaechter';
  try {
    if (window.sessionStorage.getItem(MERKER)) return;
    window.sessionStorage.setItem(MERKER, new Date().toISOString());
  } catch {
    return;
  }
  setTimeout(() => {
    sende('/api/kunden/vermoegen-lauf', { nurVeraltete: true, limit: 10 }, { keepalive: true });
  }, verzoegerungMs);
}
