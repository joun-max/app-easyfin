// ─────────────────────────────────────────────────────────────────────────────
// Antragsarena — Bibi-Fallchat in zwei Stufen (Martin 12.09.2026):
//   grund  bankneutral (EP2-Pflichtangaben) → schaltet „Varianten planen" frei
//   bank   je Bank einer Variante (Sonderangaben) → schaltet den Arena-Check frei
// Ablage: TurboAkte.workflowState.fallchat = { grund: {…}, banken: { <schluessel>: {…} } }
// Reine Hilfsfunktion, alias-frei — Server (dienst, API) und Browser (Ablaufleiste).
// ─────────────────────────────────────────────────────────────────────────────

/** Bankname → Schlüssel für workflowState.fallchat.banken. */
export function bankSchluessel(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Zähler aus dem Browser absichern: ganze Zahl 0…10000. */
function zahl(wert) {
  const n = Math.trunc(Number(wert));

  return Number.isFinite(n) ? Math.min(Math.max(n, 0), 10000) : 0;
}

/** Fragenzähler des Chats — nur bekannte Schlüssel, sonst null. */
export function fragenZaehler(roh) {
  if (!roh || typeof roh !== 'object') return null;

  return {
    felder: zahl(roh.felder),
    katalog: zahl(roh.katalog), // Katalog-Fallfragen der Bank (01.10.2026)
    wissen: zahl(roh.wissen),
    uebersprungen: zahl(roh.uebersprungen)
  };
}

const SCHWEREN = ['ausschluss', 'vorbehalt', 'info'];
const BEFUND_STATUS = ['NICHT_MACHBAR', 'VORBEHALTLICH', 'INFORMATION'];

/**
 * Katalog-Befunde des Bankchecks (Martin 01.10.2026, bankKatalogFragen.js) aus
 * dem Browser absichern: höchstens 80, nur bekannte Schwere/Status, Texte gekappt.
 */
export function katalogBefunde(roh) {
  if (!Array.isArray(roh)) return [];
  const text = (v, max) =>
    String(v ?? '')
      .trim()
      .slice(0, max);

  return roh
    .filter((b) => b && typeof b === 'object' && text(b.kriterium, 120))
    .slice(0, 80)
    .map((b) => ({
      kriterium: text(b.kriterium, 120),
      status: BEFUND_STATUS.includes(b.status) ? b.status : '',
      schwere: SCHWEREN.includes(b.schwere) ? b.schwere : 'info',
      text: text(b.text, 600),
      stand: text(b.stand, 10),
      quelle: b.quelle === 'akte' ? 'akte' : 'antwort',
      notiz: text(b.notiz, 400)
    }));
}
