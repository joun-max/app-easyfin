// ─────────────────────────────────────────────────────────────────────────────
// Vermittler — Erlaubnis-Katalog (§ 34 GewO)
//
// REINE DATEN, kein mongoose, kein Netzaufruf: diese Datei wird sowohl vom
// Mongoose-Modell (src/server/modelleHypo/Compliance.js) als auch von den
// API-Routen unter src/pages/api/vermittler/* importiert. Deshalb darf hier
// NIE etwas aus src/server/ hereinkommen — sonst zieht der Browser-Bundle
// mongoose mit (gleiche Bauform wie src/utils/biberName.js, das aus
// src/server/modelleHypo/BiberEinstellung.js importiert wird).
//
// Port von easyhypo/components/vermittlerApp.jsx:9-92 (ERLAUBNIS_KATALOG, 10
// Einträge) + GWG_PFLICHTIG (:902). Die Zahlen (Mindestdeckungen, Pflicht-
// stunden) sind Rechtsstand aus dem easyhypo-Prototyp und stehen bis zur
// juristischen Freigabe unter Vorbehalt — sie werden hier NUR gespiegelt, nicht
// neu erfunden.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Feingranularer Erlaubnis-Katalog. Der Schlüssel (`erlaubnisKey`) ist die
 * Parität zum easyhypo-Frontend; `paragraph` ist der grobe Wert, den das
 * portierte Mongoose-Schema `Erlaubnis.paragraph` führt (easyhypo-Enum).
 *
 * Bedeutung der Felder:
 *   paragraph        … Wert für Erlaubnis.paragraph (easyhypo-Enum-Fassung)
 *   wbUmfang         … Pflichtstunden Weiterbildung je Zyklus
 *   wbZyklusJahre    … Länge des Weiterbildungszyklus in Jahren
 *   sachkunde        … Sachkundeprüfung erforderlich
 *   vshPflicht       … Berufshaftpflicht gesetzlich vorgeschrieben
 *   registerPflicht  … Eintragung im Vermittlerregister (DIHK) erforderlich
 *   vshMinEinzel     … gesetzliche Mindestdeckung je Schadenfall (EUR)
 *   vshMinJahr       … gesetzliche Mindestdeckung je Jahr (EUR)
 */
export const ERLAUBNIS_KATALOG = {
  '34c_nr1': {
    paragraph: '34c',
    label: 'Immobilienvermittlung',
    kurz: '§ 34c Nr. 1',
    zitat: '§ 34c Abs. 1 Nr. 1 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 250.000 € / 500.000 €'
  },
  '34c_nr2': {
    paragraph: '34c',
    label: 'Darlehensvermittlung (Gewerbe & Verbraucher)',
    kurz: '§ 34c Nr. 2',
    zitat: '§ 34c Abs. 1 Nr. 2 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – dringend empfohlen',
    hinweis: 'Verbraucherkredite wandern ab 20.11.2026 in § 34k. Übergangsfrist bis 31.05.2027.'
  },
  '34c_nr3a': {
    paragraph: '34c',
    label: 'Bauträger',
    kurz: '§ 34c Nr. 3a',
    zitat: '§ 34c Abs. 1 Nr. 3a GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 500.000 € / 1.000.000 €'
  },
  '34c_nr3b': {
    paragraph: '34c',
    label: 'Baubetreuer',
    kurz: '§ 34c Nr. 3b',
    zitat: '§ 34c Abs. 1 Nr. 3b GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 500.000 € / 1.000.000 €'
  },
  '34c_nr4': {
    paragraph: '34c',
    label: 'Wohnimmobilienverwalter',
    kurz: '§ 34c Nr. 4',
    zitat: '§ 34c Abs. 1 Nr. 4 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: true,
    registerPflicht: false,
    vshMinEinzel: 500000,
    vshMinJahr: 1000000,
    rechtsgrundlage: '§ 15 MaBV',
    vshHinweis: 'Pflicht gem. § 15 MaBV'
  },
  '34d': {
    paragraph: '34d',
    label: 'Versicherungsvermittlung',
    kurz: '§ 34d',
    zitat: '§ 34d GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1300380,
    vshMinJahr: 1924560,
    rechtsgrundlage: '§ 9 VersVermV',
    vshHinweis: 'Pflicht gem. § 9 VersVermV (indexiert, Stand 2024/2025)',
    iddNummer: true
  },
  '34f': {
    paragraph: '34f',
    label: 'Finanzanlagenvermittlung',
    kurz: '§ 34f',
    zitat: '§ 34f GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1276000,
    vshMinJahr: 1919000,
    rechtsgrundlage: '§ 9 FinVermV',
    vshHinweis: 'Pflicht gem. § 9 FinVermV'
  },
  '34h': {
    paragraph: '34h',
    label: 'Honorar-Finanzanlagenberatung',
    kurz: '§ 34h',
    zitat: '§ 34h GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1276000,
    vshMinJahr: 1919000,
    rechtsgrundlage: '§ 9 FinVermV',
    vshHinweis: 'Pflicht gem. § 9 FinVermV (identisch zu § 34f)'
  },
  '34i': {
    paragraph: '34i',
    label: 'Immobiliardarlehensvermittlung',
    kurz: '§ 34i',
    zitat: '§ 34i GewO',
    wbUmfang: 20,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 460000,
    vshMinJahr: 750000,
    rechtsgrundlage: '§ 9 ImmVermV',
    vshHinweis: 'Pflicht gem. § 9 ImmVermV'
  },
  '34k': {
    paragraph: '34k',
    label: 'Verbraucherkreditvermittlung',
    kurz: '§ 34k',
    zitat: '§ 34k GewO (ab 20.11.2026)',
    wbUmfang: 5,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 460000,
    vshMinJahr: 750000,
    rechtsgrundlage: 'DarlVermV (noch nicht final)',
    vshHinweis: 'Verordnung (DarlVermV) noch nicht final – voraussichtlich analog § 34i',
    hinweis: 'Neu ab 20.11.2026. Alte-Hasen-Regel für § 34c-Bestand mit Antrag bis 31.05.2027.'
  }
};

