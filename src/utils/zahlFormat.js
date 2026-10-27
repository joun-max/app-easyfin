/**
 * Deutsche Zahl-Formatierung für die Klassik-Formulare (Vorhaben-Tab).
 *
 * Anzeige und Speicherung sind bewusst getrennt:
 *  - ANZEIGE  = deutsch formatiert („365.000,00", „365.000,00 €")
 *  - GESPEICHERT bleibt immer eine reine ZAHL (365000)
 *
 * Das ist zwingend: financialNeedsCalculation()/getPrice() in
 * src/context/AuthContext.js lesen die Formik-Werte mit parseFloat().
 * parseFloat('365.000,00') ergibt 365 — ein formatierter String im Datenfeld
 * würde also sämtliche Summen und den EP2-Export zerschießen.
 *
 * parseDeZahl() folgt dem Muster von zahl() aus
 * src/server/opportunities/zinsAnalyse.js: Ist ein Komma vorhanden, gilt es als
 * Dezimaltrenner und Punkte sind Tausenderpunkte. Ohne Komma entscheidet die
 * Gruppierung: „365.000" sind Tausenderpunkte, „13030.5"/„4.2" ist ein
 * Dezimalpunkt (Nutzer tippen Zinssätze so).
 */

/** Reine Tausenderpunkt-Gruppen, z. B. „365.000" oder „1.234.567". */
const NUR_TAUSENDERGRUPPEN = /^-?\d{1,3}(\.\d{3})+$/;

/**
 * Tolerant in eine Zahl wandeln. Nicht deutbar/leer → '' (leeres Feld).
 *
 * @param {string|number|null|undefined} wert
 * @returns {number|''}
 */
export function parseDeZahl(wert) {
  if (wert === null || wert === undefined || wert === '') return '';
  if (typeof wert === 'number') return Number.isFinite(wert) ? wert : '';

  const text = String(wert).trim().replace(/\s/g, '').replace(/[€%]/g, '');
  if (text === '' || text === '-') return '';

  let normalisiert;
  if (text.includes(',')) {
    // „365.000,00" → „365000.00"
    normalisiert = text.replace(/\./g, '').replace(',', '.');
  } else if (NUR_TAUSENDERGRUPPEN.test(text)) {
    // „365.000" → „365000"
    normalisiert = text.replace(/\./g, '');
  } else {
    // „13030.5", „4.2", „365000" bleiben unverändert
    normalisiert = text;
  }

  const n = Number(normalisiert);

  return Number.isFinite(n) ? n : '';
}

/**
 * Zahl deutsch formatieren. Leer/nicht deutbar → '' (kein „0,00" erfinden).
 *
 * @param {string|number|null|undefined} wert
 * @param {number} [dezimalstellen=2]
 * @returns {string}
 */
export function formatDeZahl(wert, dezimalstellen = 2) {
  const n = parseDeZahl(wert);
  if (n === '') return '';

  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: dezimalstellen,
    maximumFractionDigits: dezimalstellen
  }).format(n);
}

/**
 * Betrag mit €-SUFFIX — deutsche Schreibweise ist „365.000,00 €", nie „€365.000,00".
 * Leere Werte werden zu „0,00 €", damit Kopf-/Fußsummen nie leer stehen.
 *
 * @param {string|number|null|undefined} wert
 * @param {number} [dezimalstellen=2]
 * @returns {string}
 */
export function euroDe(wert, dezimalstellen = 2) {
  const n = parseDeZahl(wert);

  return `${formatDeZahl(n === '' ? 0 : n, dezimalstellen)} €`;
}

/**
 * Prozentwert mit %-Suffix („3,50 %").
 *
 * @param {string|number|null|undefined} wert
 * @param {number} [dezimalstellen=2]
 * @returns {string}
 */
export function prozentDe(wert, dezimalstellen = 2) {
  const n = parseDeZahl(wert);

  return `${formatDeZahl(n === '' ? 0 : n, dezimalstellen)} %`;
}

/**
 * Roh-Text für den Fokus-Zustand eines Eingabefeldes: die pure Zahl ohne
 * Tausenderpunkte, damit der Nutzer normal weitertippen kann.
 *
 * @param {string|number|null|undefined} wert
 * @returns {string}
 */
export function rohZahlText(wert) {
  const n = parseDeZahl(wert);

  return n === '' ? '' : String(n);
}
