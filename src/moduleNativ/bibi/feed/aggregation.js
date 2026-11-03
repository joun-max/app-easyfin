// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „feed" — Verdichtung der Lern-/Fundstellen zu Feed-Karten.
//
// REINE FUNKTIONEN, KEIN I/O: kein mongoose, kein fetch, keine Env. Damit ist
// die Datei sowohl aus der API-Route (src/pages/api/bibi/feed.js) als auch aus
// dem Browser-Bereich (FeedBereich.jsx) und aus den Assertions
// (scripts/bibiFeedAssertions.mjs, `node` ohne Bundler) benutzbar.
//
// Die Feed-Karten fassen ausschließlich BELEGTE Quellen zusammen — jede Karte
// nennt ihre Herkunft, es wird nichts geschätzt und nichts hinzugerechnet:
//
//   wissen        BibiWikiEintrag über wissenSuchen({ seit, orgId })
//                 → gruppiert nach `typ` (kondition · erkenntnis · produktregel
//                   · kontakt · dokument · firma · kriterium · formular ·
//                   sonstiges)
//   opportunity   BibiOpportunitySnapshot (jüngster Stand des Mandanten)
//   wertlauf      WertlaufSnapshot (jüngster Stand, immer Vorschau)
//   pc24          Pc24Abgleich (jüngster Stand)
//   konditionen   BibiKonditionsLauf (jüngste Läufe)
//   kiLog         BibiKiLog (Kosten-/Aktivitätsprotokoll aus src/server/bibiKi.js)
//
// ⚑ Der Feed ist NUR-LESEND. Er löst keinen Lauf aus und schreibt nichts —
//   Martins Datenschutz-Direktive („ich möchte nicht, dass das aktuelle update
//   direkt unseren aktuellen datenstamm zerstört") gilt hier unverändert; die
//   Wächter-Zentrale im Feed-Kopf benutzt ausschließlich die bereits
//   vorhandenen Lauf-Aufrufe aus src/services/bibiKonditionsWaechter.js.
// ─────────────────────────────────────────────────────────────────────────────

/** Auswählbare Zeiträume des Feeds (Standard: 7 Tage). */
export const FEED_ZEITRAEUME = [
  { key: '24h', label: 'Letzte 24 Stunden', stunden: 24 },
  { key: '7t', label: 'Letzte 7 Tage', stunden: 24 * 7 },
  { key: '30t', label: 'Letzte 30 Tage', stunden: 24 * 30 },
  { key: 'alles', label: 'Ohne Zeitgrenze', stunden: 0 }
];

/** Voreinstellung des Zeitraumfilters. */
export const FEED_ZEITRAUM_STANDARD = '7t';

/** Wie viele Wissenseinträge eine Typgruppe als Beispiel ausweist. */
export const BEISPIELE_JE_TYP = 5;

/**
 * ISO-Zeitpunkt, ab dem der Feed liest — oder '' für „ohne Zeitgrenze".
 *
 * @param {string} key Schlüssel aus FEED_ZEITRAEUME
 * @param {Date} [jetzt]
 * @returns {string} ISO-String oder ''
 */
export function seitZeitpunkt(key, jetzt = new Date()) {
  const treffer = FEED_ZEITRAEUME.find((z) => z.key === String(key));
  const stunden = treffer ? treffer.stunden : 24 * 7;
  if (!stunden) return '';

  return new Date(jetzt.getTime() - stunden * 3600 * 1000).toISOString();
}

/** Deutsche Bezeichnungen der Wissenstypen (BIBI_WISSEN_TYPEN + Altbestand). */
export const WISSEN_TYP_LABEL = {
  kondition: 'Konditionen',
  kriterium: 'Finanzierungskriterien',
  kontakt: 'Kontakte',
  formular: 'Formulare',
  produktregel: 'Produktregeln',
  erkenntnis: 'Erkenntnisse',
  dokument: 'Dokumente',
  firma: 'Firmen',
  sonstiges: 'Sonstiges'
};

/** Anzeigename eines Typs (unbekannte Typen bleiben lesbar). */
export function typLabel(typ) {
  const k = String(typ ?? '').trim();

  return WISSEN_TYP_LABEL[k] || (k ? k : '(ohne Typ)');
}

/** Zahl aus beliebigem Wert; 0 statt NaN (Kennzahlen dürfen fehlen). */
function zahl(wert) {
  const n = Number(wert);

  return Number.isFinite(n) ? n : 0;
}

