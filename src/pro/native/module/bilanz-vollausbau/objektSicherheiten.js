// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Objektbezogene Sichten auf Darlehen und Grundschulden.
//
// HINTERGRUND (Martins Auftrag, verbatim): „die immobilienansicht muss mit der
// Sicherheitenansicht pro objekt direkt erweitert werden … diese
// Darlehensdatenfelder müssen alle incl. Sonderprodukte in dem jeweiligen
// Objekt angezeigt und kalkuliert werden nicht erst dann unter allen gesamten
// immobilien direkt. Sicherheiten und Grundschuldabschnitt muss also immer
// separat für jede einzelene immobilie öffnungsbar sein."
//
// WICHTIG — KEIN DATENUMZUG: Darlehen bleiben in proAnalyse.immoDarlehen,
// Grundschulden in proAnalyse.grundschulden. Diese Datei liefert ausschließlich
// GEFILTERTE SICHTEN und gibt zu jedem Eintrag seinen ECHTEN Index im
// Gesamtarray mit — damit schreiben DarlehenEditor/PositionsListe weiter auf
// `<pfad>.<echterIndex>.<feld>` und BilanzVollausbau (Gesamt-Tab) sieht
// unverändert alle Positionen.
//
// Rechenkern: ausschließlich analysiereDarlehen() aus proAnalyseRechnen.js —
// hier wird nur summiert, keine zweite Darlehensmathematik.
// ─────────────────────────────────────────────────────────────────────────────
import { analysiereDarlehen } from '../../proAnalyseRechnen.js';

// ─────────────────────────────────────────────────────────────────────────────
// FINANZIERUNGSOBJEKT als SONDER-SCHLÜSSEL (additiv, 04.08.2026)
//
// Auftrag Martin (verbatim): „im hauptreiter immobilien, fehlt unter der
// Darlehenserfassung die gesamte neue Logik wie im Antragssteller"
//
// Die Bestandsobjekte sind INDEXBASIERT (`ep2-<i>`, objektZusatz[i]). Das
// Finanzierungsobjekt hat keinen Index in existingImmobilien — es bekommt
// deshalb die feste Kennung `finanzierungsobjekt`:
//
//   • DARLEHEN bleiben im BESTEHENDEN Array proAnalyse.immoDarlehen (immoId =
//     'finanzierungsobjekt'), Verknüpfungen in proAnalyse.darlehenGrundschuld
//     (id-basiert, objektneutral). Damit funktionieren DarlehenEditor
//     (nurImmoId) und alle Sichten OHNE Änderung.
//     BILANZ (geändert 06.08.2026, Martin: „die darlehen werden nicht
//     automatisch in die Vermögensbilanz übernommen"): BESTEHENDE Darlehen des
//     Finanzierungsobjekts zählen jetzt in Verbindlichkeiten und Kreditraten
//     (berechneBilanzVoll: foImmoRestschuld/foImmoRaten über immoId =
//     FINANZIERUNGSOBJEKT_ID). Die NEUE Finanzierung liegt nie in
//     immoDarlehen — keine Doppelung mit dem laufenden Vorgang.
//   • GRUNDSCHULDEN des Finanzierungsobjekts liegen dagegen in einem EIGENEN
//     Zweig (FINANZIERUNGSOBJEKT_GRUNDSCHULDEN), NICHT in
//     proAnalyse.grundschulden. Grund (nachgemessen 04.08.):
//     freieGrundschuldDetail() gruppiert nach JEDER vorkommenden Grundschuld-
//     immoId und nicht nach der Immobilienliste — eine FO-Grundschuld im
//     gemeinsamen Array erzeugte in der Vermögensbilanz eine Zeile mit
//     Marktwert 0 und konnte den Gesamtwert „freie Grundschuld" verfälschen.
//     Der eigene Zweig wird von bilanzDatenquelle.js gar nicht gelesen.
//   • Objektbezogene Zusatzangaben (Marktwert, Miete, Grundbuch, Abt. II) gehen
//     NICHT in proAnalyse.objektZusatz: das ist ein ARRAY, und schreibePfad()
//     würde einen String-Schlüssel darauf als `kopie[NaN]` ablegen — beim
//     nächsten JSON.stringify wäre der Zweig verloren. Eigener Zweig:
//     proAnalyse.finanzierungsobjektZusatz.
//   • darlehenOhneObjekt()/grundschuldenOhneObjekt() blenden die Kennung aus,
//     damit FO-Positionen im Gesamt-Tab nicht als „ohne Objektzuordnung"
//     erscheinen (s. u.).
// ─────────────────────────────────────────────────────────────────────────────

