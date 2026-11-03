// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Abdeckung des Kriterien-Soll-Katalogs je Anbieter.
//
// 1:1-Port der Logik aus easyhypo/pages/api/bibi/kriterien.ts (+ dem
// Kriterien-Auszug aus kriterien-anfrage.ts). Reine Funktionen ohne Datenbank-
// zugriff; die API-Route lädt Beobachtungen und Wiki-Einträge und reicht sie
// hier hinein.
//
// Soll-Seite ist BIBI_KRITERIEN_KATALOG (69 Kriterien: Antragsteller 30 ·
// Immobilie 19 · Prozesse 10 · Vorhaben 10). Der Katalog liegt in der Suite
// bereits als Port unter src/moduleNativ/antragsturbo/bibiKriterien.js und wird
// von dort IMPORTIERT — eine dritte Kopie wäre die sicherste Art, die drei
// Stände auseinanderlaufen zu lassen.
//
// ⚑ OFFENER PUNKT: Der Katalog gehört mittelfristig in eine gemeinsame Schicht
//   (z. B. src/moduleNativ/bibi/lib/), nicht in ein Nachbarmodul.
// ─────────────────────────────────────────────────────────────────────────────
import { BIBI_KRITERIEN_KATALOG } from '@/moduleNativ/antragsturbo/bibiKriterien';

export { BIBI_KRITERIEN_KATALOG };

/** Bereichsreihenfolge der Katalogansicht (Original-Reihenfolge). */
export const KRITERIEN_BEREICHE = ['Antragsteller', 'Immobilie', 'Prozesse', 'Vorhaben'];

/**
 * Volltextblob aus den Wiki-Einträgen einer Bank (Titel + Inhalt, kleingeschrieben).
 * @param {{titel?: string, inhalt?: string}[]} wiki
 * @returns {string}
 */
export function wikiBlob(wiki) {
  return (wiki ?? [])
    .map((w) => `${w.titel ?? ''}\n${w.inhalt ?? ''}`)
    .join('\n')
    .toLowerCase();
}

/**
 * Soll-Katalog mit Abdeckungsstatus je Kriterium.
 *
 * status:
 *   'beobachtet' — es gibt mindestens eine Beobachtung mit passendem parameter
 *   'wiki'       — kein Beobachtungstreffer, aber der Name kommt im Wiki vor
 *   'luecke'     — weder noch
 *
 * @param {{parameter?: string, datumIso?: string}[]} beobachtungen
 * @param {{titel?: string, inhalt?: string}[]} wiki
 * @returns {object[]}
 */
export function katalogMitAbdeckung(beobachtungen, wiki) {
  const blob = wikiBlob(wiki);
  const beob = beobachtungen ?? [];

  return BIBI_KRITERIEN_KATALOG.map((k) => {
    const treffer = beob.filter(
      (x) => String(x.parameter ?? '').toLowerCase() === k.name.toLowerCase()
    );
    const imWiki = blob.includes(k.name.toLowerCase());

    return {
      ...k,
      beobachtungen: treffer.length,
      zuletztBeobachtet: treffer.length ? (treffer[treffer.length - 1].datumIso ?? '') : '',
      imWiki,
      status: treffer.length ? 'beobachtet' : imWiki ? 'wiki' : 'luecke'
    };
  });
}

/**
 * Parameter aus Beobachtungen, die NICHT im Soll-Katalog stehen
 * (z. B. die 52 EP2-Parameter).
 * @param {{parameter?: string}[]} beobachtungen
 * @returns {string[]}
 */
export function zusatzParameter(beobachtungen) {
  const alle = [...new Set((beobachtungen ?? []).map((b) => String(b.parameter ?? '')))].filter(
    Boolean
  );

  return alle.filter(
    (p) => !BIBI_KRITERIEN_KATALOG.some((k) => k.name.toLowerCase() === p.toLowerCase())
  );
}

/**
 * Kennzahlen der vier Statistikkacheln.
 * @param {object[]} katalog Ergebnis von katalogMitAbdeckung()
 * @returns {{gesamt: number, beobachtet: number, nurWiki: number, luecken: number}}
 */
export function statistik(katalog) {
  const liste = katalog ?? [];

  return {
    gesamt: liste.length,
    beobachtet: liste.filter((e) => e.status === 'beobachtet').length,
    nurWiki: liste.filter((e) => e.status === 'wiki').length,
    luecken: liste.filter((e) => e.status === 'luecke').length
  };
}

/**
 * Offene Kriterien für den Mail-Entwurf: weder beobachtet noch im Wiki belegt.
 * @param {{parameter?: string}[]} beobachtungen
 * @param {{titel?: string, inhalt?: string}[]} wiki
 * @param {number} [max=15]
 * @returns {object[]}
 */
export function offeneKriterien(beobachtungen, wiki, max = 15) {
  const blob = wikiBlob(wiki);
  const beob = beobachtungen ?? [];

  return BIBI_KRITERIEN_KATALOG.filter(
    (k) =>
      !beob.some((b) => String(b.parameter ?? '').toLowerCase() === k.name.toLowerCase()) &&
      !blob.includes(k.name.toLowerCase())
  ).slice(0, max);
}
