// Portiert aus easyhypo: lib/bibi/gsKapitalisierung.ts (Logik 1:1, Typen entfernt).
// ─── BIBI-WISSEN: Kapitalisierung des dinglichen Grundschuldzinses ───
// Banken setzen eine Grundschuld bei der Beleihungs-/ZVG-Betrachtung nicht nominal
// an, sondern inkl. kapitalisiertem dinglichen Zins (§ 10 Abs. 1 Nr. 4 ZVG: zwei
// Jahre Rückstände + laufendes Jahr) plus einmaliger Nebenleistung. Wie viele Jahre
// ein Institut kapitalisiert, ist Bankpraxis (Richtwerte).
//
// Effektive Belastung = betrag × (1 + zins% × jahre + nebenleistung%)
//
// Gespiegelt in easyhypo (lib/bibi/gsKapitalisierung.ts + public/easybaufi-workflow.html,
// BIBI_GS_KAPITALISIERUNG) — alle Stellen synchron halten. Bankspezifische
// Erkenntnisse aus Vorgängen (z. B. aus Bibi-Mail-Ingest oder Konditionsmitteilungen)
// hier ergänzen.

/**
 * @typedef {Object} GsKapitalisierung
 * @property {number} jahre           Jahre, über die der dingliche Zins kapitalisiert wird
 * @property {number} nebenleistungPct einmalige Nebenleistung in % des Grundschuldbetrags
 */

/** @type {GsKapitalisierung} */
export const GS_KAPITALISIERUNG_DEFAULT = { jahre: 3, nebenleistungPct: 5 };

/** pattern = Regex (case-insensitiv) gegen den Gläubigernamen der Grundschuld */
export const GS_KAPITALISIERUNG_BANKEN = [
  { pattern: 'sparkasse', jahre: 3, nebenleistungPct: 5 },
  { pattern: 'volksbank|raiffeisen|vr[- ]bank|bbbank|sparda', jahre: 3, nebenleistungPct: 5 },
  { pattern: 'kfw', jahre: 2, nebenleistungPct: 0 },
  { pattern: 'allianz|versicherung|\\bleben\\b', jahre: 3, nebenleistungPct: 10 },
  { pattern: 'hypothekenbank|dz hyp|m(ü|ue)nchener hyp', jahre: 3, nebenleistungPct: 5 },
  { pattern: '\\bing\\b|dkb|comdirect|consorsbank|santander', jahre: 2, nebenleistungPct: 5 },
  { pattern: 'apotheker|(ä|ae)rztebank', jahre: 3, nebenleistungPct: 5 },
  {
    pattern: 'w(ü|ue)stenrot|bausparkasse|\\blbs\\b|bhw|schw(ä|ae)bisch hall',
    jahre: 2,
    nebenleistungPct: 5
  }
];

/**
 * Kapitalisierungs-Richtwerte für einen Gläubigernamen (Default, wenn unbekannt).
 * @param {string|null|undefined} glaeubigerName
 * @returns {GsKapitalisierung}
 */
export function gsKapitalisierungFuer(glaeubigerName) {
  const n = String(glaeubigerName || '');
  const hit = GS_KAPITALISIERUNG_BANKEN.find((b) => new RegExp(b.pattern, 'i').test(n));

  return hit
    ? { jahre: hit.jahre, nebenleistungPct: hit.nebenleistungPct }
    : GS_KAPITALISIERUNG_DEFAULT;
}

/**
 * Effektive (kapitalisierte) Grundschuldbelastung in Euro, kaufmännisch gerundet.
 * @param {number} betrag  Nominalbetrag der Grundschuld
 * @param {number} zinsPct dinglicher Zins in % p. a.
 * @param {string|null} [glaeubigerName]
 * @returns {number}
 */
export function gsKapitalisierterBetrag(betrag, zinsPct, glaeubigerName) {
  const k = gsKapitalisierungFuer(glaeubigerName);

  return Math.round(
    (betrag || 0) * (1 + ((zinsPct || 0) / 100) * k.jahre + k.nebenleistungPct / 100)
  );
}
