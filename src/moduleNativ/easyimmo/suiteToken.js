// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Bearer-Token des eingeloggten Suite-Nutzers.
//
// Gemeinsamer Helfer für datenquelle.js UND ExposeImportBlock.jsx: Beide rufen
// fail-closed abgesicherte Suite-Routen (401 ohne Sitzung) und müssen deshalb
// denselben Token mitschicken. Bewusst KEIN Export aus datenquelle.js — deren
// Exportliste ist per Assertion eingefroren (scripts/easyimmoNativAssertions.mjs,
// T8). Gleiches Lesemuster wie src/moduleNativ/bibi/feed/LernPruefliste.jsx und
// src/layouts/components/vertical/GlobaleSuche.jsx: localStorage 'accessToken',
// JSON-Fallback für roh gespeicherte Werte, niemals „undefined"/„null" als Token.
// ─────────────────────────────────────────────────────────────────────────────

/** Bearer-Token des eingeloggten Suite-Nutzers (nur im Browser vorhanden, sonst ''). */
export function suiteToken() {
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

/**
 * Authorization-Kopf für fetch(): nur gesetzt, wenn ein Token vorliegt — kein
 * „Bearer undefined" (die Routen antworten sonst 401 statt sauber zu erneuern).
 */
export function bearerKopf() {
  const token = suiteToken();

  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default suiteToken;
