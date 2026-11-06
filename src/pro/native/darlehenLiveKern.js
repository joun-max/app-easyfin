// ─────────────────────────────────────────────────────────────────────────────
// Live-Kennzahlen einer Darlehenszeile — RECHENKERN OHNE UI.
//
// HERKUNFT: 1:1 aus module/bilanz-vollausbau/DarlehenEditor.jsx herausgezogen
// (30.08.2026). Grund: dieselbe Rechnung wird jetzt auch SERVERSEITIG gebraucht
// — die Objektbestandsübersicht der Kundenakte zeigt die Detailkredit-/
// Sicherheitenansicht je Objekt (api/vertraege/objekt-sicherheiten.js), und ein
// API-Handler darf keine React/MUI-Datei importieren.
//
// KEINE LOGIKÄNDERUNG: Der Funktionsrumpf ist unverändert; DarlehenEditor
// importiert `darlehenLive` von hier und re-exportiert es, damit alle
// bestehenden Importe (`import { Feld, darlehenLive } from './DarlehenEditor'`)
// weiter funktionieren.
// ─────────────────────────────────────────────────────────────────────────────
import { istGefuellt } from './feldWerkzeuge';
import {
  addMonths,
  analysiereDarlehen,
  baueTilgungsplan,
  calcRS,
  effektiveRate,
  heuteIso,
  leiteBindStart,
  monateZwischenRestschulden,
  monthsBetween,
  summeDiffBis
} from './proAnalyseRechnen';

