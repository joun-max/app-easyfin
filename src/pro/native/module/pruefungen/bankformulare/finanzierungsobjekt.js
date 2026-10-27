// ─────────────────────────────────────────────────────────────────────────────
// Bankformulare — Wortschatz des FINANZIERUNGSOBJEKTS (Kaufobjekt, Reiter
// „Immobilie"): fo.*
//
// Quellen (keine zweite Wahrheit):
//   financeObject.immobilie.*                    EP2-Objektdaten (Basisangaben,
//                                                Nutzung, Grundbuch, Erbbaurecht,
//                                                Stellplätze, Energieausweis,
//                                                Modernisierungen)
//   finanzierungsobjektAlsImmobilie()            Marktwert/Miete inkl. Pro-Übersteuerung
//   financeRequirement.finPurpose.purchasePrice  Kaufpreis
//   proAnalyse.zusatzangaben.objekt.*            EasyFin-Zusatzfelder für Bankformulare
//                                                (Zusatzangaben-Katalog, Bereich immobilie)
//
// Codes werden in Klartext übersetzt; Ja/Nein-Merkmale stehen zusätzlich als
// Wahrheitswerte bereit (für Ankreuzfelder). Nichts wird geraten: fehlt ein
// Wert, bleibt der Schlüssel leer.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../../feldWerkzeuge';
import { datumDe } from '../../dokumente-abschluss/selbstauskunftDaten';
import { finanzierungsobjektAlsImmobilie } from '../../bilanz-vollausbau/finanzierungsobjektSicherheiten';

const I = 'financeObject.immobilie';
const Z = 'proAnalyse.zusatzangaben.objekt';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());
const zahl = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'));

  return Number.isFinite(n) && n !== 0 ? n : '';
};
const klar = (tabelle, wert) => tabelle[txt(wert).toUpperCase()] ?? '';
const ja = (v) => v === true || v === 'true';

const OBJEKTART = {
  BAUGRUNDSTUECK: 'Baugrundstück',
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  REIHENHAUS: 'Reihenhaus',
  ZWEIFAMILIENHAUS: 'Zweifamilienhaus',
  MEHRFAMILIENHAUS: 'Mehrfamilienhaus'
};
const HAUSTYP = { FREISTEHEND: 'freistehend', KOPFHAUS: 'Kopfhaus', MITTELHAUS: 'Mittelhaus' };
const BAUWEISE = {
  MASSIV: 'massiv',
  HOLZ: 'Holz',
  FACHWERK_MIT_ZIEGELN: 'Fachwerk mit Ziegeln',
  FACHWERK_MIT_STROH_LEHM: 'Fachwerk mit Stroh/Lehm',
  GLAS_STAHL: 'Glas/Stahl'
};
const DACHGESCHOSS = {
  VOLL_AUSGEBAUT: 'voll ausgebaut',
  TEILWEISE_AUSGEBAUT: 'teilweise ausgebaut',
  NICHT_AUSGEBAUT: 'nicht ausgebaut',
  FLACHDACH: 'Flachdach'
};
const KELLER = {
  UNTERKELLERT: 'unterkellert',
  TEILWEISE_UNTERKELLERT: 'teilweise unterkellert',
  NICHT_UNTERKELLERT: 'nicht unterkellert'
};
const NUTZUNG = {
  EIGENGENUTZT: 'eigengenutzt',
  VERMIETET: 'vermietet',
  TEILVERMIETET: 'teilvermietet'
};
const STUFE5 = {
  SEHR_GUT: 'sehr gut',
  GUT: 'gut',
  MITTEL: 'mittel',
  MAESSIG: 'mäßig',
  SCHLECHT: 'schlecht'
};
const AUSSTATTUNG = {
  EINFACH: 'einfach',
  MITTEL: 'mittel',
  GEHOBEN: 'gehoben',
  STARK_GEHOBEN: 'stark gehoben'
};
const GRAD = { GERING: 'gering', MITTEL: 'mittel', HOCH: 'hoch' };
const ENERGIETRAEGER = {
  OEL_GAS: 'Öl/Gas',
  PHOTOVOLTAIK_WINDKRAFT: 'Photovoltaik/Windkraft',
  STEINKOHLE: 'Steinkohle',
  WAERME_KAELTE: 'Wärme/Kälte',
  SONSTIGES: 'Sonstiges'
};

