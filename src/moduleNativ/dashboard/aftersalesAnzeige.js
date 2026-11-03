// ─────────────────────────────────────────────────────────────────────────────
// Reine Anzeige-Logik des Dashboard-Hinweises „Auszahlung & Aftersales — offen"
// (AftersalesHinweis.jsx). Ausgelagert, damit Gruppierung, Reihenfolge und
// Alters-Ton ohne React per Assertions prüfbar sind
// (scripts/aftersalesAnzeigeAssertions.mjs).
//
// Gerechnet wird hier NUR Darstellung — welche Fälle offen sind, entscheidet
// weiterhin ausschliesslich der Server (aftersalesOffen.js).
// ─────────────────────────────────────────────────────────────────────────────

const TAG_MS = 24 * 60 * 60 * 1000;

/** Ab wie vielen Tagen „offen seit" orange bzw. rot wird. */
export const SCHWELLE_ORANGE = 14;
export const SCHWELLE_ROT = 30;

const normName = (n) =>
  String(n ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Ganze Tage seit dem EP2-Abschluss; `null`, wenn kein lesbares Datum da ist.
 * Kalendertage (Mitternacht zu Mitternacht), damit die Zahl nicht je nach
 * Uhrzeit des Abschlusses um eins springt.
 */
export function tageOffen(datumIso, heute = new Date()) {
  const d = new Date(String(datumIso ?? ''));
  if (Number.isNaN(d.getTime())) return null;
  const tagA = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const tagB = Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate());

  return Math.max(0, Math.round((tagB - tagA) / TAG_MS));
}

/** Ton-Schlüssel passend zu den --ef-ton-*-Tokens. */
export function tonFuerTage(tage) {
  if (tage === null || tage === undefined) return null;
  if (tage >= SCHWELLE_ROT) return 'rot';
  if (tage >= SCHWELLE_ORANGE) return 'orange';

  return 'gelb';
}

/**
 * Zeilen → Gruppen namensgleicher Abschlüsse, sortiert „älteste zuerst".
 *
 * Zwei Sortierungen mit unterschiedlichem Zweck:
 *  1. INNERHALB der Gruppe führt der jüngste EP2-Abschluss (unverändert seit
 *     18.08.2026 — der führende Fall bekommt den Aftersales, die übrigen laufen
 *     als Partnerfälle mit).
 *  2. ZWISCHEN den Gruppen steht der am längsten offene Fall oben (Design A,
 *     30.09.2026: „sortiert nach offen seit, älteste zuerst"). Maßgeblich ist
 *     das Datum des führenden Falls — genau das zeigt die Zeile an.
 * Gruppen ohne lesbares EP2-Datum rutschen ans Ende. Solange `abschluss` noch
 * `null` ist (EP2 lädt), bleibt die Server-Reihenfolge stehen.
 *
 * @returns {Array<{ zeile, partner, abschluss, tage }>}
 */
export function gruppenBilden(zeilen, abschluss = null, heute = new Date()) {
  const datumVon = (z) => String(abschluss?.[z.loanApplicationId]?.datum ?? '');

  const sortiert = [...(Array.isArray(zeilen) ? zeilen : [])];
  if (abschluss) sortiert.sort((a, b) => datumVon(b).localeCompare(datumVon(a)));

  const map = new Map();
  for (const z of sortiert) {
    const key = normName(z.name) || `__ohne-${z.loanApplicationId}`;
    if (map.has(key)) map.get(key).push(z);
    else map.set(key, [z]);
  }

  const gruppen = [...map.values()].map((g) => {
    const info = abschluss?.[g[0].loanApplicationId] ?? null;

    return {
      zeile: g[0],
      partner: g.slice(1),
      abschluss: info,
      tage: info?.datum ? tageOffen(info.datum, heute) : null
    };
  });

  if (abschluss) {
    gruppen.sort((a, b) => {
      if (a.tage === null && b.tage === null) return 0;
      if (a.tage === null) return 1;
      if (b.tage === null) return -1;

      return b.tage - a.tage;
    });
  }

  return gruppen;
}
