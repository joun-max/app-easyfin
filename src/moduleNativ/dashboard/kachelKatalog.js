// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Kachelbrett — Katalog und Verdichtung.
//
// REINE FUNKTIONEN, KEIN I/O: kein mongoose, kein fetch, keine Env. Damit ist
// die Datei aus der Dashboard-UI (MaklerDashboard.jsx), aus API-Routen und aus
// den Assertions (scripts/dashboardKachelAssertions.mjs, `node` ohne Bundler)
// gleichermaßen benutzbar — dasselbe Muster wie
// src/moduleNativ/bibi/feed/aggregation.js.
//
// Das Kachelbrett führt DREI Datenlagen zusammen:
//
//   A) BAUFI-CHANCEN aus der Opportunity-Engine (T01–T37). Jede Chance trägt
//      ihre Kategorie (`kat`) und einen gerechneten `potential`-Betrag. Die
//      Kacheln gruppieren nach Kategorie und summieren das Potenzial.
//
//   B) BESTANDSSIGNALE aus Kundenstamm und Verträgen (bestandsSignale.js):
//      Geburtstage, Vertragsabläufe, Beitragsänderungen.
//
//   C) BESTAND-OPPORTUNITIES (bestandOpps.js) — die frühere Karte
//      „Opportunities aus dem Bestand", am 12.08.2026 auf Martins Auftrag
//      („bitte diese opportunities aus dem bestand in die meine kachelansicht
//      überführen. und matchen") ins Brett überführt: Zinsanalyse-Snapshot +
//      Vorgangs-/Kunden-Heuristik. Diese Lage wird im BROWSER gefüllt
//      (die Heuristik braucht die EasyFin-Haupt-API des Logins); die
//      Kacheln-Route liefert für solche Schlüssel bewusst 0 und die UI
//      überschreibt sie mit den client-gerechneten Werten.
//
// ⚑ ERTRAG NUR WO GERECHNET. Für Versicherungssignale fehlt die Courtage-Liste
//   (bei Martin angefragt, Stand 06.08.26). Bis sie vorliegt, liefert die
//   Verdichtung `ertrag: null` — NICHT 0. Die UI zeigt daraufhin „Ertrag folgt"
//   statt einer Zahl, und ertragsUeberblick() lässt diese Kacheln aus der
//   Gesamtsumme heraus. Eine 0 würde sich in Summen und Sortierung wie ein
//   gerechneter Wert verhalten und wäre eine stille Falschaussage.
// ─────────────────────────────────────────────────────────────────────────────

/** Kacheln ohne gerechneten Ertrag melden diesen Wert (siehe Kopfkommentar). */
export const ERTRAG_OFFEN = null;

/**
 * Alle Kacheln des Bretts.
 *
 * `quelle` unterscheidet die beiden Datenlagen:
 *   'opportunity' → zählt Chancen der angegebenen `kategorien` (KAT_LABEL der
 *                   Engine) und summiert deren `potential`.
 *   'bestand'     → zählt Einträge des gleichnamigen Signals aus
 *                   bestandsSignale.js; Ertrag bleibt offen.
 *
 * `zeichen` ist das Emoji des Motivs — <BiberIcon> (src/pro/nativ) rendert
 * dazu das AI-Studio-Piktogramm aus public/biber-icons/ und fällt aufs Emoji
 * zurück, solange die PNG fehlt (Auftrag Martin 06.08.: Dashboard-Grafiken).
 *
 * `standard` steuert, was ein Berater ohne eigene Auswahl sieht. Bewusst knapp
 * gehalten: die drei ertragsstärksten Baufi-Gruppen, die Antragsreife und die
 * drei Bestandssignale — alles Weitere holt sich der Berater über den
 * Konfigurator dazu.
 */
