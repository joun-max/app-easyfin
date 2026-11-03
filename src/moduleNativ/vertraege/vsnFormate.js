/**
 * ── VSN-Format-Matching je Versicherungsgesellschaft (1:1-Port) ──────────────
 *
 * PORT von easyhypo-cowork/lib/vsnFormate.ts (100 Z.) — nur Typen
 * entfernt, Regeln/Muster/Beispiele unveraendert. Aufrufer in der Suite:
 * src/moduleNativ/vertraege/VertragFormular.jsx und VertragDetail.jsx
 * (onBlur-Normalisierung des Feldes „Vertrags-/VS-Nummer").
 */

/* Basis-Normalisierung für alle Gesellschaften. */
function normalisieren(roh) {
  return (roh ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

const REGELN = [
  {
    gesellschaft: 'allianz',
    muster: /^AS-\d{9,10}$/,
    beispiel: 'AS-123456789',
    // "as 123456789" / "123456789" → AS-123456789
    formatieren: (v) => (/^\d{9,10}$/.test(v) ? `AS-${v}` : v.replace(/^AS-?(\d{9,10})$/, 'AS-$1'))
  },
  { gesellschaft: 'huk', muster: /^\d{2}-?\d{6,10}(-?[A-Z]\d?)?$/, beispiel: '30-123456789' },
  { gesellschaft: 'axa', muster: /^[A-Z]{0,3}\d{7,12}$/, beispiel: 'ABC1234567' },
  { gesellschaft: 'r+v', muster: /^\d{8,13}$/, beispiel: '401234567890' },
  { gesellschaft: 'kravag', muster: /^\d{8,13}$/, beispiel: '401234567890' },
  { gesellschaft: 'ergo', muster: /^[A-Z]{0,2}-?\d{7,11}$/, beispiel: 'HV123456789' },
  { gesellschaft: 'zurich', muster: /^\d{7,11}$/, beispiel: '901234567' },
  { gesellschaft: 'debeka', muster: /^[A-Z]?\d{8,10}(-?\d{1,2})?$/, beispiel: '123456789-1' },
  { gesellschaft: 'gothaer', muster: /^\d{2}\.?\d{3}\.?\d{6,9}$/, beispiel: '17.123.456789' },
  { gesellschaft: 'vhv', muster: /^[A-Z]{0,2}\d{8,12}$/, beispiel: 'VP123456789' },
  { gesellschaft: 'arag', muster: /^\d{8,12}$/, beispiel: '1234567890' },
  { gesellschaft: 'barmenia', muster: /^\d{7,10}$/, beispiel: '12345678' },
  { gesellschaft: 'hansemerkur', muster: /^\d{8,12}$/, beispiel: '123456789' },
  { gesellschaft: 'signal iduna', muster: /^\d{7,12}$/, beispiel: '5123456789' },
  { gesellschaft: 'württembergische', muster: /^[A-Z]?\d{8,11}$/, beispiel: 'V123456789' },
  { gesellschaft: 'lvm', muster: /^\d{3}-?\d{6,9}$/, beispiel: '123-4567890' },
  { gesellschaft: 'devk', muster: /^\d{8,12}$/, beispiel: '123456789' },
  { gesellschaft: 'continentale', muster: /^\d{7,10}$/, beispiel: '12345678' },
  { gesellschaft: 'baloise', muster: /^\d{2}\/?\d{4}\/?\d{5,8}$/, beispiel: '40/1234/56789' },
  { gesellschaft: 'die bayerische', muster: /^\d{7,10}$/, beispiel: '12345678' },
  { gesellschaft: 'nürnberger', muster: /^\d{8,12}$/, beispiel: '123456789' },
  { gesellschaft: 'hdi', muster: /^\d{2}-?\d{7,10}$/, beispiel: '50-12345678' },
  { gesellschaft: 'hiscox', muster: /^[A-Z]{2,4}\d{6,10}$/, beispiel: 'HSXK1234567' },
  { gesellschaft: 'haftpflichtkasse', muster: /^\d{6,10}$/, beispiel: '1234567' },
  { gesellschaft: 'interrisk', muster: /^[A-Z]{0,2}\d{7,10}$/, beispiel: '90123456' },
  { gesellschaft: 'uelzener', muster: /^\d{6,10}$/, beispiel: '1234567' },
  { gesellschaft: 'agila', muster: /^\d{6,10}$/, beispiel: '1234567' }
];

export function findeVsnRegel(gesellschaft) {
  const g = (gesellschaft ?? '').toLowerCase();
  if (!g) return undefined;
  return REGELN.find((r) => g.includes(r.gesellschaft));
}

/**
 * VSN prüfen + automatisch an die Schreibweise der Gesellschaft anpassen.
 * status: 'ok' = passt zum üblichen Muster · 'hinweis' = weicht ab (weich)
 * · 'neutral' = keine Regel für die Gesellschaft hinterlegt.
 */
export function pruefeVsn(gesellschaft, roh) {
  let vsn = normalisieren(roh ?? '');
  if (!vsn) return { status: 'neutral', normalisiert: '' };
  const regel = findeVsnRegel(gesellschaft);
  if (!regel) return { status: 'neutral', normalisiert: vsn };
  if (regel.formatieren) vsn = regel.formatieren(vsn);
  if (regel.muster.test(vsn)) {
    return { status: 'ok', normalisiert: vsn, beispiel: regel.beispiel };
  }
  return {
    status: 'hinweis',
    normalisiert: vsn,
    beispiel: regel.beispiel,
    hinweis: `Weicht vom üblichen Format ab (üblich z. B. ${regel.beispiel}) — bitte prüfen.`
  };
}
