// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — EINZIGE Datenzugriffsschicht der Oberfläche (Browser-Seite).
//
// Die Oberfläche spricht ausschließlich die eigenen /api/antragsturbo/*-Routen
// an; die greifen serverseitig DIREKT über mongoose auf die easyhypo-Datenbank
// zu (src/server/suiteDb.js + src/server/modelle/*).
//
// Kein localStorage für Fachdaten — die Persistenz ist vollständig serverseitig.
// Gelesen wird nur der Suite-Bearer aus dem Session-Storage der Suite.
// ─────────────────────────────────────────────────────────────────────────────
import { suiteAbruf } from '@/moduleNativ/dashboard/suiteAbruf';

const BASIS = '/api/antragsturbo';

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

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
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
  if (antwort.status === 401) throw new Error(d?.error || LOGIN_HINWEIS);
  if (!antwort.ok) {
    const fehler = new Error(d?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    fehler.daten = d;
    throw fehler;
  }

  return d;
}

/* ── Vorgangs-Auswahl ─────────────────────────────────────────────────────── */

/** Fallliste für den Vorgangs-Picker (neueste zuerst, optional Volltext). */
export function faelleLaden({ q = '', limit = 100 } = {}) {
  return ruf(`/faelle${qs({ q, limit })}`);
}

/* ── Lesen ────────────────────────────────────────────────────────────────── */

export function reifeLaden(caseId) {
  return ruf(`/reife${qs({ caseId })}`);
}

export function statusLaden(caseId) {
  return ruf(`/status${qs({ caseId })}`);
}

export function strategienLaden(caseId, { katalog = true } = {}) {
  return ruf(`/strategien${qs({ caseId, katalog: katalog ? 1 : '' })}`);
}

export function wissenLaden(caseId, { berechnen = true } = {}) {
  return ruf(`/wissensabgleich${qs({ caseId, berechnen: berechnen ? 1 : '' })}`);
}

export function wissenNeuBerechnen(caseId) {
  return ruf('/wissensabgleich', { method: 'POST', body: { caseId } });
}

/** Antragsarena-Läufe des Vorgangs (gespielt in der Claude-Sitzung des Vermittlers). */
export function arenaLaden(caseId) {
  return ruf(`/arena${qs({ caseId })}`);
}

export function ableitungLaden(caseId) {
  return ruf(`/feld-ableitung${qs({ caseId })}`);
}

export function dokumenteLaden(caseId) {
  return ruf(`/dokumente${qs({ caseId })}`);
}

export function anforderungenLaden(caseId) {
  return ruf(`/dokument-anforderungen${qs({ caseId })}`);
}

/* ── Schreiben / Aktionen ─────────────────────────────────────────────────── */

export function ableitungenUebernehmen(caseId, uebernahmen) {
  return ruf('/feld-ableitung', { method: 'POST', body: { caseId, uebernahmen } });
}

export function dokumentAnalysieren(caseId, docId) {
  return ruf('/dokument-analyse', { method: 'POST', body: { caseId, docId } });
}

export function rentenFormelSpeichern(body) {
  return ruf('/bank-regeln', { method: 'POST', body });
}

/**
 * Bibi-Entwurf erzeugen.
 *
 * `dokumentSoll` ist der Schlüssel der CHECKLISTEN-Zeile und damit führend —
 * Baubeschreibung und Modernisierungsbeschreibung teilen denselben
 * `generatorKey`, nur die Zeile unterscheidet sie.
 */
export function bibiEntwurfErstellen(caseId, { dokumentSoll, generatorKey, params, kiProsa } = {}) {
  return ruf('/dokumente', {
    method: 'POST',
    body: { caseId, dokumentSoll, generatorKey, params, kiProsa }
  });
}

/** Entwurf inkl. Druck-HTML laden (Vorschau/Bearbeiten-Dialog). */
export function entwurfLaden(caseId, docId) {
  return ruf(`/dokument-ansicht${qs({ caseId, docId, format: 'json' })}`);
}

/** Nachbearbeiteten Entwurfstext speichern (nur vor Freigabe/Ablehnung). */
export function entwurfTextSpeichern(caseId, docId, inhaltHtml) {
  return ruf('/dokumente', { method: 'PATCH', body: { caseId, docId, inhaltHtml } });
}

/**
 * Statuswechsel eines Entwurfs.
 * @param {'geprueft'|'freigegeben'|'abgelehnt'} aktion
 */