// `abgedeckt` nennt die Karte, die dieselbe Chance BEREITS zeigt (Martin
// 08.08.2026: „die kacheln sind hier zum teil doppelt, bitte kacheln jeweils
// nur einmal in der Kachelauswahlliste"). Solche Kacheln erscheinen weder in
// der Auswahlliste noch in der Standardauswahl, und bereinigeAuswahl wirft sie
// aus bestehenden Auswahlen. Im Katalog BLEIBEN sie: der Rechenkern
// (fuelleKachel/verdichteKacheln) kennt ihre Kategorien weiterhin.
export const KACHEL_KATALOG = [
  {
    key: 'anschluss',
    zeichen: '🔄',
    titel: 'Anschlussfinanzierung',
    unterschrift: 'Zinsbindung endet in unter 36 Monaten · Zinsanalyse',
    // Seit 12.08. speist die BESTAND-OPPORTUNITY-Lage diese Kachel (Martin:
    // „überführen. und matchen"): die Zinsanalyse rechnet aus den erfassten
    // Bestandsdarlehen — die Engine-Kategorie 'prol' stand konstruktionsbedingt
    // auf 0, während die Bestand-Karte 28 zeigte. Eine Quelle, eine Zahl.
    quelle: 'bestandsopp',
    oppKey: 'anschluss',
    standard: true
  },
  {
    key: 'aufstockung',
    zeichen: '📈',
    titel: 'Aufstockung',
    unterschrift: 'Beleihungsauslauf-Spielraum',
    quelle: 'opportunity',
    kategorien: ['aufst'],
    standard: true
  },
  {
    // Sonderkündigung als EIGENE Kachel (Martin 11.08.) — § 489 BGB nach
    // 10 Jahren ist ein eigener Vertriebsanlass, nicht nur ein Unterpunkt
    // der Anschlussfinanzierung.
    // Seit 30.08. speist die ZINSANALYSE diese Kachel (Martin: „sonder-
    // kündigung und optimierung sind 0 treffer? das kann irgendwie nicht
    // sein"): die Engine-Kategorie 'p489' las aus der kaum gepflegten
    // easyhypo-Darlehens-Collection und stand konstruktionsbedingt auf 0 —
    // die erfassten Bestandsdarlehen kennt nur die Zinsanalyse (dasselbe
    // Muster wie die Anschluss-Kachel am 12.08.).
    key: 'sonderkuendigung',
    zeichen: '🔓',
    titel: 'Sonderkündigung § 489',
    unterschrift: '10 Jahre voll ausgezahlt · 6 Monate Frist',
    quelle: 'bestandsopp',
    oppKey: 'sonderkuendigung',
    standard: true
  },
  {
    key: 'optimierung',
    zeichen: '⚙️',
    // Mietanpassung ist seit 11.08. eine EIGENE Kachel (EasyAsset).
    // Seit 30.08. aus der Zinsanalyse (siehe Sonderkündigung): Tilgung > 3 %
    // wird aus den ERFASSTEN Bestandsdarlehen gerechnet, nicht mehr aus der
    // leeren Engine-Kategorie 'opt'.
    titel: 'Optimierung',
    unterschrift: 'Rate & Tilgung senken',
    quelle: 'bestandsopp',
    oppKey: 'optimierung',
    standard: true
  },
  {
    // EasyAsset-Vorgang als eigene Kachel (Martin 11.08.: „die Miete nicht
    // angepasst … das bitte als separate kachel").
    key: 'mietanpassung',
    zeichen: '🏘️',
    titel: 'Mietanpassung',
    unterschrift: 'Spielraum ausschöpfen (EasyAsset)',
    quelle: 'opportunity',
    kategorien: ['miete'],
    standard: true
  },
  {
    key: 'antragsreife',
    zeichen: '✅',
    titel: 'Antragsreife',
    unterschrift: 'EP2-Einzelanfragen erzeugbar',
    quelle: 'opportunity',
    kategorien: ['antrag'],
    standard: true
  },
  {
    key: 'bonitaet',
    zeichen: '📊',
    titel: 'Bonitätssprünge',
    unterschrift: 'Selbständigkeit, Probezeit, Liquidität',
    quelle: 'opportunity',
    kategorien: ['bonit'],
    standard: false
  },
  {
    key: 'energie',
    zeichen: '⚡',
    titel: 'Energie & KfW',
    unterschrift: 'PV, Modernisierungsstau',
    quelle: 'opportunity',
    kategorien: ['energ'],
    standard: false
  },
  {
    key: 'vermoegen',
    zeichen: '💰',
    titel: 'Vermögen',
    unterschrift: 'Sondertilgung, LV, Bausparen',
    quelle: 'opportunity',
    kategorien: ['vermo'],
    standard: false
  },
  {
    key: 'sicherheiten',
    zeichen: '🛡️',
    titel: 'Sicherheiten',
    unterschrift: 'Mietabtretung, Grundschuld',
    quelle: 'opportunity',
    kategorien: ['sich'],
    standard: false
  },
  {
    key: 'lebensereignis',
    zeichen: '✨',
    titel: 'Lebensereignisse',
    unterschrift: 'Geburt, Heirat',
    quelle: 'opportunity',
    kategorien: ['lebens'],
    standard: false
  },
  {
    key: 'immokredit',
    zeichen: '🏘️',
    titel: 'Immobilie & Kredit',
    unterschrift: 'Kapitalanlage, Umschuldung',
    quelle: 'opportunity',
    kategorien: ['immo', 'kred'],
    standard: false
  },
  {
    key: 'crosssell',
    zeichen: '🤝',
    titel: 'Cross-Sell nach Abschluss',
    unterschrift: 'Abschluss in den letzten 12 Monaten',
    // `abgedeckt` ist seit 12.08. Geschichte: die Bestand-Karte, die diese
    // Chance doppelt zeigte, wurde INS Brett überführt — die Kachel übernimmt
    // deren Rechenweg (Heuristik aus bestandOpps.js) und ist wieder wählbar.
    quelle: 'bestandsopp',
    oppKey: 'crosssell',
    standard: true
  },
  {
    key: 'volltilgung',
    zeichen: '🏁',
    titel: 'Volltilgung in Sicht',
    unterschrift: 'Darlehen in unter 12 Monaten getilgt',
    quelle: 'bestandsopp',
    oppKey: 'volltilgung',
    standard: true
  },
  {
    key: 'zinsvorteil',
    zeichen: '📉',
    titel: 'Zinsvorteil-Chancen',
    unterschrift: 'Sollzins über bester Marktkondition',
    quelle: 'bestandsopp',
    oppKey: 'zinsvorteil',
    standard: false
  },
  {
    key: 'reaktivierung',
    zeichen: '⏰',
    titel: 'Reaktivierung',
    unterschrift: 'Ohne Bewegung seit über 30 Tagen',
    quelle: 'bestandsopp',
    oppKey: 'reaktivierung',
    standard: true
  },
  {
    key: 'zweitechance',
    zeichen: '🔁',
    titel: 'Zweite Chance',
    unterschrift: 'Erfolglose Anträge neu bewerten',
    quelle: 'bestandsopp',
    oppKey: 'zweitechance',
    standard: true
  },
  {
    key: 'ohnevorgang',
    zeichen: '🧑',
    titel: 'Kunden ohne Baufi-Vorgang',
    unterschrift: 'Finanzierungsbedarf abfragen',
    quelle: 'bestandsopp',
    oppKey: 'ohnevorgang',
    standard: true
  },
  {
    key: 'geburtstage',
    zeichen: '🎂',
    titel: 'Geburtstage',
    unterschrift: 'runde Jahre hervorgehoben',
    quelle: 'bestand',
    signal: 'geburtstage',
    standard: true
  },
  {
    key: 'vertragsablaeufe',
    zeichen: '⏳',
    titel: 'Verträge laufen ab',
    unterschrift: 'Ablauf und Kündigungsfrist',
    quelle: 'bestand',
    signal: 'vertragsablaeufe',
    standard: true
  },
  {
    key: 'beitragsaenderungen',
    zeichen: '💶',
    titel: 'Beitragsänderungen',
    unterschrift: 'Erhöhung oder Senkung',
    quelle: 'bestand',
    signal: 'beitragsaenderungen',
    standard: true
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// KI-KACHELN (Martin 17.08.2026: „automatisiert neue Kacheln laufend erzeugt …
// mit dem hinweis, dass diese geschäftsoptionen per AI generiert sind").
//
// Der feste Katalog oben ist fachlich geprüft und steht im Code. KI-erzeugte
// Kacheln stehen dagegen in der Datenbank (Modell KiKachel) und werden zur
// Laufzeit dazugereicht — als `zusatz`-Parameter, den JEDE Katalogfunktion
// unten optional annimmt. Zwei Gründe für diesen Weg:
//
//   • Der feste Katalog bleibt ein lesbares, versioniertes Dokument. Eine
//     KI-Kachel kann ihn nicht verändern, nur ergänzen.
//   • Ohne den Parameter verhält sich alles wie zuvor — bestehende Aufrufer
//     (Assertions, ältere Komponenten) bleiben gültig.
//
// Jede Zusatzkachel trägt `quelle: 'ki'` und `kiGeneriert: true`; daran hängt
// die Plakette in der Oberfläche.
// ─────────────────────────────────────────────────────────────────────────────

/** Zusatzkacheln normalisieren: nur Einträge mit Schlüssel und Titel zählen. */
function zusatzListe(zusatz) {
  return (Array.isArray(zusatz) ? zusatz : []).filter((k) => k?.key && k?.titel);
}

/** Kachel-Definition zu einem Schlüssel; unbekannte Schlüssel → undefined. */
export function kachelDefinition(key, zusatz) {
  const k = String(key);

  return KACHEL_KATALOG.find((d) => d.key === k) ?? zusatzListe(zusatz).find((d) => d.key === k);
}

/** Kacheln, die zur Auswahl stehen — ohne die von anderen Karten abgedeckten. */
export function waehlbareKacheln(zusatz) {
  return [...KACHEL_KATALOG.filter((k) => !k.abgedeckt), ...zusatzListe(zusatz)];
}

/**
 * Schlüssel der standardmäßig sichtbaren Kacheln, in Katalogreihenfolge.
 *
 * KI-Kacheln sind NICHT automatisch Teil der Standardauswahl: Martin hat sein
 * Brett bewusst zusammengestellt, und ein Automatismus, der ungefragt Kacheln
 * hineinschiebt, würde diese Auswahl entwerten. Sie erscheinen stattdessen im
 * Konfigurator — sichtbar als KI-Vorschlag, ein Klick zum Übernehmen.
 */
export function standardAuswahl() {
  return KACHEL_KATALOG.filter((k) => !k.abgedeckt)
    .filter((k) => k.standard)
    .map((k) => k.key);
}

/** Zahl aus beliebigem Wert; 0 statt NaN (fehlende Beträge sind erlaubt). */
function zahl(wert) {
  const n = Number(wert);

  return Number.isFinite(n) ? n : 0;
}

/** Rangfolge der Dringlichkeit — deckungsgleich mit SEV_ORDER der Engine. */
const SEV_RANG = { urgent: 0, high: 1, medium: 2, low: 3 };

/** Kundenschlüssel einer Engine-Chance — Name normalisiert, sonst der Fall. */
function chanceKundeKey(o) {
  const name = String(o?.kunde ?? '')
    .trim()
    .toLowerCase();

  return name ? `name-${name}` : `fall-${String(o?.caseId ?? '')}`;
}

/**
 * Engine-Chancen einer Kachel je KUNDE verdichten (Martin 30.08.2026: „immer
 * wenn ein Kunde als Case doppelt auftaucht nur einmal der Kunde angezeigt
 * werden").
 *
 * Zwei Stufen:
 *   1. FALL-DUBLETTEN RAUS — dieselbe Regel mit demselben (gerundeten)
 *      Potenzial beim selben Kunden ist dieselbe Chance aus einem zweiten
 *      Fall (z. B. dieselbe Immobilie in zwei Vorgängen erfasst). Grenzfall
 *      zweier echter Zwillingsobjekte fällt zusammen — derselbe dokumentierte
 *      Kompromiss wie beim Darlehens-Merge der Zinsanalyse.
 *   2. JE KUNDE EIN EINTRAG — Summe des Potenzials, höchste Dringlichkeit,
 *      Link auf den Fall der wertvollsten Chance, Chancenzahl sichtbar.
 *
 * `vermittler` (Martin 29.09.2026: „es sollte immer der Betreuende Vermittler
 * dieses Kunden in der Liste mit angezeigt werden") ist der `bearbeiter` des
 * Suite-Falls, den die Engine als `vermittler` an jede Chance hängt — vom Fall
 * der wertvollsten Chance, weil der auch das Linkziel ist. Leer, wenn die
 * Chance keinen trägt; nie geraten.
 *
 * @param {Array<object>} treffer Chancen EINER Kachel (gefiltert nach kat)
 * @returns {Array<{kundeKey:string, kunde:string, titel:string, ruleId:string,
 *                  caseId:string, vorgangId:string, ertrag:number,
 *                  chancen:number, faelle:number, sev:string, vermittler:string}>}
 */
export function chancenJeKunde(treffer) {
  const liste = Array.isArray(treffer) ? treffer : [];

  // Stufe 1: Fall-Dubletten derselben Chance entfernen — die caseIds der
  // entfernten Duplikate bleiben gemerkt, damit die Mehrfachlage („N Fälle",
  // Datenhygiene-Hinweis) sichtbar bleibt.
  const gesehen = new Map();
  const einmalig = [];
  for (const o of liste) {
    const schluessel = `${chanceKundeKey(o)}::${String(o?.ruleId ?? '')}::${Math.round(zahl(o?.potential))}`;
    const faelle = gesehen.get(schluessel);
    if (faelle) {
      faelle.add(String(o?.caseId ?? ''));
      continue;
    }
    const neu = new Set([String(o?.caseId ?? '')]);
    gesehen.set(schluessel, neu);
    einmalig.push({ chance: o, faelle: neu });
  }

  // Stufe 2: je Kunde verdichten, wertvollste Chance führt.
  const karte = new Map();
  const sortiert = einmalig
    .slice()
    .sort((a, b) => zahl(b.chance?.potential) - zahl(a.chance?.potential));
  for (const { chance: o, faelle } of sortiert) {
    const key = chanceKundeKey(o);
    const bekannt = karte.get(key);
    if (!bekannt) {
      karte.set(key, {
        kundeKey: key,
        kunde: String(o?.kunde ?? ''),
        titel: String(o?.titel ?? ''),
        ruleId: String(o?.ruleId ?? ''),
        caseId: String(o?.caseId ?? ''),
        vorgangId: String(o?.vorgangId ?? ''),
        ertrag: zahl(o?.potential),
        chancen: 1,
        faelleSet: new Set(faelle),
        sev: String(o?.sev ?? ''),
        vermittler: String(o?.vermittler ?? '')
      });
    } else {
      bekannt.ertrag += zahl(o?.potential);
      bekannt.chancen += 1;
      for (const f of faelle) bekannt.faelleSet.add(f);
      if ((SEV_RANG[o?.sev] ?? 9) < (SEV_RANG[bekannt.sev] ?? 9)) bekannt.sev = String(o?.sev);
    }
  }

  return [...karte.values()]
    .map(({ faelleSet, ...rest }) => ({ ...rest, faelle: faelleSet.size }))
    .sort((a, b) => b.ertrag - a.ertrag);
}

/**
 * Bestand-Opp-Einträge je Kunde einmal (Reihenfolge bleibt erhalten).
 * Einträge OHNE erkennbaren Kunden bleiben alle stehen — lieber eine mögliche
 * Doppelzeile als ein verschluckter Treffer.
 */
export function eindeutigeKunden(eintraege) {
  const gesehen = new Set();
  const raus = [];
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    // primaer trägt bei Zinsanalyse-Treffern ggf. das Suffix „ · NEU" —
    // für den Schlüssel zählt der Kunde, nicht die Markierung.
    const key = String(e?.kundeKey || String(e?.primaer ?? '').replace(/ · NEU$/, ''));
    if (key) {
      if (gesehen.has(key)) continue;
      gesehen.add(key);
    }
    raus.push(e);
  }

  return raus;
}

/** Dringlichste Stufe einer Liste; ohne Treffer ''. */
export function hoechsteDringlichkeit(eintraege) {
  let treffer = '';
  let rang = Infinity;
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    const s = String(e?.sev ?? '');
    const r = SEV_RANG[s];
    if (r !== undefined && r < rang) {
      rang = r;
      treffer = s;
    }
  }

  return treffer;
}

