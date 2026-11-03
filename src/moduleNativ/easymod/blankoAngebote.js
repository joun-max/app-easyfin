// ─────────────────────────────────────────────────────────────────────────────
// EasyMod → Pro-Angebotsliste: Blankodarlehen als GERECHNETE Angebotszeilen.
//
// Auftrag Martin 06.08.2026: „das Blankodarlehensangebot soll direkt hier in
// dieser Form erscheinen. nicht verlinken auf den Blankorechner." — und auf die
// Rückfrage nach der Laufzeit: „alle tarife einzeln anbieten, also in der
// Angebotsübersicht alle angebote anzeigen".
//
// Vorher stand in der Pro-Liste EINE Zeile „EasyFin Blankodarlehen" ohne jede
// Zahl (angeboteLogik.js: sollZins/rateMonatlich = null, dazu der Knopf
// „Blanko-Rechner", der wegnavigierte). Jetzt liefert jeder gepflegte
// Direkttarif seine eigene Zeile mit Soll-/Effektivzins, Rate und Summe —
// dieselben Spalten, die auch die EP2-Zeilen füllen.
//
// GERECHNET WIRD NICHT HIER: die Annuität kommt unverändert aus
// computeDirectOffer() des port-treuen Rechenkerns. Diese Datei ist nur die
// Übersetzung Tarif → Tabellenzeile.
//
// LAUFZEIT: Die Pro-Liste kennt keine Wunschlaufzeit des Falls. Sie gibt
// STANDARD_LAUFZEIT_MONATE hinein; computeDirectOffer klemmt den Wert selbst auf
// min-/maxDirectTerm des jeweiligen Tarifs (rechenkern.js Z. 356–359). Jeder
// Tarif rechnet damit in SEINEM zulässigen Rahmen, und die Zeile weist die
// tatsächlich gerechnete Laufzeit aus.
//
// BELEIHUNGSAUSLAUF BLEIBT LEER: Ein Blankodarlehen läuft ohne Grundschuld —
// die Spalte hat hier fachlich keinen Wert. Sie mit 0 zu füllen wäre eine
// Falschaussage, kein fehlender Wert.
// ─────────────────────────────────────────────────────────────────────────────
import { computeDirectOffer } from './rechenkern';

/**
 * Laufzeit, mit der die Pro-Liste anfragt (EasyMod-Default aus WIDGET_DEFAULTS).
 * Liegt innerhalb von min-/maxDirectTerm jedes ausgelieferten Tarifs.
 */
export const STANDARD_LAUFZEIT_MONATE = 120;

/**
 * Taugt der Tarif für eine gerechnete Angebotszeile?
 *
 * Ein Direkttarif OHNE gepflegten Sollzins (blankoNominalRate 0) würde eine
 * 0-%-Kondition in die Angebotsliste schreiben — das sähe aus wie ein
 * Traumangebot und wäre schlicht ein ungepflegter Datensatz. Solche Tarife
 * fallen deshalb raus, statt mit Nullen zu erscheinen.
 */
export function tarifIstRechenbar(tarif, darlehensSumme = 0) {
  if (!tarif || tarif.productType !== 'direct') return false;
  if (!(Number(tarif.blankoNominalRate) > 0)) return false;

  const betrag = Number(darlehensSumme) || 0;
  if (betrag <= 0) return false;

  const min = Number(tarif.minAmount) || 0;
  const max = Number(tarif.maxAmount) || 0;
  if (min > 0 && betrag < min) return false;
  if (max > 0 && betrag > max) return false;

  // Ein Blankodarlehen ohne Grundschuld ist zusätzlich durch die
  // Blanko-Obergrenze des Instituts gedeckelt (maxBlankoAmount). 0 heißt
  // „nicht gepflegt" und wird nicht als Ausschluss gelesen.
  const maxBlanko = Number(tarif.maxBlankoAmount) || 0;
  if (maxBlanko > 0 && betrag > maxBlanko) return false;

  return true;
}