export function entwurfStatusSetzen(caseId, docId, aktion, extra = {}) {
  return ruf('/dokument-freigabe', { method: 'POST', body: { caseId, docId, aktion, ...extra } });
}

/** Kurzform „freigeben" (Knopf direkt in der Checklisten-Zeile). */
export function entwurfFreigeben(caseId, docId, gegenzeichnungDurch) {
  return entwurfStatusSetzen(caseId, docId, 'freigegeben', { gegenzeichnungDurch });
}

export function anforderungAktion(caseId, koerper) {
  return ruf('/dokument-anforderungen', { method: 'POST', body: { caseId, ...koerper } });
}

/**
 * Varianten planen. `angebotsAnbieter` = Banknamen aus der frischen Europace-
 * Angebotsermittlung (regenerate speichert nichts — nur GEMERKTE Angebote
 * liegen in europace_offers; Befund Fall 102381, 14.09.2026).
 */
export function variantenPlanen(caseId, { angebotsAnbieter = [] } = {}) {
  return ruf('/plan', { method: 'POST', body: { caseId, angebotsAnbieter } });
}

export function variantenFreigeben(caseId, variantenIds, extra = {}) {
  return ruf('/freigeben', { method: 'POST', body: { caseId, variantenIds, ...extra } });
}

export function inEp2Anlegen(caseId) {
  return ruf('/anlegen', { method: 'POST', body: { caseId } });
}

export function uebergabeErzeugen(caseId, varianteId) {
  return ruf('/uebergabe', { method: 'POST', body: { caseId, varianteId } });
}

// ── Varianten-Vorgänge (eigene EasyBaufi-Pro-Vorgänge je Bank) ──────────────
// Martin 30.08.2026: je Bankvariante ein eigener Pro-Vorgang, gelistet NUR
// hier im Antragsturbo (Case.turboVariante; jede Fallliste filtert ihn weg).

/** Bestehende Varianten-Vorgänge eines Quellvorgangs. */
export function variantenVorgaengeLaden(caseId) {
  return ruf(`/varianten-vorgang${qs({ caseId })}`);
}

/** Fehlende Varianten-Vorgänge anlegen (idempotent je varianteId). */
export function variantenVorgaengeAnlegen(caseId, varianteIds) {
  return ruf('/varianten-vorgang', { method: 'POST', body: { caseId, varianteIds } });
}

/** Varianten-Vorgänge samt kopierter Fachdaten wieder entfernen. */
export function variantenVorgaengeLoeschen(caseId, vorgangIds) {
  return ruf('/varianten-vorgang', { method: 'DELETE', body: { caseId, vorgangIds } });
}

/** Automatisierungsvorschau EINES Varianten-Vorgangs (bankspezifischer Body). */
export function variantenVorschauLaden(vorgangId) {
  return ruf(`/varianten-vorschau${qs({ vorgangId })}`);
}

/**
 * KI-Auslese: Kimi K3 (OpenRouter) liest die Annahmebedingungen der eigenen
 * Datenbank und schlägt zusätzliche Optimierungsstrategien vor.
 * Read-only — es wird nichts gespeichert.
 */
export function kiStrategienErkennen(caseId, maxRegeln, modelle) {
  return ruf('/ki-strategien', {
    method: 'POST',
    body: { caseId, maxRegeln, ...(Array.isArray(modelle) && modelle.length ? { modelle } : {}) }
  });
}

/* ── Strategie-Dialog (Beraterhinweis → Bibi vertieft/leitet ab) ──────────── */

/** Gespeicherten Dialog des Vorgangs laden (alle Strategien oder eine). */
export function strategieDialogLaden(caseId, strategieId) {
  return ruf(`/strategie-dialog${qs({ caseId, strategieId })}`);
}

/**
 * Beraterhinweis senden. Der Hinweis wird IMMER am Vorgang gespeichert; die
 * Bibi-Antwort kommt nur, wenn sie Faktentreue- und Belegprüfung besteht.
 *
 * Belegbasis (S7, 25.09.2026): ohne `bankId` das Bankwissen ALLER Fallbanken zu
 * den `dialogKriterien` der Strategie; mit `bankId` nur das dieser einen Bank
 * (Dialog aus der Variantenzeile). Die Antwort trägt `bankBasisDetail`.
 *
 * @param {'vertiefen'|'ableiten'} modus
 * @param {string} [bankId]  optional — Dialog bankbezogen führen
 */