/** Modernisierungs-Gewerke (financeObject.immobilie.additionalInformation.modernization). */
const GEWERKE = {
  kernsanierung: ['coreRenovation', 'Kernsanierung'],
  dach: ['roofRenewal', 'Dacherneuerung'],
  fenster: ['window', 'Fenster'],
  leitungen: ['piping', 'Leitungssysteme'],
  grundriss: ['roomLayout', 'Grundrissänderung'],
  heizung: ['heating', 'Heizung'],
  daemmung: ['thermalInsulation', 'Wärmedämmung'],
  baeder: ['bathrooms', 'Bäder'],
  innenausbau: ['interiorFittings', 'Innenausbau']
};

/** Additive EasyFin-Zusatzfelder (zusatzKatalog.js, Basis proAnalyse.zusatzangaben.objekt). */
export const FO_ZUSATZFELDER = {
  feuerversicherungswert: 'Feuerversicherungswert (Wert 1914)',
  feuerversicherungGesellschaft: 'Feuerversicherung: Gesellschaft / Vertrags-Nr.',
  umbauAnbauJahr: 'Umbau/Anbau im Jahr',
  anzahlZimmer: 'Anzahl der Zimmer',
  stellplatzNr: 'Garagen-/Stellplatz-Nr.',
  miteigentumStellplatz: 'Miteigentumsanteil Stellplatz',
  sondernutzungGarten: 'Sondernutzungsrecht Garten (Ja/Nein)',
  sondernutzungStellplatz: 'Sondernutzungsrecht Stellplatz (Ja/Nein)',
  bruttogrundflaeche: 'Bruttogrundfläche m²',
  aussenLaenge: 'Außenmaß Länge m',
  aussenBreite: 'Außenmaß Breite m',
  geschosseInklKeller: 'Anzahl Geschosse inkl. Keller',
  anbauLaenge: 'Anbau Länge m',
  anbauBreite: 'Anbau Breite m',
  anbauHoehe: 'Anbau Höhe m',
  dachform: 'Dachform (Flachdach/Satteldach 30°/Satteldach 45°/Sonstige)',
  spitzboden: 'Spitzboden ≥ 1,25 m (Ja/Nein)',
  balkon: 'Balkon (Ja/Nein)',
  loggia: 'Loggia (Ja/Nein)',
  terrasse: 'Terrasse (Ja/Nein)',
  schwimmbad: 'Schwimmbad (Ja/Nein)',
  sauna: 'Sauna (Ja/Nein)',
  kamin: 'Offener Kamin/Kachelofen (Ja/Nein)',
  aufzug: 'Aufzug (Ja/Nein)',
  oepnvNah: 'ÖPNV in der Nähe (Ja/Nein)',
  strassenlage: 'Lage (Hauptstraße/Nebenstraße)',
  versorgungStrom: 'Versorgung Strom (Ja/Nein)',
  versorgungGas: 'Versorgung Gas (Ja/Nein)',
  versorgungWasser: 'Versorgung Wasser (Ja/Nein)',
  versorgungFernwaerme: 'Versorgung Fernwärme (Ja/Nein)',
  versorgungKanal: 'Kanalanschluss (Ja/Nein)',
  versorgungKabel: 'Kabelanschluss (Ja/Nein)',
  umgebungEfh: 'Umgebung Einfamilienhäuser (Ja/Nein)',
  umgebungZfh: 'Umgebung Zweifamilienhäuser (Ja/Nein)',
  umgebungMfh: 'Umgebung Mehrfamilienhäuser (Ja/Nein)',
  umgebungGewerbe: 'Umgebung Gewerbebetriebe (Ja/Nein)',
  umgebungWald: 'Umgebung Wald (Ja/Nein)',
  umgebungLandwirtschaft: 'Umgebung Landwirtschaft (Ja/Nein)',
  fassade: 'Fassade (einfach verputzt/Wärmedämmung verputzt/verklinkert)',
  decken: 'Decken (Holz/Stahlbeton)',
  heizungsart: 'Beheizung (Einzelöfen/Etagenheizung/Zentralheizung)',
  sonderausstattung: 'Sonderausstattung (Text)',
  separatesWc: 'Separates WC (Ja/Nein)',
  waende: 'Wände (einfach gestrichen/Tapeten/Fliesen)',
  maengelFeuchtigkeit: 'Feuchtigkeitsschäden (Ja/Nein)',
  maengelFeuchtigkeitWo: 'Feuchtigkeitsschäden — wo',
  maengelRisse: 'Mauerrisse (Ja/Nein)',
  maengelRisseWo: 'Mauerrisse — wo',
  umbauGeplant: 'Umbauten geplant (Ja/Nein)',
  umbauGeplantWelche: 'Geplante Umbauten — welche',
  besichtigungAnsprechpartner:
    'Besichtigung: Ansprechpartner (Kreditnehmer/Verkäufer/Mieter/Makler)',
  besichtigungName: 'Besichtigung: Name Ansprechpartner',
  besichtigungTelefon: 'Besichtigung: Telefon',
  dachgeschossAusbauProzent: 'Dachgeschoss ausgebaut zu %',
  teilunterkellertProzent: 'Teilunterkellert zu %',
  sonstigeBestandteile: 'Sonstige Gebäudebestandteile',
  garageBaujahr: 'Baujahr Garage',
  carportBaujahr: 'Baujahr Carport',
  stellplatzBaujahr: 'Baujahr Stellplatz',
  kostenDach: 'Modernisierungskosten Dach',
  kostenFenster: 'Modernisierungskosten Fenster',
  kostenLeitungen: 'Modernisierungskosten Leitungen',
  kostenHeizung: 'Modernisierungskosten Heizung',
  kostenDaemmung: 'Modernisierungskosten Wärmedämmung',
  kostenBaeder: 'Modernisierungskosten Bäder',
  kostenInnenausbau: 'Modernisierungskosten Innenausbau',
  kostenGrundriss: 'Modernisierungskosten Grundriss',
  modernisierungMassnahme: 'Modernisierung: Beschreibung',
  etage:
    'Etage der ETW (Souterrain/Erdgeschoss/1. Obergeschoss … /5. Obergeschoss oder höher/Dachgeschoss)',
  anzahlBaeder: 'Anzahl Bäder',
  badausstattung: 'Ausstattung Bäder (einfach/mittel/gehoben)',
  dacheindeckung:
    'Dacheindeckung (Tonziegel/Betondachsteine/Schiefer/Metall/Blech/Bitumen/Dachpappe/Faserzement/Gründach/Reet/Sonstige)',
  aussenwaende:
    'Außenwände (Mauerwerk (Ziegel/Kalksandstein)/Porenbeton/Beton/Holz/Holzständer/Fachwerk/Fertigteile/Sonstige)',
  fenstermaterial: 'Fensterrahmen (Kunststoff/Holz/Holz/Alu/Aluminium/Sonstige)',
  verglasungsart: 'Verglasung (einfach/zweifach/dreifach)',
  rolllaeden: 'Rollläden (Ja/Nein)',
  heizenergie:
    'Heizenergie (Gas/Öl/Fernwärme/Wärmepumpe/Pellets/Holz/Strom/Nachtspeicher/Blockheizkraftwerk/Sonstige)',
  fussbodenheizung: 'Fußbodenheizung (Ja/Nein)',
  warmwasser:
    'Warmwasser (über die Heizung (zentral)/Durchlauferhitzer/Boiler (dezentral)/Solarthermie/Wärmepumpe/Sonstige)',
  photovoltaik: 'Photovoltaik (Ja/Nein)',
  solarthermie: 'Solarthermie (Ja/Nein)',
  fussbodenbelag: 'Fußböden (Teppich/Fliesen/Parkett/Laminat/Naturstein/Vinyl/PVC/Sonstige)',
  treppen: 'Treppen (Holz/Stahlbeton/Stahl/Naturstein/Fliesen/Sonstige)',
  elektroausstattung: 'Elektroausstattung (einfach/mittel/gehoben)',
  daemmungDach: 'Dach gedämmt (Ja/Nein)',
  daemmungFassade: 'Außenwände gedämmt (Ja/Nein)',
  energiestandard:
    'Energiestandard (Bestand ohne besonderen Standard/GEG/EnEV-Standard/Effizienzhaus 70/55/40/Passivhaus)',
  wintergarten: 'Wintergarten (Ja/Nein)',
  einbaukueche: 'Einbauküche (Ja/Nein)',
  barrierefrei: 'Barrierefrei (Ja/Nein)',
  kellerWohnzwecke: 'Keller zu Wohnzwecken ausgebaut (Ja/Nein)',
  umbauterRaum: 'Umbauter Raum m³',
  gebietsart:
    'Gebietsart (reines Wohngebiet/allgemeines Wohngebiet/Mischgebiet/Dorfgebiet/Gewerbegebiet/Außenbereich)',
  restarbeiten: 'Restarbeiten (Neubau)',
  fertigstellung: 'Fertigstellung/Bezugsfertigkeit (Neubau)',
  verkaeuferName: 'Verkäufer Name',
  verkaeuferAnschrift: 'Verkäufer Anschrift',
  notarName: 'Notar Name',
  notarAnschrift: 'Notar Anschrift',
  kaufpreisStellplatz: 'Kaufpreis Stellplatz/Garage',
  inventarMitverkauft: 'Inventar mitverkauft (Ja/Nein)',
  inventarWert: 'Wert des Inventars',
  besitzuebergang: 'Besitzübergang/Schlüsselübergabe (Datum)',
  bezugsfrei: 'Bezugsfrei bei Übergabe (Ja/Nein)',
  zahlungsabwicklung: 'Zahlungsabwicklung (Direktzahlung/Notaranderkonto)',
  erschliessungOffen: 'Offene Erschließungsbeiträge'
};

