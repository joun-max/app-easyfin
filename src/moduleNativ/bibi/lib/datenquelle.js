// ─────────────────────────────────────────────────────────────────────────────
// Bibi — einziger Datenzugriffspunkt des Moduls (Browser).
//
// Alle Aufrufe gehen an NATIVE Suite-Routen unter /api/bibi/*, die serverseitig
// direkt über mongoose auf die Suite-Datenbank zugreifen (src/server/suiteDb.js,
// src/server/modelle/Bibi*.js). Es gibt keinen Durchreicher und keine
// zweite App mehr — Bibi ist seit 02.09.2026 komplett in der neuen Welt.
//
//   bankenLaden / bankLaden / bankAnlegen / bankSpeichern → /api/bibi/banken[/<id>]
//   wikiLaden / wikiAnlegen / wikiSpeichern               → /api/bibi/wiki[/<id>]
//   dokumenteLaden                                        → /api/bibi/dokumente
//   beobachtungenLaden                                    → /api/bibi/beobachtungen
//   kriterienLaden                                        → /api/bibi/kriterien
//   zinsrasterLaden                                       → /api/bibi/zinsraster
//   logoUrl                                               → /api/bibi/banken/logo
//
// Auth: Suite-Bearer aus dem localStorage-Schlüssel `accessToken` (gleiches
// Muster wie banken/datenquelle.js) plus Sitzungs-Cookie (credentials
// 'include'). Ohne Bearer antwortet jede Bibi-Route mit 401.
//
// Statisch portierte Wissensbestände (Darlehensgeber-Kontakte, Logo-Domains,
// GS-Kapitalisierung, ZV-Heilung, Spezialfinanzierungen) liegen als Dateien im
// Modul und brauchen KEINEN Netzzugriff.
//
// ⚑ localStorage des Originals wird bewusst NICHT nachgebaut: die im
//   easybaufi-workflow.html gemerkten Anfragen (window.__darlehensAnfragen)
//   sind bislang nirgends persistiert — offener Punkt, siehe README des Ports.
// ─────────────────────────────────────────────────────────────────────────────

const BIBI = '/api/bibi';

const LOGIN_HINWEIS = 'Nicht angemeldet — bitte in der Suite einloggen.';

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

async function json(pfad, opt = {}) {
  const token = suiteToken();
  const antwort = await fetch(pfad, {
    ...opt,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opt.headers ?? {})
    }
  });
  if (antwort.status === 204) return null;
  const d = await antwort.json().catch(() => ({}));
  if (antwort.status === 401) throw new Error(LOGIN_HINWEIS);
  if (!antwort.ok) throw new Error(d?.error || d?.message || `HTTP ${antwort.status}`);

  return d;
}

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    p.set(k, String(v));
  });
  const s = p.toString();

  return s ? `?${s}` : '';
}

/**
 * Antwortform der Sammel-Endpunkte vereinheitlichen.
 * Reihenfolge: items → data → results → banken (/api/bibi/banken) →
 * raster (/api/bibi/zinsraster) → nacktes Array.
 */
function liste(d) {
  return d?.items || d?.data || d?.results || d?.banken || d?.raster || (Array.isArray(d) ? d : []);
}

/* ── Banken ───────────────────────────────────────────────────────────────── */

/**
 * Bankenliste (Filter: kategorie, status, Schnellsuche q).
 *
 * ⚑ Die native Route kennt bewusst KEIN Paging (ihre Gruppenzähler beziehen
 *   sich auf den Gesamtbestand). `page` wird deshalb nicht mehr gesendet;
 *   `limit` greift dort nur im q-Zweig und wird serverseitig auf 25 gedeckelt.
 *   Beide Parameter bleiben in der Signatur, damit Aufrufer unverändert
 *   funktionieren — wer Paging braucht, muss es in der Route bauen.
 *
 * ⚑ Rückgabe sind die ANSICHTSOBJEKTE der nativen Route (banken/index.js):
 *   Schlüssel `id` (String) statt `_id`, kuratierte Feldliste plus Zähler
 *   (anzahlProdukte, …) — kein rohes BibiBank-Dokument, wie es der
 *   Durchreicher bis 02.09.2026 lieferte.
 *
 * @param {{kategorie?: string, status?: string, q?: string, page?: number, limit?: number}} [p]
 */
