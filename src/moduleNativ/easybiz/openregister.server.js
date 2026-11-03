// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Handelsregister (openregister.de), serverseitig
// (NUR aus API-Routen importieren, nie aus einer Komponente).
//
// 1:1 portiert aus easyhypo-cowork/pages/api/firmen/openregister.ts.
// Der OPENREGISTER_API_KEY wird AUSSCHLIESSLICH serverseitig gelesen und
// niemals an den Browser gegeben.
//
// Drei Modi (unverändert):
//   suche(text, limit) → Live-Trefferliste für das Autocomplete (1 Abruf)
//   detail(companyId)  → normalisierter Detailsatz (1 Abruf)
//   freitext(q)        → Autocomplete + Detail des ersten Treffers
//
// WICHTIG (aus HANDOVER-firmencheck-openregister.md): Die vollständige Anschrift
// steht NUR im Detail (?id=). In der Autocomplete-Antwort ist `ort` das
// REGISTERGERICHT und darf nicht als Sitz/Ort übernommen werden.
// ─────────────────────────────────────────────────────────────────────────────

const BASE = 'https://api.openregister.de';

/** Fehlerobjekt mit HTTP-Status für die Route. */
class RegisterFehler extends Error {
  constructor(status, daten) {
    super(daten?.error || 'openregister-Fehler');
    this.status = status;
    this.daten = daten;
  }
}

function schluessel() {
  const key = process.env.OPENREGISTER_API_KEY;
  if (!key) {
    throw new RegisterFehler(503, {
      error: 'Firmen-Check nicht konfiguriert',
      hint: 'OPENREGISTER_API_KEY in der Server-Umgebung setzen.'
    });
  }

  return { Authorization: `Bearer ${key}` };
}

/**
 * OpenRegister-Detaildatensatz (+ optionaler Autocomplete-Treffer) →
 * schlankes, einheitliches JSON. Feldnamen wörtlich wie im Original: an dieser
 * Form hängt der persistierte Snapshot Case.firmaRegister.
 */
export function normalisiere(satz, top = {}) {
  const vertreter = Array.isArray(satz?.representation)
    ? satz.representation
        .filter((r) => !r.end_date)
        .map((r) => ({ name: r.name, rolle: r.role }))
        .slice(0, 6)
    : [];
  const status = satz?.status || (top.active ? 'active' : top.active === false ? 'inactive' : null);
  const regTyp = top.register_type || satz?.register?.register_type || null;
  const regNr = top.register_number || satz?.register?.register_number || null;

  return {
    gefunden: true,
    // Der Detailsatz von /v1/company/{id} führt die Kennung als `id` bzw. unter
    // register.company_id — ein Feld `company_id` gibt es dort NICHT (live
    // geprüft 29.07.2026 an sechs Firmen). Ohne diese Rückfallkette blieb
    // companyId bei reinen Detailabrufen null, womit weder die Wissenssenke noch
    // der Gesellschafterabruf die Firma referenzieren konnten.
    companyId: satz?.company_id || satz?.id || satz?.register?.company_id || top.company_id || null,
    name: satz?.name?.name || top.name || null,
    rechtsform: satz?.legal_form || top.legal_form || null,
    hrNummer: regTyp && regNr ? `${regTyp} ${regNr}` : null,
    registerGericht: top.register_court || satz?.register?.register_court || null,
    status,
    aktiv: status ? status === 'active' : null,
    strasse: satz?.address?.street || null,
    plzOrt: satz?.address
      ? `${satz.address.postal_code || ''} ${satz.address.city || ''}`.trim()
      : null,
    sitz: satz?.address?.city || top.register_court || null,
    gegenstand: satz?.purpose?.purpose || null,
    kapital: satz?.capital?.amount
      ? `${satz.capital.amount} ${satz.capital.currency || ''}`.trim()
      : null,
    gruendung: satz?.incorporated_at || null,
    vertreter,
    quelle: 'openregister.de'
  };
}

/**
 * `relation_type` aus /v1/company/{id}/owners → deutsche Bezeichnung.
 * Live belegte Werte (Sondierung 29.07.2026): shareholder (GmbH/UG),
 * general_partner und limited_partner (OHG/KG).
 */
export const BETEILIGUNG_ROLLEN = {
  shareholder: 'Gesellschafter',
  general_partner: 'Komplementär (persönlich haftend)',
  limited_partner: 'Kommanditist',
  partner: 'Gesellschafter'
};

