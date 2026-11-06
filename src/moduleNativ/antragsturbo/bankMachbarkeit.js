// ─────────────────────────────────────────────────────────────────────────────
// Bank-Machbarkeits-Engine — Port von easyhypo/lib/antrag/bankMachbarkeit.ts.
//
// Reine Funktion OHNE I/O: bewertet für EINE Bank, wie machbar der Vorgang nach
// heutigem Wissensstand ist. Grundlage sind die Annahme-Regeln der Bank
// (BankRegel regelKlasse 'annahme') sowie optional die Ampeln aus Regulatorik
// und Votum.
//
// COMPLIANCE: Die Engine verändert NIE Daten — sie bewertet nur.
// ─────────────────────────────────────────────────────────────────────────────
import { pruefeAnnahmeRegel } from './bankRegelAnwenden';
import { baueKriterienMatrix, filtereAnnahmeRegeln } from './kriterienMatrix';

/** Score-Malus je verletzter Regel (multipliziert mit regel.gewichtung). */
export const MACHBARKEIT_MALUS = { ko: 40, muss: 15, soll: 7, info: 0 };

/** KO-Verletzung deckelt den Score hart — Bank ist praktisch gesperrt. */
export const KO_SCORE_DECKEL = 30;

/** Unter dieser Abdeckung (%) ist eine grüne Ampel nicht belastbar → gelb. */
export const ABDECKUNG_GRUEN_SCHWELLE = 40;

function klemme(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/**
 * Bewertet die Machbarkeit EINER Bank gegen den (bankspezifisch angepassten)
 * EP2-Kundenangaben-Body.
 *
 * @param {object} basisBody Kundenangaben-Body (i. d. R. die Bank-Variante)
 * @param {Array}  regeln    alle BankRegel-Docs dieser Bank (jede Klasse)
 * @param {{bankId:string, bankName?:string, regulatorikAmpel?:string, votumAmpel?:string, now?:Date}} opts
 */
export function pruefeBankMachbarkeit(basisBody, regeln, opts) {
  const now = opts?.now ?? new Date();
  const nowIso = now.toISOString();
  const annahmeRegeln = filtereAnnahmeRegeln(regeln ?? [], nowIso);

  // Kriterien-Matrix liefert Abdeckung + fehlende Datenpunkte (Katalog-weit).
  const matrix = baueKriterienMatrix(basisBody, regeln ?? [], { now });

  const trefferliste = [];
  const koKriterien = [];
  let score = 100;
  let verletzteWeiche = 0;

  for (const regel of annahmeRegeln) {
    const erg = pruefeAnnahmeRegel(basisBody, regel.bedingung);
    const schwere = String(regel.schwere ?? 'info');
    const gewichtung =
      typeof regel.gewichtung === 'number' &&
      Number.isFinite(regel.gewichtung) &&
      regel.gewichtung > 0
        ? regel.gewichtung
        : 1;
    const begruendung =
      erg.status === 'verletzt'
        ? `Annahme-Kriterium »${regel.kriterium}« nicht erfüllt (${schwere.toUpperCase()}${
            regel.stand ? `, Stand ${regel.stand}` : ''
          }).`
        : erg.status === 'unbekannt'
          ? `Annahme-Kriterium »${regel.kriterium}« mangels Daten/lesbarer Bedingung nicht bewertbar.`
          : `Annahme-Kriterium »${regel.kriterium}« erfüllt.`;
    trefferliste.push({
      kriterium: regel.kriterium,
      status: erg.status,
      schwere,
      belege: erg.belege,
      begruendung,
      quelle: regel.quelle,
      regelId: regel._id
    });
    if (erg.status !== 'verletzt') continue;
    score -= (MACHBARKEIT_MALUS[schwere] ?? 0) * gewichtung;
    if (schwere === 'ko') {
      koKriterien.push({
        kriterium: regel.kriterium,
        regelId: regel._id,
        schwere,
        begruendung,
        belege: erg.belege
      });
    } else if (schwere === 'muss' || schwere === 'soll') {
      verletzteWeiche += 1;
    }
  }

  const koGesperrt = koKriterien.length > 0;
  score = klemme(Math.round(score), 0, 100);
  if (koGesperrt) score = Math.min(score, KO_SCORE_DECKEL);

  const ampel =
    koGesperrt || opts?.regulatorikAmpel === 'rot'
      ? 'rot'
      : verletzteWeiche > 0 ||
          matrix.abdeckung.prozent < ABDECKUNG_GRUEN_SCHWELLE ||
          opts?.regulatorikAmpel === 'gelb' ||
          opts?.votumAmpel === 'gelb' ||
          opts?.votumAmpel === 'rot'
        ? 'gelb'
        : 'gruen';

  return {
    bankId: opts?.bankId,
    bankName: opts?.bankName,
    machbarkeitScore: score,
    ampel,
    koGesperrt,
    koKriterien,
    fehlendeDatenpunkte: matrix.fehlendeDatenpunkte,
    abdeckung: matrix.abdeckung,
    trefferliste,
    regelAnzahl: annahmeRegeln.length
  };
}