/** Feste Objektkennung des Finanzierungsobjekts (statt eines Array-Index). */
export const FINANZIERUNGSOBJEKT_ID = 'finanzierungsobjekt';

/** Eigener Ablagezweig der Zusatzangaben des Finanzierungsobjekts. */
export const FINANZIERUNGSOBJEKT_ZUSATZ = 'proAnalyse.finanzierungsobjektZusatz';

/**
 * Grundschulden (Abt. III) des Finanzierungsobjekts — EIGENER Zweig, damit die
 * Vermögensbilanz sie nicht mitrechnet (freieGrundschuldDetail gruppiert nach
 * jeder vorkommenden Grundschuld-immoId, unabhängig von der Immobilienliste).
 */
export const FINANZIERUNGSOBJEKT_GRUNDSCHULDEN = `${FINANZIERUNGSOBJEKT_ZUSATZ}.grundschulden`;

/** Klassik-Darlehensliste AM Finanzierungsobjekt (Immobile.jsx, unverändert). */
export const FINANZIERUNGSOBJEKT_KLASSIK_LOANS = 'financeObject.loanListCapture.loanList';

/** Diskriminator „keine bestehenden Darlehen" (Immobile.jsx/handleNoLoans). */
export const FINANZIERUNGSOBJEKT_KLASSIK_TYP = 'financeObject.loanListCapture.@type';
export const FINANZIERUNGSOBJEKT_KEINE_DARLEHEN =
  'KEINE_BESTEHENDE_DARLEHEN_DES_FINANZIERUNGSOBJEKTES';

/** Trägt eine Position (oder ein Objektschlüssel) die Finanzierungsobjekt-Kennung? */
export const istFinanzierungsobjekt = (wert) => gleicheId(wert, FINANZIERUNGSOBJEKT_ID);

/** ID-Vergleich immer über String (EP2-Ids sind Strings, Alt-Ids evtl. Zahlen). */
export const gleicheId = (a, b) =>
  a !== undefined && a !== null && b !== undefined && b !== null && String(a) === String(b);

/** Ist eine Objektzuordnung überhaupt gesetzt? */
export const hatObjektbezug = (wert) =>
  wert !== undefined && wert !== null && String(wert).trim() !== '';

const mitIndex = (liste) =>
  (Array.isArray(liste) ? liste : []).map((eintrag, index) => ({ eintrag, index }));

const runde = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * Darlehen eines Objekts — als [{ eintrag, index }] mit dem echten Index im
 * Gesamtarray (Schreibpfad!).
 * @param {Array}  liste    proAnalyse.immoDarlehen
 * @param {string} immoId   id der Bestandsimmobilie (z. B. 'ep2-0')
 */
export function darlehenDesObjekts(liste, immoId) {
  return mitIndex(liste).filter((e) => gleicheId(e.eintrag?.immoId, immoId));
}

/**
 * Darlehen OHNE Objektzuordnung — und zusätzlich solche, deren immoId auf kein
 * bekanntes Objekt mehr zeigt (z. B. Objekt in EP2 gelöscht). Sie würden sonst
 * in keinem Objektabschnitt auftauchen und wären unsichtbar.
 * @param {Array} liste        proAnalyse.immoDarlehen
 * @param {Array} bekannteIds  ids aller sichtbaren Objekte
 */
export function darlehenOhneObjekt(liste, bekannteIds) {
  const ids = (Array.isArray(bekannteIds) ? bekannteIds : []).map(String);
  return mitIndex(liste).filter((e) => {
    const id = e.eintrag?.immoId;
    if (!hatObjektbezug(id)) return true;
    // Additiv 04.08.: Positionen des Finanzierungsobjekts haben ihren eigenen
    // Abschnitt im Immobilie-Reiter — sie sind NICHT „ohne Objektzuordnung".
    if (istFinanzierungsobjekt(id)) return false;
    return !ids.includes(String(id));
  });
}

