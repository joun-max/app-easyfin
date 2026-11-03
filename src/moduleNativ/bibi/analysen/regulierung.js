// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Datenschicht des Regulierungs-Reiters.
//
// Rein statisch: kein Netz-, kein Datenbankzugriff. Im Original hängen zwei
// Skripte im HTML (window.BIBI_REGULIERUNG, /bibi-normtexte.json); hier liegen
// beide Bestände als JSON im Modul:
//
//   daten/regulierungKatalog.json  ← easyhypo lib/regulierung/katalogDaten.json
//                                    (Single Source of Truth, Stand 2026-07-08,
//                                     69 Einträge, 10 Taxonomie-Kategorien)
//   daten/normtexte.json           ← easyhypo public/bibi-normtexte.json
//                                    (7 Gesetze / 86 Normen + 6 EU-Verweise)
//
// Beide werden per dynamischem import() nachgeladen: zusammen rund 330 kB, die
// nichts im Startbundle der Suite verloren haben. Der Katalog kommt beim ersten
// Rendern des Reiters, die Normtexte erst beim ersten Klick auf
// „§ Volltext anzeigen" (wie im Original — lazy).
//
// ⚑ Der Katalog wird in easyhypo gepflegt (katalogDaten.json →
//   scripts/buildRegulierungKatalog.mjs). Die Kopie hier ist ein Abzug; nach
//   jeder Katalogpflege muss sie neu gezogen werden — offener Punkt.
// ─────────────────────────────────────────────────────────────────────────────

/** Leerkatalog — Rückfall, wenn der Datenabzug fehlt (Original-Verhalten). */
const LEER = { eintraege: [], taxonomie: [], stand: '' };

let katalogCache = null;
let normtexteCache = null;

/**
 * Regulierungskatalog laden (einmalig, danach aus dem Modulcache).
 * @returns {Promise<{stand: string, taxonomie: string[], eintraege: object[]}>}
 */
export async function katalogLaden() {
  if (katalogCache) return katalogCache;
  try {
    const m = await import('./daten/regulierungKatalog.json');
    const d = m.default ?? m;
    katalogCache = {
      stand: d.stand ?? '',
      taxonomie: d.taxonomie ?? [],
      eintraege: d.eintraege ?? []
    };
  } catch {
    katalogCache = LEER;
  }

  return katalogCache;
}

/**
 * Normtexte laden und in flache Nachschlagekarten umbauen — exakt wie
 * ladeNormtexte() im Original:
 *   map[normId] = { ...norm, gesetz, gesetzStand, lizenzHinweis }
 *   eu[euId]    = EU-Verweis
 * Fehler werden still auf leere Karten abgebildet (der Reiter bleibt nutzbar).
 * @returns {Promise<{map: object, eu: object}>}
 */
export async function normtexteLaden() {
  if (normtexteCache) return normtexteCache;
  try {
    const m = await import('./daten/normtexte.json');
    const j = m.default ?? m;
    const map = {};
    (j.gesetze ?? []).forEach((g) => {
      (g.normen ?? []).forEach((n) => {
        map[n.id] = {
          ...n,
          gesetz: g.jurabk || g.kuerzel,
          gesetzStand: g.stand,
          lizenzHinweis: g.lizenzHinweis
        };
      });
    });
    const eu = {};
    (j.eu ?? []).forEach((x) => {
      eu[x.id] = x;
    });
    normtexteCache = { map, eu };
  } catch {
    normtexteCache = { map: {}, eu: {} };
  }

  return normtexteCache;
}

/**
 * Kategorienliste: die gepflegte Taxonomie, ersatzweise die tatsächlich
 * vorkommenden Kategorien.
 * @param {object} katalog
 * @returns {string[]}
 */
export function kategorien(katalog) {
  const tax = katalog?.taxonomie ?? [];
  if (tax.length) return tax;

  return [...new Set((katalog?.eintraege ?? []).map((e) => e.kategorie).filter(Boolean))];
}

/**
 * Vorkommende Behörden in Reihenfolge des ersten Auftretens.
 * @param {object} katalog
 * @returns {string[]}
 */
export function behoerden(katalog) {
  return [...new Set((katalog?.eintraege ?? []).map((e) => e.behoerde).filter(Boolean))];
}

/**
 * Filterkette des Originals — alle Bedingungen UND-verknüpft.
 *
 * Besonderheit `betrifft`: Einträge mit dem Wert 'alle' treffen IMMER, egal
 * welche Kreditart gefiltert wird (sonst fielen die Querschnittsregeln aus dem
 * Ergebnis).
 *
 * @param {object[]} eintraege
 * @param {{suche?: string, behoerde?: string, kategorie?: string, status?: string, betrifft?: string}} f
 * @returns {object[]}
 */
export function filtern(eintraege, f = {}) {
  const suche = String(f.suche ?? '')
    .trim()
    .toLowerCase();

  return (eintraege ?? []).filter((e) => {
    if (f.behoerde && e.behoerde !== f.behoerde) return false;
    if (f.kategorie && e.kategorie !== f.kategorie) return false;
    if (f.status && e.status !== f.status) return false;
    if (f.betrifft && !(e.betrifft ?? []).some((b) => b === f.betrifft || b === 'alle')) {
      return false;
    }
    if (suche) {
      const blob = [
        e.titel,
        e.rechtsgrundlage,
        e.zusammenfassung,
        e.auswirkungKreditentscheidung,
        e.praxisTipp,
        e.kategorie,
        e.behoerde
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!blob.includes(suche)) return false;
    }

    return true;
  });
}

/**
 * Kennzahlen der vier Kopfkarten.
 * „Kommend / Entwurf" fasst status 'kommend' und 'entwurf' zusammen.
 * @param {object[]} eintraege
 * @returns {{gesamt: number, inKraft: number, kommend: number, quellbehoerden: number}}
 */
export function kennzahlen(eintraege) {
  const liste = eintraege ?? [];

  return {
    gesamt: liste.length,
    inKraft: liste.filter((e) => e.status === 'in_kraft').length,
    kommend: liste.filter((e) => e.status === 'kommend' || e.status === 'entwurf').length,
    quellbehoerden: [...new Set(liste.map((e) => e.behoerde).filter(Boolean))].length
  };
}

/**
 * Trefferzahl je Behörde (für die Pill-Beschriftung).
 * @param {object[]} eintraege
 * @param {string} behoerde
 * @returns {number}
 */
export function anzahlJeBehoerde(eintraege, behoerde) {
  return (eintraege ?? []).filter((e) => e.behoerde === behoerde).length;
}