/** Zeitstempel eines Dokuments als ms — createdAt, sonst datum, sonst 0. */
export function zeitVon(doc) {
  const roh = doc?.createdAt ?? doc?.datum ?? doc?.updatedAt ?? '';
  const ms = new Date(roh).getTime();

  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Wissenseinträge nach Typ gruppieren, jüngste Gruppe zuerst.
 *
 * @param {Array<object>} eintraege Dokumente aus wissenSuchen()
 * @returns {Array<{typ:string, label:string, anzahl:number, neuesteMs:number,
 *                  anbieter:string[], beispiele:Array<object>}>}
 */
export function gruppiereWissen(eintraege) {
  const gruppen = new Map();

  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    const typ = String(e?.typ ?? '').trim() || 'sonstiges';
    if (!gruppen.has(typ)) {
      gruppen.set(typ, {
        typ,
        label: typLabel(typ),
        anzahl: 0,
        neuesteMs: 0,
        anbieter: [],
        beispiele: []
      });
    }
    const g = gruppen.get(typ);
    g.anzahl += 1;
    g.neuesteMs = Math.max(g.neuesteMs, zeitVon(e));

    const anbieter = String(e?.anbieter ?? '').trim();
    if (anbieter && !g.anbieter.includes(anbieter)) g.anbieter.push(anbieter);

    if (g.beispiele.length < BEISPIELE_JE_TYP) {
      g.beispiele.push({
        id: String(e?._id ?? ''),
        titel: String(e?.titel ?? '').trim(),
        anbieter,
        stand: String(e?.stand ?? ''),
        schluessel: String(e?.schluessel ?? ''),
        zeitMs: zeitVon(e)
      });
    }
  }

  return [...gruppen.values()].sort(
    (a, b) => b.neuesteMs - a.neuesteMs || b.anzahl - a.anzahl || a.typ.localeCompare(b.typ)
  );
}

/**
 * Karte „neue Wissenseinträge" — eine Karte für den gesamten Zeitraum, im
 * Inneren nach Typ gegliedert. Ohne Treffer entsteht KEINE Karte (der Feed soll
 * keine Leerkarten zeigen).
 *
 * @param {Array<object>} eintraege
 * @returns {object|null}
 */
export function wissensKarte(eintraege) {
  const gruppen = gruppiereWissen(eintraege);
  if (!gruppen.length) return null;

  const anzahl = gruppen.reduce((s, g) => s + g.anzahl, 0);

  return {
    art: 'wissen',
    // Deutsche Pluralform ausgeschrieben — „Wissenseintrage" mit angehängtem „e"
    // wäre falsch (Umlaut im Plural: Einträge).
    titel: anzahl === 1 ? '1 neuer Wissenseintrag' : `${anzahl} neue Wissenseinträge`,
    zeitMs: gruppen[0].neuesteMs,
    quelle: 'Bibi-Wissensdatenbank (bibiwikieintrags)',
    kennzahlen: gruppen.map((g) => ({ label: g.label, wert: g.anzahl })),
    gruppen
  };
}

/**
 * Karte zum jüngsten Opportunity-Snapshot: neue Chancen und die
 * Datenhygiene-Hinweise des Laufs.
 *
 * @param {object|null} snapshot BibiOpportunitySnapshot
 * @returns {object|null}
 */
export function opportunityKarte(snapshot) {
  if (!snapshot) return null;

  const k = snapshot.kennzahlen ?? {};
  const neue = Array.isArray(snapshot.neueSchluessel) ? snapshot.neueSchluessel : [];
  const hinweise = Array.isArray(snapshot.hinweise) ? snapshot.hinweise : [];

  return {
    art: 'opportunity',
    titel: `Bestands-Chancen: ${zahl(k.anzahl)} im Bestand${neue.length ? `, ${neue.length} neu` : ''}`,
    zeitMs: zeitVon(snapshot),
    quelle: 'Opportunity-Lauf (BibiOpportunitySnapshot)',
    kennzahlen: [
      { label: 'Chancen', wert: zahl(k.anzahl) },
      { label: 'Kunden', wert: zahl(k.kundenAnzahl) },
      { label: 'Volumen', wert: zahl(k.volumenGesamt), einheit: '€' },
      { label: 'Ersparnis p. a.', wert: zahl(k.ersparnisGesamt), einheit: '€' },
      { label: 'Dubletten weggerechnet', wert: zahl(k.dubletten) }
    ],
    neue: neue.slice(0, 12),
    neueGesamt: neue.length,
    hinweise,
    ausgeloestVon: String(snapshot.ausgeloestVon ?? ''),
    laufQuelle: String(snapshot.quelle ?? '')
  };
}

/**
 * Karte zum jüngsten Wertlauf-Snapshot (immer Vorschau — der Lauf schreibt
 * nichts, die Übernahme bleibt ein manueller Klick in der Dashboard-Karte).
 *
 * @param {object|null} snapshot WertlaufSnapshot
 * @returns {object|null}
 */
