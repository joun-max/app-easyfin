// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz → FinCompare/fynbiz — Feld-Mapping (reine Logik, kein Fetch).
//
// Auftrag Martin 31.07.2026: „fincompare API bitte die integration fincompare
// vornehmen per api, und mit easybiz verbinden zur datenübergabe an fynbiz.
// und wenn möglich zum datenexport an easyfin."
//
// Ziel-Schema: Partner-Opportunity-API (Doku im Intranet-Ordner
// „fynbiz, fincompare API", POST /demand-connector/v1/opportunityRequest,
// Header X-Appvault-Key). Payload = { business, user, application }:
//   business*: name, street_address, zip_code, city_name, foundation_date
//              (DD.MM.YYYY), house_number, sector (A–U) — country_code DE
//   user*:     email, first_name, last_name, phone, gender (m|f), birth_date,
//              birthplace, nationality, street, street_nr, zip_code, city_name
//   application*: product (credit|leasing|…), financing_amount (int),
//              purposes[] (Katalog), term
//
// QUELLEN im EasyBiz-Vorgang (holeVorgang): `firmaRegister` (HR-Snapshot,
// openregister), `antragsteller[]` (Position 1 = wirtschaftlich Handelnder),
// `bizDaten` (workflowState.easybiz) — plus manuelle `eingaben` aus der
// Übergabe-Maske (financing_amount, term, purposes, product, Lücken).
// Alles defensiv: fehlende Werte bleiben leer, `pflichtFehlen()` benennt sie —
// gesendet wird erst, wenn nichts Pflichtiges fehlt (Dry-Run zuerst).
// ─────────────────────────────────────────────────────────────────────────────

/** Produktkategorien der Opportunity-API. */
export const FINCOMPARE_PRODUKTE = [
  { wert: 'credit', label: 'Kredit' },
  { wert: 'leasing', label: 'Leasing' },
  { wert: 'inventory', label: 'Waren-/Lagerfinanzierung' },
  { wert: 'purchase', label: 'Einkaufsfinanzierung' },
  { wert: 'sale-lease-back', label: 'Sale-Lease-Back' }
];

/** Verwendungszwecke (purposes) — Katalogwerte wörtlich aus der Doku. */
export const FINCOMPARE_ZWECKE = [
  'Gründungs- und Erweiterungsanschaffungen',
  'Unternehmensübernahme & Akquisitionsfinanzierung (M&A - Strategischer Zukauf und Nachfolgethematiken)',
  'Wachstum (Produktentwicklung/-erweiterung, Erweiterung Produktlinie, Ausbau Geschäftsbereich, Marketingmaßnahmen, Ausbau Sales/Vertrieb)',
  'Produktivitätsfinanzierung (Digitalisierungsprojekte, Prozessoptimierung)',
  'Steuerschulden / Steuernachzahlungen',
  'Wareneinkauf /-lager',
  'Miete, Gehälter',
  'Marketing und Werbekosten',
  'Forschung und Entwicklung',
  'Beratungskosten',
  'Ablösung bestehender Verbindlichkeiten',
  'Projektentwicklung / Projektfinanzierung',
  'Kauf',
  'Neubau',
  'Umbau, Sanierung oder Modernisierung',
  'Anschlussfinanzierung',
  'Sonstige'
];

/** Pflichtfelder laut Doku (Opportunity-API, mit * markiert). */
export const PFLICHT = {
  business: ['name', 'street_address', 'zip_code', 'city_name', 'foundation_date'],
  user: [
    'email',
    'first_name',
    'last_name',
    'phone',
    'gender',
    'birth_date',
    'birthplace',
    'nationality',
    'street',
    'street_nr',
    'zip_code',
    'city_name'
  ],
  application: ['product', 'financing_amount', 'purposes']
};

/** ISO-/deutsches Datum → DD.MM.YYYY (FinCompare-Format). Unlesbares → ''. */
export function datumDeutsch(wert) {
  const roh = String(wert ?? '').trim();
  if (!roh) return '';
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(roh)) return roh;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(roh);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  const t = Date.parse(roh);
  if (Number.isFinite(t)) {
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, '0');

    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
  }

  return '';
}

/** Suite-Anrede → FinCompare-gender (m|f, Divers kennt die API nicht → ''). */
export function genderAus(anrede) {
  const a = String(anrede ?? '')
    .trim()
    .toUpperCase();
  if (a === 'HERR' || a === 'MALE' || a === 'M') return 'm';
  if (a === 'FRAU' || a === 'FEMALE' || a === 'F') return 'f';

  return '';
}

const s = (w) => String(w ?? '').trim();