export function strategieDialogSenden({ caseId, strategie, hinweis, modus = 'vertiefen', bankId }) {
  return ruf('/strategie-dialog', {
    method: 'POST',
    body: {
      caseId,
      strategieId: strategie?.id,
      strategie,
      hinweis,
      modus,
      ...(bankId ? { bankId: String(bankId) } : {})
    }
  });
}

/* ── Strategie × Bankwissen (S7, Martin 25.09.2026) ──────────────────────── */

/**
 * Bewertung aller Strategien des Vorgangs für EINE Bank (Variantenzeile).
 *
 * Antwort: `{ data: { bank:{bankId,name,kategorie}, profilStand:{ep2Kriterien,regeln,qp},
 * passend[], unbekannt[], ausgeschlossen[], ohneVoraussetzung[],
 * offeneFragen:[{kriterium, frage, strategien:[name]}] } }` — jede Strategie
 * trägt `bankBewertung` (strategieBankMatch.js#bewerteStrategieFuerBank).
 *
 * @param {string} [bankName]  nur ohne `bankId` — Bank über den Namen auflösen
 *   (Bibi-Bankcheck mit Bank aus der Angebotsmerkung, dort gibt es keine ID).
 */
export function strategieBankmatchLaden(caseId, bankId, bankName) {
  return ruf(
    `/strategie-bankmatch${qs({
      caseId,
      bankId: bankId ? String(bankId) : '',
      bank: !bankId && bankName ? String(bankName) : ''
    })}`
  );
}

/**
 * Bankaussage festhalten (Vermittler hat die Bank gefragt). Antwort = dieselbe
 * Form wie `strategieBankmatchLaden`, mit der neuen Aussage neu berechnet.
 *
 * @param {'MACHBAR'|'NICHT_MACHBAR'|'VORBEHALTLICH'} status
 */
export function bankAussageSpeichern(caseId, bankId, { kriterium, status, text = '' } = {}) {
  return ruf('/strategie-bankmatch', {
    method: 'POST',
    body: { caseId, bankId: String(bankId ?? ''), kriterium, status, text }
  });
}

/**
 * Fallunabhängiger Strategie-Katalog (Übersichtsseite). Mit `caseId` kommen
 * zusätzlich die Match-Flags des Vorgangs mit.
 */
export function strategieKatalogLaden(caseId) {
  return ruf(`/strategie-katalog${qs({ caseId })}`);
}

// ── Strategie-Ereignisse (Nutzung festhalten, Martin 30.08.2026) ────────────

/** Ereignisse eines Vorgangs (welche Strategie wurde angewandt/abgelehnt). */
export function strategieEreignisseLaden(caseId) {
  return ruf(`/strategie-ereignis${qs({ caseId })}`);
}

/** EIN Ereignis festhalten — append-only, Widerruf ist ein neues Ereignis. */
export function strategieEreignisSchreiben(caseId, strategieId, aktion, extra = {}) {
  return ruf('/strategie-ereignis', {
    method: 'POST',
    body: { caseId, strategieId, aktion, ...extra }
  });
}

/** Nutzungsstatistik über alle Strategien (KEINE Erfolgsquote). */
export function strategieNutzungLaden() {
  return ruf(`/strategie-ereignis${qs({ auswertung: '1' })}`);
}

// ── Strategie-Overlay: erweitern und anpassen (Martin 30.08.2026) ───────────

/** Alle Overlays + ob der angemeldete Nutzer pflegen darf. */
export function strategieRegelnLaden() {
  return ruf('/strategie-regeln');
}

/**
 * Overlay schreiben.
 * @param {'anlegen'|'anpassen'|'abschalten'|'einschalten'|'verwerfen'} aktion
 */
export function strategieRegelSchreiben(aktion, koerper = {}) {
  return ruf('/strategie-regeln', { method: 'POST', body: { aktion, ...koerper } });
}

/** Alle OpenRouter-Modelle mit Arena-Handlungsempfehlung für eine Aufgabe (Martin 06.09.2026). */
export function kiModellListeLaden(aufgabe) {
  return suiteAbruf(
    `/api/schluessel/ki-empfehlung?modelle=1&aufgabe=${encodeURIComponent(String(aufgabe ?? ''))}`
  );
}
