// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — EINZIGE Stelle mit Datenzugriff im Browser.
//
// Alle Aufrufe gehen an die eigene Route /api/easybiz/daten/..., die
// serverseitig direkt gegen die easyhypo-MongoDB (src/server/suiteDb.js) sowie
// gegen openregister.de und Anthropic spricht. Der Suite-Bearer wird
// mitgeschickt; die Route löst daraus den Mandanten auf.
//
// KEIN localStorage für Fachdaten — jeder Stand wird über diese Datei
// persistiert (Case.firmaRegister bzw. Case.workflowState.easybiz).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

function url(pfad, params) {
  const p = String(pfad).replace(/^\/+/, '');
  const qs = params ? `?${new URLSearchParams(params).toString()}` : '';

  return `/api/easybiz/daten/${p}${qs}`;
}

/** Suite-Bearer des eingeloggten Nutzers (wie in moduleNativ/easykredit). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

async function ruf(pfad, { params, method = 'GET', body } = {}) {
  const token = suiteToken();
  const r = await fetch(url(pfad, params), {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let daten = null;
  try {
    daten = text ? JSON.parse(text) : null;
  } catch {
    daten = null;
  }
  if (!r.ok) {
    const fehler = new Error(daten?.hint || daten?.error || `HTTP ${r.status}`);
    fehler.status = r.status;
    fehler.daten = daten;
    throw fehler;
  }

  return daten;
}

// ===== FinCompare/fynbiz ====================================================

/**
 * Datenübergabe an FinCompare (Partner-Opportunity-API) — eigene Route
 * /api/easybiz/fincompare (nicht Teil der daten/-Positivliste).
 * Ohne `senden` = Dry-Run: { payload, fehlend }.
 */
export async function fincompareUebergabe(caseId, { eingaben = {}, senden = false } = {}) {
  const token = suiteToken();
  const r = await fetch('/api/easybiz/fincompare', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ caseId, eingaben, senden })
  });
  const daten = await r.json().catch(() => null);
  if (!r.ok) {
    const fehler = new Error(daten?.hint || daten?.error || `HTTP ${r.status}`);
    fehler.status = r.status;
    fehler.daten = daten;
    throw fehler;
  }

  return daten;
}

/**
 * Import aus einem fynbiz-Export — eigene Route /api/easybiz/import.
 * Ohne `anlegen` = Dry-Run: { treffer, bestand } (Dublettenabgleich, kein
 * Schreiben). Mit `anlegen: true` werden Kunde + Vorgang je Satz angelegt.
 */
export async function fynbizImport(unternehmen, { anlegen = false, dateiname = '' } = {}) {
  const token = suiteToken();
  const r = await fetch('/api/easybiz/import', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ unternehmen, anlegen, dateiname })
  });
  const daten = await r.json().catch(() => null);
  if (!r.ok) {
    const fehler = new Error(daten?.hint || daten?.error || `HTTP ${r.status}`);
    fehler.status = r.status;
    fehler.daten = daten;
    throw fehler;
  }

  return daten;
}

// ===== Vorgänge =============================================================

/**
 * Fallliste. `q` = Volltext über Vorgangsnr./Name/Adresse/Bearbeiter.
 * `modul` filtert serverseitig (Standard 'biz'; 'mod' = EasyMod-Vorgänge —
 * dieselbe Route, FILTER_FELDER-Positivliste).
 */
export async function holeVorgaenge({ q = '', limit = 100, sort = '-updatedAt', modul } = {}) {
  const params = { limit: String(limit), sort };
  if (q) params.q = q;
  if (modul) params.modul = modul;
  const d = await ruf('cases', { params });

  return d?.data ?? [];
}

export async function holeVorgang(id) {
  return ruf(`cases/${id}`);
}

/**
 * Neuen Vorgang anlegen (zweck-Default setzt der Server; modul: biz|mod).
 * Mit `kundeId` entsteht der Vorgang in der Org des Kunden und bekommt ihn als
 * Antragsteller Pos. 1 (Martin 30.09.2026) — `antragstellerUebernahme` in der Antwort.
 */
export async function legeVorgangAn({
  name,
  bearbeiter = '',
  adresse = '',
  zweck,
  modul,
  kundeId
} = {}) {
  return ruf('cases', {
    method: 'POST',
    body: { name, bearbeiter, adresse, zweck, modul, ...(kundeId ? { kundeId } : {}) }
  });
}