/**
 * Ein Direkttarif → eine Zeile der Pro-Angebotstabelle.
 *
 * Feldnamen folgen exakt der EP2-Zeilenform (siehe Kopf von angeboteLogik.js),
 * damit EINE Tabelle beide Quellen zeigen und über dieselben Spalten sortieren
 * kann.
 *
 * @param {object} tarif        normalisierter EasyMod-Tarif
 * @param {object} p
 * @param {number} p.darlehensSumme  benötigter Darlehensbetrag (EUR)
 * @param {number} [p.termMonths]    gewünschte Laufzeit in Monaten
 * @param {string} [p.startMonth]    'YYYY-MM'; leer → laufender Monat
 * @returns {object|null} null, wenn der Tarif nicht rechenbar ist
 */
export function blankoZeile(tarif, { darlehensSumme, termMonths, startMonth = '' } = {}) {
  if (!tarifIstRechenbar(tarif, darlehensSumme)) return null;

  const angebot = computeDirectOffer(tarif, {
    amount: Number(darlehensSumme) || 0,
    termMonths: Number(termMonths) || STANDARD_LAUFZEIT_MONATE,
    startMonth
  });

  const anbieter = String(tarif.provider || 'EasyFin Blankodarlehen');

  return {
    // Der Tarif-Id-Anteil hält den React-Key über Re-Renders stabil, auch wenn
    // sich die Sortierung ändert.
    zeilenKey: `easyfin-blanko-${tarif.id ?? anbieter}`,
    quelle: 'easyfin',
    weg: 'blanko',
    wegLabel: 'EasyFin Blankodarlehen (ohne Grundschuld)',

    produktAnbieter: { name: anbieter },
    anbieterName: anbieter,
    produktName: String(tarif.product || 'Blankodarlehen'),
    tarifCode: String(tarif.tariffCode || ''),

    sollZins: Number(tarif.blankoNominalRate) || null,
    // Ohne gepflegten Effektivzins bleibt das Feld leer statt auf den Sollzins
    // auszuweichen — Effektiv- und Sollzins sind nicht dasselbe.
    effektivZins: Number(tarif.blankoEffectiveRate) || null,
    rateMonatlich: angebot.monthlyPayment,
    darlehensSumme: Number(darlehensSumme) || null,

    // Kein Grundpfandrecht → kein Beleihungsauslauf. Bewusst leer.
    beleihungsAuslauf: null,
    // Der Direktweg hat keine EP2-Annahmefrist.
    annahmeFrist: '',

    // Zusatzangaben für die Detailzeile — sie stehen in keiner Sortierspalte.
    laufzeitMonate: angebot.termMonths,
    gesamtKosten: angebot.totalCost,
    auszahlung: angebot.auszahlung,
    gesparteSicherungskosten: angebot.gesparteSicherungskosten,
    sondertilgung: String(tarif.blankoSpecialRepayment || ''),
    demo: tarif.demo === 'true' || tarif.demo === true,

    hinweis: `Blankodarlehen ohne Grundschuld · ${angebot.termMonths} Monate Laufzeit · gerechnet aus dem EasyMod-Tarif.`
  };
}

/**
 * Alle rechenbaren Direkttarife als Angebotszeilen — je Tarif eine Zeile.
 *
 * Sortiert wird NICHT hier: das erledigt sortiereAngebote() in der Pro-Liste
 * über dieselben Spalten wie für die EP2-Zeilen.
 *
 * @param {object[]} tarife  normalisierte EasyMod-Tarife (ladeTarife())
 * @param {object} optionen  wie blankoZeile()
 * @returns {object[]}
 */
export function blankoAngebotsZeilen(tarife, optionen = {}) {
  return (Array.isArray(tarife) ? tarife : []).map((t) => blankoZeile(t, optionen)).filter(Boolean);
}
