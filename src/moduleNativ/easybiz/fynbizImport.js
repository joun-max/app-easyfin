// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz ← FinCompare/fynbiz — Unternehmens-Import (reine Logik, kein Fetch).
//
// Auftrag Martin 06.08.2026: „prüfe bitte ob wir unternehmen aus fynbiz
// exportieren können in easyfin und importieren."
//
// PRÜFERGEBNIS (Doku im Intranet-Ordner „fynbiz, fincompare API", Stand
// 31.07.2026 — API documentation.pdf, Partner lead API Integration.pdf,
// Partner opportunity API integration.pdf, API key access.pdf):
//   • Beide Partner-APIs sind AUSSCHLIESSLICH schreibend: POST
//     /demand-connector/v1/opportunityRequest bzw. der Lead-Endpunkt. Es ist
//     KEIN GET/List dokumentiert — Unternehmen lassen sich per API nicht aus
//     fynbiz herausziehen (nur hineinschreiben, siehe fincompareMapping.js).
//   • Erwähnt, aber undokumentiert: eine „FinCompare CompanySearch API"
//     (Feld `selected_business_id` der Lead-API). Das ist eine Firmen-SUCHE,
//     kein Bestandsabzug — Doku müsste bei FinCompare angefragt werden.
//   → Realistischer Rückweg ist deshalb der Datei-Export aus dem fynbiz-Portal
//     (CSV/Excel bzw. JSON) und dieser Import hier.
//
// Diese Datei ist IMPORTFREI (kein React, kein Netz, keine DB) — sie wird von
// scripts/fynbizImportAssertions.mjs direkt als ESM geladen.
//
// Verstanden werden:
//   • CSV/TSV mit Trennzeichen ; , Tab | (Anführungszeichen und eingebettete
//     Zeilenumbrüche inklusive), BOM und CRLF
//   • JSON: Array von Objekten, {data|results|items|leads|opportunities: [...]}
//     oder ein einzelnes Objekt — verschachtelte fynbiz-Payloads
//     ({business,user,application}) werden zu business_name, user_email …
//     abgeflacht und treffen damit dieselben Spalten-Aliase
//   • Überschriften in fynbiz-Feldnamen (company_name, business.name …) UND in
//     deutschem Klartext („Firmenname", „Straße", „Gründungsdatum" …)
// ─────────────────────────────────────────────────────────────────────────────

/** Branchenschlüssel der FinCompare-Doku (company_sector, nur der Buchstabe). */
export const SEKTOREN = {
  A: 'Land- und Forstwirtschaft, Fischerei',
  B: 'Bergbau und Gewinnung von Steinen und Erden',
  C: 'Verarbeitendes Gewerbe',
  D: 'Energieversorgung',
  E: 'Wasserversorgung; Abwasser- und Abfallentsorgung',
  F: 'Baugewerbe',
  G: 'Handel; Instandhaltung und Reparatur von Kraftfahrzeugen',
  H: 'Verkehr und Lagerei',
  I: 'Gastgewerbe',
  J: 'Information und Kommunikation',
  K: 'Erbringung von Finanz- und Versicherungsdienstleistungen',
  L: 'Grundstücks- und Wohnungswesen',
  M: 'Erbringung von freiberuflichen, wissenschaftlichen und technischen Dienstleistungen',
  N: 'Erbringung von sonstigen wirtschaftlichen Dienstleistungen',
  O: 'Öffentliche Verwaltung, Verteidigung; Sozialversicherung',
  P: 'Erziehung und Unterricht',
  Q: 'Gesundheits- und Sozialwesen',
  R: 'Kunst, Unterhaltung und Erholung',
  S: 'Erbringung von sonstigen Dienstleistungen',
  T: 'Private Haushalte mit Hauspersonal',
  U: 'Exterritoriale Organisationen und Körperschaften'
};

