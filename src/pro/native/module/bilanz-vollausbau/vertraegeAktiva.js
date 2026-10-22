// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Verträge des Kunden ↔ Bilanzpositionen zusammenführen.
//
// MARTINS AUFTRAG (21.08.2026, wörtlich): „alle diese Zusatzinformationen müssen
// auch mit den Verträgen gematcht werden in der Kundenansicht, bitte im
// gegenseitigen bezug die felder anpassen matchen und erweitern"
//
// WOZU. Die Vermögensbilanz führt Bank-, Bauspar-, LV-, Depot- und
// Beteiligungspositionen, die derselbe Kunde ZUSÄTZLICH als Verträge hat
// (Reiter Verträge). Bisher standen beide Welten unverbunden nebeneinander:
// die Bilanz zeigte „0,00 €" für Depots, während im Vertragsbestand ein Depot
// lag. Diese Datei bildet die Sparten des Vertragskatalogs auf die
// Bilanzzeilen ab und liest den Wert aus der spartenabhängigen Detailmaske.
//
// NUR LESEND und NUR für die Nur-Ansicht der Kundenakte: Es wird nichts in den
// Vorgang geschrieben. Die Übernahme in die Pro-Erfassung bleibt ein bewusster
// Klick in der Fallakte (Muster VertraegeUebernahmeDialog, kein Auto-Sync).
//
// ALIAS-FREI: Die Datei wird von scripts/*Assertions.mjs mit nacktem `node`
// geladen (gleiche Bauform wie vertragAusgabenMapping.js).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sparte (vertraege/sparten.js) → Bilanzzeile (AKTIVA_ZEILEN.key bzw.
 * Passiv-Schlüssel). Keys NIE umbenennen — sie stammen aus dem Katalog.
 */
export const SPARTE_ZU_BILANZ = {
  // Aktiva
  girokonto: 'bank',
  tagesgeld: 'bank',
  festgeld: 'bank',
  bausparen: 'bauspar',
  kapitalleben: 'lv',
  'gebrauchte-leben': 'lv',
  'leben-mit-buz': 'lv',
  rente: 'lv',
  riesterrente: 'lv',
  bav: 'lv',
  ausbildung: 'lv',
  sterbegeld: 'lv',
  pflegerente: 'lv',
  depot: 'depot',
  'investment-fonds': 'depot',
  beteiligung: 'beteilig',
  'kfz-pkw': 'fahrzeugW',
  'kfz-motorraeder': 'fahrzeugW',
  'kfz-wohnmobile': 'fahrzeugW',
  // Passiva
  baufinanzierung: 'immoDarl',
  anschlussfinanzierung: 'immoDarl',
  'forward-darlehen': 'immoDarl',
  modernisierungskredit: 'immoDarl',
  bauspardarlehen: 'immoDarl',
  kredit: 'verbind',
  ratenkredit: 'verbind',
  privatkredit: 'verbind',
  leasing: 'verbind'
};

/**
 * Wertfelder je Bilanzzeile, in Suchreihenfolge. Die Detailmasken benennen
 * denselben Sachverhalt unterschiedlich (Guthaben/Saldo/Stand/Rückkaufswert),
 * deshalb Kandidatenlisten statt einer festen Zuordnung — neue Masken mit
 * denselben Feldnamen greifen damit automatisch mit.
 */
const WERTFELDER = {
  bank: ['saldo', 'kontostand', 'guthaben', 'betrag'],
  bauspar: ['guthaben', 'sparguthaben', 'kontostand', 'stand', 'betrag'],
  lv: ['rueckkaufswert', 'rkw', 'guthaben', 'betrag'],
  depot: ['depotwert', 'marktwert', 'kurswert', 'betrag'],
  beteilig: ['anteilswert', 'marktwert', 'betrag'],
  fahrzeugW: ['marktwert', 'zeitwert', 'betrag'],
  immoDarl: ['restschuldAktuell', 'restschuld', 'darlehensbetrag'],
  verbind: ['restschuld', 'restschuldAktuell', 'darlehensbetrag', 'betrag']
};

