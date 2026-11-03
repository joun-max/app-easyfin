// ─────────────────────────────────────────────────────────────────────────────
// Bibi — Spezialfinanzierungen „Wer macht was?" (Tab-Datenschicht).
//
// Datenbestand 1:1 aus easyhypo (lib/bibi/spezialfinanzierungenDaten.json,
// unverändert mitkopiert). Die Suche-/Matching-Helfer spiegeln die Logik des
// Seed-Skripts scripts/seedBibiSpezialfinanzierungen.ts:
//   • eindeutiger Bank-Schlüssel  = (matchName || roh).toLowerCase()
//   • Kategorie-Einordnung        = kategorieFuerBankname() (Sparkassen/Volksbanken/Sonstige)
//   • Hinweistext je Bank×Kategorie = hinweisText() (gleiche Satzbausteine)
// Die Freitext-Suche über `synonyme` gab es im Original nur in der UI —
// hier als Helfer gekapselt, damit die Modul-UI keine eigene Logik baut.
//
// ⚑ Kuratierte Empfehlung, KEIN Konditions-/Zusageversprechen (siehe HINWEIS).
// ─────────────────────────────────────────────────────────────────────────────
import daten from './spezialfinanzierungenDaten.json';

/** Rohkatalog (stand, quelle, hinweis, kategorien). */
export const SPEZIALFIN_KATALOG = daten;

/** ISO-Stand der Vorlage. */
export const SPEZIALFIN_STAND = daten.stand;

/** Quellenangabe der Vertriebsinfo (für die Fußzeile im Tab). */
export const SPEZIALFIN_QUELLE = daten.quelle;

/**
 * Kundengerichteter Vorbehalt — WÖRTLICH aus dem Original, jur. Freigabe offen.
 * Muss im Tab sichtbar bleiben (kein Zusageversprechen).
 */
export const SPEZIALFIN_HINWEIS = daten.hinweis;

/** Alle Kategorien (key, label, beschreibung, synonyme, kriterienBezug, banken). */
export const SPEZIALFIN_KATEGORIEN = daten.kategorien;

/**
 * Kategorie per key.
 * @param {string} key
 * @returns {object|null}
 */
export function kategorieFuerKey(key) {
  const k = String(key || '')
    .toLowerCase()
    .trim();

  return SPEZIALFIN_KATEGORIEN.find((kat) => kat.key === k) || null;
}

/**
 * Freitext → passende Kategorien (Treffer in key, label oder synonyme).
 * Leere Eingabe liefert alle Kategorien.
 * @param {string} suchbegriff
 * @returns {object[]}
 */
export function kategorienFuerSuche(suchbegriff) {
  const q = String(suchbegriff || '')
    .toLowerCase()
    .trim();
  if (!q) return SPEZIALFIN_KATEGORIEN;

  return SPEZIALFIN_KATEGORIEN.filter((kat) => {
    if (kat.key.includes(q) || kat.label.toLowerCase().includes(q)) return true;

    return (kat.synonyme || []).some((s) => s.includes(q) || q.includes(s));
  });
}

/**
 * Banken einer Kategorie in Anzeigeform.
 * anzeige = matchName || roh (so matcht das Seed-Skript gegen BibiBank).
 * @param {string} key
 * @returns {{anzeige: string, roh: string, region: string, unsicher: boolean, hinweis: string}[]}
 */
export function bankenFuerKategorie(key) {
  const kat = kategorieFuerKey(key);
  if (!kat) return [];

  return (kat.banken || []).map((b) => ({
    anzeige: b.matchName || b.roh,
    roh: b.roh,
    region: b.region || '',
    unsicher: Boolean(b.unsicher),
    hinweis: b.hinweis || ''
  }));
}

/**
 * Katalogweit eindeutige Banken (eine Bank taucht in mehreren Kategorien auf).
 * Entspricht Schritt 1 des Seed-Skripts.
 * @returns {{schluessel: string, anzeige: string, unsicher: boolean, hinweis: string, kategorien: string[]}[]}
 */
export function eindeutigeBanken() {
  const uniq = new Map();
  for (const kat of SPEZIALFIN_KATEGORIEN) {
    for (const b of kat.banken || []) {
      const anzeige = b.matchName || b.roh;
      const schluessel = anzeige.toLowerCase();
      if (!uniq.has(schluessel)) {
        uniq.set(schluessel, {
          schluessel,
          anzeige,
          unsicher: Boolean(b.unsicher),
          hinweis: b.hinweis || '',
          kategorien: []
        });
      }
      uniq.get(schluessel).kategorien.push(kat.label);
    }
  }

  return [...uniq.values()];
}

/**
 * Umkehrsuche: welche Spezialgebiete deckt ein Institut ab?
 * @param {string} bankname
 * @returns {object[]} Kategorien
 */
export function kategorienFuerBank(bankname) {
  const n = String(bankname || '')
    .toLowerCase()
    .trim();
  if (!n) return [];

  return SPEZIALFIN_KATEGORIEN.filter((kat) =>
    (kat.banken || []).some((b) => {
      const anzeige = (b.matchName || b.roh).toLowerCase();

      return anzeige === n || anzeige.includes(n) || n.includes(anzeige);
    })
  );
}

/**
 * Grobe BibiBank-Kategorie aus dem Institutsnamen — identisch zu kategorieFuer()
 * im Seed-Skript (scripts/seedBibiSpezialfinanzierungen.ts).
 * @param {string} name
 * @returns {'Sparkassen'|'Volksbanken'|'Sonstige'}
 */
export function kategorieFuerBankname(name) {
  const n = String(name || '').toLowerCase();
  if (/(^|\s)(spk|ksk|sk|ssk)(\s|$)|sparkasse/.test(n)) return 'Sparkassen';
  if (
    /(^|\s)(vb|rb|vr|voba)(\s|$|-)|volksbank|raiffeisen|sparda|psd|gestalterbank|dreilaendere|dreiländere/.test(
      n
    )
  ) {
    return 'Volksbanken';
  }

  return 'Sonstige';
}

/**
 * Hinweistext einer Beobachtung (Bank × Kategorie) — Satzbausteine wörtlich wie
 * im Seed-Skript, damit UI-Anzeige und DB-Bestand identisch lesen.
 * @param {object} kat  Kategorie-Objekt
 * @param {object} bank Rohes Bank-Objekt der Kategorie ({roh, matchName, region, unsicher, hinweis})
 * @returns {string}
 */
export function hinweisText(kat, bank) {
  const teile = [
    `Spezialist für „${kat.label}" (Vertriebsinfo „Wer macht was?", Stand ${SPEZIALFIN_STAND}).`
  ];
  if (bank.region) teile.push(`Region: ${bank.region}.`);
  if (bank.roh !== (bank.matchName || bank.roh)) teile.push(`Vorlagen-Bezeichnung: „${bank.roh}".`);
  if (bank.unsicher && bank.hinweis) teile.push(`⚠ ${bank.hinweis}`);

  return teile.join(' ');
}
