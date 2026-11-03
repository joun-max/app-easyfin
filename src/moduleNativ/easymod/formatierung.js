// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Formatierung, Typkonventionen und Normalisierung der Tarifsätze.
// 1:1-Port der Helfer aus easyhypo/public/easymod.html (Z. 2336–2379).
//
// Die Normalisierung ist die MIGRATIONSSCHICHT des Moduls: Datensätze aus dem
// alten localStorage-Stand (Schlüssel `modernisierung_widget_tariffs_v4`, Legacy
// `…_v3`) und aus JSON-Importen laufen durch normalisiereTarif() und bekommen
// dort Typen und Defaults. Ohne sie brechen Altbestände — sie darf deshalb nicht
// „vereinfacht" werden.
//
// Typkonventionen (unverändert aus dem Original):
//   • Zahlenfelder sind echte Numbers; parseNumeric() versteht auch deutsche
//     Notation ('1.234,56').
//   • Wahrheitswerte sind STRINGS 'true'/'false' und werden über truthy()
//     gelesen (demo, vlEligible, wohnungsbaupraemieEligible, riesterEligible).
//   • allowedMeasures ist ein String-Array.
// ─────────────────────────────────────────────────────────────────────────────
import { FELD_DEFS } from './konstanten';
import { labelMassnahme } from './modernisierung';

const waehrung = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2
});
const prozent = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const ganzzahl = new Intl.NumberFormat('de-DE');

/** Betrag als „1.234,56 €". */
export function formatMoney(value) {
  return waehrung.format(Number(value || 0));
}

/** Zinssatz als „5,49 %". */
export function formatPercent(value) {
  return `${prozent.format(Number(value || 0))} %`;
}

/** Ganzzahl mit Tausenderpunkt. */
export function formatInt(value) {
  return ganzzahl.format(Number(value || 0));
}

/**
 * Zahl aus beliebiger Eingabe. Leer/null → 0; deutsche Notation wird über
 * Punkt-Entfernung + Komma-Ersetzung geparst (Original: parseNumeric).
 */
export function parseNumeric(value) {
  if (value === '' || value == null) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const n = String(value).replace(/\./g, '').replace(',', '.');
  const p = parseFloat(n);

  return Number.isFinite(p) ? p : 0;
}

/** Wahrheitswert aus den als String geführten Feldern (Original: truthy). */
export function truthy(v) {
  return v === true || v === 'true' || v === 1 || v === '1';
}

/** Tiefe Kopie über JSON (Original: deepClone). */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Default eines Feldes als String (Original: stringifyDefault). */
export function stringifyDefault(value) {
  if (Array.isArray(value)) return '';
  if (value == null) return '';
  if (typeof value === 'boolean') return value ? 'true' : 'false';

  return String(value);
}

/** Neue Kennung (Original: cryptoId). */
export function neueKennung() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

/** Initialen eines Anbieternamens (Logo-Fallback). */
export function initialen(name) {
  return String(name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

/* ── Beschriftungen ───────────────────────────────────────────────────────── */

/** Verwendungszweck (Original: labelForPurpose). */
export function labelZweck(v) {
  if (v === 'modernisierung') return 'Modernisierung';
  if (v === 'wohnwirtschaftlich') return 'Wohnwirtschaftlich';

  return 'Beides';
}

/** Partnerregel im Klartext (Original: partnerRuleLabel). */
export function labelPartnerregel(rule) {
  if (rule === 'required') return 'immer erforderlich';
  if (rule === 'required_if_partner_owner') return 'erforderlich bei Partner-Eigentum';
  if (rule === 'not_required') return 'nicht erforderlich';

  return 'optional';
}

/** Finanzierbare Maßnahmenarten als Aufzählung. */
export function textMassnahmenliste(values) {
  if (!Array.isArray(values) || !values.length) return 'alle Maßnahmenarten';

  return values.map((v) => labelMassnahme(v)).join(', ');
}

/* ── Normalisierung ───────────────────────────────────────────────────────── */

/**
 * Bringt einen beliebigen Tarifsatz auf den Feldkatalog: Typ-Coercion je
 * FELD_DEFS-Eintrag, danach Default für leere/ungültige Werte. Reihenfolge und
 * Bedingungen exakt wie in normalizeTariff() des Originals — insbesondere:
 * der Default greift auch dann, wenn nach der Coercion NaN herauskommt.
 *
 * `id` bleibt erhalten, falls vorhanden; sonst wird eine neue vergeben.
 */
export function normalisiereTarif(input) {
  const out = {};
  FELD_DEFS.forEach((def) => {
    let value = input[def.id];
    if (def.type === 'number') value = parseNumeric(value);
    if (def.type === 'multicheck') value = Array.isArray(value) ? value : [];
    if (def.type === 'select' || def.type === 'text' || def.type === 'textarea') {
      value = value == null ? stringifyDefault(def.default) : String(value);
    }
    if ((value === '' || value == null || Number.isNaN(value)) && def.default !== undefined) {
      value = deepClone(def.default);
    }
    out[def.id] = value;
  });
  out.id = input.id || neueKennung();

  return out;
}

/**
 * Nur die Katalogfelder eines Tarifs (ohne id, ohne Mongo-Ballast wie _id,
 * orgId, createdAt) — für JSON-Export und für das Schreiben in die API.
 */
export function nurKatalogfelder(tarif) {
  const out = {};
  FELD_DEFS.forEach((def) => {
    out[def.id] = tarif[def.id];
  });

  return out;
}