/**
 * EasyBiz-Vorgang → FinCompare-Opportunity-Payload.
 *
 * @param {{vorgang?:object, eingaben?:object}} p
 *   vorgang  — Rückgabe von holeVorgang(): { firmaRegister, antragsteller[],
 *              bizDaten, … }
 *   eingaben — manuelle Ergänzungen aus der Übergabe-Maske; gleiche Feldnamen
 *              wie das Zielschema (flach: financing_amount, term, purposes,
 *              product, user_email, business_name, …) und GEWINNEN immer.
 * @returns {{business:object, user:object, application:object}}
 */
export function vorgangZuOpportunity({ vorgang = {}, eingaben = {} } = {}) {
  const firma = vorgang.firmaRegister ?? {};
  const at = Array.isArray(vorgang.antragsteller) ? (vorgang.antragsteller[0] ?? {}) : {};
  const biz = vorgang.bizDaten ?? {};

  const sitz = firma.sitz ?? firma.adresse ?? {};
  const person = at.personData?.person ?? at.person ?? {};
  const kontakt = at.contactInfo ?? {};
  const wohnen = at.livingSituation?.address ?? at.adresse ?? {};

  const business = {
    name: s(eingaben.business_name || firma.name || vorgang.firmenname),
    street_address: s(eingaben.business_street || sitz.strasse || sitz.street),
    house_number: s(eingaben.business_house_number || sitz.hausnummer || sitz.houseNo),
    zip_code: s(eingaben.business_zip || sitz.plz || sitz.zipCode),
    city_name: s(eingaben.business_city || sitz.ort || sitz.city),
    country_code: s(eingaben.business_country || 'DE'),
    foundation_date: datumDeutsch(
      eingaben.business_foundation || firma.gruendung || firma.gruendungsdatum
    ),
    company_form: s(eingaben.business_form || firma.rechtsform),
    sector: s(eingaben.business_sector || biz.brancheCode),
    email: s(eingaben.business_email || firma.email),
    private_address: false
  };

  const user = {
    email: s(eingaben.user_email || kontakt.email || at.email),
    first_name: s(eingaben.user_first_name || person.firstName || at.vorname),
    last_name: s(eingaben.user_last_name || person.lastName || at.nachname),
    phone: s(
      eingaben.user_phone ||
        [kontakt.telephone?.phonePrefix, kontakt.telephone?.phoneNumber].filter(Boolean).join('') ||
        at.telefon
    ),
    gender: genderAus(eingaben.user_gender || person.gender || at.anrede),
    birth_date: datumDeutsch(eingaben.user_birth_date || at.personData?.dob || at.geburtsdatum),
    birthplace: s(eingaben.user_birthplace || at.personData?.birthPlace || at.geburtsort),
    nationality: s(eingaben.user_nationality || at.personData?.nationality || 'DE'),
    street: s(eingaben.user_street || wohnen.street || wohnen.strasse),
    street_nr: s(eingaben.user_street_nr || wohnen.houseNo || wohnen.hausnummer),
    zip_code: s(eingaben.user_zip || wohnen.plz),
    city_name: s(eingaben.user_city || wohnen.ort || wohnen.city),
    job_title: s(eingaben.user_job_title || 'Geschäftsführer(in)')
  };

  const betragRoh = Number(eingaben.financing_amount ?? biz.finanzierungsbetrag ?? vorgang.amount);
  const application = {
    product: s(eingaben.product || 'credit'),
    financing_amount: Number.isFinite(betragRoh) && betragRoh > 0 ? Math.round(betragRoh) : null,
    term: Number(eingaben.term) || undefined,
    purposes: Array.isArray(eingaben.purposes)
      ? eingaben.purposes.filter(Boolean)
      : eingaben.purposes
        ? [String(eingaben.purposes)]
        : [],
    ...(s(eingaben.credit_purpose) ? { credit: { purpose: s(eingaben.credit_purpose) } } : {})
  };

  return { business, user, application };
}

/**
 * Fehlende Pflichtfelder eines Payloads — Grundlage der Dry-Run-Anzeige.
 *
 * @returns {string[]} z. B. ['user.birth_date', 'application.purposes']
 */
export function pflichtFehlen(payload) {
  const raus = [];
  for (const [teil, felder] of Object.entries(PFLICHT)) {
    for (const feld of felder) {
      const wert = payload?.[teil]?.[feld];
      const leer = Array.isArray(wert)
        ? wert.length === 0
        : wert === null || wert === undefined || String(wert).trim() === '';
      if (leer) raus.push(`${teil}.${feld}`);
    }
  }

  return raus;
}