/** Alle Katalog-Schlüssel (Enum-Quelle für Erlaubnis.erlaubnisKey). */
export const ERLAUBNIS_KEYS = Object.keys(ERLAUBNIS_KATALOG);

/**
 * Grobe Paragraphen-Werte. `34c`, `34d`, `34f`, `34i` stammen 1:1 aus
 * easyhypo/models/Compliance.ts:8; `34h` und `34k` sind die dokumentierte
 * additive Erweiterung (Begründung im Modell-Kopfkommentar).
 */
export const ERLAUBNIS_PARAGRAPHEN = ['34c', '34d', '34f', '34h', '34i', '34k'];

/** Paragraphen, die easyhypo selbst kennt — alles darüber ist Suite-Erweiterung. */
export const ERLAUBNIS_PARAGRAPHEN_EASYHYPO = ['34c', '34d', '34f', '34i'];

/**
 * Erlaubnisse mit GwG-Pflicht (§ 6 Abs. 2 Nr. 6 GwG) — Port von
 * easyhypo/components/vermittlerApp.jsx:902.
 */
export const GWG_PFLICHTIG = ['34c_nr1', '34d', '34f', '34i', '34k'];

/** Rechtsformen des Vermittlers (Port vermittlerApp.jsx:2488-2531, 15 Werte). */
export const RECHTSFORMEN = [
  'natuerlich',
  'einzelunternehmen',
  'gmbh',
  'ug',
  'ag',
  'se',
  'gbr',
  'ohg',
  'kg',
  'partg',
  'partg_mbb',
  'gmbh_co_kg',
  'ug_co_kg',
  'ag_co_kg',
  'gmbh_co_ohg'
];

/** Rechtsformen, die eine Gesellschafts-Dokumentenmappe erzwingen (HR, GV, …). */
export const RECHTSFORMEN_JURISTISCH = [
  'gmbh',
  'ug',
  'ag',
  'se',
  'ohg',
  'kg',
  'partg',
  'partg_mbb',
  'gmbh_co_kg',
  'ug_co_kg',
  'ag_co_kg',
  'gmbh_co_ohg'
];

/** Vertragstypen der Partneranbindung (Port vermittlerApp.jsx:128-143). */
export const VERTRAGSTYPEN = ['', 'handelsmakler_93', 'vertriebspartner_84'];