/**
 * Rechtsformen wie sie EasyBiz führt (konstanten.js RECHTSFORMEN) — hier als
 * eigene Liste, damit die Datei importfrei bleibt. Reihenfolge = Suchreihenfolge
 * im Firmennamen, längere Formen zuerst („GmbH & Co. KG" vor „GmbH").
 */
const RECHTSFORM_MUSTER = [
  ['GmbH & Co. KG', /\bgmbh\s*&?\s*co\.?\s*kg\b/i],
  ['UG & Co. KG', /\bug\s*&?\s*co\.?\s*kg\b/i],
  ['UG (haftungsbeschränkt)', /\bug\b\s*\(?haftungsbeschr/i],
  ['gGmbH', /\bggmbh\b/i],
  ['gUG', /\bgug\b/i],
  ['GmbH', /\bgmbh\b/i],
  ['KGaA', /\bkgaa\b/i],
  ['PartG', /\bpart(g|gmbb)\b/i],
  ['OHG', /\bohg\b/i],
  ['GbR', /\bgbr\b/i],
  ['e. K.', /\be\.\s*k\.?\b/i],
  ['e. V.', /\be\.\s*v\.?\b/i],
  ['eG', /\beg\b/i],
  ['SE', /\bse\b/i],
  ['Ltd.', /\bltd\.?\b/i],
  ['AG', /\bag\b/i],
  ['UG', /\bug\b/i],
  ['KG', /\bkg\b/i]
];

/**
 * Spalten-Aliase: kanonisches Feld → erkannte Überschriften.
 * Verglichen wird über kopfSchluessel() (klein, ohne Sonderzeichen), deshalb
 * treffen „company_name", „Company Name" und „companyname" denselben Eintrag.
 */
export const FELD_ALIASE = {
  firmenname: [
    'company_name',
    'business_name',
    'companyname',
    'name',
    'firma',
    'firmenname',
    'unternehmen',
    'unternehmensname',
    'businessname'
  ],
  rechtsform: [
    'company_company_form',
    'business_company_form',
    'company_form',
    'companyform',
    'rechtsform',
    'gesellschaftsform',
    'legalform'
  ],
  strasse: [
    'company_street_address',
    'business_street_address',
    'street_address',
    'company_street',
    'business_street',
    'strasse',
    'street',
    'firmenstrasse',
    'adresse',
    'anschrift'
  ],
  hausnummer: [
    'company_house_number',
    'business_house_number',
    'house_number',
    'housenumber',
    'hausnummer',
    'hausnr',
    'nr'
  ],
  plz: [
    'company_zip_code',
    'business_zip_code',
    'zip_code',
    'zipcode',
    'plz',
    'postleitzahl',
    'postcode'
  ],
  ort: ['company_city_name', 'business_city_name', 'city_name', 'cityname', 'ort', 'stadt', 'city'],
  land: ['company_country_code', 'business_country_code', 'country_code', 'land', 'country'],
  gruendungsdatum: [
    'company_foundation_date',
    'business_foundation_date',
    'foundation_date',
    'foundationdate',
    'gruendungsdatum',
    'gruendung',
    'gegruendetam'
  ],
  sektor: [
    'company_sector',
    'business_sector',
    'sector',
    'branchenschluessel',
    'sektor',
    'wz',
    'wzcode'
  ],
  branche: [
    'branche',
    'industry',
    'industrie',
    'taetigkeit',
    'gegenstand',
    'unternehmensgegenstand'
  ],
  email: [
    'company_email',
    'business_email',
    'firmenemail',
    'firmenmail',
    'emailfirma',
    'unternehmensemail'
  ],
  telefon: ['company_phone', 'business_phone', 'firmentelefon', 'telefonfirma'],
  webseite: ['website', 'webseite', 'homepage', 'url', 'internet'],
  ustId: ['vat_id', 'ustid', 'umsatzsteuerid', 'ustidnr', 'vatnumber'],
  hrNummer: [
    'commercial_register',
    'register_number',
    'hrnummer',
    'handelsregister',
    'handelsregisternummer',
    'hrb'
  ],
  mitarbeiter: [
    'employees',
    'employee_count',
    'mitarbeiter',
    'mitarbeiteranzahl',
    'anzahlmitarbeiter'
  ],

  apAnrede: ['gender', 'user_gender', 'anrede', 'geschlecht', 'salutation'],
  apVorname: ['first_name', 'user_first_name', 'vorname', 'firstname'],
  apNachname: ['last_name', 'user_last_name', 'nachname', 'lastname', 'familienname'],
  apEmail: ['email', 'user_email', 'contact_email', 'kontaktemail', 'emailansprechpartner', 'mail'],
  apTelefon: [
    'phone',
    'user_phone',
    'telefon',
    'telefonnummer',
    'mobil',
    'mobile',
    'handy',
    'contact_phone'
  ],
  apGeburtsdatum: ['birth_date', 'user_birth_date', 'geburtsdatum', 'birthdate', 'geburtstag'],
  apGeburtsort: ['birth_place', 'birthplace', 'user_birthplace', 'geburtsort'],
  apStaat: ['nationality', 'user_nationality', 'staatsangehoerigkeit', 'nationalitaet'],
  apPosition: [
    'job_title',
    'job_title_name',
    'user_job_title',
    'position',
    'funktion',
    'jobtitel',
    'rolle'
  ],
  apStrasse: ['user_street', 'privatstrasse', 'strasseansprechpartner'],
  apHausnummer: ['user_street_nr', 'street_nr', 'streetnr', 'privathausnummer'],
  apPlz: ['user_zip_code', 'privatplz', 'plzansprechpartner'],
  apOrt: ['user_city_name', 'privatort', 'ortansprechpartner'],

  betrag: [
    'financing_amount',
    'application_financing_amount',
    'financingamount',
    'finanzierungsbetrag',
    'betrag',
    'volumen',
    'darlehensbetrag',
    'kreditsumme'
  ],
  produkt: [
    'product',
    'product_slug',
    'application_product',
    'produkt',
    'produktart',
    'finanzierungsart'
  ],
  laufzeit: [
    'term',
    'application_term',
    'laufzeit',
    'laufzeitmonate',
    'monate',
    'applicationtermmonths'
  ],
  zwecke: [
    'purposes',
    'purpose_name',
    'application_purposes',
    'verwendungszweck',
    'verwendungszwecke',
    'zweck',
    'purpose'
  ],
  status: ['status', 'lead_status', 'opportunity_status', 'zustand', 'phase'],
  fremdId: [
    'id',
    'lead_id',
    'opportunity_id',
    'business_id',
    'selected_business_id',
    'externalid',
    'fynbizid',
    'referenz'
  ],
  notiz: ['comment', 'comments', 'note', 'notes', 'notiz', 'bemerkung', 'anmerkung']
};

const s = (w) => String(w ?? '').trim();

/** Umlaute/ß auflösen — Basis für alle unscharfen Vergleiche. */
function ohneUmlaute(text) {
  return String(text ?? '')
    .replace(/ä/gi, 'ae')
    .replace(/ö/gi, 'oe')
    .replace(/ü/gi, 'ue')
    .replace(/ß/g, 'ss');
}

/** Überschrift → Vergleichsschlüssel: klein, ohne Umlaute und Sonderzeichen. */
export function kopfSchluessel(text) {
  return ohneUmlaute(text)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// Umkehrindex Alias → Feld, einmalig aufgebaut.
const ALIAS_INDEX = (() => {
  const map = new Map();
  for (const [feld, aliase] of Object.entries(FELD_ALIASE)) {
    for (const alias of aliase) {
      const k = kopfSchluessel(alias);
      if (!map.has(k)) map.set(k, feld); // erster Treffer gewinnt (Reihenfolge = Priorität)
    }
  }

  return map;
})();

// ===== Werte-Normalisierung =================================================

/** DD.MM.YYYY / ISO / reines Jahr → 'YYYY-MM-DD'. Unlesbares → ''. */
export function datumIso(wert) {
  const roh = s(wert);
  if (!roh) return '';
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(roh);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const de = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(roh);
  if (de) return `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;
  if (/^(19|20)\d{2}$/.test(roh)) return `${roh}-01-01`;

  return '';
}

/**
 * Betrag aus dem Export → Zahl. Erkennt „150.000,00 €" (deutsch) und
 * „150,000.00" (englisch); leer/unlesbar → null (NICHT 0).
 */
export function betragZahl(wert) {
  if (typeof wert === 'number') return Number.isFinite(wert) ? wert : null;
  let roh = s(wert).replace(/[€\s ]/g, '');
  if (!roh) return null;
  const komma = roh.lastIndexOf(',');
  const punkt = roh.lastIndexOf('.');
  if (komma > -1 && punkt > -1) {
    // Das hintere Zeichen ist das Dezimaltrennzeichen.
    roh = komma > punkt ? roh.replace(/\./g, '').replace(',', '.') : roh.replace(/,/g, '');
  } else if (komma > -1) {
    // Ein Komma: Dezimaltrenner, außer es ist reiner Tausenderrhythmus (1,234,000).
    roh = /^\d{1,3}(,\d{3})+$/.test(roh) ? roh.replace(/,/g, '') : roh.replace(',', '.');
  } else if (punkt > -1 && /^\d{1,3}(\.\d{3})+$/.test(roh)) {
    roh = roh.replace(/\./g, '');
  }
  const n = Number(roh);

  return Number.isFinite(n) ? n : null;
}

/** „Herr"/„m"/„male" → Anrede der Suite; unbekannt → ''. */
export function anredeAus(wert) {
  const a = ohneUmlaute(s(wert)).toLowerCase();
  if (['m', 'male', 'herr', 'mr', 'mann', 'maennlich'].includes(a)) return 'Herr';
  if (['f', 'w', 'female', 'frau', 'mrs', 'ms', 'weiblich'].includes(a)) return 'Frau';
  if (['d', 'divers', 'diverse', 'other'].includes(a)) return 'Divers';

  return '';
}

/**
 * fynbiz-`job_title` → EasyBiz-Katalog „Beziehung zur Geschäftstätigkeit"
 * (konstanten.js BEZIEHUNG_GESCHAEFT). Ohne Position bleibt das Feld LEER —
 * es wird nichts geraten, die Auswahl trifft der Berater im Vorgang.
 */
export function beziehungAusPosition(position) {
  const p = ohneUmlaute(s(position)).toLowerCase();
  if (!p) return '';
  if (/inhaber|einzelunternehm|selbststaendig|freiberufl/.test(p))
    return 'Inhaber/Einzelunternehmer';
  if (/geschaeftsfuehrende/.test(p)) return 'Geschäftsführender Gesellschafter';
  if (/geschaeftsfuehrer/.test(p)) return 'Geschäftsführer (angestellt)';
  if (/gesellschafter/.test(p)) return 'Gesellschafter';
  if (/prokurist/.test(p)) return 'Prokurist';
  if (/vorstand|leitende/.test(p)) return 'Leitende(r) Angestellte(r)';
  if (/mitarbeiter|angestellte/.test(p)) return 'Mitarbeiter';

  return 'Sonstiges';
}

/** Ländercode/-name → Katalogwert der Suite (LAENDER); unbekannt → Deutschland. */
export function landKlartext(wert) {
  const l = ohneUmlaute(s(wert)).toLowerCase();
  if (['at', 'aut', 'oesterreich', 'austria'].includes(l)) return 'Österreich';
  if (['ch', 'che', 'schweiz', 'switzerland'].includes(l)) return 'Schweiz';

  return 'Deutschland';
}

/** Rechtsform aus dem Firmennamen ableiten, wenn keine Spalte geliefert wurde. */
export function rechtsformAusName(name) {
  const n = s(name);
  for (const [form, rx] of RECHTSFORM_MUSTER) {
    if (rx.test(n)) return form;
  }

  return '';
}

/** „Musterstraße 12a" → { strasse: 'Musterstraße', hausnummer: '12a' }. */
export function trenneStrasse(wert) {
  const roh = s(wert);
  const m = /^(.*?)[\s,]+(\d+\s*[a-zA-Z]?(?:\s*[-/]\s*\d+\s*[a-zA-Z]?)?)\.?$/.exec(roh);
  if (!m) return { strasse: roh, hausnummer: '' };

  return { strasse: s(m[1]), hausnummer: s(m[2]).replace(/\s+/g, '') };
}

/** Verwendungszwecke aus Zelle/Array → getrimmte Liste ohne Leereinträge. */
export function zweckeListe(wert) {
  if (Array.isArray(wert)) return wert.map((x) => s(x)).filter(Boolean);
  const roh = s(wert);
  if (!roh) return [];
  if (roh.startsWith('[')) {
    try {
      const j = JSON.parse(roh);
      if (Array.isArray(j)) return j.map((x) => s(x)).filter(Boolean);
    } catch {
      /* fällt auf die Trennzeichen-Zerlegung zurück */
    }
  }

  // Nur an | und ; trennen — die Zweck-Katalogtexte enthalten selbst Kommas.
  return roh
    .split(/\s*[|;]\s*/)
    .map((x) => s(x))
    .filter(Boolean);
}

// ===== CSV / JSON ===========================================================

/** Häufigstes Trennzeichen der Kopfzeile (außerhalb von Anführungszeichen). */
export function erkenneTrenner(text) {
  const kandidaten = [';', '\t', ',', '|'];
  const zeile = String(text ?? '').split(/\r?\n/)[0] ?? '';
  let bestes = ';';
  let max = 0;
  for (const t of kandidaten) {
    let zahl = 0;
    let inZitat = false;
    for (let i = 0; i < zeile.length; i++) {
      const c = zeile[i];
      if (c === '"') inZitat = !inZitat;
      else if (c === t && !inZitat) zahl++;
    }
    if (zahl > max) {
      max = zahl;
      bestes = t;
    }
  }

  return bestes;
}

/**
 * CSV/TSV → Zeilen aus Zellen. Beachtet "…"-Zitate (inkl. verdoppelter
 * Anführungszeichen und Zeilenumbrüchen in der Zelle), BOM und CRLF.
 */
export function parseCsv(text, trenner) {
  const roh = String(text ?? '').replace(/^\uFEFF/, '');
  const t = trenner || erkenneTrenner(roh);
  const zeilen = [];
  let zelle = '';
  let zeile = [];
  let inZitat = false;

  for (let i = 0; i < roh.length; i++) {
    const c = roh[i];
    if (inZitat) {
      if (c === '"') {
        if (roh[i + 1] === '"') {
          zelle += '"';
          i++;
        } else inZitat = false;
      } else zelle += c;
      continue;
    }
    if (c === '"') {
      inZitat = true;
      continue;
    }
    if (c === t) {
      zeile.push(zelle);
      zelle = '';
      continue;
    }
    if (c === '\n' || c === '\r') {
      if (c === '\r' && roh[i + 1] === '\n') i++;
      zeile.push(zelle);
      zelle = '';
      zeilen.push(zeile);
      zeile = [];
      continue;
    }
    zelle += c;
  }
  zeile.push(zelle);
  zeilen.push(zeile);

  // Vollständig leere Zeilen (Trennzeichen am Dateiende) verwerfen.
  return zeilen.filter((z) => z.some((w) => s(w) !== ''));
}

/**
 * Verschachteltes fynbiz-JSON abflachen: { business: { name } } → business_name.
 * Arrays bleiben als Wert erhalten (purposes), damit zweckeListe() sie bekommt.
 */
export function flacheObjekt(obj, praefix = '', ziel = {}) {
  for (const [k, v] of Object.entries(obj ?? {})) {
    const name = praefix ? `${praefix}_${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flacheObjekt(v, name, ziel);
    else ziel[name] = v;
  }

  return ziel;
}

/** Objektliste aus einem JSON-Export ziehen (Array, Hülle oder Einzelobjekt). */
export function jsonListe(daten) {
  if (Array.isArray(daten)) return daten;
  for (const schluessel of ['data', 'results', 'items', 'leads', 'opportunities', 'companies']) {
    if (Array.isArray(daten?.[schluessel])) return daten[schluessel];
  }

  return daten && typeof daten === 'object' ? [daten] : [];
}

// ===== Zuordnung & Abbildung ================================================

/**
 * fynbiz-Anfragen-Export reparieren: der Header nennt „Nächster Termin" und
 * „Aufgabe", die Datenzeilen lassen diese leeren Spalten aber KOMPLETT aus
 * (7 Zellen bei 9 Kopfspalten, keine Leerfelder) — beobachtet am realen Export
 * „Export_Anfragen" vom 06.08.2026. Ohne Korrektur verrutscht die Zuordnung ab
 * „Betrag" um zwei Spalten (Betrag ← Vermittler, Unternehmen ← Erstellt …).
 *
 * Gestrichen wird NUR, wenn beides zusammenkommt: der Header enthält die
 * bekannten Auslass-Spalten UND jede Datenzeile hat exakt so viele Zellen
 * weniger. Reguläre Exporte (Zellenzahl = Kopfzahl) bleiben unangetastet.
 */
export function bereinigeFynbizKopf(kopf, datenZeilen) {
  const AUSLASSBAR = ['naechstertermin', 'aufgabe'];
  const weg = [];
  (kopf ?? []).forEach((titel, i) => {
    if (AUSLASSBAR.includes(kopfSchluessel(titel))) weg.push(i);
  });
  if (!weg.length || !datenZeilen?.length) return kopf ?? [];
  const passt = datenZeilen.every((z) => z.length === kopf.length - weg.length);
  if (!passt) return kopf;

  return kopf.filter((_, i) => !weg.includes(i));
}

/**
 * Kopfzeile → { zuordnung: {feld: index}, unbekannt: [Überschrift…] }.
 * Bei doppelten Treffern gewinnt die erste Spalte.
 */
export function spaltenZuordnung(kopf) {
  const zuordnung = {};
  const unbekannt = [];
  (kopf ?? []).forEach((titel, i) => {
    const feld = ALIAS_INDEX.get(kopfSchluessel(titel));
    if (!feld) {
      if (s(titel)) unbekannt.push(s(titel));

      return;
    }
    if (zuordnung[feld] === undefined) zuordnung[feld] = i;
  });

  return { zuordnung, unbekannt };
}

/** Rohwerte (bereits kanonisch benannt) → Unternehmenssatz für den Import. */
export function baueUnternehmen(roh) {
  const strasseRoh = s(roh.strasse);
  const geteilt = trenneStrasse(strasseRoh);
  const hausnummer = s(roh.hausnummer) || geteilt.hausnummer;
  const strasse = s(roh.hausnummer) ? strasseRoh : geteilt.strasse;

  const sektor = s(roh.sektor).toUpperCase().slice(0, 1);
  const branche = s(roh.branche) || (SEKTOREN[sektor] ?? '');

  const ap = {
    anrede: anredeAus(roh.apAnrede),
    vorname: s(roh.apVorname),
    nachname: s(roh.apNachname),
    email: s(roh.apEmail),
    telefon: s(roh.apTelefon),
    geburtsdatum: datumIso(roh.apGeburtsdatum),
    geburtsort: s(roh.apGeburtsort),
    staat: s(roh.apStaat),
    position: s(roh.apPosition),
    strasse: s(roh.apStrasse),
    hausnummer: s(roh.apHausnummer),
    plz: s(roh.apPlz),
    ort: s(roh.apOrt)
  };
  const hatAp = !!(ap.nachname || ap.email);

  return {
    firmenname: s(roh.firmenname),
    rechtsform: s(roh.rechtsform) || rechtsformAusName(roh.firmenname),
    strasse,
    hausnummer,
    plz: s(roh.plz),
    ort: s(roh.ort),
    land: s(roh.land) || 'DE',
    gruendungsdatum: datumIso(roh.gruendungsdatum),
    sektor: SEKTOREN[sektor] ? sektor : '',
    branche,
    email: s(roh.email),
    telefon: s(roh.telefon),
    webseite: s(roh.webseite),
    ustId: s(roh.ustId),
    hrNummer: s(roh.hrNummer),
    mitarbeiter: s(roh.mitarbeiter),
    ansprechpartner: hatAp ? ap : null,
    betrag: betragZahl(roh.betrag),
    produkt: s(roh.produkt),
    laufzeit: Number(s(roh.laufzeit)) || null,
    zwecke: zweckeListe(roh.zwecke),
    status: s(roh.status),
    fremdId: s(roh.fremdId),
    notiz: s(roh.notiz)
  };
}

/** Pflicht- und Plausibilitätsprüfung eines Satzes. */
export function pruefeUnternehmen(u) {
  const fehler = [];
  const warnungen = [];
  if (!s(u?.firmenname)) fehler.push('Firmenname fehlt');
  if (!s(u?.plz) && !s(u?.ort)) warnungen.push('Keine Anschrift (PLZ/Ort)');
  else if (!s(u?.strasse)) warnungen.push('Keine Straße');
  if (!u?.gruendungsdatum) warnungen.push('Kein Gründungsdatum');
  if (!u?.ansprechpartner) warnungen.push('Kein Ansprechpartner');

  return { fehler, warnungen };
}

/**
 * Namensschlüssel für den Dublettenabgleich: Rechtsform-Zusätze, Umlaute und
 * Sonderzeichen fallen weg („Muster Bau GmbH & Co. KG" → „musterbau").
 */
export function namensSchluessel(name) {
  let n = ohneUmlaute(name).toLowerCase();
  n = n.replace(/&/g, ' und ');
  n = n.replace(
    /\b(gmbh|ug|ag|se|kgaa|kg|ohg|gbr|eg|ev|ek|ltd|partg|partgmbb|ggmbh|gug|mbh|co|und|haftungsbeschraenkt|gemeinnuetzige)\b/g,
    ' '
  );
  n = n.replace(/[^a-z0-9]+/g, ' ').trim();

  return n.replace(/\s+/g, '');
}

/** Vergleichsschlüssel inkl. PLZ — gleiche Namen an anderem Ort sind erlaubt. */
export function dublettenSchluessel(u) {
  return `${namensSchluessel(u?.firmenname)}|${s(u?.plz)}`;
}

/**
 * Kompletter Lesevorgang: Dateiinhalt → Importvorschau.
 *
 * @param {string} text  Inhalt der CSV/TSV/JSON-Datei
 * @returns {{format:'csv'|'json', kopf:string[], zuordnung:object,
 *           unbekannt:string[], saetze:Array, fehlerText:string}}
 *          saetze: [{ zeile, unternehmen, fehler[], warnungen[] }]
 */
export function leseUnternehmen(text) {
  const roh = String(text ?? '')
    .replace(/^\uFEFF/, '')
    .trim();
  const leer = {
    format: 'csv',
    kopf: [],
    zuordnung: {},
    unbekannt: [],
    saetze: [],
    fehlerText: ''
  };
  if (!roh) return { ...leer, fehlerText: 'Keine Daten' };

  // ── JSON ────────────────────────────────────────────────────────────────
  if (roh.startsWith('{') || roh.startsWith('[')) {
    let daten;
    try {
      daten = JSON.parse(roh);
    } catch (e) {
      return { ...leer, format: 'json', fehlerText: `JSON nicht lesbar: ${e.message}` };
    }
    const liste = jsonListe(daten);
    if (!liste.length) return { ...leer, format: 'json', fehlerText: 'JSON enthält keine Sätze' };

    const kopfMenge = new Set();
    const unbekanntMenge = new Set();
    const saetze = liste.map((eintrag, i) => {
      const flach = flacheObjekt(eintrag);
      const werte = {};
      for (const [k, v] of Object.entries(flach)) {
        kopfMenge.add(k);
        const feld = ALIAS_INDEX.get(kopfSchluessel(k));
        if (!feld) {
          if (s(v) !== '') unbekanntMenge.add(k);
          continue;
        }
        if (werte[feld] === undefined || s(werte[feld]) === '') werte[feld] = v;
      }
      const unternehmen = baueUnternehmen(werte);

      return { zeile: i + 1, unternehmen, ...pruefeUnternehmen(unternehmen) };
    });

    return {
      format: 'json',
      kopf: [...kopfMenge],
      zuordnung: {},
      unbekannt: [...unbekanntMenge],
      saetze,
      fehlerText: ''
    };
  }

  // ── CSV / TSV ───────────────────────────────────────────────────────────
  const zeilen = parseCsv(roh);
  if (zeilen.length < 2) return { ...leer, fehlerText: 'Datei enthält keine Datenzeilen' };
  // fynbiz-Anfragen-Export: leere Kopfspalten fehlen in den Datenzeilen komplett.
  const kopf = bereinigeFynbizKopf(
    zeilen[0].map((x) => s(x)),
    zeilen.slice(1)
  );
  const { zuordnung, unbekannt } = spaltenZuordnung(kopf);
  if (zuordnung.firmenname === undefined) {
    return {
      ...leer,
      kopf,
      unbekannt,
      fehlerText:
        'Keine Firmenspalte erkannt — erwartet wird eine Überschrift wie „company_name", „Firmenname" oder „Unternehmen".'
    };
  }

  const saetze = zeilen.slice(1).map((werteZeile, i) => {
    const werte = {};
    for (const [feld, index] of Object.entries(zuordnung)) werte[feld] = werteZeile[index];
    const unternehmen = baueUnternehmen(werte);

    return { zeile: i + 2, unternehmen, ...pruefeUnternehmen(unternehmen) };
  });

  return { format: 'csv', kopf, zuordnung, unbekannt, saetze, fehlerText: '' };
}

/**
 * Dubletten INNERHALB der Datei markieren (der Abgleich gegen den Bestand
 * passiert serverseitig in fynbizImport.server.js).
 *
 * @returns {number[]} Indizes der Sätze, die einen früheren Satz wiederholen
 */
export function doppelteInDatei(saetze) {
  const gesehen = new Map();
  const doppelt = [];
  (saetze ?? []).forEach((satz, i) => {
    const k = dublettenSchluessel(satz.unternehmen);
    if (k === '|') return;
    if (gesehen.has(k)) doppelt.push(i);
    else gesehen.set(k, i);
  });

  return doppelt;
}

/** Kurzfassung „Straße Nr, PLZ Ort" für Vorschau und Vorgangsadresse. */
export function adresseKurz(u) {
  const strasse = [s(u?.strasse), s(u?.hausnummer)].filter(Boolean).join(' ');
  const ort = [s(u?.plz), s(u?.ort)].filter(Boolean).join(' ');

  return [strasse, ort].filter(Boolean).join(', ');
}