/** Grundschulden eines Objekts — analog mit echtem Index. */
export function grundschuldenDesObjekts(liste, immoId) {
  return mitIndex(liste).filter((e) => gleicheId(e.eintrag?.immoId, immoId));
}

/** Grundschulden ohne (bzw. mit unbekannter) Objektzuordnung. */
export function grundschuldenOhneObjekt(liste, bekannteIds) {
  const ids = (Array.isArray(bekannteIds) ? bekannteIds : []).map(String);
  return mitIndex(liste).filter((e) => {
    const id = e.eintrag?.immoId;
    if (!hatObjektbezug(id)) return true;
    // Additiv 04.08.: siehe darlehenOhneObjekt — Finanzierungsobjekt-Kennung
    // gehört in ihren eigenen Abschnitt, nicht in die Restliste.
    if (istFinanzierungsobjekt(id)) return false;
    return !ids.includes(String(id));
  });
}

// Die LESER des Finanzierungsobjekts (synthetische Immobilienform, Klassik-
// Darlehensbrücke) liegen bewusst in finanzierungsobjektSicherheiten.js:
// diese Datei bleibt importarm (nur proAnalyseRechnen), weil die bestehende
// Assertions-Suite (scripts/immoSicherheitenAssertions.mjs) genau diese eine
// Importzeile umbiegt und sie ohne React/Alias-Auflösung laden muss.

/** Nur die echten Indizes einer gefilterten Sicht (Prop `nurIndizes`). */
export const indizesVon = (sicht) => (Array.isArray(sicht) ? sicht.map((e) => e.index) : []);

/**
 * Vorlage eines neuen Darlehens. Mit `immoId` legt „+ Darlehen erfassen" die
 * Position direkt im richtigen Objekt an (objektTyp 'bestand' wie im Shortcut
 * „Darlehen aus dieser Grundschuld anlegen", GrundschuldErfassung).
 */
export function neuesDarlehen(immoId) {
  return {
    id: `darl-${Date.now()}`,
    art: 'Immobiliendarlehen',
    zinsbindungJahre: 10,
    laufzeitJahre: 30,
    ...(hatObjektbezug(immoId) ? { immoId, objektTyp: 'bestand' } : {})
  };
}

/**
 * Summen der Kopfzeile eines Objektabschnitts: ∑ Restschuld und ∑ Rate über die
 * Darlehen DIESES Objekts. Basis ist analysiereDarlehen() (dieselbe Quelle wie
 * die Mosaik-Kacheln); unvollständige Darlehen fallen auf die erfassten Rohwerte
 * zurück und werden gezählt, damit die Kopfzeile nicht stumm zu niedrig ist.
 *
 * @param {Array} sicht  Ergebnis von darlehenDesObjekts() ODER rohe Darlehen
 */
export function objektDarlehenSummen(sicht) {
  const liste = Array.isArray(sicht) ? sicht : [];
  let restschuld = 0;
  let rate = 0;
  let unvollstaendig = 0;
  liste.forEach((e) => {
    const d = e && Object.prototype.hasOwnProperty.call(e, 'eintrag') ? e.eintrag : e;
    const a = analysiereDarlehen(d);
    if (a.ok) {
      restschuld += Number(a.rsAktuell) || 0;
      rate += Number(a.rate) || 0;
    } else {
      unvollstaendig += 1;
      restschuld += Number(d?.restschuldAktuell) || 0;
      rate += Number(d?.rate) || 0;
    }
  });

  return {
    anzahl: liste.length,
    restschuld: runde(restschuld),
    rate: runde(rate),
    unvollstaendig
  };
}

/** Nominale Grundschuldsumme einer Objektsicht (Kopfzeile). */
export function objektGrundschuldSumme(sicht) {
  return runde(
    (Array.isArray(sicht) ? sicht : []).reduce((s, e) => {
      const g = e && Object.prototype.hasOwnProperty.call(e, 'eintrag') ? e.eintrag : e;
      return s + (Number(g?.betrag) || 0);
    }, 0)
  );
}