/**
 * Ein Eintrag aus `owners[]` → schlanke, einheitliche Form.
 *
 * WICHTIG: `percentage_share` ist NUR bei Kapitalgesellschaften mit
 * Gesellschafterliste (GmbH/UG) belegt. Bei OHG/KG liefert die API
 * `percentage_share: null` und `nominal_share` = Haftsumme. Aus der Haftsumme
 * wird KEINE Quote hochgerechnet — die Beteiligung am Gewinn kann davon
 * abweichen (ein Komplementär mit Haftsumme 0 kann 100 % halten). Fehlende
 * Quoten bleiben null und werden in der Oberfläche manuell erfasst.
 *
 * EXPORTIERT ausschließlich für scripts/beteiligungAssertions.mjs: die
 * Abbildung wird dort gegen AUFGEZEICHNETE API-Antworten geprüft (GmbH mit
 * Quote, KG ohne Quote). Live-Abrufe sind kostenpflichtig und taugen nicht als
 * Testlauf — der Testlauf zu dieser Datei hat das Kontingent aufgebraucht
 * (openregister antwortete danach mit 402 Payment Required).
 */
export function normalisiereBeteiligung(eintrag) {
  // ACHTUNG, live gefundener Fallstrick: bei OHG/KG liefert die API
  // `percentage_share: null`. `Number(null)` ist 0 und Number.isFinite(0) ist
  // true — ein naiver Number()-Aufruf hätte daraus eine Beteiligung von „0 %"
  // gemacht und damit eine Aussage erfunden, die im Register nicht steht
  // (verifiziert an ALDI GmbH & Co. KG: drei Gesellschafter, keine Quote).
  // Fehlend muss fehlend bleiben, damit die Oberfläche zur manuellen Erfassung
  // auffordert statt eine Null anzuzeigen.
  const quoteRoh = eintrag?.percentage_share;
  const quote =
    quoteRoh === null || quoteRoh === undefined || quoteRoh === '' ? null : Number(quoteRoh);
  const nominal = Number(eintrag?.nominal_share);
  const nat = eintrag?.natural_person ?? null;
  const jur = eintrag?.legal_person ?? null;
  const rolle = String(eintrag?.relation_type ?? '');

  return {
    name: eintrag?.name || nat?.full_name || jur?.name || null,
    art: eintrag?.type === 'legal_person' ? 'juristisch' : 'natuerlich',
    rolle: rolle || null,
    rolleLabel: BETEILIGUNG_ROLLEN[rolle] || rolle || null,
    quoteProzent: quote !== null && Number.isFinite(quote) ? quote : null,
    nominalEuro: Number.isFinite(nominal) && nominal > 0 ? nominal : null,
    ort: nat?.city || jur?.city || null,
    geburtsdatum: nat?.date_of_birth || null,
    // Bei juristischen Personen ist `id` die company_id der Muttergesellschaft —
    // damit lässt sich die Beteiligungskette weiter aufrollen.
    companyId: eintrag?.type === 'legal_person' ? eintrag?.id || null : null,
    seit: eintrag?.start || null
  };
}

/**
 * Modus 4: Gesellschafter / Beteiligungsstruktur einer Firma.
 * Endpunkt GET /v1/company/{id}/owners — SEPARATER, kostenpflichtiger Abruf,
 * deshalb nur auf ausdrückliche Anforderung (Route: `&beteiligungen=1`).
 *
 * Live-Befund 29.07.2026:
 *   • GmbH/UG mit Gesellschafterliste → 200, `owners[]` mit percentage_share
 *   • OHG/KG                          → 200, ohne percentage_share
 *   • AG/SE                           → 404 (Aktionäre stehen nicht im HR)
 *
 * 404 ist damit ein FACHLICHES Ergebnis („keine Gesellschafterliste im
 * Register"), kein Fehler — die Route liefert dann eine leere Liste mit Hinweis.
 */
