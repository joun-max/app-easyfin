// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — EINZIGE Datenzugriffsschicht der Oberfläche (Browser).
//
// Die Analysen-Oberfläche spricht ausschließlich die eigenen Routen unter
// /api/bibi/analysen-* an. Die greifen serverseitig DIREKT über mongoose auf
// die Suite-Datenbank zu (src/server/suiteDb.js + src/server/modelle/*).
// Einen Durchreicher an eine zweite App gibt es seit 02.09.2026 nicht mehr —
// alle Bibi-Daten kommen aus nativen Routen unter /api/bibi/*.
//
// Kein localStorage für Fachdaten — die Persistenz liegt vollständig in der
// Datenbank (das Original hielt die manuelle Finanzstärke im Browser).
//
// Der Suite-Bearer wird wie in den anderen nativen Modulen aus dem
// localStorage-Schlüssel `accessToken` gelesen (nur dort, nie Fachdaten).
// ─────────────────────────────────────────────────────────────────────────────
import { T } from './texte';

const BASIS = '/api/bibi';

/** Bearer-Token des eingeloggten Suite-Nutzers (nur im Browser vorhanden). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    p.set(k, String(v));
  });
  const s = p.toString();

  return s ? `?${s}` : '';
}

async function ruf(pfad, { method = 'GET', body } = {}) {
  const token = suiteToken();
  const antwort = await fetch(`${BASIS}${pfad}`, {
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
  if (antwort.status === 401) throw new Error(d?.error || T.loginNoetig);
  if (!antwort.ok) {
    const fehler = new Error(d?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return d;
}

/* ── Finanzstärke: Jahresabschlüsse (BibiBilanz) ──────────────────────────── */

/**
 * Jahresabschlüsse einer Bank, neueste zuerst (sort -jahr, max. 50).
 * @param {string} bankId
 * @returns {Promise<object[]>}
 */
export async function bilanzenLaden(bankId) {
  const d = await ruf(`/analysen-bilanzen${qs({ bankId, limit: 50 })}`);

  return d?.data ?? [];
}

/**
 * Jahresabschluss-PDF hochladen (S3 + Upsert auf (bankId, jahr)).
 * @param {{bankId: string, jahr: number, dateiname: string, contentBase64: string}} p
 * @returns {Promise<object>}
 */
export function bilanzHochladen({ bankId, jahr, dateiname, contentBase64 }) {
  return ruf('/analysen-bilanzen', {
    method: 'POST',
    body: { bankId, jahr, dateiname, contentBase64 }
  });
}

/**
 * Bilanzanalyse-Lauf anstoßen (POST /api/bibi/analysen-bilanzen-lauf).
 *
 * Füllt an offenen BibiBilanz-Dokumenten `kennzahlen`, `analyseText` und
 * `status` — genau der Schritt, den T.finanzHochgeladen („Analyse folgt
 * automatisch") verspricht und den es bis 30.07.2026 nicht gab.
 *
 * ⚑ `trocken` ist DEFAULT TRUE: ohne ausdrückliches trocken:false wird nichts
 *   analysiert, nichts an die KI geschickt und nichts geschrieben. Der echte
 *   Lauf ist zusätzlich auf `deckel` Dokumente begrenzt (Serverdeckel 50).
 *
 * `umfang` steuert die Menge: 'luecken' (Standard — Jahrgänge, bei denen eine der
 * vier vom Bilanzabgleich bewerteten Kennzahlen fehlt), 'offen' (nur nie
 * analysierte) oder 'alle'. Ein vorhandener analyseText und belegte Kennzahlen
 * werden in KEINEM Umfang überschrieben.
 *
 * @param {{bankId?: string, jahr?: number, trocken?: boolean, deckel?: number,
 *          umfang?: 'luecken'|'offen'|'alle'}} p
 * @returns {Promise<object>}
 */
export function bilanzLaufStarten({ bankId, jahr, trocken = true, deckel, umfang } = {}) {
  return ruf('/analysen-bilanzen-lauf', {
    method: 'POST',
    body: {
      trocken: trocken !== false,
      ...(bankId ? { bankId } : {}),
      ...(jahr ? { jahr } : {}),
      ...(deckel ? { deckel } : {}),
      ...(umfang ? { umfang } : {})
    }
  });
}

/* ── Finanzstärke: manuelle, typgerechte Einschätzung ─────────────────────── */

/**
 * Manuelle Finanzstärke-Einschätzung einer Bank (oder null).
 * @param {string} bankId
 * @returns {Promise<object|null>}
 */
export async function finanzstaerkeLaden(bankId) {
  const d = await ruf(`/analysen-finanzstaerke${qs({ bankId })}`);

  return d?.finanzstaerke ?? null;
}

/**
 * Alle manuellen Einschätzungen des Mandanten — für die Master-Tabelle
 * (Spalten „Abschluss", „Finanzkennzahl", „Rating", „Einschätzung") und deren
 * CSV-Export. Ein Aufruf je Bank wäre bei mehreren hundert Anbietern zu teuer.
 * @returns {Promise<object[]>}
 */
export async function finanzstaerkenLaden() {
  const d = await ruf('/analysen-finanzstaerke');

  return d?.data ?? [];
}

/**
 * Manuelle Einschätzung anlegen bzw. ändern (Upsert je Bank).
 * @param {string} bankId
 * @param {object} daten Formularwerte (alle Freitext)
 * @returns {Promise<object>}
 */
export async function finanzstaerkeSpeichern(bankId, daten) {
  const d = await ruf('/analysen-finanzstaerke', { method: 'PUT', body: { bankId, ...daten } });

  return d?.finanzstaerke ?? null;
}

/* ── Kriterien (Qualitypool / MYQ) ────────────────────────────────────────── */

/**
 * QP-Kriteriendokument einer Bank; null, wenn noch keins existiert.
 * @param {string} bankId
 * @returns {Promise<object|null>}
 */
export async function qpKriterienLaden(bankId) {
  const d = await ruf(`/analysen-qp-kriterien${qs({ bankId })}`);

  return d?.kriterien ?? null;
}

/* ── Reverse Engineering ──────────────────────────────────────────────────── */

/**
 * Alles, was der Reverse-Engineering-Tab braucht, in EINEM Aufruf:
 * Soll-Katalog inkl. Abdeckung/Statistik, Beobachtungen und Wiki-Einträge.
 * @param {string} bankId
 * @returns {Promise<{katalog: object[], zusatzParameter: string[], statistik: object,
 *                    beobachtungen: object[], wiki: object[]}>}
 */
export function reverseLaden(bankId) {
  return ruf(`/analysen-reverse${qs({ bankId })}`);
}

/**
 * EP2-Hinweisblock einlesen → Beobachtungen anlegen.
 * @param {{bankId: string, fallReferenz?: string, text: string}} p
 * @returns {Promise<{anzahl: number, erfolgsquote: string|null, beobachtungen: object[]}>}
 */
export function ep2HinweiseErfassen({ bankId, fallReferenz, text }) {
  return ruf('/analysen-reverse', {
    method: 'POST',
    body: { aktion: 'ep2-hinweise', bankId, fallReferenz, text }
  });
}

/**
 * Mail-ENTWURF für die offenen Kriterien einer Bank (kein Versand).
 * @param {string} bankId
 * @param {number} [maxKriterien]
 * @returns {Promise<{betreff: string, inhalt: string, offeneKriterien: number, hinweis: string}>}
 */
export function kriterienAnfrageEntwurf(bankId, maxKriterien) {
  return ruf('/analysen-reverse', {
    method: 'POST',
    body: { aktion: 'mail-entwurf', bankId, maxKriterien }
  });
}
