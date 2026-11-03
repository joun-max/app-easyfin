// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · „Abgeschlossene Fälle ohne Aftersales" — REINER Rechenkern.
//
// Martins Auftrag (verbatim, 17.08.2026): „der aftersale muss wenn der Kunde
// abgeschlossen ist, beim import oder bei der feststellung des abschlusses
// automatisch geöffnet werden, bzw. als wichtiger hinweis auf dem Dashboard mit
// ausrufezeichen angezeigt werden".
//
// ══ WARUM ZUSTAND UND NICHT EREIGNIS ═════════════════════════════════════════
// „Beim Import" und „bei der Feststellung des Abschlusses" sind zwei ANLÄSSE für
// dieselbe Frage: welcher abgeschlossene Fall hat noch keinen Auszahlungsvorgang?
// Diese Frage wird hier aus dem ZUSTAND beantwortet (Stage + vorhandener
// Vorgang), nicht aus einem Ereignis-Haken im Importpfad. Grund: der Import
// läuft im geschlossenen App-API-Backend, und eine Stage kann auch von aussen
// wandern (EP2 direkt, Stage-Abgleich, zweiter Nutzer, Handänderung im Kanban).
// Ein Ereignis-Haken würde genau diese Fälle verschlucken; die Zustandsfrage
// erwischt sie alle — und zwar auch rückwirkend für den Altbestand.
//
// ══ WAS „ABGESCHLOSSEN" HEISST ═══════════════════════════════════════════════
// Die Liste kommt NICHT aus dieser Datei, sondern aus STAGES_ABGESCHLOSSEN des
// Aftersales-Moduls (auszahlungRechnen.js) — dieselbe Definition, die
// `istAbgeschlossen()` im Modul selbst benutzt. Eine zweite Liste hier würde
// unweigerlich auseinanderlaufen.
//
// Abgestimmt mit Martin am 17.08.2026: Zählung ab UNTERSCHRIEBENER_VERTRAG, nicht
// erst ab ERFOLGREICHER_ABSCHLUSS. Begründung: stageSync.js setzt
// ERFOLGREICHER_ABSCHLUSS auch bei „Auszahlung bestätigt" (Regel
// `auszahlung_bestaetigt`) — zu diesem Zeitpunkt ist der Auszahlungssupport
// bereits gelaufen. Der Hinweis soll kommen, wenn die Arbeit ANSTEHT.
//
// Nur relative Importe MIT Endung: die Datei wird auch von
// scripts/aftersalesHinweisAssertions.mjs direkt in Node geladen (ohne Next,
// ohne `@/`-Alias). Kein mongoose, kein fetch, kein React.
// ─────────────────────────────────────────────────────────────────────────────
import { STAGES_ABGESCHLOSSEN } from '../../pro/nativ/module/auszahlungssupport/auszahlungRechnen.js';
import { normalisiereStage, stageLabel } from '../../utils/stageKatalog.js';

/**
 * Fenster-Ereignis, das den Dashboard-Hinweis zu einer erneuten Prüfung
 * auffordert. Hier und nicht in der Oberfläche, damit die AUSLÖSER (EP2-Import,
 * Stage-Abgleich) es benutzen können, ohne eine React-Datei samt MUI zu ziehen.
 *
 * Gefeuert wird es heute an zwei Stellen — Martins beide Anlässe:
 *   · MaklerDashboard.jsx  nach dem EP2-Tagesabgleich („beim import")
 *   · Ep2TagesabgleichWaechter.jsx nach übernommenen Stage-Vorschlägen
 *     („bei der feststellung des abschlusses")
 */
export const AFTERSALES_PRUEFEN = 'easyfin:aftersales-pruefen';

/**
 * Stand des Aftersales zu EINEM Fall.
 *
 * `nicht_begonnen` ist der einzige Zustand, der auf dem Dashboard mahnt. Alles
 * andere ist entweder in Arbeit oder bewusst beendet — dafür gibt es die Akte.
 */
export const AFTERSALES_STAND = {
  nichtBegonnen: 'nicht_begonnen',
  laeuft: 'laeuft',
  erledigt: 'erledigt',
  abgelehnt: 'abgelehnt'
};

/** Gilt der Fall als abgeschlossen? (Stagevergleich, tolerant gegen Schreibweisen) */
export function istAbschlussStage(stage) {
  const wert = normalisiereStage(stage);

  return Boolean(wert) && STAGES_ABGESCHLOSSEN.includes(wert);
}

/**
 * Anzeigename eines Kanban-Satzes.
 *
 * Bewusst lokal und nicht aus src/server/ep2/stageSync.js importiert: diese
 * Datei soll ohne Serverschicht ladbar bleiben (Assertions, später ggf. Browser).
 * Gleiche Reihenfolge wie dort — Name, sonst E-Mail, sonst Vorgangsnummer.
 */