// ── Live-Kennzahlen einer Darlehenszeile ────────────────────────────────────
// Basis ist analysiereDarlehen(); ergänzt werden nur die Original-Felder, die
// dort (noch) nicht enthalten sind: manuell überschriebenes m_past, Restschuld-
// Quelle (Import/manuell/berechnet) und die Restschuld zum Ablösetermin
// (calcRS ab dem abgeglichenen Stand — Annuität ist verkettbar).
export function darlehenLive(d) {
  const a = analysiereDarlehen(d);
  const D = Number(d?.darlehensbetrag) || 0;
  const rYear = (Number(d?.sollzins) || 0) / 100;
  // Effektive Rate: erfasst > aus Start-Tilgung > Annuität über die Laufzeit.
  const R = effektiveRate(d) || (a.ok ? a.rateBerechnet : 0);
  const heute = heuteIso();

  // Zinsbindungsbeginn: erfasst oder hergeleitet (Restschuld-Rückrechnung >
  // Bindungsende − Dauer > Erwerbsjahr) — damit rechnen m_past, Restschuld
  // und Ertragskalkulation IMMER live, auch ohne bestätigten Beginn.
  const bs = a.ok ? { datum: a.bindStart, weg: a.bindStartWeg } : leiteBindStart(d);
  const bindStart = bs.datum || '';

  // Bindungsdauer monatsgenau aus Beginn + „Zinsbindung bis", sonst Jahre × 12.
  const bMonateJahre = Math.round((Number(d?.zinsbindungJahre) || 0) * 12);
  const bMonate = bindStart && d?.bindEnd ? monthsBetween(bindStart, d.bindEnd) : bMonateJahre;
  const nMonate = Math.round((Number(d?.laufzeitJahre) || 0) * 12);

  const mPastAuto = bindStart ? monthsBetween(bindStart, heute) : 0;
  const mPastManuell = !!d?.monatePastManuell && istGefuellt(d?.monatePast);
  const mPast = mPastManuell ? Number(d.monatePast) || 0 : mPastAuto;

  const rsTheoretisch = Math.round(calcRS(D, rYear, R, mPast) * 100) / 100;
  // Rückwärtskompatibel: ein bereits erfasstes restschuldAktuell gilt als
  // manueller Wert, auch ohne das neue Flag (Altbestand der schmalen Liste).
  const rsManuell = istGefuellt(d?.restschuldAktuell);
  const rsImportiert = !rsManuell && d?.restschuldImportiert != null;
  const rsAktuell = rsManuell
    ? Number(d.restschuldAktuell) || 0
    : rsImportiert
      ? Number(d.restschuldImportiert) || 0
      : rsTheoretisch;
  const quelle = rsManuell ? 'manuell' : rsImportiert ? 'importiert' : 'berechnet';

  // Aktueller Tilgungssatz auf die aktuelle Restschuld (Definition TIP.takt) —
  // mit der hier maßgeblichen Restschuld inkl. EP2-Import.
  const tilgungssatzAktuell =
    rsAktuell > 0 && R > 0
      ? Math.round(((R - (rYear / 12) * rsAktuell) / rsAktuell) * 12 * 100 * 1000) / 1000
      : a.ok
        ? a.tilgungssatzAktuell
        : null;

  // Ablösemonat: erfasst führend; fehlt er, wird er aus der erfassten
  // „Restschuld zum Ablösetermin" (EP2-Feld residualDebt.forTheReplacementDate,
  // Pro-Feld restschuldAbloese) rückgerechnet. Die erfasste Ablöse-Restschuld
  // schlägt dann auch die Rechnung (Regel wie zinsAnalyse.js).
  const mABerfasst = Number(d?.monateAbloese) || 0;
  const rsABerfasst = Number(d?.restschuldAbloese) || 0;
  const nBisAbloese =
    !mABerfasst && rsABerfasst > 0 && rsAktuell > 0
      ? monateZwischenRestschulden(rsAktuell, rsABerfasst, rYear, R)
      : null;
  const mAB = mABerfasst || (nBisAbloese != null ? mPast + nBisAbloese : 0);
  const restschuldAbloese =
    !mABerfasst && rsABerfasst > 0
      ? rsABerfasst
      : Math.round(calcRS(rsAktuell, rYear, R, Math.max(0, mAB - mPast)) * 100) / 100;
  const restschuldAbloeseQuelle = !mABerfasst && rsABerfasst > 0 ? 'erfasst' : 'berechnet';

  // Laufzeitende (live): ab HEUTE mit der maßgeblichen Restschuld bis 0
  // getilgt — Sondertilgungen (erfasste Restschuld < Verlauf) verschieben es
  // nach vorn. null-Fall: Rate deckt den Zins nicht → Vertragswert.
  const nRestRoh = rsAktuell > 0 ? monateZwischenRestschulden(rsAktuell, 0, rYear, R) : 0;
  const nRest = nRestRoh != null && nRestRoh <= 1200 ? nRestRoh : null;
  const monateLaufzeitLive = nRest != null ? mPast + nRest : nMonate;
  const laufzeitendeLive = nRest != null ? addMonths(heute, nRest) : d?.laufzeitende || '';

  // ── Referenzzins (Original Z. 9084–9097) ──────────────────────────────────
  // Präzedenz manuell > Import > erfasster Wert. Der Altbestand (Demo-Fälle mit
  // referenzzins: 2.4 ohne Flag) gilt wie im Original als „manuell".
  const refManuell = !!d?.referenzzinsManuell && d?.referenzzins != null;
  const refImportiert = d?.referenzzinsImportiert != null;
  const referenzzins = refManuell
    ? Number(d.referenzzins) || 0
    : refImportiert
      ? Number(d.referenzzinsImportiert) || 0
      : Number(d?.referenzzins) || 0;
  const referenzzinsQuelle = refManuell
    ? 'manuell'
    : refImportiert
      ? 'importiert'
      : d?.referenzzins != null
        ? 'manuell'
        : 'leer';

  // ── Amortisationsplan + Zinsdifferenzen (Original Z. 9139, 9180–9186) ─────
  // Plan-Länge: mindestens die Vertragslaufzeit, sonst der Live-Verlauf bis
  // zur Volltilgung — so rechnet die Ertragskalkulation auch ohne erfasste
  // Laufzeit (baueTilgungsplan bricht bei Restschuld 0 ohnehin ab).
  const plan = baueTilgungsplan(
    D,
    rYear,
    referenzzins / 100,
    Math.max(nMonate, monateLaufzeitLive),
    R
  );
  const zinsdiffPast = Math.round(summeDiffBis(plan.zeilen, mPast) * 100) / 100;
  const zinsdiffBindung = Math.round(summeDiffBis(plan.zeilen, bMonate) * 100) / 100;
  const zinsdiffFuture = Math.round((zinsdiffBindung - zinsdiffPast) * 100) / 100;

  // Restschuld zum Zinsbindungsende — Basis der Anschlussfinanzierungs-Betrachtung.
  const restschuldBindungsende =
    Math.round(calcRS(rsAktuell, rYear, R, Math.max(0, bMonate - mPast)) * 100) / 100;

  return {
    ok: a.ok,
    rateBerechnet: a.ok ? a.rateBerechnet : 0,
    rate: R,
    darlehensbetrag: D,
    bindStart,
    bindStartWeg: bs.weg,
    monateBindung: bMonate,
    monateLaufzeit: nMonate,
    monateLaufzeitLive,
    monateAbloese: mAB,
    monateAbloeseAbgeleitet: !mABerfasst && mAB > 0,
    mPast,
    mPastAuto,
    mPastManuell,
    rsTheoretisch,
    rsAktuell,
    quelle,
    restschuldDiff: Math.round((rsAktuell - rsTheoretisch) * 100) / 100,
    restschuldAbloese,
    restschuldAbloeseQuelle,
    restschuldBindungsende,
    tilgungssatzStart: a.ok ? a.tilgungssatzStart : null,
    tilgungssatzAktuell,
    // § 489 BGB: mehr als 10 Jahre Bindung → Sonderkündigung möglich.
    par489Moeglich: bMonate > 120 && !!bindStart,
    gesamtzins: Math.round((R * nMonate - D) * 100) / 100,
    referenzzins,
    referenzzinsQuelle,
    marge: Math.round(((Number(d?.sollzins) || 0) - referenzzins) * 1000) / 1000,
    planZeilen: plan.zeilen,
    zinsdiffPast,
    zinsdiffBindung,
    zinsdiffFuture,
    // Manuelles Datum hat Vorrang, sonst (auch hergeleiteter) Beginn + Dauer
    zinsbindungBis: d?.bindEnd || (bindStart ? addMonths(bindStart, bMonate) : ''),
    laufzeitende: d?.laufzeitende || (bindStart ? addMonths(bindStart, nMonate) : ''),
    laufzeitendeLive
  };
}
