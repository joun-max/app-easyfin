// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — reine Rechen- und Formatierhilfen (keine React-Abhängigkeit).
//
// Portiert aus easyhypo-cowork/public/easybiz-modul.html (calcFirmenwert,
// Summenzeile Bankenspiegel) und pages/easybiz.jsx (relTime).
// ─────────────────────────────────────────────────────────────────────────────

/** Relativzeit der Fallliste: heute · vor 1 Tag · vor N Tagen · Datum. */
export function rel(iso) {
  if (!iso) return '—';
  const d = (Date.now() - new Date(iso).getTime()) / 86400000;
  if (d < 1) return 'heute';
  if (d < 2) return 'vor 1 Tag';
  if (d < 30) return `vor ${Math.floor(d)} Tagen`;

  return new Date(iso).toLocaleDateString('de-DE');
}

/** Betrag wie im Original: ganze Euro, deutsche Tausenderpunkte, Suffix ' €'. */
export function eur(v) {
  const n = Number(v) || 0;

  return `${n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} €`;
}

/** Betrag ohne Suffix (Summenzeile, Toast). */
export function zahlDe(v) {
  const n = Number(v) || 0;

  return n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/** Datum kurz (de-DE, 2-stellig) — Textbaustein und Druckkopf. */
export function datumDe(d) {
  return (d ? new Date(d) : new Date()).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/** Zeitpunkt lang (Registerkarte „abgefragt …"). */
export function zeitpunktDe(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('de-DE');
  } catch {
    return String(iso);
  }
}

/**
 * Deutsche Betragseingabe („120.000,00") → Zahl. Wird für die Summenzeile des
 * Bankenspiegels gebraucht, der die Beträge als Text führt.
 */
export function zahlAusDe(text) {
  const roh = String(text ?? '').trim();
  if (!roh) return 0;
  const n = Number(
    roh
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/[^0-9.-]/g, '')
  );

  return Number.isFinite(n) ? n : 0;
}

/**
 * Nettodarlehen aus dem §34i-Feld. Wörtlich wie im Original: alles außer Ziffern
 * fällt weg — Tausenderpunkte verschwinden dadurch ersatzlos („50.000" → 50000).
 */
export function betragAusLcFeld(text) {
  return parseFloat(String(text ?? '0').replace(/[^0-9]/g, '')) || 0;
}

/**
 * Unternehmenswert nach der gewählten Methode.
 * Reihenfolge der Methoden identisch zum Original (selectBewMethod-Index):
 *   0 EBITDA-Multiplikator · 1 Ertragswert · 2 Substanzwert · 3 DCF · 4 Marktwert
 *
 * @param {number} methodeIdx
 * @param {object} e Eingaben (ebitda, mult, debt, ertrag, kapzins, aktiva,
 *                  passiva, fcf, wachs, diskont, markt)
 * @returns {number} Gesamtwert (nie negativ bei 0/2, 0 wenn nicht berechenbar)
 */
export function firmenwert(methodeIdx, e) {
  const n = (k) => parseFloat(e?.[k]) || 0;

  if (methodeIdx === 0) return Math.max(0, n('ebitda') * n('mult') - n('debt'));
  if (methodeIdx === 1) {
    const k = n('kapzins') / 100;

    return k > 0 ? n('ertrag') / k : 0;
  }
  if (methodeIdx === 2) return Math.max(0, n('aktiva') - n('passiva'));
  if (methodeIdx === 3) {
    const w = n('wachs') / 100;
    const d = n('diskont') / 100;
    const f = n('fcf');

    return d > w && f > 0 ? (f * (1 + w)) / (d - w) : 0;
  }
  if (methodeIdx === 4) return n('markt');

  return 0;
}

/**
 * Anteilswerte je Gesellschafter + Summe der als Vermögen markierten Anteile.
 * @param {number} gesamt Unternehmenswert
 * @param {Array<{anteil:number|string, alsVermoegen:boolean}>} zeilen
 */
export function anteilsWerte(gesamt, zeilen) {
  const liste = (zeilen ?? []).map((z) => {
    const pct = parseFloat(z?.anteil) || 0;

    return { ...z, prozent: pct, wert: (gesamt * pct) / 100 };
  });
  const vermoegen = liste.reduce((s, z) => s + (z.alsVermoegen ? z.wert : 0), 0);

  return { zeilen: liste, vermoegen };
}

/** Summenzeile des Bankenspiegels (Ursprungsbetrag · Restbetrag · Rate). */
export function bankenspiegelSumme(zeilen) {
  return (zeilen ?? []).reduce(
    (s, z) => ({
      ursprung: s.ursprung + zahlAusDe(z.ursprung),
      rest: s.rest + zahlAusDe(z.rest),
      rate: s.rate + zahlAusDe(z.rate)
    }),
    { ursprung: 0, rest: 0, rate: 0 }
  );
}

/** Summe mit zwei Nachkommastellen wie im Original („385.000,00"). */
export function summeDe(v) {
  return (Number(v) || 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