export function fallName(fall) {
  const name = [fall?.firstName, fall?.lastName]
    .map((t) => String(t ?? '').trim())
    .filter(Boolean)
    .join(' ')
    .trim();

  return name || String(fall?.email ?? '').trim() || `Fall ${fall?.caseId ?? ''}`.trim();
}

/**
 * Hat am Vorgang schon jemand gearbeitet?
 *
 * Der Auszahlungsvorgang entsteht idempotent, sobald irgendetwas gespeichert
 * wird (holeOderErzeugeVorgang). Seine blosse EXISTENZ ist deshalb kein Beweis
 * für begonnene Arbeit — ein leerer Rumpf zählt weiter als „nicht begonnen",
 * sonst verschwände der Hinweis durch einen versehentlichen Klick.
 */
export function vorgangHatInhalt(vorgang) {
  if (!vorgang) return false;
  if (Array.isArray(vorgang.darlehen) && vorgang.darlehen.length > 0) return true;
  if (Array.isArray(vorgang.dokumente) && vorgang.dokumente.length > 0) return true;
  const bw = vorgang.beleihungswert;
  if (bw && (bw.angefragtAm || bw.erhaltenAm || bw.betrag || bw.herausgabeVerweigert === true)) {
    return true;
  }
  if (String(vorgang.notizen ?? '').trim()) return true;
  if (String(vorgang.ablehnungsgrund ?? '').trim()) return true;

  return false;
}

/**
 * Stand aus Vorgang + Zahl der erledigten Checkpunkte.
 *
 * @param {{vorgang?:object|null, erledigteCheckpunkte?:number}} [param0]
 * @returns {string} einer aus AFTERSALES_STAND
 */
export function aftersalesStand({ vorgang = null, erledigteCheckpunkte = 0 } = {}) {
  const status = String(vorgang?.status ?? '').trim();
  if (status === 'erledigt') return AFTERSALES_STAND.erledigt;
  if (status === 'abgelehnt') return AFTERSALES_STAND.abgelehnt;
  if (Number(erledigteCheckpunkte) > 0) return AFTERSALES_STAND.laeuft;
  if (status === 'laufend') return AFTERSALES_STAND.laeuft;
  if (vorgangHatInhalt(vorgang)) return AFTERSALES_STAND.laeuft;

  return AFTERSALES_STAND.nichtBegonnen;
}

/** Erledigte Checkpunkte je Fall zählen (Eingabe: flache Liste aus der DB). */
export function zaehleCheckpunkte(checkpunkte = []) {
  const karte = new Map();
  for (const c of Array.isArray(checkpunkte) ? checkpunkte : []) {
    if (String(c?.status ?? '') !== 'erledigt') continue;
    const key = String(c?.caseId ?? '');
    if (!key) continue;
    karte.set(key, (karte.get(key) ?? 0) + 1);
  }

  return karte;
}

/** Vorgänge nach caseId — ObjectId/String-Mischung wird zu String vereinheitlicht. */
export function nachCaseId(vorgaenge = []) {
  const karte = new Map();
  for (const v of Array.isArray(vorgaenge) ? vorgaenge : []) {
    const key = String(v?.caseId ?? '');
    if (key) karte.set(key, v);
  }

  return karte;
}

/**
 * Die Auswertung: welche abgeschlossenen Fälle haben noch keinen Aftersales?
 *
 * @param {object}   param0
 * @param {object[]} param0.faelle       Kanban-Sätze { _id, caseId, stage, firstName, … }
 * @param {object[]} param0.vorgaenge    Auszahlungsvorgänge des Mandanten
 * @param {object[]} param0.checkpunkte  Checkpunkte des Mandanten (alle Status)
 * @returns {{zeilen:object[], anzahl:number, abgeschlossen:number, inArbeit:number}}
 */