/** Teil-Update (name, zweck, stage, bearbeiter, adresse, firmaRegister …). */
export async function aktualisiereVorgang(id, patch) {
  return ruf(`cases/${id}`, { method: 'PATCH', body: patch });
}

/** Handelsregister-Snapshot am Vorgang ablegen (Case.firmaRegister). */
export async function speichereFirmaRegister(id, firmaRegister) {
  if (!id) return null; // Ohne Vorgang: reiner Anzeigemodus, kein Request
  return ruf(`cases/${id}/firma-register`, { method: 'PUT', body: { firmaRegister } });
}

/**
 * Arbeitsstand des Vorgangs ablegen (Case.workflowState.easybiz).
 * Antwort: { bizDaten (inkl. serverseitigem firmenwertStand), vermoegen: { nachrechnen } }.
 */
export async function speichereBizDaten(id, bizDaten) {
  if (!id) return null;
  return ruf(`cases/${id}/biz-daten`, { method: 'PUT', body: { bizDaten } });
}

/**
 * Arbeitsstand der EasyMod-Vorgangsakte ablegen (Case.workflowState.easymod).
 * Eigener Teilpfad neben `biz-daten` — siehe speichereModDaten im Server.
 */
export async function speichereModDaten(id, modDaten) {
  if (!id) return null;

  return ruf(`cases/${id}/mod-daten`, { method: 'PUT', body: { modDaten } });
}

// ===== Fallübernahme aus den anderen Modulen ================================

/**
 * Fälle ALLER Module des Mandanten für die Übernahme-Auswahl.
 * `zielModul` ('biz'|'mod') blendet das eigene Modul aus und markiert bereits
 * übernommene Quellfälle (`bereitsUebernommen`).
 */
export async function holeFremdVorgaenge({ q = '', modul = '', zielModul = '', limit = 50 } = {}) {
  const params = { limit: String(limit) };
  if (q) params.q = q;
  if (modul) params.modul = modul;
  if (zielModul) params.zielModul = zielModul;
  const d = await ruf('fremd-faelle', { params });

  return d?.data ?? [];
}

/**
 * Quellfall als neuen Vorgang im Zielmodul anlegen (Kopie, der Quellfall bleibt
 * unangetastet). Antwort: { caseId, vorgangsnummer, dublette?, uebernommen }.
 */
export async function uebernimmFall({ quelleId, zielModul }) {
  return ruf('uebernahme', { method: 'POST', body: { quelleId, zielModul } });
}

/** Kunde als Antragsteller in den Vorgang übernehmen (Upsert auf Position). */
export async function antragstellerAusKunde(caseId, kundeId, position = 1) {
  return ruf(`cases/${caseId}/antragsteller-aus-kunde`, {
    method: 'POST',
    body: { kundeId, position }
  });
}

// ===== Kundenstamm ==========================================================

export async function holeKunden({ q = '', limit = 25, kundentyp } = {}) {
  const params = { limit: String(limit) };
  if (q) params.q = q;
  if (kundentyp) params.kundentyp = kundentyp;
  const d = await ruf('kunden', { params });

  return d?.data ?? [];
}

export async function legeKundenAn(kunde) {
  return ruf('kunden', { method: 'POST', body: kunde });
}

// ===== Handelsregister (openregister.de) ====================================

/** Autocomplete-Trefferliste. ACHTUNG: `ort` ist das Registergericht. */
export async function firmenSuche(q, limit = 8) {
  const d = await ruf('firmen', { params: { suche: q, limit: String(limit) } });

  return Array.isArray(d?.treffer) ? d.treffer : [];
}

/** Detailsatz einer Firma über die companyId (1 Credit). */
export async function firmaDetail(companyId) {
  return ruf('firmen', { params: { id: companyId } });
}

/** Freitext: ersten Treffer auflösen + Detail in einem logischen Aufruf. */
export async function firmaFreitext(q) {
  return ruf('firmen', { params: { q } });
}

// ===== KI ===================================================================

/** Kurzanalyse der Registerdaten → { text, erstelltAm }. */
export async function kiAuswertung(firmaRegister) {
  return ruf('ki/auswertung', { method: 'POST', body: { firmaRegister } });
}

/** Entwurf der Steuerberater-E-Mail → { betreff, text }. Versendet nichts. */
export async function kiStbMail(eingabe) {
  return ruf('ki/stb-mail', { method: 'POST', body: eingabe });
}
