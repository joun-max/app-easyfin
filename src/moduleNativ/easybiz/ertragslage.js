// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Ertragslage: Ablageform, Kennzahlen und Übergabe an EasyBaufi.
//
// AUFTRAG (Martin, wörtlich): „bei selbständigen muss es eine überleitung an
// easybiz geben, bzw. easydocs, sodass von dort die Bilanzanalyse zunächst des
// Unternehmens durchgeführt werden kann um diese dann wieder zurück an
// easyBaufi zu geben."
//
// Diese Datei ist ABSICHTLICH importfrei (kein React, kein Netz, keine
// Konstanten) — sie ist der Prüfstein der Assertions
// (scripts/easybizErtragAssertions.mjs, npm run test:easybizertrag).
//
// Ablage am Vorgang:  Case.workflowState.easybiz.ertragslage — geschrieben über
//                     PUT cases/<id>/biz-daten (datenquelle.js → speichereBizDaten).
//                     Der Weg läuft NICHT über PATCH cases/<id>, dessen
//                     Positivliste PATCH_ERLAUBT (datenzugriff.server.js) kennt
//                     workflowState bewusst nicht.
// Übergabe nach Pro:  window._bilanzErtrag — bewusst wie bei der Beteiligung
//                     (Firmenwert.jsx, window._beteiligungAsset) NUR im selben
//                     Browserkontext, kein DB-Weg. Der Empfänger im Pro-Fall
//                     („Nettoeinkommen aus Bilanz") liest genau diese Struktur
//                     und schreibt sie nach
//                     proAnalyse.antragsteller.<at>.selbstaendig.bilanzNetto.*
//
// BEWUSSTE ENTSCHEIDUNG (dokumentiert): Es gibt KEINE Vorbefüllung aus der
// KI-Auswertung (firmaRegister.auswertung.text). Der Text entsteht allein aus
// Handelsregisterdaten und enthält keine belastbaren Gewinn-/AfA-Zahlen; ein
// Zahlen-Erkenner darauf wäre geraten. Erfassung deshalb ausschließlich manuell
// aus dem vorliegenden Abschluss bzw. der BWA.
// ─────────────────────────────────────────────────────────────────────────────

/** Kopffeld „Quelle" — Reihenfolge nach Belastbarkeit für die Bank. */
export const ERTRAG_QUELLEN = [
  'Jahresabschluss',
  'vorläufiger Jahresabschluss',
  'BWA inkl. SuSa',
  'EÜR',
  'Businessplan/Planung'
];

/** Spalten des Erfassungsrasters — Reihenfolge ist die Anzeigereihenfolge. */
export const ERTRAG_JAHRE = [
  { id: 'vorjahr', label: 'Vorjahr', sub: 'letztes abgeschlossenes Jahr' },
  { id: 'vorvorjahr', label: 'Vorvorjahr', sub: 'zweites abgeschlossenes Jahr' },
  { id: 'laufend', label: 'laufendes Jahr', sub: 'hochgerechnet (BWA)' }
];

/** Zeilen des Erfassungsrasters. Beide Beträge sind JAHRESWERTE in Euro. */
export const ERTRAG_ZEILEN = [
  {
    id: 'gewinn',
    label: 'Gewinn',
    hinweis: 'Jahresgewinn vor Steuern in € p. a. (Verlust negativ)'
  },
  {
    id: 'afa',
    label: 'AfA',
    hinweis: 'Abschreibungen in € p. a. — der Pro-Rechner rechnet sie anteilig zurück'
  }
];

export const TREND_LABEL = {
  steigend: 'steigend',
  fallend: 'fallend',
  gleich: 'unverändert',
  unbekannt: 'Trend offen'
};

/** Hinweiszeile im Reiter — der Biz-Vorgang kennt keine Baufi-Fall-Id. */
export const ERTRAG_HINWEIS_DOKUMENTE =
  'Unterlagen (JA/BWA/SuSa) lädt der Kunde über EasyDocs hoch — Anforderung über die Unterlagenakte des Baufi-Falls.';