export async function gesellschafter(companyId) {
  const headers = schluessel();
  const resp = await fetch(`${BASE}/v1/company/${encodeURIComponent(companyId)}/owners`, {
    headers
  });

  if (resp.status === 404) {
    return {
      gefunden: false,
      companyId,
      beteiligungen: [],
      hinweis:
        'Für diese Gesellschaft führt das Handelsregister keine Gesellschafterliste ' +
        '(z. B. AG/SE) — Beteiligungsquoten bitte manuell erfassen.',
      quelle: 'openregister.de'
    };
  }

  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw new RegisterFehler(resp.status === 401 ? 502 : resp.status, {
      error: 'openregister-Gesellschafterabruf fehlgeschlagen',
      detail: text.slice(0, 300)
    });
  }

  const roh = await resp.json().catch(() => null);
  const liste = Array.isArray(roh?.owners) ? roh.owners.map(normalisiereBeteiligung) : [];
  const ohneQuote = liste.filter((b) => b.quoteProzent === null).length;

  return {
    gefunden: liste.length > 0,
    companyId,
    beteiligungen: liste,
    /** Kennzeichen der API, ob nur ein Ersatzstand verfügbar war. */
    besterStand: roh?.best_available === true,
    hinweis: liste.length
      ? ohneQuote
        ? `${ohneQuote} von ${liste.length} Beteiligten ohne Quotenangabe im Register — ` +
          'bei Personengesellschaften weist das Handelsregister keine Quote aus, bitte ' +
          'aus dem Gesellschaftsvertrag ergänzen.'
        : ''
      : 'Keine Gesellschafter im Register hinterlegt — bitte manuell erfassen.',
    quelle: 'openregister.de'
  };
}

async function autocomplete(query, headers) {
  const resp = await fetch(`${BASE}/v1/autocomplete/company?query=${encodeURIComponent(query)}`, {
    headers
  });
  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw new RegisterFehler(resp.status === 401 ? 502 : resp.status, {
      error: 'openregister-Suche fehlgeschlagen',
      detail: text.slice(0, 300)
    });
  }
  const json = await resp.json().catch(() => ({}));

  return Array.isArray(json.results) ? json.results : [];
}

/** Modus 1: Live-Trefferliste (Autocomplete). `ort` = Registergericht! */
export async function suche(text, limitRoh) {
  const headers = schluessel();
  const limit = Math.min(12, Math.max(1, Number(limitRoh) || 8));
  const treffer = (await autocomplete(text, headers)).slice(0, limit).map((c) => ({
    companyId: c.company_id,
    name: c.name,
    ort: c.register_court || null,
    hrNummer:
      c.register_type && c.register_number ? `${c.register_type} ${c.register_number}` : null,
    rechtsform: c.legal_form || null,
    aktiv: c.active !== false
  }));

  return { treffer, quelle: 'openregister.de' };
}

/** Modus 2: Detail einer ausgewählten Firma. 404 → { gefunden:false }. */
export async function detail(companyId) {
  const headers = schluessel();
  const resp = await fetch(`${BASE}/v1/company/${encodeURIComponent(companyId)}`, { headers });
  if (!resp.ok) {
    if (resp.status === 404) {
      return { gefunden: false, companyId, quelle: 'openregister.de' };
    }
    const text = await resp.text().catch(() => '');
    throw new RegisterFehler(resp.status === 401 ? 502 : resp.status, {
      error: 'openregister-Detailabruf fehlgeschlagen',
      detail: text.slice(0, 300)
    });
  }
  const roh = await resp.json().catch(() => null);
  if (!roh || (!roh.company_id && !roh.name)) {
    return { gefunden: false, companyId, quelle: 'openregister.de' };
  }

  return normalisiere(roh);
}

/** Modus 3: Freitext → ersten Treffer auflösen + Detail (Detail ist optional). */
export async function freitext(q) {
  const headers = schluessel();
  const treffer = await autocomplete(q, headers);
  if (!treffer.length) return { gefunden: false, name: q, quelle: 'openregister.de' };

  const top = treffer[0];
  let roh = null;
  try {
    const resp = await fetch(`${BASE}/v1/company/${encodeURIComponent(top.company_id)}`, {
      headers
    });
    if (resp.ok) roh = await resp.json();
  } catch {
    /* Detail optional — Suchtreffer reicht als Fallback */
  }

  return { ...normalisiere(roh, top), treffer: treffer.length };
}

/** Wandelt einen RegisterFehler in { status, daten } für die Route. */
export function registerFehlerAntwort(fehler) {
  if (fehler instanceof RegisterFehler) {
    return { status: fehler.status, daten: fehler.daten };
  }

  return { status: 502, daten: { error: 'openregister.de nicht erreichbar' } };
}
