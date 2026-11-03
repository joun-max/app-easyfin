// ─────────────────────────────────────────────────────────────────────────────
// Sprung in die Unterlagenakte — Nativ-Port von openEasyDocs
// (easybaufi-workflow.html 8547–8554).
//
// Ergänzung gegenüber Original UND gegenüber dem heutigen Suite-Kebab-Link:
// der Vorschlagskontext (Fall, Bank, Angebot) wird als Query mitgegeben, damit
// EasyDocs weiß, zu welchem Finanzierungsvorschlag die Unterlagen gehören.
// ─────────────────────────────────────────────────────────────────────────────

export function easyDocsUrl({ caseId, bank, angebotId } = {}) {
  const p = new URLSearchParams({ from: 'easybaufi' });
  if (bank) p.set('bank', String(bank));
  if (angebotId) p.set('angebot', String(angebotId));
  const basis = caseId ? `/easydocs/${encodeURIComponent(caseId)}` : '/easydocs';
  return `${basis}?${p.toString()}`;
}

/**
 * Navigiert in die Unterlagenakte. Im Embed (iframe) wird die Shell navigiert,
 * sonst das eigene Fenster.
 * @returns {boolean} false, wenn die Navigation blockiert wurde
 */
export function openEasyDocs(kontext = {}) {
  const url = easyDocsUrl(kontext);
  try {
    if (window.parent && window.parent !== window) {
      window.parent.location = url;
      return true;
    }
    window.location.assign(url);
    return true;
  } catch {
    return false;
  }
}
