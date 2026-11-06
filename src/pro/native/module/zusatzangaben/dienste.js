// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben · Client-Zugriff auf /api/pro/zusatzangaben/*.
// Muster wie module/kfz/kfzDienste.js: Suite-Bearer aus LocalServices, Cookie
// läuft same-origin automatisch mit (die EasyFin-API prüft stateful — Bearer
// allein ergibt 401 AUTH_FAILED).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

const BASIS = '/api/pro/zusatzangaben';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

function kopfzeilen(extra = {}) {
  const token = suiteToken();

  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  };
}

async function auswerten(antwort) {
  const text = await antwort.text();
  let daten = null;
  try {
    daten = text ? JSON.parse(text) : null;
  } catch {
    daten = null;
  }
  if (!antwort.ok) {
    const fehler = new Error(daten?.hint || daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return daten;
}

/**
 * Vereinigten Katalog eines Bereichs holen (statischer Basis-Katalog +
 * dynamische Bibi-Einträge).
 *
 * @param {'antragsteller'|'immobilie'|'vorhaben'} bereich
 * @returns {Promise<{bereich:string, gruppen:object[], dynamisch:object[], wissen:object}>}
 */
export async function katalogLaden(bereich) {
  const antwort = await fetch(`${BASIS}/katalog?bereich=${encodeURIComponent(bereich)}`, {
    method: 'GET',
    headers: kopfzeilen(),
    credentials: 'same-origin'
  });

  return auswerten(antwort);
}

/**
 * Basis-Katalog ausdrücklich in die Bibi-Wissensdatenbank schreiben
 * (Pflichtsenke, idempotent — gleicher Inhalt ⇒ Status 'unveraendert').
 */
export async function katalogLernen() {
  const antwort = await fetch(`${BASIS}/katalog`, {
    method: 'POST',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify({ aktion: 'lernen' })
  });

  return auswerten(antwort);
}