export function wertlaufKarte(snapshot) {
  if (!snapshot) return null;

  const k = snapshot.kennzahlen ?? {};
  const delta = zahl(k.vermoegenDelta);

  return {
    art: 'wertlauf',
    titel: `Objektwerte ${snapshot.monat || ''}`.trim() + `: ${zahl(k.objekteGesamt)} Objekt(e)`,
    zeitMs: zeitVon(snapshot),
    quelle: 'Objektwert-Lauf (WertlaufSnapshot)',
    vorschau: snapshot.trocken !== false,
    kennzahlen: [
      { label: 'Kunden', wert: zahl(k.kundenAnzahl) },
      { label: 'Objekte', wert: zahl(k.objekteGesamt) },
      { label: 'davon mit Wert', wert: zahl(k.objekteMitWert) },
      { label: 'Vermögen alt', wert: zahl(k.vermoegenAlt), einheit: '€' },
      { label: 'Vermögen neu', wert: zahl(k.vermoegenNeu), einheit: '€' },
      { label: 'Delta', wert: delta, einheit: '€' },
      { label: 'Felder zur Übernahme', wert: zahl(k.zieleGesamt) }
    ],
    hinweise: Array.isArray(snapshot.hinweise) ? snapshot.hinweise : [],
    ausgeloestVon: String(snapshot.ausgeloestVon ?? ''),
    laufQuelle: String(snapshot.quelleLauf ?? '')
  };
}

/**
 * Karte zum jüngsten PROCHECK24-Abgleich.
 *
 * @param {object|null} abgleich Pc24Abgleich
 * @returns {object|null}
 */
export function pc24Karte(abgleich) {
  if (!abgleich) return null;

  const k = abgleich.kennzahlen ?? {};
  const zeitraum = abgleich.zeitraum ?? {};

  return {
    art: 'pc24',
    titel: `PROCHECK24-Abgleich: ${zahl(k.gematcht)} gematcht, ${zahl(k.nurPc24)} nur bei PC24`,
    zeitMs: zeitVon(abgleich),
    quelle: 'PC24-Abgleich (Pc24Abgleich)',
    vorschau: abgleich.trocken !== false,
    zeitraum: `${zeitraum.von ?? ''} – ${zeitraum.bis ?? ''}`.trim(),
    kennzahlen: [
      { label: 'PC24-Vorgänge', wert: zahl(k.pc24Vorgaenge) },
      { label: 'EasyKredit-Vorgänge', wert: zahl(k.easykreditVorgaenge) },
      { label: 'gematcht', wert: zahl(k.gematcht) },
      { label: 'nur PC24', wert: zahl(k.nurPc24) },
      { label: 'nur EasyKredit', wert: zahl(k.nurEasykredit) },
      { label: 'unsicher', wert: zahl(k.unsicher) },
      { label: 'angelegt', wert: zahl(k.angelegt) }
    ],
    hinweise: Array.isArray(abgleich.hinweise) ? abgleich.hinweise : []
  };
}

/**
 * Karte über die jüngsten Konditionsläufe. Ein Lauf-Dokument = EINE Ermittlung
 * (Strecke × Plakette × PLZ × Zinsbindung), deshalb werden die Läufe eines
 * Tages zu einer Karte verdichtet.
 *
 * @param {Array<object>} laeufe BibiKonditionsLauf-Dokumente
 * @returns {object|null}
 */
export function konditionsKarte(laeufe) {
  const liste = Array.isArray(laeufe) ? laeufe : [];
  if (!liste.length) return null;

  const neuestesDatum = liste
    .map((l) => String(l?.datum ?? '').slice(0, 10))
    .filter(Boolean)
    .sort()
    .pop();
  const desTages = neuestesDatum
    ? liste.filter((l) => String(l?.datum ?? '').slice(0, 10) === neuestesDatum)
    : liste;

  const angebote = [];
  const anbieter = [];
  let fehlerhaft = 0;
  for (const lauf of desTages) {
    if (lauf?.fehler) fehlerhaft += 1;
    for (const a of Array.isArray(lauf?.angebote) ? lauf.angebote : []) {
      angebote.push({
        anbieter: String(a?.name ?? a?.produktAnbieterId ?? '').trim(),
        produkt: String(a?.produkt ?? '').trim(),
        sollZins: a?.sollZins,
        effektivZins: a?.effektivZins,
        zinsbindung: lauf?.zinsbindung,
        plz: String(lauf?.plz ?? '')
      });
      const name = String(a?.name ?? a?.produktAnbieterId ?? '').trim();
      if (name && !anbieter.includes(name)) anbieter.push(name);
    }
  }

  return {
    art: 'konditionen',
    titel: `Konditionslauf ${neuestesDatum || ''}`.trim() + `: ${angebote.length} Angebot(e)`,
    zeitMs: zeitVon(desTages[0]),
    quelle: 'Konditionslauf (BibiKonditionsLauf)',
    kennzahlen: [
      { label: 'Ermittlungen', wert: desTages.length },
      { label: 'Angebote', wert: angebote.length },
      { label: 'Anbieter', wert: anbieter.length },
      { label: 'Läufe mit Fehler', wert: fehlerhaft }
    ],
    anbieter,
    angebote: angebote.slice(0, 12),
    angeboteGesamt: angebote.length
  };
}

