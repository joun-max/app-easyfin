// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Versicherungs-Courtage — Versuro-Tabelle als Nachschlagewerk.
//
// REINE DATEN + FUNKTIONEN, kein mongoose, kein fetch (Muster kachelKatalog.js).
// Quelle: daten/versuro-courtage.json — erzeugt aus „Versuro Courtagetabelle
// V2.0.xlsx" (Martin, 07.08.2026: „hier die courtagetabelle für die
// Versicherungen, bitte in bibi hinterlegen").
//
// SPALTEN-BENENNUNG (Martin 07.08.2026): die Versianer-Spalten der Quelle sind
// der Anteil, der bei uns ankommt — sie heißen hier deshalb Kredithaus24.
// BEIDE Spalten (Versuro und Kredithaus24) werden geführt („führe aber beide
// Spalten in Provisionen").
//
// EINHEITEN — Vorsicht, die Tabelle mischt drei Notationen:
//   bpEinheit 'Prozent'  … Sach-Blätter: 27.6 bedeutet 27,6 % vom Beitrag.
//   bpEinheit 'Anteil'   … Leben/Kranken-Blätter („in %"): Excel-Prozentzellen
//                          tragen den BRUCH — 0.008 bedeutet 0,8 %.
//   apEinheit 'Promille' … Abschlussprovision je Promille Bewertungssumme.
// prozentwert() rechnet beide BP-Notationen auf Prozentpunkte um; AP bleibt
// bewusst roh (die Bemessung ist eine andere als der Jahresbeitrag).
// ─────────────────────────────────────────────────────────────────────────────
import katalog from '@/moduleNativ/bibi/daten/versuro-courtage.json';

/** Metadaten des Katalogs (Quelle, Stand, Blattliste, Gesamtzahl). */
export function courtageMeta() {
  return {
    quelle: katalog.quelle,
    stand: katalog.stand,
    blaetter: katalog.blaetter,
    anzahl: katalog.anzahl
  };
}

/** Alle Einträge (unveränderliche Sicht auf den Katalog). */
export function courtageAlle() {
  return katalog.eintraege;
}

/** Normalisierung für den Vergleich: Kleinbuchstaben, ohne Rechtsform-Rauschen. */
function norm(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/\b(ag|gmbh|se|a\.?g\.?|vvag|holding|gruppe|deutschland|dv)\b/g, ' ')
    .replace(/[^a-zä-ü0-9]+/g, ' ')
    .trim();
}

/**
 * Suche über Gesellschaft/Blatt/Sparte/Untergruppe (contains, normalisiert).
 *
 * @param {{suche?:string, blatt?:string, gesellschaft?:string, limit?:number}} filter
 * @returns {Array<object>} passende Einträge (max. limit, Standard 50)
 */
export function courtageSuche(filter = {}) {
  const suche = norm(filter.suche);
  const blatt = String(filter.blatt ?? '').trim();
  const gesellschaft = norm(filter.gesellschaft);
  const limit = Number(filter.limit) > 0 ? Number(filter.limit) : 50;

  const treffer = [];
  for (const e of katalog.eintraege) {
    if (blatt && e.blatt !== blatt) continue;
    if (gesellschaft && !norm(e.gesellschaft).includes(gesellschaft)) continue;
    if (suche) {
      const heu = `${norm(e.gesellschaft)} ${norm(e.blatt)} ${norm(e.sparte)} ${norm(e.untergruppe)}`;
      if (!heu.includes(suche)) continue;
    }
    treffer.push(e);
    if (treffer.length >= limit) break;
  }

  return treffer;
}

/**
 * Bester Courtage-Treffer zu einer Gesellschaft (optional aufs Blatt begrenzt).
 * Exakter Namenstreffer schlägt contains; ohne Treffer → null. Es wird NIE
 * geraten — der Aufrufer entscheidet, ob er den Satz übernimmt (Geld-Regel).
 */
export function courtageFuer(gesellschaft, { blatt } = {}) {
  const ziel = norm(gesellschaft);
  if (!ziel) return null;
  let bester = null;
  for (const e of katalog.eintraege) {
    if (blatt && e.blatt !== blatt) continue;
    const kandidat = norm(e.gesellschaft);
    if (kandidat === ziel) return e;
    if (!bester && (kandidat.includes(ziel) || ziel.includes(kandidat))) bester = e;
  }

  return bester;
}

/**
 * Bestandsprovision als Prozentpunkte — rechnet die 'Anteil'-Notation
 * (0.008 → 0,8) um und lässt 'Prozent' unangetastet. null = nicht gepflegt.
 *
 * @param {object} eintrag Katalogeintrag
 * @param {'versuro'|'kredithaus24'} spalte welche der beiden Spalten
 */
export function prozentwert(eintrag, spalte = 'kredithaus24') {
  const roh = spalte === 'versuro' ? eintrag?.bpVersuro : eintrag?.bpKredithaus24;
  if (roh === null || roh === undefined) return null;

  return eintrag.bpEinheit === 'Anteil' ? Math.round(roh * 100 * 10000) / 10000 : roh;
}
