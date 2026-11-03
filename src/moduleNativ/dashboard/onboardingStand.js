// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Einrichtungsstand des Partners — Adapter auf die
// Vermittlerprofil-Vollständigkeit.
//
// Martins Ansage vom 06.08.26 (verbatim): das Onboarding „muss nun gematcht
// werden mit dem neuen partnerverwaltungs upgegradeter variante".
//
// Die frühere Fassung dieser Datei prüfte die ALTEN partnerOnboarding-Felder
// (firstName/licenceNo34c/…) mit selbst geratenen Schritt-Zuordnungen. Das ist
// ersatzlos raus: Partner und Vermittler sind seit 06.08. EIN Datensatz, und
// die upgegradete Partnerverwaltung rechnet die Vollständigkeit bereits —
// gesamtVollstaendigkeit() in src/moduleNativ/vermittler/vollstaendigkeit.js
// führt Stammdaten UND Compliance (Pflichtnachweise, Weiterbildung) in EINEM
// Bruch. Eine zweite Rechnung hier wäre eine Abweichungsquelle: zwei Prozente
// für denselben Menschen, je nachdem, wo man hinschaut.
//
// Diese Datei NORMALISIERT deshalb nur noch die fertige Kennzahl für den
// Dashboard-Streifen. Quelle im Client:
//   GET /api/vermittler/profil            (ohne userId = eigener Datensatz)
//   → { profil, uebersicht: { vollstaendigkeit: { prozent, erfuellt, gesamt,
//       offen[] } } }
//
// REINE FUNKTION, KEIN I/O — der Abruf liegt beim Aufrufer (KachelBrett.jsx).
// ─────────────────────────────────────────────────────────────────────────────

/** Zahl aus beliebigem Wert; 0 statt NaN. */
function zahl(wert) {
  const n = Number(wert);

  return Number.isFinite(n) ? n : 0;
}

/**
 * Kennzahl der Partnerverwaltung in die Streifen-Form bringen.
 *
 * `vollstaendig` verlangt `gesamt > 0`: ein Profil, zu dem noch gar keine
 * Prüfungen gerechnet wurden (frisch angelegter Mandant, Cache leer), gilt
 * NICHT als fertig — sonst stünde das Minigame vor dem ersten Pflichtfeld da.
 *
 * @param {object|null} vollstaendigkeit  uebersicht.vollstaendigkeit aus
 *        GET /api/vermittler/profil — { prozent, erfuellt, gesamt, offen[] }
 * @returns {{prozent:number, erledigt:number, gesamt:number,
 *            offen:Array<string>, vollstaendig:boolean}|null}
 *          null, wenn keine Kennzahl vorliegt (Streifen bleibt dann weg —
 *          ein erfundener Fortschrittsbalken wäre schlimmer als keiner).
 */
export function einrichtungsStand(vollstaendigkeit) {
  if (!vollstaendigkeit || typeof vollstaendigkeit !== 'object') return null;

  const erledigt = zahl(vollstaendigkeit.erfuellt);
  // FELD-FALLE der Route (profil.js): `gesamt` trägt dort den PROZENTWERT,
  // die Stückzahl heißt `gesamtAnzahl`. Der alte Zugriff auf `gesamt` erzeugte
  // „2 von 12 Punkten" bei 15 offenen (12 war der Prozentwert) und einen
  // Regler, der konstant ~17 % zeigte. Rückfall: erledigt + offene Punkte.
  const gesamtAnzahl = zahl(vollstaendigkeit.gesamtAnzahl);
  // null/undefined VOR dem String-Cast aussortieren — String(null) wäre der
  // Text "null" und stünde als offener Punkt im Streifen.
  const offen = Array.isArray(vollstaendigkeit.offen)
    ? vollstaendigkeit.offen
        .map((o) => (o === null || o === undefined ? '' : String(o).trim()))
        .filter(Boolean)
    : [];

  // Strukturierte Sprungziele ({key, label, bereich}) der geführten Einrichtung —
  // liefert die Route seit 20.08.2026; ältere Antworten haben sie nicht.
  const offenPunkte = Array.isArray(vollstaendigkeit.offenPunkte)
    ? vollstaendigkeit.offenPunkte.filter((p) => p && p.key && p.label && p.bereich)
    : [];

  // Rangfolge: explizite Stückzahl (`gesamtAnzahl`, liefert die Route immer) →
  // Altfeld `gesamt`, aber nur wenn es als Stückzahl PLAUSIBEL ist (mindestens
  // erledigt + offene Punkte — der Prozentwert 12 bei 2 erledigt/15 offen
  // fällt genau daran durch) → sonst die Konsistenzsumme selbst.
  const altGesamt = zahl(vollstaendigkeit.gesamt);
  const summe = erledigt + offen.length;
  const gesamt =
    gesamtAnzahl > 0 ? gesamtAnzahl : altGesamt >= summe && altGesamt > 0 ? altGesamt : summe;

  // Prozent aus dem Bruch nachrechnen statt blind zu übernehmen: die Route
  // liefert beides, aber ein Cache-Satz kann älter sein als erfuellt/gesamt.
  const prozent = gesamt > 0 ? Math.round((erledigt / gesamt) * 100) : 0;

  return {
    prozent,
    erledigt,
    gesamt,
    offen,
    offenPunkte,
    vollstaendig: gesamt > 0 && offen.length === 0 && erledigt >= gesamt
  };
}

/**
 * Wie viele offene Punkte der Streifen nennt, bevor er zusammenfasst —
 * die Compliance-Liste kann lang werden, der Streifen ist eine Zeile.
 */
export const OFFEN_ANZEIGE_MAX = 3;

/** Offene Punkte als kurze Anzeige: „A, B, C und 4 weitere". */
export function offenKurz(offen, max = OFFEN_ANZEIGE_MAX) {
  const liste = Array.isArray(offen) ? offen : [];
  if (!liste.length) return '';
  const kopf = liste.slice(0, max).join(', ');
  const rest = liste.length - max;

  return rest > 0 ? `${kopf} und ${rest} weitere` : kopf;
}