/** Klartext je fo-Schlüssel (fließt in den WORTSCHATZ). */
export const FO_WORTSCHATZ = {
  'fo.anschrift': 'Kaufobjekt: Anschrift einzeilig',
  'fo.strasse': 'Kaufobjekt: Straße und Hausnummer',
  'fo.plz': 'Kaufobjekt: PLZ',
  'fo.ort': 'Kaufobjekt: Ort',
  'fo.plzOrt': 'Kaufobjekt: PLZ und Ort',
  'fo.art': 'Kaufobjekt: Objektart (Klartext)',
  'fo.artCode': 'Kaufobjekt: Objektart-Code (EINFAMILIENHAUS, EIGENTUMSWOHNUNG …)',
  'fo.hausTyp': 'Kaufobjekt: Haustyp (freistehend/Kopfhaus/Mittelhaus)',
  'fo.baujahr': 'Kaufobjekt: Baujahr',
  'fo.wohnflaeche': 'Kaufobjekt: Wohnfläche m²',
  'fo.grundstueck': 'Kaufobjekt: Grundstücksgröße m²',
  'fo.vollgeschosse': 'Kaufobjekt: Anzahl Vollgeschosse',
  'fo.bauweise': 'Kaufobjekt: Bauweise (massiv/Holz/Fachwerk …)',
  'fo.massiv': 'Kaufobjekt: Massivbau (Ja/Nein)',
  'fo.fertighaus': 'Kaufobjekt: Fertighaus (Ja/Nein)',
  'fo.dachgeschoss': 'Kaufobjekt: Dachgeschoss (voll/teilweise/nicht ausgebaut/Flachdach)',
  'fo.dachgeschossAusgebaut': 'Kaufobjekt: Dachgeschoss voll ausgebaut (Ja/Nein)',
  'fo.flachdach': 'Kaufobjekt: Flachdach (Ja/Nein)',
  'fo.keller': 'Kaufobjekt: Keller (unterkellert/teilweise/nicht)',
  'fo.unterkellert': 'Kaufobjekt: voll unterkellert (Ja/Nein)',
  'fo.teilunterkellert': 'Kaufobjekt: teilweise unterkellert (Ja/Nein)',
  'fo.nichtUnterkellert': 'Kaufobjekt: nicht unterkellert (Ja/Nein)',
  'fo.denkmalschutz': 'Kaufobjekt: denkmalgeschützt (Ja/Nein)',
  'fo.einliegerwohnung': 'Kaufobjekt: Einliegerwohnung (Ja/Nein)',
  'fo.nutzung': 'Kaufobjekt: Nutzung (eigengenutzt/vermietet/teilvermietet)',
  'fo.eigengenutzt': 'Kaufobjekt: voll eigengenutzt (Ja/Nein)',
  'fo.vermietet': 'Kaufobjekt: voll vermietet (Ja/Nein)',
  'fo.teilvermietet': 'Kaufobjekt: teilvermietet (Ja/Nein)',
  'fo.vermieteteFlaeche': 'Kaufobjekt: vermietete Wohnfläche m²',
  'fo.mieteMonat': 'Kaufobjekt: Nettokaltmiete Wohnen monatlich',
  'fo.mieteJahr': 'Kaufobjekt: Nettokaltmiete Wohnen jährlich',
  'fo.gewerbe': 'Kaufobjekt: Gewerbefläche vorhanden (Ja/Nein)',
  'fo.gewerbeFlaeche': 'Kaufobjekt: Gewerbefläche m²',
  'fo.gewerbeMiete': 'Kaufobjekt: Gewerbemiete monatlich',
  'fo.wohnungsNr': 'Kaufobjekt: Wohnungs-Nr. (laut Teilungserklärung)',
  'fo.wohnungenAnzahl': 'Kaufobjekt: Anzahl Wohnungen im Objekt',
  'fo.gewerbeeinheitenAnzahl': 'Kaufobjekt: Anzahl Gewerbeeinheiten im Objekt',
  'fo.miteigentum': 'Kaufobjekt: Miteigentumsanteil „x/y"',
  'fo.ausstattung': 'Kaufobjekt: Ausstattung (einfach/mittel/gehoben/stark gehoben)',
  'fo.zustand': 'Kaufobjekt: Zustand (sehr gut … schlecht)',
  'fo.erbbaurecht': 'Kaufobjekt: Erbbaurecht (Ja/Nein)',
  'fo.erbbauBis': 'Kaufobjekt: Erbbaurecht bis',
  'fo.erbbauzinsJahr': 'Kaufobjekt: Erbbauzins jährlich',
  'fo.erbbauGeber': 'Kaufobjekt: Grundstückseigentümer (Erbbaurechtsgeber)',
  'fo.modernisiert': 'Kaufobjekt: modernisiert (Ja/Nein)',
  'fo.modernisierungJahr': 'Kaufobjekt: Jahr der Modernisierung',
  'fo.modernisierungGrad': 'Kaufobjekt: Grad der Modernisierung (gering/mittel/hoch)',
  'fo.amtsgericht': 'Kaufobjekt: Grundbuch Amtsgericht',
  'fo.grundbuchVon': 'Kaufobjekt: Grundbuch von (Gemarkung/Ort)',
  'fo.blatt': 'Kaufobjekt: Grundbuch Blatt',
  'fo.flur': 'Kaufobjekt: Flur',
  'fo.flurstueck': 'Kaufobjekt: Flurstück',
  'fo.flurstueckGroesse': 'Kaufobjekt: Größe Flurstück m²',
  'fo.garagen': 'Kaufobjekt: Anzahl Garagen',
  'fo.carports': 'Kaufobjekt: Anzahl Carports',
  'fo.stellplaetze': 'Kaufobjekt: Anzahl offene Stellplätze',
  'fo.tiefgarage': 'Kaufobjekt: Anzahl Tiefgaragenplätze',
  'fo.hatGarage': 'Kaufobjekt: Garage vorhanden (Ja/Nein)',
  'fo.hatCarport': 'Kaufobjekt: Carport vorhanden (Ja/Nein)',
  'fo.hatStellplatz': 'Kaufobjekt: Stellplatz vorhanden (Ja/Nein)',
  'fo.hatTiefgarage': 'Kaufobjekt: Tiefgaragenplatz vorhanden (Ja/Nein)',
  'fo.endenergie': 'Kaufobjekt: Endenergie kWh/(m²·a)',
  'fo.effizienzklasse': 'Kaufobjekt: Energieeffizienzklasse',
  'fo.energietraeger': 'Kaufobjekt: Primärenergieträger',
  'fo.kaufpreis': 'Kaufobjekt: Kaufpreis',
  'fo.verkehrswert': 'Kaufobjekt: Verkehrs-/Marktwert',
  'fo.verglasung': 'Kaufobjekt: Verglasung grob (einfach/isolierverglast) — abgeleitet',
  'fo.fussboeden': 'Kaufobjekt: Fußböden grob (Teppichböden/Fliesen/Parkett, Marmor) — abgeleitet',
  'fo.mehrAlsEinBad': 'Kaufobjekt: mehr als ein Bad (Ja/Nein) — abgeleitet',
  'fo.abt2Rechte': 'Kaufobjekt: Rechte in Abteilung II (Text aus dem Grundbuch-Block)',
  'fo.abt2Vorhanden': 'Kaufobjekt: Rechte in Abteilung II vorhanden (Ja/Nein)',
  ...Object.fromEntries(
    ['Gas', 'Oel', 'Fernwaerme', 'Waermepumpe', 'Pellets', 'Strom'].map((e) => [
      `fo.heizung${e}`,
      `Kaufobjekt: Heizenergie ${e} (Ja/Nein) — abgeleitet`
    ])
  ),
  ...Object.fromEntries(
    Object.entries(GEWERKE).flatMap(([k, [, label]]) => [
      [`fo.mod.${k}.jahr`, `Kaufobjekt: Modernisierung ${label} — Jahr`],
      [`fo.mod.${k}.grad`, `Kaufobjekt: Modernisierung ${label} — Grad (gering/mittel/hoch)`]
    ])
  ),
  ...Object.fromEntries(
    Object.entries(FO_ZUSATZFELDER).map(([k, v]) => [
      `fo.${k}`,
      `Kaufobjekt (EasyFin-Zusatzfeld): ${v}`
    ])
  )
};