/** Erfolgsmeldung nach dem Bereitstellen (Wortlaut Martin). */
export const UEBERGABE_MELDUNG =
  'Ertragslage bereitgestellt — im EasyBaufi-Fall unter Nettoeinkommen aus Bilanz ‚Aus easyBiz übernehmen‘ klicken.';

export const UEBERGABE_FEHLT_MELDUNG =
  'Bitte zuerst mindestens einen Jahresgewinn erfassen — ohne Gewinn kann die Pro-Seite nichts rechnen.';

export const ERTRAGSLAGE_START = {
  jahre: {
    vorjahr: { gewinn: '', afa: '' },
    vorvorjahr: { gewinn: '', afa: '' },
    laufend: { gewinn: '', afa: '' }
  },
  quelle: '',
  stichtag: '',
  notiz: ''
};

/**
 * Deutsche Betragseingabe → Zahl. Leeres/unlesbares Feld ergibt `null` und
 * NICHT 0 — „nicht erfasst" und „null Euro" sind für den Pro-Rechner zwei
 * verschiedene Aussagen (selbststaendigenNetto.js behandelt null als „fehlt").
 * Negative Werte bleiben erhalten: ein Verlustjahr ist ein gültiger Wert.
 */
export function zuZahl(roh) {
  if (roh === null || roh === undefined) return null;
  if (typeof roh === 'number') return Number.isFinite(roh) ? roh : null;
  const text = String(roh).trim();
  if (!text) return null;
  const bereinigt = text
    .replace(/[\s€]/g, '')
    // Tausenderpunkt nur, wenn genau drei Ziffern folgen („1.234" / „1.234.567").
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  const n = Number(bereinigt);

  return Number.isFinite(n) ? n : null;
}

/** Auf zwei Stellen runden (Ø-Gewinn). */
function runde2(v) {
  return Math.round(v * 100) / 100;
}

function trimText(v) {
  return String(v ?? '').trim();
}

/** Tagesdatum als ISO-Kurzform; ein gültiger übergebener Wert gewinnt. */
function isoDatum(vorgabe) {
  const text = trimText(vorgabe);
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);

  return new Date().toISOString().slice(0, 10);
}

function baueJahr(roh) {
  return { gewinn: zuZahl(roh?.gewinn), afa: zuZahl(roh?.afa) };
}

/**
 * Erfassungsstand (Formulartexte) → Ablageform für
 * Case.workflowState.easybiz.ertragslage.
 *
 * @param {object} werte  Formularstand, tolerant: fehlende Jahre/Felder erlaubt
 * @param {string} [stand] ISO-Datum; fehlt es, wird das Tagesdatum gesetzt
 */
export function baueErtragslage(werte, stand) {
  const roh = werte ?? {};
  const jahre = roh.jahre ?? {};

  return {
    jahre: {
      vorjahr: baueJahr(jahre.vorjahr),
      vorvorjahr: baueJahr(jahre.vorvorjahr),
      laufend: baueJahr(jahre.laufend)
    },
    quelle: trimText(roh.quelle),
    stichtag: trimText(roh.stichtag),
    notiz: trimText(roh.notiz),
    stand: isoDatum(stand)
  };
}

/**
 * Kennzahlzeile des Reiters: einfacher Ø-Gewinn über die ERFASSTEN Jahre und
 * Trend aus Vorjahr gegen Vorvorjahr.
 *
 * ABGRENZUNG (wichtig): der Pro-Rechner bildet einen GEWICHTETEN Durchschnitt
 * (Vorjahr 3 / Vorvorjahr 2 / laufend 1) und kappt bei fallender Ertragslage
 * auf das Vorjahr. Der Wert hier ist reine Orientierung im Erfassungsraster und
 * darf nicht als anrechenbares Einkommen gelesen werden.
 */
