// ─────────────────────────────────────────────────────────────────────────────
// Überleitung easyBiz → easyBaufi: Ertragslage des Unternehmens übernehmen.
//
// Martins Auftrag (verbatim): „bei selbständigen muss es eine überleitung an
// easybiz geben, bzw. easydocs, sodass von dort die Bilanzanalyse zunächst des
// Unternehmens durchgeführt werden kann um diese dann wieder zurück an easyBaufi
// zu geben".
//
// SENDER: src/moduleNativ/easybiz/TabErtragslage.jsx → fensterUebergabe()
//         (src/moduleNativ/easybiz/ertragslage.js:219-246) schreibt
//         window._bilanzErtrag.
// EMPFÄNGER: dieser Helfer, aufgerufen aus SelbstaendigenNettoBlock.jsx.
//
// DATENKONTRAKT window._bilanzErtrag (1:1 vom easyBiz-Team):
//   { firma, rechtsform?, gewinnVorjahr?, gewinnVorvorjahr?, gewinnLaufend?,
//     afaVorjahr?, afaVorvorjahr?, afaLaufend?, quelle, stand, ts }
//   Alle Beträge sind JAHRESWERTE in Euro. NICHT erfasste Beträge FEHLEN im
//   Objekt (sie sind nicht 0) — deshalb wird hier ausschließlich geschrieben,
//   was tatsächlich mitkommt. Verluste sind negativ und bleiben negativ.
//
// WARUM window statt Datenbank: identisches Muster wie die Firmenwert-Übergabe
// (window._beteiligungAsset → module/haushalte-beteiligte/FirmenBeteiligungen.jsx
// ausEasyBiz, Z. 102-153). Die Übergabe lebt nur im SELBEN SPA-Kontext; der
// Wechsel nach easyBiz muss deshalb über next/router im selben Tab laufen, nicht
// über window.open.
//
// REINE FUNKTIONEN, KEINE IMPORTE — scripts/bankLogikAssertions.mjs lädt die
// Datei direkt und prüft das Feld-Mapping ohne Browser.
// ─────────────────────────────────────────────────────────────────────────────

/** Die sechs Beträge des Kontrakts — Zielfelder heißen im Store gleich. */
export const ERTRAG_FELDER = [
  'gewinnVorjahr',
  'gewinnVorvorjahr',
  'gewinnLaufend',
  'afaVorjahr',
  'afaVorvorjahr',
  'afaLaufend'
];

export const EASYBIZ_ZIEL = '/pro/easybiz';

export const EASYBIZ_KEIN_ERTRAG =
  'Keine bereitgestellte Ertragslage gefunden — zuerst in easyBiz im Reiter „Ertragslage“ auf ' +
  '„An EasyBaufi übergeben“ klicken.';

export const EASYBIZ_HINWEIS =
  'easyBiz analysiert die Bilanz des Unternehmens (Ertragslage, Kennzahlen, Trend) und gibt ' +
  'Gewinne und Abschreibungen hierher zurück.';

/**
 * Übernimmt eine von easyBiz bereitgestellte Ertragslage in bilanzNetto.*.
 *
 * Schreibt NUR die im Übergabeobjekt vorhandenen Beträge (Leaf-Writes über
 * `setzeFeld`); fehlende Felder bleiben unangetastet und werden NICHT auf 0
 * gesetzt. Zusätzlich wird die Herkunft unter `quelleEasybiz` vermerkt und die
 * Übergabe aus dem Fensterobjekt entfernt, damit derselbe Stand nicht zweimal
 * einläuft.
 *
 * @param {object|null} fenster   window (oder ein Testobjekt mit _bilanzErtrag)
 * @param {(feld:string, wert:unknown)=>void} setzeFeld Leaf-Write in bilanzNetto
 * @returns {{ok:boolean, uebernommen:string[], uebersprungen:string[],
 *            herkunft:object|null, meldung:string}}
 */
export function uebernehmeBilanzErtrag(fenster, setzeFeld) {
  const nutzlast = fenster && typeof fenster === 'object' ? fenster._bilanzErtrag : null;
  const gueltig = !!nutzlast && typeof nutzlast === 'object' && !Array.isArray(nutzlast);

  if (!gueltig) {
    return {
      ok: false,
      uebernommen: [],
      uebersprungen: [],
      herkunft: null,
      meldung: EASYBIZ_KEIN_ERTRAG
    };
  }

  const uebernommen = [];
  const uebersprungen = [];
  ERTRAG_FELDER.forEach((feld) => {
    if (!Object.prototype.hasOwnProperty.call(nutzlast, feld)) return;
    const roh = nutzlast[feld];
    const n = roh === '' || roh === null || roh === undefined ? null : Number(roh);
    if (n === null || !Number.isFinite(n)) {
      uebersprungen.push(feld);

      return;
    }
    setzeFeld(feld, n);
    uebernommen.push(feld);
  });

  if (!uebernommen.length) {
    return {
      ok: false,
      uebernommen: [],
      uebersprungen,
      herkunft: null,
      meldung: EASYBIZ_KEIN_ERTRAG
    };
  }

  const herkunft = {
    firma: String(nutzlast.firma ?? '').trim(),
    quelle: String(nutzlast.quelle ?? '').trim(),
    stand: String(nutzlast.stand ?? '').trim(),
    ts: Number.isFinite(Number(nutzlast.ts)) ? Number(nutzlast.ts) : Date.now(),
    ...(String(nutzlast.rechtsform ?? '').trim()
      ? { rechtsform: String(nutzlast.rechtsform).trim() }
      : {})
  };
  setzeFeld('quelleEasybiz', herkunft);

  // Einmal übernommen, einmal verbraucht — sonst überschreibt ein späterer
  // Klick manuell korrigierte Werte mit demselben alten Stand.
  try {
    delete fenster._bilanzErtrag;
  } catch {
    // Nicht löschbares Fensterobjekt (Testdouble) — die Übernahme bleibt gültig.
  }

  const teile = [`✓ ${uebernommen.length} Wert${uebernommen.length === 1 ? '' : 'e'} aus easyBiz`];
  if (herkunft.firma) teile.push(herkunft.firma);
  if (herkunft.stand) teile.push(`Stand ${herkunft.stand}`);
  if (uebersprungen.length) teile.push(`${uebersprungen.length} unlesbar übersprungen`);

  return {
    ok: true,
    uebernommen,
    uebersprungen,
    herkunft,
    meldung: `${teile.join(' · ')} übernommen.`
  };
}

/** Lesbarer Chip-Text der Herkunft (leer, wenn nichts vermerkt ist). */
export function easybizHerkunftText(herkunft) {
  const h = herkunft && typeof herkunft === 'object' ? herkunft : null;
  if (!h) return '';
  const teile = [];
  if (h.firma) teile.push(h.firma);
  if (h.quelle) teile.push(h.quelle);
  const kopf = teile.length ? teile.join(' · ') : 'Übergabe ohne Firmenangabe';

  return `Ertragslage aus easyBiz: ${kopf}${h.stand ? ` · Stand ${h.stand}` : ''}`;
}

export default uebernehmeBilanzErtrag;