/**
 * @param {object} daten applicantData
 * @returns {object} fo-Baum
 */
export function finanzierungsobjekt(daten) {
  const g = (rest) => liesPfad(daten, `${I}.${rest}`);
  const zusatz = liesPfad(daten, Z) ?? {};
  const fo = finanzierungsobjektAlsImmobilie(daten);
  const strasse = [txt(fo.str), txt(fo.nr)].filter(Boolean).join(' ');
  const plzOrt = [txt(fo.plz), txt(fo.ort)].filter(Boolean).join(' ');

  const artCode = txt(g('typ.@type')).toUpperCase();
  const dg = txt(g('typ.usableSpace.topFloor')).toUpperCase();
  const keller = txt(g('typ.usableSpace.basement')).toUpperCase();
  const nutzung = txt(g('typ.building.use.reside.typeOfUse.@type')).toUpperCase();
  const bauweise = txt(g('typ.building.constructionMethod')).toUpperCase();
  const reside = g('typ.building.use.reside') ?? {};
  const gewerbe = g('typ.building.use.businessCapture') ?? {};
  const erbbau = g('leaseholdCapture') ?? {};
  const modern = g('typ.building.modernizationCapture') ?? {};
  const grundbuch = g('landRegInfoCapture') ?? {};
  const flurstueck = Array.isArray(grundbuch.hallways) ? (grundbuch.hallways[0] ?? {}) : {};
  const energie = g('typ.building.energyEfficiencyCertificate') ?? {};
  const plaetze = (g('parkingSpacesCapture.parkingSpaces') ?? []).map((p) =>
    txt(p?.typ).toUpperCase()
  );
  const anzahl = (typen) => plaetze.filter((t) => typen.includes(t)).length;
  const anteil = g('typ.coOwnershipShare') ?? {};
  const miete = Number(reside?.typeOfUse?.rentalIncomeNetColdMonthly) || fo.mieteinnahmen || 0;
  const gewerbeDa = txt(gewerbe['@type']).toUpperCase() === 'VORHANDENES_GEWERBE';
  const erbbauDa = txt(erbbau['@type']).toUpperCase() === 'VORHANDENES_ERBBAURECHT';
  const modernDa = txt(modern['@type']).toUpperCase() === 'VORHANDENE_MODERNISIERUNG';

  const mod = Object.fromEntries(
    Object.entries(GEWERKE).map(([k, [ep2]]) => {
      const m = g(`additionalInformation.modernization.${ep2}`) ?? {};

      return [k, { jahr: txt(m.year), grad: klar(GRAD, m.grade) }];
    })
  );

  const zus = Object.fromEntries(
    Object.keys(FO_ZUSATZFELDER).map((k) => {
      const w = zusatz[k];
      if (w === undefined || w === null || w === '') return [k, ''];
      if (typeof w === 'boolean') return [k, w];

      return [k, typeof w === 'number' ? w : txt(w)];
    })
  );

  return {
    anschrift: [strasse, plzOrt].filter(Boolean).join(', '),
    strasse,
    plz: txt(fo.plz),
    ort: txt(fo.ort),
    plzOrt,
    art: OBJEKTART[artCode] ?? '',
    artCode,
    hausTyp: klar(HAUSTYP, g('typ.houseType')),
    baujahr: txt(g('typ.building.constructionYear')),
    wohnflaeche: zahl(reside.totalArea),
    grundstueck: zahl(g('typ.plotSize')),
    vollgeschosse: txt(g('typ.building.numberOfFloors')),
    bauweise: BAUWEISE[bauweise] ?? '',
    massiv: bauweise ? bauweise === 'MASSIV' : '',
    fertighaus: g('typ.prefabHouse') === undefined ? '' : ja(g('typ.prefabHouse')),
    dachgeschoss: DACHGESCHOSS[dg] ?? '',
    dachgeschossAusgebaut: dg ? dg === 'VOLL_AUSGEBAUT' : '',
    flachdach: dg ? dg === 'FLACHDACH' : '',
    keller: KELLER[keller] ?? '',
    unterkellert: keller ? keller === 'UNTERKELLERT' : '',
    teilunterkellert: keller ? keller === 'TEILWEISE_UNTERKELLERT' : '',
    nichtUnterkellert: keller ? keller === 'NICHT_UNTERKELLERT' : '',
    denkmalschutz:
      g('typ.building.monumnetProtection') === undefined
        ? ''
        : ja(g('typ.building.monumnetProtection')),
    einliegerwohnung:
      g('typ.grannyFlatPresent') === undefined ? '' : ja(g('typ.grannyFlatPresent')),
    nutzung: NUTZUNG[nutzung] ?? '',
    eigengenutzt: nutzung ? nutzung === 'EIGENGENUTZT' : '',
    vermietet: nutzung ? nutzung === 'VERMIETET' : '',
    teilvermietet: nutzung ? nutzung === 'TEILVERMIETET' : '',
    vermieteteFlaeche: zahl(reside?.typeOfUse?.rentedSpace),
    mieteMonat: zahl(miete),
    mieteJahr: zahl(miete * 12),
    gewerbe: txt(gewerbe['@type']) ? gewerbeDa : '',
    gewerbeFlaeche: zahl(gewerbe?.business?.totalArea),
    gewerbeMiete: zahl(gewerbe?.business?.typeOfUse?.rentalIncomeNetColdMonthly),
    wohnungsNr: txt(g('typ.designationResiUnit')),
    wohnungenAnzahl: txt(g('typ.noOfResiUnitsInProperty') ?? g('typ.numberOfResidentialUnits')),
    gewerbeeinheitenAnzahl: txt(
      g('typ.noOfCommUnitsInProperty') ?? g('typ.numberOfCommercialUnits')
    ),
    miteigentum:
      zahl(anteil.portion) && zahl(anteil.total) ? `${anteil.portion}/${anteil.total}` : '',
    ausstattung: klar(AUSSTATTUNG, g('typ.building.furnishing')),
    zustand: klar(STUFE5, g('typ.building.condition')),
    erbbaurecht: txt(erbbau['@type']) ? erbbauDa : '',
    erbbauBis: erbbauDa ? datumDe(erbbau.termUntil) : '',
    erbbauzinsJahr: erbbauDa ? zahl(erbbau.groundRentAnnual) : '',
    erbbauGeber: erbbauDa ? txt(erbbau.propertyOwner) : '',
    modernisiert: txt(modern['@type']) ? modernDa : '',
    modernisierungJahr: modernDa ? txt(modern.year) : '',
    modernisierungGrad: modernDa ? klar(GRAD, modern.grade) : '',
    amtsgericht: txt(grundbuch.districtCourt),
    grundbuchVon: txt(grundbuch.ort),
    blatt: txt(grundbuch.sheet),
    flur: txt(flurstueck.corridor),
    flurstueck: txt(flurstueck.hallway),
    flurstueckGroesse: zahl(flurstueck.size),
    garagen: anzahl(['GARAGE', 'DOPPEL_GARAGE', 'KELLER_GARAGE']) || '',
    carports: anzahl(['CARPORT']) || '',
    stellplaetze: anzahl(['STELLPLATZ']) || '',
    tiefgarage: anzahl(['TIEFGARAGEN_STELLPLATZ']) || '',
    hatGarage: plaetze.length ? anzahl(['GARAGE', 'DOPPEL_GARAGE', 'KELLER_GARAGE']) > 0 : '',
    hatCarport: plaetze.length ? anzahl(['CARPORT']) > 0 : '',
    hatStellplatz: plaetze.length ? anzahl(['STELLPLATZ']) > 0 : '',
    hatTiefgarage: plaetze.length ? anzahl(['TIEFGARAGEN_STELLPLATZ']) > 0 : '',
    endenergie: zahl(energie.endEnergy),
    effizienzklasse: txt(energie.energyEfficiencyClass),
    energietraeger: klar(ENERGIETRAEGER, energie.primaerEnergyCarriers),
    kaufpreis: zahl(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice')),
    verkehrswert: zahl(fo.marktwert),
    verglasung: !zus.verglasungsart
      ? ''
      : zus.verglasungsart === 'einfach'
        ? 'einfach'
        : 'isolierverglast',
    fussboeden:
      {
        Teppich: 'Teppichböden',
        Fliesen: 'Fliesen',
        Parkett: 'Parkett, Marmor',
        Naturstein: 'Parkett, Marmor'
      }[zus.fussbodenbelag] ?? '',
    mehrAlsEinBad: zahl(zus.anzahlBaeder) ? Number(zus.anzahlBaeder) > 1 : '',
    abt2Rechte: txt(grundbuch?.rightsInDivision2Capture?.description),
    abt2Vorhanden: txt(grundbuch?.rightsInDivision2Capture?.['@type'])
      ? !/KEINE/i.test(grundbuch.rightsInDivision2Capture['@type'])
      : '',
    ...Object.fromEntries(
      [
        ['Gas', 'Gas'],
        ['Oel', 'Öl'],
        ['Fernwaerme', 'Fernwärme'],
        ['Waermepumpe', 'Wärmepumpe'],
        ['Pellets', 'Pellets/Holz'],
        ['Strom', 'Strom/Nachtspeicher']
      ].map(([k, w]) => [`heizung${k}`, zus.heizenergie ? zus.heizenergie === w : ''])
    ),
    mod,
    ...zus
  };
}