export async function bankenLaden({ kategorie, status, q, page, limit = 200 } = {}) {
  void page;
  const d = await json(`${BIBI}/banken${qs({ kategorie, status, q, limit })}`);

  return liste(d);
}

/**
 * Einzelne Bank inkl. aller Stammfelder.
 * Die native Route liefert ein Hüllobjekt { bank, produkte, kontakte, … } —
 * hier wird wie dokumentiert nur der Stammsatz zurückgegeben.
 *
 * ⚑ Der Stammsatz ist das Ansichtsobjekt aus bankAnsicht() (banken/[id].js):
 *   `id` (String) statt `_id`, nur die Ansichtsfelder plus `profil` — kein
 *   rohes BibiBank-Dokument.
 */
export async function bankLaden(id) {
  const d = await json(`${BIBI}/banken/${encodeURIComponent(id)}`);

  return d?.bank ?? d;
}

/**
 * Bank anlegen.
 * Antwort ist das Ansichtsobjekt der nativen Route (banken/index.js):
 * `id` (String) statt `_id`, Stammfelder + gruppe/farbe — kein rohes Dokument.
 */
export function bankAnlegen(daten) {
  return json(`${BIBI}/banken`, { method: 'POST', body: JSON.stringify(daten) });
}

/**
 * Bank ändern.
 * Die native Route erwartet { stamm?, profil? }. Ein flacher Körper (Alt-
 * Vertrag) wird als Stammdaten-Patch eingepackt; ein bereits geformter
 * {stamm,profil}-Körper geht unverändert durch.
 */
export function bankSpeichern(id, daten) {
  const d = daten ?? {};
  const koerper = 'stamm' in d || 'profil' in d ? d : { stamm: d };

  return json(`${BIBI}/banken/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(koerper)
  });
}

/* ── Wiki ─────────────────────────────────────────────────────────────────── */

/**
 * Wiki-Einträge (Filter: bankId, kategorie, quelle, dokumentId) mit Paging.
 */
export async function wikiLaden({ bankId, kategorie, quelle, dokumentId, limit = 100 } = {}) {
  const d = await json(`${BIBI}/wiki${qs({ bankId, kategorie, quelle, dokumentId, limit })}`);

  return liste(d);
}

export function wikiAnlegen(daten) {
  return json(`${BIBI}/wiki`, { method: 'POST', body: JSON.stringify(daten) });
}

export function wikiSpeichern(id, daten) {
  return json(`${BIBI}/wiki/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(daten)
  });
}

/* ── Dokumente & Beobachtungen ────────────────────────────────────────────── */

export async function dokumenteLaden({ bankId, kategorie, limit = 100 } = {}) {
  const d = await json(`${BIBI}/dokumente${qs({ bankId, kategorie, limit })}`);

  return liste(d);
}

export async function beobachtungenLaden({ bankId, produktName, limit = 200 } = {}) {
  const d = await json(`${BIBI}/beobachtungen${qs({ bankId, produktName, limit })}`);

  return liste(d);
}

/* ── Kriterien / Zinsraster ───────────────────────────────────────────────── */

/**
 * Soll-Katalog + Abdeckung + Lücken je Bank.
 * produktName ist optional (scopet die Beobachtungen produktspezifisch).
 */
export function kriterienLaden({ bankId, produktName } = {}) {
  return json(`${BIBI}/kriterien${qs({ bankId, produktName })}`);
}

export function zinsrasterLaden({ bankId, produktName } = {}) {
  return json(`${BIBI}/zinsraster${qs({ bankId, produktName })}`);
}

/* ── Logos ────────────────────────────────────────────────────────────────── */

/**
 * Stabile, direkt einbettbare Logo-URL (<img src=…>) der nativen Logo-Route.
 * Entweder bankId (Stammsatz-Logo) oder name (Domain-Auflösung + Favicon).
 * Fällt serverseitig auf einen Initialen-SVG-Platzhalter zurück.
 *
 * Ohne Aufrufer (Stand 06.08.2026) — der Bibi-Bankenbereich nutzt die gleich
 * benannte Funktion aus banken/datenquelle.js. Der Pfad trug hier bis
 * 06.08.2026 ein zusätzliches bibi-Segment und zeigte damit auf eine Route,
 * die es in dieser App nie gab.
 *
 * @param {{bankId?: string, name?: string}} p
 * @returns {string}
 */
export function logoUrl({ bankId, name } = {}) {
  return `${BIBI}/banken/logo${qs({ bankId, name })}`;
}