/** Ausweisarten. `reisepass` erzwingt zusätzlich eine Meldebescheinigung. */
export const AUSWEIS_TYPEN = ['', 'personalausweis', 'reisepass'];

/** Katalog-Eintrag zu einem Schlüssel oder null (nichts raten). */
export function erlaubnis(key) {
  return ERLAUBNIS_KATALOG[String(key ?? '')] ?? null;
}

/** Grober Paragraph zu einem Katalog-Schlüssel ('34c_nr4' → '34c'). */
export function paragraphZuKey(key) {
  return erlaubnis(key)?.paragraph ?? '';
}

/** Ist der Schlüssel im Katalog? */
export function istErlaubnisKey(key) {
  return Object.prototype.hasOwnProperty.call(ERLAUBNIS_KATALOG, String(key ?? ''));
}

/**
 * Aufsichtsbehörden-Katalog für das Erlaubnis-Formular (Martin 12.08.2026,
 * verbatim: „alle aufsichtsbehörden hier als dropdown hinterlegen … sortiert
 * nach bundesland"). Seit der Zuständigkeitsübertragung sind die IHKs die
 * Regel-Aufsicht für § 34d/34f/34h/34i; § 34c liegt je nach Land beim
 * Gewerbeamt/Kreis. Das Feld bleibt freeSolo — Sonderfälle (Landesdirektionen,
 * Bezirksregierungen) sind weiter als Freitext möglich.
 */
