// ─────────────────────────────────────────────────────────────────────────────
// Client-Zugriff auf die Routen des Bereichs „Antragsteller-Basis".
// EINZIGE Stelle im Browser, die /api/pro/antragsteller-basis/* ruft.
// Muster wie src/pro/nativ/module/haushalte-beteiligte/registerDienst.js:
// Suite-Bearer + same-origin-Cookie, weil die EasyFin-API stateful prüft
// (Bearer allein → 401 AUTH_FAILED).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

import { detailParameter, sucheParameter } from './arbeitgeber';

const BASIS = '/api/pro/antragsteller-basis';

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
 * openFirmaCheck(): Trefferliste zum Firmennamen (max. 8 wie im Original).
 *
 * `quelle` (optional, Arbeitgeber-Abgleich 30.09.2026):
 *   ohne        → Altverhalten (Mongo → S3 → openregister.de) — FirmenBlock und
 *                 Selbstständigen-Abgleich rufen weiterhin OHNE quelle.
 *   'eigene'    → EasyBiz-Geschäftskunden + easyRegister OHNE Live-Abruf
 *                 (Antwort zusätzlich `easybiz: [...]`).
 *   'openregister' → kostenpflichtige Live-Suche, nur auf ausdrücklichen Klick.
 */
export async function firmenSuche(name, limit = 8, quelle) {
  const antwort = await fetch(`${BASIS}/openregister?${sucheParameter(name, limit, quelle)}`, {
    credentials: 'same-origin',
    headers: kopfzeilen()
  });

  return auswerten(antwort);
}

/**
 * firmaWaehlen(): Detaildatensatz einer Firma.
 *
 * `optionen.beteiligungen = true` fordert zusätzlich die Gesellschafterliste an
 * (Route ruft dann /v1/company/{id}/owners — ein ZWEITER kostenpflichtiger
 * Abruf). Standard bleibt aus, damit FirmenBlock.jsx unverändert nur den
 * Detailsatz zieht; angefordert wird sie ausschließlich vom Selbstständigen-
 * Block der Antragstellerspalte für die Beteiligungsstruktur.
 *
 * `optionen.quelle` wie bei firmenSuche — ohne quelle bleibt alles beim Alten.
 */
export async function firmenDetail(companyId, optionen = {}) {
  const antwort = await fetch(`${BASIS}/openregister?${detailParameter(companyId, optionen)}`, {
    credentials: 'same-origin',
    headers: kopfzeilen()
  });

  return auswerten(antwort);
}

/**
 * Arbeitgeber in EasyBiz sicherstellen (Dauerregel Martin 30.09.2026: jede
 * Firma eines Kunden gehört in EasyBiz). Vorhandener Geschäftskunde → nur
 * verknüpfen, sonst Neuanlage. Kein Registerabruf, keine Kosten.
 * → { status: 'verknuepft'|'angelegt'|'mehrdeutig', kundeId?, customerId? }
 */
export async function arbeitgeberInEasyBiz(treffer) {
  const antwort = await fetch(`${BASIS}/arbeitgeber-easybiz`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ treffer })
  });
  // 409 (mehrdeutig) ist eine fachliche Antwort, kein Fehler.
  if (antwort.status === 409) return antwort.json().catch(() => ({ status: 'mehrdeutig' }));

  return auswerten(antwort);
}

/** ladeEinzelkunden(): Kundenstamm des eigenen Mandanten (nur Privatkunden). */
export async function kundenSuche(q = '') {
  const antwort = await fetch(`${BASIS}/kunden?q=${encodeURIComponent(q)}`, {
    credentials: 'same-origin',
    headers: kopfzeilen()
  });

  return auswerten(antwort);
}

/** analysiereDokumentTyp(): KI-Klassifikation eines Aufenthaltsdokuments. */
export async function dokumentPruefen({ base64, mediaType, dateiname, erwarteterTitel }) {
  const antwort = await fetch(`${BASIS}/aufenthaltsdokument`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ base64, mediaType, dateiname, erwarteterTitel })
  });

  return auswerten(antwort);
}