export function offeneAftersales({ faelle = [], vorgaenge = [], checkpunkte = [] } = {}) {
  const jeVorgang = nachCaseId(vorgaenge);
  const jeCheck = zaehleCheckpunkte(checkpunkte);

  const abgeschlossene = (Array.isArray(faelle) ? faelle : []).filter((f) =>
    istAbschlussStage(f?.stage)
  );

  const zeilen = [];
  let inArbeit = 0;

  for (const fall of abgeschlossene) {
    const id = String(fall?._id ?? fall?.id ?? '');
    if (!id) continue;
    const stand = aftersalesStand({
      vorgang: jeVorgang.get(id) ?? null,
      erledigteCheckpunkte: jeCheck.get(id) ?? 0
    });
    if (stand !== AFTERSALES_STAND.nichtBegonnen) {
      inArbeit += 1;
      continue;
    }

    const stage = normalisiereStage(fall?.stage);
    zeilen.push({
      loanApplicationId: id,
      caseId: String(fall?.caseId ?? ''),
      name: fallName(fall),
      stage,
      stageLabel: stageLabel(stage),
      // NUR für die Vorsortierung, NIE für die Anzeige: `updatedAt` ist der Tag
      // des letzten Imports/Speicherns, beim Massenimport also für hundert Fälle
      // derselbe. Angezeigt wird der Abschlusstag aus dem EP2-Ereignisstrom
      // (abschlussAusTreffern) — Martins ausdrückliche Ansage vom 17.08.2026.
      zuletztGeaendert: String(fall?.updatedAt ?? '')
    });
  }

  // Vorsortierung, bis die EP2-Daten nachgeladen sind: jüngste Änderung zuerst.
  zeilen.sort((a, b) => String(b.zuletztGeaendert).localeCompare(String(a.zuletztGeaendert)));

  return {
    zeilen,
    anzahl: zeilen.length,
    abgeschlossen: abgeschlossene.length,
    inArbeit
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Abschlussdatum aus dem EP2-Ereignisstrom
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Der TATSÄCHLICHE Abschlusstag laut Europace — nicht der Tag des Imports.
 *
 * Martin am 17.08.2026: „hier in der Anzeige bitte nicht den tag des imports in
 * easyfin, sondern den tatsächlichen Tag laut EP2 ereignissen hinterlegen für
 * den aftersales". `updatedAt` des Suite-Falls ist der Tag, an dem zuletzt
 * irgendetwas importiert oder gespeichert wurde — beim Massenimport also für
 * hundert Fälle derselbe. Für die Nachbetreuung ist das wertlos.
 *
 * ── WARUM DER FRÜHESTE TREFFER ───────────────────────────────────────────────
 * Ein Vorgang durchläuft ggf. mehrere Abschluss-Ereignisse (Vertrag
 * unterschrieben → Zusage → Auszahlung bestätigt). Massgeblich ist das ERSTE,
 * das den Fall überhaupt in den Abschluss gehoben hat — ab da hätte der
 * Auszahlungssupport laufen müssen, und genau dieses Alter interessiert im
 * Warnhinweis.
 *
 * ── EINGABE ──────────────────────────────────────────────────────────────────
 * `treffer` sind die bereits erkannten Ereignisse aus
 * src/server/ep2/stageSync.js → `erkannteEreignisse()`: [{ ereignis, regel }].
 * Die Erkennung bleibt bewusst dort — diese Datei soll ohne Serverschicht
 * ladbar bleiben und definiert nur, WELCHE Treffer als Abschluss gelten.
 *
 * @returns {{datum:string, aktivitaet:string, meldung:string, anlass:string,
 *            vorgangsnummer:string}|null}
 */
export function abschlussAusTreffern(treffer = []) {
  const passend = (Array.isArray(treffer) ? treffer : [])
    .filter((t) => STAGES_ABGESCHLOSSEN.includes(String(t?.regel?.stage ?? '')))
    // Ohne Zeitpunkt ist der Treffer für diese Frage wertlos — lieber kein
    // Datum als ein geratenes (Regel aus ereignisse.js: isoZeit rät nie).
    .filter((t) => Boolean(t?.ereignis?.zeitpunkt))
    // Nicht auf die Sortierung des Aufrufers verlassen.
    .sort((a, b) => String(a.ereignis.zeitpunkt).localeCompare(String(b.ereignis.zeitpunkt)));

  if (!passend.length) return null;
  const erster = passend[0];

  return {
    datum: String(erster.ereignis.zeitpunkt),
    aktivitaet: String(erster.ereignis.aktivitaet ?? ''),
    meldung: String(erster.ereignis.meldung ?? ''),
    anlass: String(erster.regel.label ?? ''),
    vorgangsnummer: String(erster.ereignis.vorgangsnummer ?? '')
  };
}

/**
 * Adresse, die den Aftersales-Bereich eines Falls direkt öffnet.
 *
 * `ansicht=pro` ist nötig, weil die Fallseite standardmässig die Klassik-Ansicht
 * zeigt und der Aftersales-Bereich nur in der Pro-Akte existiert.
 */
export function aftersalesLink(loanApplicationId, partnerIds = []) {
  const basis = `/easybaufi/${encodeURIComponent(
    String(loanApplicationId ?? '')
  )}?ansicht=pro&bereich=auszahlung`;
  // Zusammenhängender Abschluss über mehrere Vorgänge (Martin 18.08.2026:
  // „nur ein aftersales anzeigen … in einem easybaufiprofall final
  // zusammenziehen"): die Partnerfälle wandern als zusammenMit-Parameter mit,
  // der Auszahlungsbereich bietet dort die Übernahme zur Gesamtfinanzierung an.
  const partner = (Array.isArray(partnerIds) ? partnerIds : [])
    .map((p) => String(p ?? '').trim())
    .filter(Boolean);

  return partner.length ? `${basis}&zusammenMit=${encodeURIComponent(partner.join(','))}` : basis;
}

export default offeneAftersales;