export const AUFSICHTSBEHOERDEN = [
  {
    land: 'Bundesweit / Sonstige',
    name: 'BaFin — Bundesanstalt für Finanzdienstleistungsaufsicht'
  },
  { land: 'Bundesweit / Sonstige', name: 'Örtliches Gewerbeamt / Kreisordnungsbehörde (§ 34c)' },
  { land: 'Bundesweit / Sonstige', name: 'Bezirksregierung (§ 34c-Altzuständigkeit)' },
  { land: 'Baden-Württemberg', name: 'IHK Region Stuttgart' },
  { land: 'Baden-Württemberg', name: 'IHK Bodensee-Oberschwaben' },
  { land: 'Baden-Württemberg', name: 'IHK Heilbronn-Franken' },
  { land: 'Baden-Württemberg', name: 'IHK Hochrhein-Bodensee' },
  { land: 'Baden-Württemberg', name: 'IHK Karlsruhe' },
  { land: 'Baden-Württemberg', name: 'IHK Nordschwarzwald' },
  { land: 'Baden-Württemberg', name: 'IHK Ostwürttemberg' },
  { land: 'Baden-Württemberg', name: 'IHK Reutlingen' },
  { land: 'Baden-Württemberg', name: 'IHK Rhein-Neckar' },
  { land: 'Baden-Württemberg', name: 'IHK Schwarzwald-Baar-Heuberg' },
  { land: 'Baden-Württemberg', name: 'IHK Südlicher Oberrhein' },
  { land: 'Baden-Württemberg', name: 'IHK Ulm' },
  { land: 'Bayern', name: 'IHK Aschaffenburg' },
  { land: 'Bayern', name: 'IHK für München und Oberbayern' },
  { land: 'Bayern', name: 'IHK für Niederbayern in Passau' },
  { land: 'Bayern', name: 'IHK für Oberfranken Bayreuth' },
  { land: 'Bayern', name: 'IHK Nürnberg für Mittelfranken' },
  { land: 'Bayern', name: 'IHK Regensburg für Oberpfalz / Kelheim' },
  { land: 'Bayern', name: 'IHK Schwaben (Augsburg)' },
  { land: 'Bayern', name: 'IHK Würzburg-Schweinfurt (Mainfranken)' },
  { land: 'Bayern', name: 'IHK zu Coburg' },
  { land: 'Berlin', name: 'IHK Berlin' },
  { land: 'Brandenburg', name: 'IHK Cottbus' },
  { land: 'Brandenburg', name: 'IHK Ostbrandenburg (Frankfurt/Oder)' },
  { land: 'Brandenburg', name: 'IHK Potsdam' },
  { land: 'Bremen', name: 'Handelskammer Bremen — IHK für Bremen und Bremerhaven' },
  { land: 'Hamburg', name: 'Handelskammer Hamburg' },
  { land: 'Hessen', name: 'IHK Darmstadt Rhein Main Neckar' },
  { land: 'Hessen', name: 'IHK Frankfurt am Main' },
  { land: 'Hessen', name: 'IHK Fulda' },
  { land: 'Hessen', name: 'IHK Gießen-Friedberg' },
  { land: 'Hessen', name: 'IHK Hanau-Gelnhausen-Schlüchtern' },
  { land: 'Hessen', name: 'IHK Kassel-Marburg' },
  { land: 'Hessen', name: 'IHK Lahn-Dill' },
  { land: 'Hessen', name: 'IHK Limburg' },
  { land: 'Hessen', name: 'IHK Offenbach am Main' },
  { land: 'Hessen', name: 'IHK Wiesbaden' },
  {
    land: 'Mecklenburg-Vorpommern',
    name: 'IHK Neubrandenburg für das östliche Mecklenburg-Vorpommern'
  },
  { land: 'Mecklenburg-Vorpommern', name: 'IHK zu Rostock' },
  { land: 'Mecklenburg-Vorpommern', name: 'IHK zu Schwerin' },
  { land: 'Niedersachsen', name: 'IHK Braunschweig' },
  { land: 'Niedersachsen', name: 'IHK Hannover' },
  { land: 'Niedersachsen', name: 'IHK Lüneburg-Wolfsburg' },
  { land: 'Niedersachsen', name: 'IHK Oldenburg' },
  { land: 'Niedersachsen', name: 'IHK Osnabrück - Emsland - Grafschaft Bentheim' },
  { land: 'Niedersachsen', name: 'IHK Stade für den Elbe-Weser-Raum' },
  { land: 'Niedersachsen', name: 'IHK für Ostfriesland und Papenburg' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Aachen' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Arnsberg, Hellweg-Sauerland' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Bonn/Rhein-Sieg' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Düsseldorf' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Köln' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Lippe zu Detmold' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Mittleres Ruhrgebiet (Bochum)' },
  {
    land: 'Nordrhein-Westfalen',
    name: 'IHK Mittlerer Niederrhein (Krefeld-Mönchengladbach-Neuss)'
  },
  { land: 'Nordrhein-Westfalen', name: 'IHK Nord Westfalen (Münster)' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Ostwestfalen zu Bielefeld' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Siegen' },
  { land: 'Nordrhein-Westfalen', name: 'IHK zu Dortmund' },
  { land: 'Nordrhein-Westfalen', name: 'IHK zu Essen (Essen, Mülheim, Oberhausen)' },
  { land: 'Nordrhein-Westfalen', name: 'Bergische IHK (Wuppertal-Solingen-Remscheid)' },
  { land: 'Nordrhein-Westfalen', name: 'Niederrheinische IHK (Duisburg-Wesel-Kleve)' },
  { land: 'Nordrhein-Westfalen', name: 'Südwestfälische IHK zu Hagen' },
  { land: 'Rheinland-Pfalz', name: 'IHK Koblenz' },
  { land: 'Rheinland-Pfalz', name: 'IHK Pfalz (Ludwigshafen)' },
  { land: 'Rheinland-Pfalz', name: 'IHK Rheinhessen (Mainz)' },
  { land: 'Rheinland-Pfalz', name: 'IHK Trier' },
  { land: 'Saarland', name: 'IHK Saarland' },
  { land: 'Sachsen', name: 'IHK Chemnitz' },
  { land: 'Sachsen', name: 'IHK Dresden' },
  { land: 'Sachsen', name: 'IHK zu Leipzig' },
  { land: 'Sachsen-Anhalt', name: 'IHK Halle-Dessau' },
  { land: 'Sachsen-Anhalt', name: 'IHK Magdeburg' },
  { land: 'Schleswig-Holstein', name: 'IHK Flensburg' },
  { land: 'Schleswig-Holstein', name: 'IHK zu Kiel' },
  { land: 'Schleswig-Holstein', name: 'IHK zu Lübeck' },
  { land: 'Thüringen', name: 'IHK Erfurt' },
  { land: 'Thüringen', name: 'IHK Ostthüringen zu Gera' },
  { land: 'Thüringen', name: 'IHK Südthüringen (Suhl)' }
];