/**
 * Eine einzelne Kachel füllen.
 *
 * @param {object} def Eintrag aus KACHEL_KATALOG
 * @param {{opportunities?:Array<object>, signale?:object}} quellen
 * @returns {{key:string, zeichen:string, titel:string, unterschrift:string,
 *            quelle:string, anzahl:number, ertrag:number|null,
 *            dringlichkeit:string, beispiele:Array<object>}}
 */
export function fuelleKachel(def, quellen = {}) {
  const basis = {
    key: def.key,
    zeichen: def.zeichen ?? '',
    titel: def.titel,
    unterschrift: def.unterschrift,
    quelle: def.quelle,
    anzahl: 0,
    ertrag: ERTRAG_OFFEN,
    dringlichkeit: '',
    beispiele: [],
    // Herkunft mitführen, damit die Oberfläche die KI-Plakette setzen kann.
    ...(def.kiGeneriert ? { kiGeneriert: true, begruendung: def.begruendung ?? '' } : {})
  };

  // KI-Kacheln bringen ihre Zahlen fertig gerechnet mit (der Regel-Interpreter
  // in kiKachelRegel.js hat sie serverseitig über den Bestand ausgewertet).
  // Hier wird nichts nachgerechnet — es gäbe keine zweite Wahrheit.
  if (def.quelle === 'ki') {
    return {
      ...basis,
      anzahl: Number(def.anzahl) || 0,
      ertrag: Number(def.ertrag) || 0,
      beispiele: Array.isArray(def.beispiele) ? def.beispiele.slice(0, 3) : []
    };
  }

  if (def.quelle === 'opportunity') {
    const alle = Array.isArray(quellen.opportunities) ? quellen.opportunities : [];
    const treffer = alle.filter((o) => def.kategorien.includes(String(o?.kat ?? '')));
    // Je Kunde EIN Eintrag (Martin 30.08.) — Anzahl zählt KUNDEN, der Ertrag
    // summiert die Fall-Dubletten-bereinigten Chancen.
    const kunden = chancenJeKunde(treffer);

    return {
      ...basis,
      anzahl: kunden.length,
      // Auch bei 0 Treffern ist die Summe GERECHNET (nämlich 0) — anders als
      // bei den Bestandssignalen, wo die Formel selbst noch fehlt.
      ertrag: kunden.reduce((s, k) => s + zahl(k.ertrag), 0),
      dringlichkeit: hoechsteDringlichkeit(kunden),
      beispiele: kunden.slice(0, 3).map((k) => ({
        titel: k.titel,
        kunde: k.kunde,
        ruleId: k.ruleId,
        ertrag: zahl(k.ertrag),
        vermittler: k.vermittler
      })),
      // Volle Kundenliste für den Klick-Dialog (Martin 30.08.: „alle Kacheln
      // müssen … anklickbar sein, auch aufstockung mit verlinkung der
      // Fälle") — gedeckelt gegen Riesen-Payloads, caseId ist das Linkziel.
      eintraege: kunden.slice(0, 100).map((k) => ({
        id: k.caseId,
        primaer: k.kunde || `Vorgang ${k.vorgangId || k.caseId}`,
        sekundaer:
          k.chancen > 1
            ? `${k.chancen} Chancen (u. a. ${k.titel})${k.faelle > 1 ? ` · ${k.faelle} Fälle` : ''}`
            : k.titel,
        ertrag: zahl(k.ertrag),
        faelleAnzahl: k.faelle,
        sev: k.sev,
        // Betreuender Vermittler (Martin 29.09.2026) — bearbeiter des Falls.
        vermittler: k.vermittler
      }))
    };
  }

  if (def.quelle === 'bestandsopp') {
    // Datenlage C (bestandOpps.js): Kategorie-Objekt mit vollen Trefferlisten.
    // Kein gerechneter Einzel-Ertrag → ERTRAG_OFFEN (der Zinsvorteil rechnet
    // in €/MONAT — eine andere Einheit als das einmalige Potenzial der
    // Engine; sie in die Kopfsumme zu mischen wäre eine stille Falschaussage).
    const kategorie = quellen.bestandsopps?.[def.oppKey];
    const eintraege = Array.isArray(kategorie?.eintraege) ? kategorie.eintraege : [];
    // Anzahl und Beispiele zählen KUNDEN (Martin 30.08.) — die Trefferliste
    // des Dialogs behält dagegen jeden Treffer (zwei echte Darlehen desselben
    // Kunden sind zwei Termine, die Zeitachse braucht beide).
    const kunden = eindeutigeKunden(eintraege);

    return {
      ...basis,
      anzahl: kunden.length,
      ertrag: ERTRAG_OFFEN,
      beispiele: kunden.slice(0, 3).map((e) => ({
        titel: String(e?.sekundaer ?? ''),
        kunde: String(e?.primaer ?? ''),
        hinweis: String(e?.sekundaer ?? ''),
        ertrag: ERTRAG_OFFEN
      }))
    };
  }

  const liste = quellen.signale?.[def.signal];
  const eintraege = Array.isArray(liste) ? liste : [];

  return {
    ...basis,
    anzahl: eintraege.length,
    // ERTRAG_OFFEN bleibt stehen: Courtage-Liste angefragt (siehe Kopf).
    dringlichkeit: hoechsteDringlichkeit(eintraege),
    beispiele: eintraege.slice(0, 3).map((e) => ({
      titel: String(e?.titel ?? ''),
      kunde: String(e?.kunde ?? ''),
      hinweis: String(e?.hinweis ?? ''),
      ertrag: ERTRAG_OFFEN
    })),
    // Detailübersicht beim Klick auf die Kachel (Auftrag Martin 25.08.2026,
    // zuerst für Geburtstage): volle Liste, gedeckelt gegen Riesen-Payloads.
    // tage/alter/rund braucht der Dialog für die Wochenvorschau, `akteId` den
    // Absprung in die Kundenakte (Martin 26.08.2026: „muss per link direkt auf
    // den kunden Führen") — leer heißt: kein Link, keine geratene Id.
    eintraege: eintraege.slice(0, 60).map((e) => ({
      titel: String(e?.titel ?? ''),
      kunde: String(e?.kunde ?? ''),
      hinweis: String(e?.hinweis ?? ''),
      akteId: String(e?.akteId ?? ''),
      tage: Number.isFinite(e?.tage) ? e.tage : null,
      alter: Number.isFinite(e?.alter) ? e.alter : null,
      rund: Boolean(e?.rund),
      sev: String(e?.sev ?? ''),
      // Betreuender Vermittler des Kunden bzw. Vertrags (Martin 29.09.2026);
      // die Signale reichen ihn aus kunde.vermittler/vertrag.vermittler durch.
      vermittler: String(e?.vermittler ?? '')
    }))
  };
}

