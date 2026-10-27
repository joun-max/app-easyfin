// ─────────────────────────────────────────────────────────────────────────────
// SCHUFA-Bonitätsprüfung — REGELKERN (reines JS).
//
// Port von renderSchufaScore / renderSchufaGesamt / updateSchufaButtonsAvailability
// aus easybaufi-workflow.html (L17090–17150, L16920–16936).
// Fachliche Schwellen (900/800/700/600) und die Min-Score-Regel des Haushalts
// sind tragende Bankregeln und stehen hier als Konstanten.
// ─────────────────────────────────────────────────────────────────────────────
import { FARBEN } from './rechtstexte';

/** SCHUFA-Score-Stufen — 1:1 aus der Spezifikation. */
export const SCHUFA_SCHWELLEN = [
  { ab: 900, kat: 'Sehr gut', col: FARBEN.gruenD, bg: FARBEN.gruenBg, brd: FARBEN.gruenBrd },
  { ab: 800, kat: 'Gut', col: FARBEN.tealD, bg: FARBEN.tealL, brd: FARBEN.tealBrd },
  { ab: 700, kat: 'Befriedigend', col: FARBEN.gelb, bg: '#fff7ed', brd: FARBEN.gelbBrd },
  { ab: 600, kat: 'Ausreichend', col: FARBEN.rot, bg: FARBEN.rotBg, brd: FARBEN.rotBrd },
  { ab: 0, kat: 'Ungenügend', col: FARBEN.rot, bg: FARBEN.rotBg, brd: FARBEN.rotBrd }
];

/** Höchster darstellbarer Score (Balkenbezug). */
export const SCHUFA_MAX = 999;

export const EINTRAEGE_OPTIONEN = [
  { wert: 'keine', label: 'Keine Einträge ✓' },
  { wert: 'erledigt', label: 'Erledigte Einträge (historisch)' },
  { wert: 'offen', label: 'Offene Einträge ⚠' },
  { wert: 'harte', label: 'Harte Negativeintrag (Insolvenz/Pfändung) 🚫' }
];

/** Eintragsarten, die als harter Negativbefund gelten. */
export const HARTE_EINTRAEGE = ['harte', 'offen'];

/**
 * Bewertung eines einzelnen Antragsteller-Scores.
 * Ab 600 „Ausreichend", darunter „Ungenügend"; Balken = round(score/999*100).
 */
export function bewerteSchufaScore({ score, ausfall, eintraege } = {}) {
  const punkte = parseInt(score, 10) || 0;
  if (!punkte) return null;

  const stufe =
    SCHUFA_SCHWELLEN.find((s) => punkte >= s.ab) ?? SCHUFA_SCHWELLEN[SCHUFA_SCHWELLEN.length - 1];
  const ausfallWert =
    ausfall === '' || ausfall === null || ausfall === undefined ? null : parseFloat(ausfall);

  return {
    score: punkte,
    kat: stufe.kat,
    col: stufe.col,
    bg: stufe.bg,
    brd: stufe.brd,
    bar: Math.round((punkte / SCHUFA_MAX) * 100),
    ausfall: Number.isNaN(ausfallWert) ? null : ausfallWert,
    eintraege: eintraege ?? '',
    eintragChip: eintragChip(eintraege),
    harteEintr: HARTE_EINTRAEGE.includes(eintraege)
  };
}

function eintragChip(eintr) {
  if (eintr === 'keine') return { text: '✓ Keine Einträge', bg: '#dcfce7', col: FARBEN.gruenD };
  if (eintr === 'erledigt')
    return { text: '⚠ Erledigte Einträge', bg: '#fef9c3', col: FARBEN.gelb };
  if (eintr === 'offen') return { text: '⚠ Offene Einträge', bg: FARBEN.rotBg, col: FARBEN.rot };
  if (eintr === 'harte')
    return { text: '🚫 Harter Negativeintrag', bg: FARBEN.rotBg, col: FARBEN.rot };

  return null;
}

/**
 * Haushalts-Gesamtbewertung: maßgeblich ist das MINIMUM aus AT1 und AT2
 * (bei nur einem AT dessen Score). Harte/offene Einträge eines beliebigen AT
 * lösen den roten Warnstreifen aus.
 */
export function bewerteSchufaGesamt(at1 = {}, at2 = {}) {
  const s1 = parseInt(at1.score, 10) || 0;
  const s2 = parseInt(at2.score, 10) || 0;
  if (!s1) return null;

  const minScore = s2 ? Math.min(s1, s2) : s1;
  const harteNeg =
    HARTE_EINTRAEGE.includes(at1.eintraege) || HARTE_EINTRAEGE.includes(at2.eintraege);
  const kat =
    minScore >= 900
      ? '⭐ Sehr gut'
      : minScore >= 800
        ? '✓ Gut'
        : minScore >= 700
          ? '⚠ Befriedigend'
          : '🚫 Kritisch';
  const col =
    minScore >= 900
      ? FARBEN.gruenD
      : minScore >= 800
        ? FARBEN.tealD
        : minScore >= 700
          ? FARBEN.gelb
          : FARBEN.rot;

  return { minScore, at1Score: s1, at2Score: s2, kat, col, harteNeg };
}

/**
 * Doppel-Gate für den SCHUFA-Button (fachliche Kernregel):
 * voll aktiv NUR wenn die Anmietungskartei-Aufnahme bestätigt ist UND ein
 * Zugang vorliegt ('basis' aus dem EasyService-Abo oder 'bezahlt').
 */
export function schufaButtonFreigabe(anmietAt, providerName) {
  const bestaetigt = anmietAt?.status === 'bestaetigt';
  const zugang = !!anmietAt?.schufaZugang;
  const frei = bestaetigt && zugang;

  return {
    frei,
    bestaetigt,
    zugang,
    opacity: frei ? 1 : 0.55,
    cursor: frei ? 'pointer' : 'help',
    titel: !bestaetigt
      ? 'Anmietungskartei-Aufnahme noch nicht bestätigt — Klick zeigt Hinweis'
      : !zugang
        ? 'Kostenpflichtig: EasyService Basis des Kunden ODER 9,99 € Einmalzahlung — Klick öffnet Freischaltung'
        : providerName
          ? `SCHUFA-Abfrage über ${providerName}`
          : 'SCHUFA-Abfrage'
  };
}

/** SCHUFA-Pille für die EP2-Kompaktleiste (strukturiert statt Textparsing). */
export function schufaPille(score) {
  const punkte = parseInt(score, 10) || 0;
  if (!punkte) return null;

  return {
    text: `${punkte} · ${
      punkte >= 900
        ? 'Sehr gut'
        : punkte >= 800
          ? 'Gut'
          : punkte >= 750
            ? 'Akzeptabel'
            : '⚠ Kritisch'
    }`,
    farbe: punkte >= 900 ? FARBEN.gruenD : punkte >= 750 ? FARBEN.g600 : FARBEN.rot,
    bg: punkte >= 900 ? FARBEN.gruenBg : punkte >= 750 ? FARBEN.g50 : FARBEN.rotBg
  };
}

/** Einmalpreis der SCHUFA-Freischaltung ohne EasyService-Abo (brutto, EUR). */
export const SCHUFA_EINMALPREIS = 9.99;