/**
 * KI-Kostenüberblick aus BibiKiLog: Aufrufe und Tokens je Aufgabe, dazu die
 * Summen für heute und die letzten sieben Tage.
 *
 * ⚑ Es werden KEINE Euro-Beträge gerechnet: BibiKiLog führt keine Preisfelder
 *   (siehe Schema in src/server/bibiKi.js), und Modellpreise gehören nicht
 *   hartkodiert in eine Feed-Anzeige.
 *
 * @param {Array<object>} logs BibiKiLog-Dokumente
 * @param {Date} [jetzt]
 * @returns {{tag:object, woche:object, jeAufgabe:Array<object>}}
 */
export function kiKosten(logs, jetzt = new Date()) {
  const liste = Array.isArray(logs) ? logs : [];
  const tagGrenze = new Date(jetzt.getTime() - 24 * 3600 * 1000).getTime();
  const wocheGrenze = new Date(jetzt.getTime() - 7 * 24 * 3600 * 1000).getTime();

  const leer = () => ({ aufrufe: 0, inputTokens: 0, outputTokens: 0, fehler: 0, dauerMs: 0 });
  const tag = leer();
  const woche = leer();
  const jeAufgabe = new Map();

  for (const l of liste) {
    const ms = zeitVon(l);
    const zaehl = (ziel) => {
      ziel.aufrufe += 1;
      ziel.inputTokens += zahl(l?.inputTokens);
      ziel.outputTokens += zahl(l?.outputTokens);
      ziel.dauerMs += zahl(l?.dauerMs);
      if (l?.erfolg === false) ziel.fehler += 1;
    };

    if (ms >= wocheGrenze) zaehl(woche);
    if (ms >= tagGrenze) zaehl(tag);

    const aufgabe = String(l?.aufgabe ?? 'unbenannt').trim() || 'unbenannt';
    if (!jeAufgabe.has(aufgabe)) {
      jeAufgabe.set(aufgabe, { aufgabe, modelle: [], ...leer() });
    }
    const eintrag = jeAufgabe.get(aufgabe);
    zaehl(eintrag);
    const modell = String(l?.modell ?? '').trim();
    if (modell && !eintrag.modelle.includes(modell)) eintrag.modelle.push(modell);
  }

  return {
    tag,
    woche,
    jeAufgabe: [...jeAufgabe.values()].sort(
      (a, b) => b.aufrufe - a.aufrufe || a.aufgabe.localeCompare(b.aufgabe)
    )
  };
}

/**
 * Alle Karten des Feeds, jüngste zuerst.
 *
 * @param {{wissen?:Array, opportunity?:object|null, wertlauf?:object|null,
 *          pc24?:object|null, konditionen?:Array}} quellen
 * @returns {Array<object>}
 */
export function feedKarten(quellen = {}) {
  const karten = [
    wissensKarte(quellen.wissen),
    opportunityKarte(quellen.opportunity),
    wertlaufKarte(quellen.wertlauf),
    pc24Karte(quellen.pc24),
    konditionsKarte(quellen.konditionen)
  ].filter(Boolean);

  return karten.sort((a, b) => b.zeitMs - a.zeitMs);
}

/**
 * Kopfzeile des Feeds: was hat Bibi im Zeitraum gelernt/gefunden.
 *
 * @param {{karten:Array, statistik?:object, zeitraum?:string}} p
 * @returns {{zeitraum:string, kartenAnzahl:number, neueEintraege:number,
 *            bestandGesamt:number, typenGesamt:number}}
 */
export function feedUeberblick({ karten = [], statistik = {}, zeitraum = FEED_ZEITRAUM_STANDARD }) {
  const wissen = karten.find((k) => k.art === 'wissen');
  const neueEintraege = wissen ? wissen.gruppen.reduce((s, g) => s + g.anzahl, 0) : 0;
  const werte = Object.values(statistik ?? {});

  return {
    zeitraum,
    kartenAnzahl: karten.length,
    neueEintraege,
    bestandGesamt: werte.reduce((s, n) => s + zahl(n), 0),
    typenGesamt: werte.length
  };
}