/**
 * Das Brett eines Beraters: nur gewählte Kacheln, in der gewählten Reihenfolge.
 *
 * Unbekannte Schlüssel in `auswahl` werden übergangen — eine Kachel kann aus
 * dem Katalog fallen, ohne dass gespeicherte Profile ungültig werden. Ohne
 * Auswahl (Berater hat nie konfiguriert) gilt standardAuswahl().
 *
 * @param {{opportunities?:Array<object>, signale?:object}} quellen
 * @param {Array<string>} [auswahl] Schlüssel in Wunschreihenfolge
 * @returns {Array<object>} gefüllte Kacheln
 */
export function verdichteKacheln(quellen = {}, auswahl, zusatz) {
  const schluessel = Array.isArray(auswahl) && auswahl.length ? auswahl : standardAuswahl();

  return schluessel
    .map((key) => kachelDefinition(key, zusatz))
    .filter(Boolean)
    .map((def) => fuelleKachel(def, quellen));
}

/**
 * Kopfzeile des Bretts: Gesamtertrag und Verteilung.
 *
 * ⚑ Kacheln mit offenem Ertrag (ERTRAG_OFFEN) fließen NICHT in `ertragGesamt`
 *   ein und erscheinen stattdessen in `ertragOffen` — sonst würde die Summe
 *   suggerieren, das Versicherungsgeschäft sei mitgerechnet.
 *
 * `anteile` ist nach Ertrag absteigend sortiert und enthält nur Kacheln mit
 * Ertrag > 0, damit die Verteilungsleiste keine Nullbalken zeichnet.
 *
 * @param {Array<object>} kacheln Ergebnis aus verdichteKacheln()
 * @returns {{chancenGesamt:number, ertragGesamt:number,
 *            ertragOffen:Array<string>,
 *            anteile:Array<{key:string, titel:string, ertrag:number, anteil:number}>}}
 */
