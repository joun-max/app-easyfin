// ─────────────────────────────────────────────────────────────────────────────
// Kaufpreis-Besonderheiten im Finanzbedarf (Familienverkauf & Wertansatz)
//
// Reines Regelwerk — kein React, kein Netz, kein Formik. Damit ist die Logik
// per `npm run test:familienverkauf` prüfbar; die Oberfläche
// (FamilienverkaufBlock.jsx) ruft nur noch diese Funktionen auf.
//
// Zwei fachlich getrennte Automatismen:
//
//  1) GRUNDERWERBSTEUER-BEFREIUNG (Klassik UND Pro)
//     Beim Familienverkauf entfällt die Grunderwerbsteuer ganz (§ 3 Nr. 4/6
//     GrEStG: Ehegatten, eingetragene Lebenspartner, Verwandte in gerader
//     Linie) oder nur anteilig — z. B. wenn Eltern an Kind UND Schwiegerkind
//     verkaufen und nur der Kind-Anteil befreit ist. Der befreite Anteil wird
//     als Prozentsatz des Kaufpreises erfasst und in einen reduzierten
//     Steuersatz umgerechnet; dadurch bleibt die Steuer auch dann richtig,
//     wenn der Kaufpreis später noch geändert wird.
//
//  2) KAUFPREIS NACH WERTANSATZ (nur EasyBaufi Pro)
//     Steht keine Grunderwerbsteuer im Vorgang, ist der erfasste Kaufpreis
//     häufig nicht der notariell protokollierte Preis, sondern der Wert laut
//     Gutachten/easyValue. Die Differenz zwischen Wertansatz und wirklich
//     gezahltem Kaufpreis gehört dann in „davon bereits beglichene Kosten" —
//     sonst rechnet der Finanzbedarf einen Kapitalbedarf aus, den es gar
//     nicht gibt. Warum der Ansatz abweicht, wird als Grund festgehalten.
//
// Fachliche Hinweise in GRUENDE sind Beraterhinweise für die interne Akte,
// KEINE Rechtsberatung und kein Kundentext — vor Verwendung in Kunden- oder
// Bankunterlagen ist die juristische Freigabe einzuholen.
// ─────────────────────────────────────────────────────────────────────────────

import { cities } from '../../../../data/cities.js';
import { zipCode } from '../../../../data/germanstate.js';

/** Ablagezweig der Besonderheiten in der Akte (Suite-Zusatz, kein EP2-Feld). */
export const BESONDERHEIT_BASIS = 'proAnalyse.finanzbedarf';
export const PFAD_GREST_BEFREIUNG = `${BESONDERHEIT_BASIS}.grestBefreiung`;
export const PFAD_KAUFPREIS_ABWEICHUNG = `${BESONDERHEIT_BASIS}.kaufpreisAbweichung`;

/** Umfang der Grunderwerbsteuer-Befreiung. */
export const BEFREIUNG = {
  VOLL: 'VOLL',
  TEIL: 'TEIL',
  KEINE: 'KEINE'
};

/**
 * Rückfall-Steuersatz, wenn weder ein erfasster Satz noch eine PLZ vorliegt.
 * Entspricht dem Wert, den Vorhaban.jsx bereits als Default schreibt.
 */
export const STANDARD_SATZ = 6;

/**
 * Gesetzestexte zum Ausklappen (Auszug, amtliches Werk nach § 5 UrhG).
 * Interne Beraterinformation — KEINE Rechtsberatung und kein Kundentext.
 */
