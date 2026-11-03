// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — schlanker In-Memory-Rate-Limiter.
//
// Muster: src/moduleNativ/easyref/rateLimit.js (gleiches Verhalten, eigene
// Zählertabelle, damit sich Chat und Referenz-Widget nicht gegenseitig
// aussperren).
//
// Gedacht gegen das Durchbrennen des Anthropic-/ElevenLabs-Budgets, NICHT als
// Sicherheitsgrenze: bewusst prozesslokal — bei mehreren Lambda-/Node-Instanzen
// greift die Grenze je Instanz. Ein zentraler Zähler wäre ein eigener
// Ausbauschritt (offener Punkt).
// ─────────────────────────────────────────────────────────────────────────────

const zaehler = new Map();
const MAX_EINTRAEGE = 5000;

/** Standardgrenze der Chat-Route: 20 Fragen je Nutzer und Minute. */
export const CHAT_GRENZE = { max: 20, windowMs: 60000 };

/** Standardgrenze der Vertonung: etwas enger, weil teurer je Aufruf. */
export const SPEAK_GRENZE = { max: 30, windowMs: 60000 };

/**
 * @param {string} schluessel z. B. `bibi-chat:<email>`
 * @param {{max?: number, windowMs?: number}} [optionen]
 * @returns {{ok: boolean, retryAfterSec: number, rest: number}}
 */
export function checkRateLimit(schluessel, { max = 20, windowMs = 60000 } = {}) {
  const jetzt = Date.now();

  // Aufräumen, damit die Map nicht unbegrenzt wächst.
  if (zaehler.size > MAX_EINTRAEGE) {
    for (const [k, v] of zaehler) {
      if (v.bis <= jetzt) zaehler.delete(k);
    }
  }

  const eintrag = zaehler.get(schluessel);
  if (!eintrag || eintrag.bis <= jetzt) {
    zaehler.set(schluessel, { anzahl: 1, bis: jetzt + windowMs });

    return { ok: true, retryAfterSec: 0, rest: max - 1 };
  }

  eintrag.anzahl += 1;
  if (eintrag.anzahl > max) {
    return { ok: false, retryAfterSec: Math.ceil((eintrag.bis - jetzt) / 1000), rest: 0 };
  }

  return { ok: true, retryAfterSec: 0, rest: max - eintrag.anzahl };
}

/** Erste IP aus x-forwarded-for (sonst Socket-Adresse). */
export function ipAus(req) {
  return String(req?.headers?.['x-forwarded-for'] ?? req?.socket?.remoteAddress ?? '')
    .split(',')[0]
    .trim();
}