export function ertragsUeberblick(kacheln) {
  const liste = Array.isArray(kacheln) ? kacheln : [];
  const gerechnet = liste.filter((k) => k.ertrag !== ERTRAG_OFFEN);
  const ertragGesamt = gerechnet.reduce((s, k) => s + zahl(k.ertrag), 0);

  const anteile = gerechnet
    .filter((k) => zahl(k.ertrag) > 0)
    .sort((a, b) => zahl(b.ertrag) - zahl(a.ertrag))
    .map((k) => ({
      key: k.key,
      titel: k.titel,
      ertrag: zahl(k.ertrag),
      // Ohne Gesamtertrag gäbe es eine Division durch 0 — dann ist der Anteil 0.
      anteil: ertragGesamt > 0 ? zahl(k.ertrag) / ertragGesamt : 0
    }));

  return {
    chancenGesamt: liste.reduce((s, k) => s + zahl(k.anzahl), 0),
    ertragGesamt,
    ertragOffen: liste.filter((k) => k.ertrag === ERTRAG_OFFEN).map((k) => k.key),
    anteile
  };
}

/**
 * Auswahl aus dem Konfigurator säubern, bevor sie ins Profil geschrieben wird:
 * unbekannte Schlüssel raus, Dubletten raus, Reihenfolge bleibt erhalten.
 *
 * @param {Array<string>} auswahl
 * @returns {Array<string>}
 */
export function bereinigeAuswahl(auswahl, zusatz) {
  const gesehen = new Set();
  const raus = [];
  for (const key of Array.isArray(auswahl) ? auswahl : []) {
    const k = String(key);
    const def = kachelDefinition(k, zusatz);
    // `abgedeckt` fliegt raus: sonst bliebe eine früher gewählte Kachel neben
    // der Opportunity-Karte stehen und zeigte dieselbe Chance zweimal.
    if (!def || def.abgedeckt || gesehen.has(k)) continue;
    gesehen.add(k);
    raus.push(k);
  }

  return raus;
}