export const NORMEN = {
  GREST_BAGATELL: {
    kurz: '§ 3 Nr. 1 GrEStG',
    titel: 'Allgemeine Ausnahmen von der Besteuerung',
    text: 'Von der Besteuerung sind ausgenommen: der Erwerb eines Grundstücks, wenn der für die Berechnung der Steuer maßgebende Wert (§ 8 Abs. 1 in Verbindung mit § 9) 2 500 Euro nicht übersteigt.'
  },
  GREST_SCHENKUNG: {
    kurz: '§ 3 Nr. 2 GrEStG',
    titel: 'Erwerb von Todes wegen und Schenkungen',
    text: 'Von der Besteuerung sind ausgenommen: der Grundstückserwerb von Todes wegen und Grundstücksschenkungen unter Lebenden im Sinne des Erbschaftsteuer- und Schenkungsteuergesetzes. Schenkungen unter einer Auflage unterliegen der Besteuerung jedoch hinsichtlich des Werts solcher Auflagen, die bei der Schenkungsteuer abziehbar sind.'
  },
  GREST_MITERBEN: {
    kurz: '§ 3 Nr. 3 GrEStG',
    titel: 'Erwerb durch Miterben',
    text: 'Von der Besteuerung sind ausgenommen: der Erwerb eines zum Nachlass gehörigen Grundstücks durch Miterben zur Teilung des Nachlasses.'
  },
  GREST_EHEGATTE: {
    kurz: '§ 3 Nr. 4 GrEStG',
    titel: 'Erwerb durch Ehegatten oder Lebenspartner',
    text: 'Von der Besteuerung sind ausgenommen: der Grundstückserwerb durch den Ehegatten oder den Lebenspartner des Veräußerers.'
  },
  GREST_SCHEIDUNG: {
    kurz: '§ 3 Nr. 5 und 5a GrEStG',
    titel: 'Erwerb nach Scheidung oder Aufhebung der Lebenspartnerschaft',
    text: 'Von der Besteuerung sind ausgenommen: der Grundstückserwerb durch den früheren Ehegatten des Veräußerers im Rahmen der Vermögensauseinandersetzung nach der Scheidung; Entsprechendes gilt für den früheren Lebenspartner nach der Aufhebung der Lebenspartnerschaft.'
  },
  GREST_GERADE_LINIE: {
    kurz: '§ 3 Nr. 6 GrEStG',
    titel: 'Erwerb durch Verwandte in gerader Linie',
    text: 'Von der Besteuerung sind ausgenommen: der Erwerb eines Grundstücks durch Personen, die mit dem Veräußerer in gerader Linie verwandt sind. Den Abkömmlingen stehen die Stiefkinder gleich. Den in den Sätzen 1 und 2 genannten Personen stehen deren Ehegatten oder deren Lebenspartner gleich.'
  },
  GREST_GEGENLEISTUNG: {
    kurz: '§ 8 Abs. 1, § 9 Abs. 1 Nr. 1 GrEStG',
    titel: 'Bemessungsgrundlage ist die Gegenleistung',
    text: '§ 8 Abs. 1: Die Steuer bemisst sich nach dem Wert der Gegenleistung. — § 9 Abs. 1 Nr. 1: Als Gegenleistung gelten bei einem Kauf der Kaufpreis einschließlich der vom Käufer übernommenen sonstigen Leistungen und der dem Verkäufer vorbehaltenen Nutzungen.'
  },
  GREST_MEISTGEBOT: {
    kurz: '§ 1 Abs. 1 Nr. 4, § 9 Abs. 1 Nr. 4 GrEStG',
    titel: 'Meistgebot in der Zwangsversteigerung',
    text: 'Der Grunderwerbsteuer unterliegt das Meistgebot im Zwangsversteigerungsverfahren. Als Gegenleistung gilt dabei das Meistgebot einschließlich der Rechte, die nach den Versteigerungsbedingungen bestehen bleiben.'
  },
  GREST_ERBBAU: {
    kurz: '§ 2 Abs. 2 Nr. 1 GrEStG',
    titel: 'Erbbaurechte stehen Grundstücken gleich',
    text: 'Den Grundstücken stehen gleich: Erbbaurechte. Der Erwerb eines Erbbaurechts löst damit dieselbe Grunderwerbsteuer aus wie der Erwerb eines Grundstücks — Bemessungsgrundlage ist die Gegenleistung für das Erbbaurecht.'
  },
  GREST_SATZ: {
    kurz: '§ 11 Abs. 1 GrEStG, Art. 105 Abs. 2a GG',
    titel: 'Höhe des Steuersatzes',
    text: '§ 11 Abs. 1 GrEStG: Die Steuer beträgt 3,5 vom Hundert. Die Länder dürfen den Steuersatz seit 2006 abweichend bestimmen (Art. 105 Abs. 2a Satz 2 GG) — deshalb liegt er je nach Bundesland heute zwischen 3,5 % und 6,5 %.'
  }
};