/** Stichtagsfelder — ein Wert ohne Stichtag ist für die Bank wenig wert. */
const STANDFELDER = ['rueckkaufswertStand', 'depotwertStand', 'saldoStand', 'standVom', 'stand'];

function zahl(w) {
  if (w === null || w === undefined || w === '') return 0;
  const n = Number(String(w).replace(/\s/g, '').replace(',', '.'));

  return Number.isFinite(n) ? n : 0;
}

function text(w) {
  return String(w ?? '').trim();
}

/** Erster belegter Wert aus einer Kandidatenliste. */
function ersterWert(details, kandidaten) {
  for (const k of kandidaten ?? []) {
    const v = zahl(details?.[k]);
    if (v > 0) return { wert: v, feld: k };
  }

  return { wert: 0, feld: '' };
}

/**
 * Einen Vertrag auf eine Bilanzzeile abbilden.
 *
 * @returns {{zeile:string, wert:number, gesellschaft:string, nummer:string,
 *            stand:string, vertragId:string, sparte:string, feld:string}|null}
 *          null, wenn die Sparte keine Bilanzentsprechung hat.
 */
export function vertragZuBilanzzeile(vertrag) {
  const sparte = text(vertrag?.sparte);
  const zeile = SPARTE_ZU_BILANZ[sparte];
  if (!zeile) return null;

  // Stornierte Verträge zählen nicht — dieselbe Regel wie ohneStorno() in
  // proAnalyseRechnen.js (leerer Status zählt weiter mit).
  if (text(vertrag?.status).toLowerCase() === 'storniert') return null;

  const details = vertrag?.details ?? {};
  const { wert, feld } = ersterWert(details, WERTFELDER[zeile]);
  const stand = STANDFELDER.map((k) => text(details?.[k])).find(Boolean) ?? '';
  const id = vertrag?._id ?? vertrag?.id;

  return {
    zeile,
    sparte,
    wert,
    feld,
    stand,
    gesellschaft: text(vertrag?.gesellschaft),
    nummer: text(vertrag?.nummer),
    vertragId: id === undefined || id === null ? '' : String(id)
  };
}

/**
 * Alle Verträge nach Bilanzzeile bündeln.
 *
 * @returns {Map<string, {eintraege:Array, summe:number, mitWert:number}>}
 */
export function vertraegeNachBilanzzeile(vertraege) {
  const nach = new Map();

  for (const v of vertraege ?? []) {
    const t = vertragZuBilanzzeile(v);
    if (!t) continue;
    if (!nach.has(t.zeile)) nach.set(t.zeile, { eintraege: [], summe: 0, mitWert: 0 });
    const eintrag = nach.get(t.zeile);
    eintrag.eintraege.push(t);
    eintrag.summe += t.wert;
    if (t.wert > 0) eintrag.mitWert += 1;
  }

  return nach;
}

/**
 * Abweichung zwischen Bilanz und Vertragsbestand für EINE Zeile.
 *
 * `bilanzWert` ist der von der Bilanz gerechnete Betrag. Zurück kommt, was die
 * Oberfläche anzeigen soll — bewusst OHNE Automatik: Der Vermittler sieht die
 * Differenz und entscheidet in der Fallakte, ob er übernimmt.
 */
export function abgleichZeile(bilanzWert, gebuendelt) {
  const vertragsWert = Number(gebuendelt?.summe) || 0;
  const anzahl = (gebuendelt?.eintraege ?? []).length;
  if (!anzahl) return null;
  const bilanz = Number(bilanzWert) || 0;
  const differenz = vertragsWert - bilanz;

  return {
    anzahl,
    vertragsWert,
    bilanzWert: bilanz,
    differenz,
    // 'fehlt'  = Bilanz kennt die Position gar nicht (0 €, Verträge haben Wert)
    // 'weicht' = beide haben Werte, sie stimmen nicht überein
    // 'gleich' = passt (auf den Euro gerundet)
    lage:
      bilanz === 0 && vertragsWert > 0
        ? 'fehlt'
        : Math.round(differenz) === 0
          ? 'gleich'
          : 'weicht',
    ohneWert: anzahl - (Number(gebuendelt?.mitWert) || 0)
  };
}
