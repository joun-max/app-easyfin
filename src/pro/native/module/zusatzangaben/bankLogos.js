// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben · Logoauflösung der Produktanbieter
//
// Zwei Quellen, in dieser Reihenfolge:
//
//  1. EUROPACE-PLAKETTE (präzise)
//     https://www.europace2.de/produktanbieter-logos/logo/<PRODUKTANBIETER_ID>.svg
//     Diese URL liefert jedes Angebot selbst mit (src/data/offer.js Z. 24/78/
//     119/178, Feld produktAnbieter…href). Sie ist damit die einzige belegte
//     Logoquelle mit exakter Anbieter-Identität.
//
//  2. /api/bibi/banken/logo?name=<Bank>  (Fallback)
//     Domain → Google-Favicon, sonst deterministischer Initialen-SVG
//     (pages/api/bibi/banken/logo.js). Nie ein Fehlbild, aber eben auch nur ein
//     Favicon.
//
// ── WARUM NUR VIER PLAKETTEN FEST VERDRAHTET SIND ───────────────────────────
// Belegt sind ausschließlich die IDs, die tatsächlich in einer Angebotsliste
// standen: NEUE_LEBEN, SPK_DIEBURG, LBS_HESSEN_THUERINGEN, ALLIANZ. Alles
// andere wäre geraten — eine falsche Plakette lädt entweder ein fremdes
// Banklogo oder gar nichts. Die restlichen IDs kommen über den dynamischen
// Katalog aus Bibi nach, sobald der Konditionslauf sie aus
// /loan-applications/:id/offers geerntet hat (produktAnbieter.produktAnbieterId).
// ─────────────────────────────────────────────────────────────────────────────

/** Aus Angeboten belegte Europace-Plaketten (src/data/offer.js). */
export const PLAKETTEN_BELEGT = new Set([
  'NEUE_LEBEN',
  'SPK_DIEBURG',
  'LBS_HESSEN_THUERINGEN',
  'ALLIANZ'
]);

export const EUROPACE_LOGO_BASIS = 'https://www.europace2.de/produktanbieter-logos/logo';

/** Fallback-Endpunkt (kein Auth nötig, wird aus <img src> gerufen). */
export function bibiLogoUrl(name) {
  return `/api/bibi/banken/logo?name=${encodeURIComponent(String(name ?? ''))}`;
}

/**
 * Logo-URL einer Bank.
 *
 * @param {{name:string, plakette?:string, plaketteBelegt?:boolean}} bank
 * @returns {{ url:string, quelle:'europace'|'bibi' }}
 */
export function logoUrl(bank) {
  const plakette = String(bank?.plakette ?? '').trim();
  // Dynamische Einträge aus Bibi dürfen ihre Plakette mitbringen und als belegt
  // markieren — sie stammt dann aus einer echten Angebotsliste.
  const belegt = bank?.plaketteBelegt === true || PLAKETTEN_BELEGT.has(plakette);

  if (plakette && belegt) {
    return { url: `${EUROPACE_LOGO_BASIS}/${plakette}.svg`, quelle: 'europace' };
  }

  return { url: bibiLogoUrl(bank?.name), quelle: 'bibi' };
}

/** onError-Handler: Europace-SVG weg → Bibi-Fallback, danach aufgeben. */
export function logoFehler(name) {
  return (ereignis) => {
    const bild = ereignis?.currentTarget;
    if (!bild || bild.dataset.fallback === '1') return;
    bild.dataset.fallback = '1';
    bild.src = bibiLogoUrl(name);
  };
}
