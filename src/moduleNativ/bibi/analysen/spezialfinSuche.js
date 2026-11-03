// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Such- und Zuordnungslogik des Spezialfinanzierungs-Reiters.
//
// Port von spezNorm() und spezFindBank() aus easyhypo/public/bibi-modul.html
// sowie der Filterbedingung des Tabs. Der Katalog selbst wird NICHT hier
// gehalten — er liegt bereits portiert unter
// src/moduleNativ/bibi/lib/spezialfinanzierungen.js und wird von dort
// importiert (keine zweite Kopie).
//
// Warum die Suche nicht kategorienFuerSuche() aus der lib nutzt: die lib-Suche
// vergleicht nur key/label/synonyme. Die Oberfläche des Originals durchsucht
// zusätzlich Beschreibung, Kriterienbezug und Bankennamen — und normalisiert
// dabei Umlaute (Kapitalanleger vs. „Kapitalanlaeger", „Ferienimmobilie" vs.
// „ferien immobilien"). Beides bleibt erhalten.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normalisierung für Suche und Namensvergleich:
 * Kleinschreibung, Umlaute ausgeschrieben, alles Nicht-Alphanumerische zu
 * einfachen Leerzeichen.
 * @param {string} s
 * @returns {string}
 */
export function spezNorm(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Rechtsform- und Gattungswörter entfernen (zweiter Vergleichsversuch). */
function kern(s) {
  return spezNorm(s)
    .replace(/\b(eg|ag|se|bank|volksbank|raiffeisenbank|sparkasse|kreissparkasse|psd)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Katalogeintrag → Bank aus dem geladenen Bibi-Bestand.
 *
 * Zwei Stufen wie im Original:
 *   1. exakter Namensvergleich (matchName, dann roh)
 *   2. Vergleich der „Kerne" ohne Rechtsform-/Gattungswörter, wobei auch eine
 *      Teilzeichenkette in beide Richtungen zählt (die Vorlagen schreiben
 *      Institute oft kürzer oder länger als der Bibi-Stammsatz)
 *
 * @param {{_id?: string, id?: string, name?: string}[]} banken
 * @param {{roh: string, matchName?: string}} eintrag
 * @returns {object|null}
 */
export function spezFindeBank(banken, eintrag) {
  const liste = banken ?? [];
  const kandidaten = [eintrag?.matchName, eintrag?.roh].filter(Boolean);

  for (const k of kandidaten) {
    const exakt = liste.find((b) => String(b.name ?? '').toLowerCase() === k.toLowerCase());
    if (exakt) return exakt;
  }

  for (const k of kandidaten) {
    const ziel = kern(k);
    if (!ziel) continue;
    const treffer = liste.find((b) => {
      const bn = kern(b.name);

      return bn && (bn === ziel || bn.includes(ziel) || ziel.includes(bn));
    });
    if (treffer) return treffer;
  }

  return null;
}

/**
 * Trefferkategorien zu Suchbegriff und aktivem Kategoriefilter.
 *
 * Der Suchblob umfasst Label, Beschreibung, Synonyme, Kriterienbezug und alle
 * Bankennamen der Kategorie. Zusätzlich greift der Rückwärtstreffer des
 * Originals: ein Synonym ab vier Zeichen zählt auch dann, wenn es in der
 * EINGABE steckt („finanzierung fuer pflegeimmobilien" → Kategorie
 * Pflegeimmobilien).
 *
 * @param {object[]} kategorien
 * @param {{suche?: string, kategorieKey?: string}} f
 * @returns {object[]}
 */
export function kategorienFiltern(kategorien, { suche = '', kategorieKey = '' } = {}) {
  const q = spezNorm(suche);

  return (kategorien ?? []).filter((k) => {
    if (kategorieKey && k.key !== kategorieKey) return false;
    if (!q) return true;

    const teile = [k.label, k.beschreibung]
      .concat(k.synonyme ?? [])
      .concat(k.kriterienBezug ?? [])
      .concat((k.banken ?? []).map((b) => `${b.roh} ${b.matchName ?? ''}`));
    const blob = spezNorm(teile.join(' '));
    if (blob.includes(q)) return true;

    return (k.synonyme ?? []).some((s) => {
      const sn = spezNorm(s);

      return sn.length >= 4 && q.includes(sn);
    });
  });
}

/**
 * Katalogweit eindeutige Institute (eine Bank steht in mehreren Kategorien).
 * @param {object[]} kategorien
 * @returns {number}
 */
export function anzahlEindeutigerBanken(kategorien) {
  const menge = new Set();
  (kategorien ?? []).forEach((k) =>
    (k.banken ?? []).forEach((b) => menge.add(String(b.matchName || b.roh || '').toLowerCase()))
  );

  return menge.size;
}

/**
 * Initialen für den Platzhalterkreis eines Bank-Chips (max. zwei Buchstaben).
 * @param {string} name
 * @returns {string}
 */
export function initialen(name) {
  return (
    String(name ?? '?')
      .replace(/[^A-Za-zÄÖÜäöü ]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '?'
  );
}