export function kennzahlen(ertragslage) {
  const j = ertragslage?.jahre ?? {};
  const vorjahr = zuZahl(j.vorjahr?.gewinn);
  const vorvorjahr = zuZahl(j.vorvorjahr?.gewinn);
  const laufend = zuZahl(j.laufend?.gewinn);
  const erfasst = [vorjahr, vorvorjahr, laufend].filter((v) => v !== null);

  let trend = 'unbekannt';
  if (vorjahr !== null && vorvorjahr !== null) {
    trend = vorjahr > vorvorjahr ? 'steigend' : vorjahr < vorvorjahr ? 'fallend' : 'gleich';
  }

  return {
    vorjahr,
    vorvorjahr,
    laufend,
    jahreErfasst: erfasst.length,
    schnittGewinn: erfasst.length
      ? runde2(erfasst.reduce((s, v) => s + v, 0) / erfasst.length)
      : null,
    trend,
    trendLabel: TREND_LABEL[trend]
  };
}

/** Quellenangabe für die Übergabe: Select + Stichtag, z. B. „BWA inkl. SuSa per 06/2026". */
export function quelleText(quelle, stichtag) {
  return [trimText(quelle), trimText(stichtag)].filter(Boolean).join(' ');
}

/** Darf übergeben werden? Ohne Gewinn rechnet die Pro-Seite nichts. */
export function uebergabeBereit(ertragslage) {
  const k = kennzahlen(ertragslage);
  if (!k.jahreErfasst) return { bereit: false, grund: UEBERGABE_FEHLT_MELDUNG };

  return { bereit: true, grund: '' };
}

/**
 * DATENKONTRAKT window._bilanzErtrag (Empfänger wird parallel gebaut).
 *
 *   { firma, rechtsform?, gewinnVorjahr?, gewinnVorvorjahr?, gewinnLaufend?,
 *     afaVorjahr?, afaVorvorjahr?, afaLaufend?, quelle, stand, ts }
 *
 * Alle Beträge sind JAHRESWERTE in Euro. Nicht erfasste Beträge FEHLEN im
 * Objekt (kein 0) — der Rechenkern
 * src/pro/nativ/module/einkommen-kalkulatoren/selbststaendigenNetto.js liest sie
 * über zahl() und behandelt fehlende Felder als „nicht erfasst".
 *
 * @param {object} vorgang     Case-artig: { name, firmaRegister:{ name, rechtsform } }
 * @param {object} ertragslage Formular- oder Ablageform
 * @param {number} [ts]        Zeitstempel (Tests); sonst Date.now()
 * @returns {object} genau das Objekt, das nach window._bilanzErtrag geschrieben wird
 */
export function fensterUebergabe(vorgang, ertragslage, ts) {
  const el = baueErtragslage(ertragslage, ertragslage?.stand);
  const reg = vorgang?.firmaRegister ?? {};

  const uebergabe = {
    firma: trimText(reg.name || vorgang?.firma || vorgang?.name)
  };
  const rechtsform = trimText(reg.rechtsform || vorgang?.rechtsform);
  if (rechtsform) uebergabe.rechtsform = rechtsform;

  const felder = [
    ['gewinnVorjahr', el.jahre.vorjahr.gewinn],
    ['gewinnVorvorjahr', el.jahre.vorvorjahr.gewinn],
    ['gewinnLaufend', el.jahre.laufend.gewinn],
    ['afaVorjahr', el.jahre.vorjahr.afa],
    ['afaVorvorjahr', el.jahre.vorvorjahr.afa],
    ['afaLaufend', el.jahre.laufend.afa]
  ];
  for (const [name, wert] of felder) {
    if (wert !== null) uebergabe[name] = wert;
  }

  uebergabe.quelle = quelleText(el.quelle, el.stichtag);
  uebergabe.stand = el.stand;
  uebergabe.ts = Number.isFinite(ts) ? ts : Date.now();

  return uebergabe;
}