/**
 * Gründe für eine vom protokollierten Kaufpreis abweichende Erfassung bzw. für
 * eine fehlende Grunderwerbsteuer.
 *
 *  - `grestBefreiung`  typische Steuerfolge; nur ein VORSCHLAG für den Dialog,
 *                      der Berater kann sie im Dialog immer überschreiben
 *  - `freitext`        true = Freitextfeld ist Pflicht
 *  - `hinweis`         worum es in diesem Fall geht (Hover-Erklärung)
 *  - `steuer`          steuerliche Auswirkung — steht IMMER unter dem Hinweis
 *  - `norm`            Schlüssel in NORMEN; Gesetzestext zum Ausklappen
 *
 * Alles davon ist interne Beraterinformation, KEINE Rechtsberatung und kein
 * freigegebener Kunden- oder Banktext.
 */
export const GRUENDE = [
  {
    wert: 'FAMILIENVERKAUF',
    label: 'Familienverkauf — Verwandte in gerader Linie',
    grestBefreiung: BEFREIUNG.VOLL,
    hinweis:
      'Verkauf zwischen Personen in gerader Linie: Eltern oder Großeltern an Kinder bzw. Enkel. Stiefkinder und die Ehegatten der Abkömmlinge (Schwiegerkinder) stehen ihnen gleich.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entfällt vollständig — 0 €. Verkauft nur ein Elternteil an Kind UND Schwiegerkind, ist nur der Anteil des eigenen Kindes befreit; dann „nur anteilig" wählen.',
    norm: 'GREST_GERADE_LINIE'
  },
  {
    wert: 'EHEGATTEN',
    label: 'Verkauf unter Ehegatten / eingetragenen Lebenspartnern',
    grestBefreiung: BEFREIUNG.VOLL,
    hinweis:
      'Ein Ehegatte oder eingetragener Lebenspartner erwirbt vom anderen — etwa beim Wechsel vom Allein- ins Miteigentum.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entfällt vollständig — 0 €. Die Befreiung greift unabhängig vom Güterstand, verlangt aber eine bestehende Ehe bzw. Lebenspartnerschaft im Zeitpunkt der Beurkundung.',
    norm: 'GREST_EHEGATTE'
  },
  {
    wert: 'SCHEIDUNG',
    label: 'Vermögensauseinandersetzung nach Scheidung',
    grestBefreiung: BEFREIUNG.VOLL,
    hinweis:
      'Der frühere Ehegatte übernimmt das gemeinsame Objekt im Zuge der Vermögensauseinandersetzung nach der Scheidung.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entfällt vollständig — 0 €, sofern der Erwerb erkennbar zur Auseinandersetzung des gemeinsamen Vermögens gehört. Für die Bank gehört die Scheidungsfolgenvereinbarung in die Unterlagen.',
    norm: 'GREST_SCHEIDUNG'
  },
  {
    wert: 'ERBAUSEINANDERSETZUNG',
    label: 'Erbauseinandersetzung / Erwerb eines Miterbenanteils',
    grestBefreiung: BEFREIUNG.VOLL,
    hinweis:
      'Ein Miterbe übernimmt das Nachlassgrundstück und zahlt die übrigen Erben aus (Abfindung, Gleichstellungsgeld).',
    steuer:
      'Steuerlich: Grunderwerbsteuer entfällt vollständig — 0 €, solange der Erwerb der Teilung des Nachlasses dient. Kauft der Miterbe dagegen von einem Dritten hinzu, fällt darauf reguläre Steuer an.',
    norm: 'GREST_MITERBEN'
  },
  {
    wert: 'VORWEGGENOMMENE_ERBFOLGE',
    label: 'Vorweggenommene Erbfolge / gemischte Schenkung',
    grestBefreiung: BEFREIUNG.TEIL,
    hinweis:
      'Die Übergabe erfolgt teils unentgeltlich, teils gegen Gegenleistung — etwa übernommene Darlehen, Gleichstellungsgeld an Geschwister oder ein vorbehaltenes Wohnrecht.',
    steuer:
      'Steuerlich: Der geschenkte Teil bleibt frei, der entgeltliche Teil ist grunderwerbsteuerpflichtig. Befreiten Anteil in Prozent erfassen. Zwischen Verwandten in gerader Linie greift zusätzlich die volle Befreiung nach § 3 Nr. 6 GrEStG.',
    norm: 'GREST_SCHENKUNG'
  },
  {
    wert: 'GESCHWISTER',
    label: 'Verkauf unter Geschwistern',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Ein Geschwisterteil kauft vom anderen. Geschwister sind Seitenlinie, nicht gerade Linie — ein häufiger Irrtum in der Beratung.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an. Nur wenn der Erwerb zugleich der Teilung eines gemeinsamen Nachlasses dient, greift die Befreiung für Miterben (§ 3 Nr. 3 GrEStG).',
    norm: 'GREST_GERADE_LINIE'
  },
  {
    wert: 'BAGATELLGRENZE',
    label: 'Bagatellgrenze — Gegenleistung bis 2.500 €',
    grestBefreiung: BEFREIUNG.VOLL,
    hinweis:
      'Die gesamte Gegenleistung übersteigt 2.500 € nicht — praktisch bei Restflächen, Wegeanteilen oder symbolischen Kaufpreisen.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entfällt vollständig — 0 €. Es handelt sich um eine Freigrenze, nicht um einen Freibetrag: schon 2.500,01 € Gegenleistung machen den vollen Betrag steuerpflichtig.',
    norm: 'GREST_BAGATELL'
  },
  {
    wert: 'TEILVERKAUF',
    label: 'Teilverkauf / Erwerb eines Miteigentumsanteils',
    grestBefreiung: BEFREIUNG.TEIL,
    hinweis:
      'Erworben wird nur ein Bruchteil, etwa ein hälftiger Miteigentumsanteil oder eine Teilfläche.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt nur auf die Gegenleistung für den erworbenen Anteil an. Den nicht erworbenen bzw. befreiten Anteil in Prozent erfassen — der Steuersatz wird entsprechend reduziert.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'BEKANNTENKREIS',
    label: 'Verkauf im Bekanntenkreis',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Verkauf an Bekannte ohne Makler und ohne Bieterverfahren; der Preis liegt typischerweise unter dem Verkehrswert.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an — Bemessungsgrundlage ist der beurkundete Kaufpreis, nicht der Verkehrswert. Der niedrigere Preis senkt die Steuer, begründet aber keine Befreiung.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'FREUNDSCHAFTSPREIS',
    label: 'Freundschaftspreis unter Marktwert',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Bewusst vereinbarter Preisnachlass gegenüber dem Verkehrswert, ohne verwandtschaftliche Nähe.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an, bemessen am Kaufpreis. Bei deutlicher Abweichung prüft das Finanzamt zusätzlich eine gemischte Schenkung — dann kann Schenkungsteuer auf die Differenz anfallen.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'MITARBEITERKAUF',
    label: 'Mitarbeiter-/Werkswohnungskauf vom Arbeitgeber',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Der Arbeitgeber verkauft verbilligt an die eigene Belegschaft; Nachweis der Werksbindung mit einreichen.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an, bemessen am tatsächlichen Kaufpreis. Der Preisnachlass kann zusätzlich als geldwerter Vorteil lohnsteuer- und sozialversicherungspflichtig sein.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'MIETERKAUF',
    label: 'Mieterkauf / Ausübung eines Vorkaufsrechts',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Der Mieter kauft die selbst bewohnte Wohnung, häufig mit Mieterrabatt gegenüber dem freien Verkauf.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an, bemessen am Kaufpreis laut Kaufvertrag bzw. am Preis, zu dem das Vorkaufsrecht ausgeübt wird.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'NIESSBRAUCH',
    label: 'Nießbrauch / Wohnrecht mindert den Kaufpreis',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Ein in Abteilung II eingetragenes Nießbrauch- oder Wohnrecht bleibt bestehen und mindert den Kaufpreis um seinen Kapitalwert.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an. Bleibt das Recht bestehen, gehört sein Kapitalwert als vorbehaltene Nutzung zur Gegenleistung und erhöht die Bemessungsgrundlage — die Steuer ist also höher als der reine Kaufpreis vermuten lässt.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'LEIBRENTE',
    label: 'Verkauf gegen Leibrente / Wohnrecht auf Lebenszeit',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Statt einer Einmalzahlung wird eine laufende Rente oder ein lebenslanges Wohnrecht vereinbart.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an. Gegenleistung ist der kapitalisierte Barwert der Rente bzw. des Wohnrechts, nicht die Summe der einzelnen Zahlungen.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'ERBBAURECHT',
    label: 'Erbbaurecht — Grundstück nicht im Kaufpreis',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Gekauft wird nur das Erbbaurecht am Gebäude; das Grundstück bleibt beim Erbbaurechtsgeber (laufender Erbbauzins).',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an — Erbbaurechte stehen Grundstücken gleich. Zur Gegenleistung zählt neben dem Kaufpreis auch der kapitalisierte Erbbauzins.',
    norm: 'GREST_ERBBAU'
  },
  {
    wert: 'SANIERUNGSSTAU',
    label: 'Instandhaltungsstau im Preis berücksichtigt',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Der Kaufpreis ist um den Sanierungsbedarf gemindert; der Wert nach Sanierung liegt darüber.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an, bemessen am gezahlten Kaufpreis. Achtung: Verpflichtet der Vertrag zugleich zur Sanierung durch den Verkäufer oder ein verbundenes Unternehmen, zieht das Finanzamt diese Kosten in die Bemessungsgrundlage („einheitliches Vertragswerk").',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'SCHNELLVERKAUF',
    label: 'Schnell-/Notverkauf (Zeitdruck des Verkäufers)',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis: 'Der Verkäufer braucht kurzfristig Liquidität und geht dafür unter den Verkehrswert.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an, bemessen am niedrigeren Kaufpreis. Der Abschlag zum Verkehrswert ist keine Befreiung, für die Bank aber stille Reserve im Beleihungswert.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'ZWANGSVERSTEIGERUNG',
    label: 'Zwangsversteigerung / Verkauf aus der Insolvenz',
    grestBefreiung: BEFREIUNG.KEINE,
    hinweis:
      'Erwerb durch Zuschlag im Versteigerungstermin oder aus der Insolvenzmasse; der Zuschlag liegt regelmäßig unter dem Gerichtsgutachten.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt REGULÄR an. Bemessungsgrundlage ist das Meistgebot einschließlich bestehen bleibender Rechte — nicht der Verkehrswert aus dem Gutachten.',
    norm: 'GREST_MEISTGEBOT'
  },
  {
    wert: 'SONSTIGES',
    label: 'Sonstiger Grund (Freitext)',
    grestBefreiung: BEFREIUNG.KEINE,
    freitext: true,
    hinweis:
      'Für Konstellationen, die keiner der obigen Punkte trifft. Bitte im Freitext festhalten, warum der erfasste Wert vom protokollierten Kaufpreis abweicht.',
    steuer:
      'Steuerlich: ohne Befreiungstatbestand fällt die Grunderwerbsteuer regulär an — bemessen an der Gegenleistung. Befreiung nur setzen, wenn ein Tatbestand des § 3 GrEStG wirklich vorliegt.',
    norm: 'GREST_GEGENLEISTUNG'
  }
];

/** Gründe, die typischerweise eine (Teil-)Befreiung tragen — für die Abfrage. */
export const GRUENDE_MIT_BEFREIUNG = GRUENDE.filter((g) => g.grestBefreiung !== BEFREIUNG.KEINE);

/** Grund-Definition zu einem Schlüssel; undefined bei unbekanntem Schlüssel. */
export function grundNachWert(wert) {
  return GRUENDE.find((g) => g.wert === wert);
}

/** Gesetzestext-Eintrag zu einem Grund; undefined, wenn keiner hinterlegt ist. */
export function normZuGrund(wert) {
  const schluessel = grundNachWert(wert)?.norm;
  return schluessel ? NORMEN[schluessel] : undefined;
}

/** Anzeigetext eines Grundes inkl. Freitext-Zusatz. */
export function grundLabel(wert, freitext) {
  const grund = grundNachWert(wert);
  if (!grund) return String(freitext ?? '').trim() || '';
  const zusatz = String(freitext ?? '').trim();
  return zusatz ? `${grund.label}: ${zusatz}` : grund.label;
}

function zahl(wert) {
  const n = Number(wert);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Grunderwerbsteuersatz des Bundeslands anhand der Objekt-PLZ.
 * @returns {number|null} Satz in Prozent, null wenn die PLZ unbekannt ist.
 */
export function grestSatzAusPlz(plz) {
  const roh = String(plz ?? '').trim();
  if (!roh) return null;
  const nummer = Number(roh);
  if (!Number.isFinite(nummer)) return null;
  const ort = zipCode.find((z) => Number(z.Plz) === nummer);
  if (!ort) return null;
  const land = cities.find((c) => c.id === ort.id);
  const satz = land ? Number(land.rate) : NaN;
  return Number.isFinite(satz) ? satz : null;
}

/**
 * Regulärer (unbefreiter) Steuersatz für diesen Vorgang.
 * Reihenfolge: bereits erfasster Prozentsatz → Bundesland laut PLZ → Standard.
 */
export function ermittleRegelSatz({ transferTax, plz } = {}) {
  const worth = Number(transferTax?.worth);
  if (transferTax?.unit === 'PROZENT' && Number.isFinite(worth) && worth > 0) return worth;
  const ausPlz = grestSatzAusPlz(plz);
  if (ausPlz != null && ausPlz > 0) return ausPlz;
  return STANDARD_SATZ;
}

/**
 * Grunderwerbsteuer in Euro aus dem erfassten Feld — egal ob Prozent oder Euro.
 * Bildet exakt die Rechnung aus AuthContext.getPrice() nach.
 */
export function grestEuro({ transferTax, kaufpreis } = {}) {
  const worth = zahl(transferTax?.worth);
  if (transferTax?.unit === 'EURO') return worth;
  return (zahl(kaufpreis) * worth) / 100;
}

/**
 * Liegt im Vorgang überhaupt eine Grunderwerbsteuer? (0 € zählt als „keine".)
 */
export function hatGrunderwerbsteuer({ transferTax, kaufpreis } = {}) {
  return grestEuro({ transferTax, kaufpreis }) > 0;
}

/**
 * Steuersatz nach anteiliger Befreiung.
 * @param {number} regelSatz        regulärer Landessatz in Prozent
 * @param {number} befreiterAnteil  befreiter Anteil des Kaufpreises in Prozent
 */
export function reduzierterSatz(regelSatz, befreiterAnteil) {
  const satz = zahl(regelSatz);
  const anteil = Math.min(100, Math.max(0, zahl(befreiterAnteil)));
  return Number((((100 - anteil) * satz) / 100).toFixed(4));
}

/**
 * Feldwerte für `finPurpose.incidentalCosts.realEstateTransferTax`.
 *
 * VOLL  → 0 € fest (bleibt 0, auch wenn der Kaufpreis später wechselt)
 * TEIL  → reduzierter Prozentsatz (rechnet bei Kaufpreisänderung mit)
 * KEINE → regulärer Prozentsatz
 */
export function befreiungsFelder({ befreiung, befreiterAnteil, regelSatz } = {}) {
  const satzRegel = zahl(regelSatz);
  if (befreiung === BEFREIUNG.VOLL) {
    return { unit: 'EURO', worth: 0, angewandterSatz: 0 };
  }
  if (befreiung === BEFREIUNG.TEIL) {
    const satz = reduzierterSatz(satzRegel, befreiterAnteil);
    if (satz <= 0) return { unit: 'EURO', worth: 0, angewandterSatz: 0 };
    return { unit: 'PROZENT', worth: satz, angewandterSatz: satz };
  }
  return { unit: 'PROZENT', worth: satzRegel, angewandterSatz: satzRegel };
}

/**
 * Prüft die Eingaben des Befreiungs-Dialogs.
 * @returns {string|null} Fehlertext oder null
 */
export function pruefeBefreiung({ befreiung, befreiterAnteil } = {}) {
  if (befreiung !== BEFREIUNG.TEIL) return null;
  const anteil = Number(befreiterAnteil);
  if (!Number.isFinite(anteil) || anteil <= 0) {
    return 'Bitte den befreiten Anteil in Prozent erfassen (z. B. 50 % bei Verkauf an Kind und Schwiegerkind).';
  }
  if (anteil >= 100) {
    return 'Ein Anteil von 100 % ist die vollständige Befreiung — bitte oben „vollständig" wählen.';
  }
  return null;
}

/**
 * Kaufpreis nach Wertansatz: Differenz zum protokollierten Preis ermitteln und
 * in „davon bereits beglichene Kosten" ausweisen.
 *
 * Der Lauf ist wiederholbar: eine bereits eingestellte Differenz aus einem
 * früheren Lauf (`fruehereDifferenz`) wird herausgerechnet, damit sich der
 * Betrag bei einer Korrektur nicht aufaddiert.
 *
 * @returns {{fehler: string}|{fehler: null, differenz: number, kaufpreisNeu: number,
 *           beglicheneKostenNeu: number}}
 */
export function kaufpreisAbweichung({
  wertansatz,
  protokollierterKaufpreis,
  beglicheneKostenIst = 0,
  fruehereDifferenz = 0
} = {}) {
  const wert = zahl(wertansatz);
  const preis = zahl(protokollierterKaufpreis);
  if (wert <= 0) {
    return { fehler: 'Bitte den Wertansatz erfassen (Gutachten, easyValue oder Bankwert).' };
  }
  if (preis <= 0) {
    return { fehler: 'Bitte den notariell protokollierten Kaufpreis erfassen.' };
  }
  if (preis > wert) {
    return {
      fehler:
        'Der protokollierte Kaufpreis liegt über dem Wertansatz — dann gibt es keine Differenz auszuweisen.'
    };
  }
  const differenz = Number((wert - preis).toFixed(2));
  const basis = Math.max(0, zahl(beglicheneKostenIst) - zahl(fruehereDifferenz));
  return {
    fehler: null,
    differenz,
    kaufpreisNeu: wert,
    beglicheneKostenNeu: Number((basis + differenz).toFixed(2))
  };
}

/**
 * Soll die einmalige Rückfrage „keine Grunderwerbsteuer — was ist die
 * Besonderheit?" erscheinen?
 *
 * Ausgelöst wird sie, wenn
 *   (a) ein EP2-Import vorliegt, dieser aber KEINE Grunderwerbsteuer mitbringt
 *       (der PLZ-Automatismus in Vorhaban.jsx füllt das Feld sonst still), oder
 *   (b) im Vorgang selbst 0 € Grunderwerbsteuer stehen,
 * und noch keine Besonderheit festgehalten wurde.
 */
export function zeigeGrestAbfrage({
  kaufpreis,
  transferTax,
  importTransferTax,
  importVorhanden = false,
  besonderheit
} = {}) {
  if (besonderheit?.befreiung) return false;
  if (zahl(kaufpreis) <= 0) return false;
  const ausImport =
    importVorhanden && !hatGrunderwerbsteuer({ transferTax: importTransferTax, kaufpreis });
  const imVorgang = !hatGrunderwerbsteuer({ transferTax, kaufpreis });
  return Boolean(ausImport || imVorgang);
}
