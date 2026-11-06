// ─────────────────────────────────────────────────────────────────────────────
// Offene Felder eines Falls — die Fragenliste des Bibi-Fallchats (REIN).
//
// Martin 06.09.2026: „Bibi-Chat muss aufgehen und die noch notwendigen
// Rückfragen mit dem Vermittler durchgehen, dabei sind die zu befüllenden
// Felder blau markiert." Die Liste kommt aus DENSELBEN Katalogen wie die
// Vollständigkeitsanalyse im Seitenpanel (antragstellerFelder.js,
// vollstaendigkeitRechnen.js) — was dort als fehlend gezählt wird, fragt Bibi.
// Keine zweite Wahrheit.
//
// Martin 14.09.2026: „die Bibi Fallchatfragen sollten nur Bankspezifisch
// gestellt werden nicht allgemein." → fragenFuer() liefert OHNE Bank keine
// Fragen. Mit Bank stehen deren Nachforderungen (Bibi-Annahmescoring,
// angebotsAnforderungen.nachforderungen) VORN, danach die Turbo-Anpassungen
// der Variante, zuletzt die EP2-Pflichtfelder — jede Frage trägt die Bank als
// Grund, damit Bibi sie bankbezogen formuliert.
//
// S7 (Martin 25.09.2026): „die Chats zur Vervollständigung sind häufig nicht
// sinnvoll" — 559 Banken ohne Regel ⇒ leere Kriterien-Matrix ⇒ der Bankcheck
// fragte EP2-Pflichtfelder statt Bankbesonderheiten. Neu: WISSENSFRAGEN
// (strategieFragen, art 'wissen', kein Feld): offene Kriterien der Strategien
// dieser Bank aus GET /api/antragsturbo/strategie-bankmatch (offeneFragen). Sie
// stehen seit 01.10.2026 am SCHLUSS des Bankchecks (siehe unten); im Grundcheck nie. Die Antwort ist eine Bankaussage (MACHBAR/VORBEHALTLICH/
// NICHT_MACHBAR), kein Feldwert — sie gilt danach für alle Strategien der Bank.
//
// Martin 01.10.2026 („bibi soll im fall fragen anhand des lbs katalogs zur LBS
// an uns stellen, vielleicht zum schluss abschließend fragen die er noch lernen
// will"): Reihenfolge im Bankcheck jetzt Nachforderungen → KATALOG-FALLFRAGEN
// (art 'fall', bankKatalogFragen.js: „Ist dieser Fall von <Kriterium> betroffen?")
// → EP2-Pflichtfelder/Anpassungen → zum SCHLUSS die Lernfragen (Wissensfragen der
// Strategien + Katalogkriterien ohne Bankangabe, von denen der Fall betroffen ist).
//
// Relevanz (antragstellerFelder.feldRelevant): Probezeit/Gehälter nur bei
// Arbeitnehmern. Lernregeln (frageRegeln.js): als „unnötig" markierte Fragen
// fallen heraus.
// ─────────────────────────────────────────────────────────────────────────────
import { antragstellerFelderRelevant } from '../../antragstellerFelder.js';
import { istGefuellt, liesPfad } from '../../feldWerkzeuge.js';
import { IMMO_FELDER, VORHABEN_FELDER } from '../../vollstaendigkeitRechnen.js';
import { katalogMuster, ohneUnnoetige, wissenMuster } from './frageRegeln.js';

function haushaltsIndizes(daten) {
  const h = daten?.households;
  if (Array.isArray(h)) return h.map((_, i) => i);
  if (h && typeof h === 'object') {
    return Object.keys(h)
      .filter((k) => /^\d+$/.test(k))
      .map(Number)
      .sort((a, b) => a - b);
  }

  return [0];
}

/**
 * Kennzahl der Bank-Regelbewertung → befüllbare Felder der Pro-Akte.
 * Die Annahme-Regeln (BankRegel) prüfen Kennzahlen (moduleNativ/antragsturbo/
 * kennzahlen.js), die im EP2-Body kein eigenes Feld haben; hier steht, welche
 * Eingabe sie speist. `at` = Teilpfad je Antragsteller, `pfad` = Fallfeld.
 */
export const KENNZAHL_ZU_FELD = {
  'kennzahlen.alterAeltesterAntragsteller': {
    at: 'personData.dob',
    label: 'Geburtsdatum',
    typ: 'datum'
  },
  'kennzahlen.alterJuengsterAntragsteller': {
    at: 'personData.dob',
    label: 'Geburtsdatum',
    typ: 'datum'
  },
  'kennzahlen.haushaltsNettoeinkommen': {
    at: 'financialData.monthlyIncome',
    label: 'Nettoeinkommen',
    typ: 'betrag'
  },
  'kennzahlen.baujahr': {
    pfad: 'financeObject.immobilie.typ.building.constructionYear',
    label: 'Baujahr',
    typ: 'text'
  },
  'kennzahlen.objektalter': {
    pfad: 'financeObject.immobilie.typ.building.constructionYear',
    label: 'Baujahr',
    typ: 'text'
  },
  'kennzahlen.plz': {
    pfad: 'financeObject.immobilie.address.plz',
    label: 'Objekt: PLZ',
    typ: 'text'
  },
  'kennzahlen.plzPraefix2': {
    pfad: 'financeObject.immobilie.address.plz',
    label: 'Objekt: PLZ',
    typ: 'text'
  },
  'kennzahlen.kaufpreis': {
    pfad: 'financeRequirement.finPurpose.purchasePrice',
    label: 'Kaufpreis',
    typ: 'betrag'
  },
  'kennzahlen.marktwert': {
    pfad: 'financeObject.immobilie.marketValue',
    label: 'Marktwert des Objekts',
    typ: 'betrag'
  }
};

/** Auswahl einer Wissensfrage — die drei EP2-Status einer Bankaussage. */
export const WISSEN_OPTIONEN = Object.freeze([
  Object.freeze({ wert: 'MACHBAR', label: 'Ja, machbar' }),
  Object.freeze({ wert: 'VORBEHALTLICH', label: 'Vorbehaltlich / Einzelfall' }),
  Object.freeze({ wert: 'NICHT_MACHBAR', label: 'Nein, nicht machbar' })
]);

/** Die drei zulässigen Status einer Bankaussage (POST strategie-bankmatch). */
export const WISSEN_STATUS = WISSEN_OPTIONEN.map((o) => o.wert);

/** Status → Kurztext für Bibis Bestätigung. */
const WISSEN_STATUS_TEXT = {
  MACHBAR: 'machbar',
  VORBEHALTLICH: 'vorbehaltlich / Einzelfall',
  NICHT_MACHBAR: 'nicht machbar'
};

/** Eindeutiger Schlüssel einer Frage: Feldpfad bzw. `wissen:<kriterium>` / `katalog:<kriterium>`. */
export function frageSchluessel(frage) {
  if (frage?.art === 'wissen') return wissenMuster(frage.kriterium);
  if (frage?.art === 'fall') return katalogMuster(frage.kriterium);

  return String(frage?.pfad ?? '');
}

/** Ist das eine Wissensfrage (Bankwissen, kein Feld der Akte)? */
export function istWissensfrage(frage) {
  return frage?.art === 'wissen';
}

/**
 * Status einer Wissensantwort DETERMINISTISCH erkennen — nur bei eindeutigem
 * Treffer (Status-Wert oder Options-Label, z. B. Klick auf die Auswahl);
 * alles andere normalisiert Bibi (api/pro/fallchat, schritt 'antwort').
 *
 * @returns {'MACHBAR'|'VORBEHALTLICH'|'NICHT_MACHBAR'|''}
 */
export function wissenStatusAusText(text) {
  const norm = (t) =>
    String(t ?? '')
      .toLowerCase()
      .replace(/[\s_]+/g, ' ')
      .replace(/[.!„“"]+/g, '')
      .trim();
  const t = norm(text);
  if (!t) return '';
  const treffer = WISSEN_OPTIONEN.find(
    (o) => norm(o.wert) === t || norm(o.label) === t || norm(WISSEN_STATUS_TEXT[o.wert]) === t
  );

  return treffer?.wert ?? '';
}

/** Bibis Bestätigung nach einer vermerkten Bankaussage. */
export function wissenBestaetigung(bankName, kriterium, status, bedingung = '') {
  const zusatz = String(bedingung ?? '').trim();

  return `Vermerkt: ${bankName || 'Bank'} — ${kriterium}: ${
    WISSEN_STATUS_TEXT[status] ?? status
  }${zusatz ? ` (${zusatz})` : ''}. Das gilt ab jetzt für alle Strategien dieser Bank.`;
}

/** Höchstens EIN Wiederholungsversuch, wenn /api/pro/fallchat bei einer Feldfrage scheitert. */
export const MAX_KI_WIEDERHOLUNGEN = 1;

/**
 * KI-Fehlschlag zu einer Frage zählen (Fallchat, Schritt 'frage').
 * `stand` = Zähler der zuletzt gescheiterten Frage; eine andere Frage beginnt
 * bei 1. `wiederholen` = die Frage noch einmal an die KI geben — danach stellt
 * der Chat sie aus dem Katalog (katalogFrage), statt in einer Schleife immer
 * wieder dieselbe Anfrage auszulösen (Befund 26.09.2026).
 *
 * @param {{schluessel?:string, fehlversuche?:number}|null} stand
 * @param {string} schluessel frageSchluessel(feld)
 * @returns {{schluessel:string, fehlversuche:number, wiederholen:boolean}}
 */
export function kiFehlschlag(stand, schluessel) {
  const key = String(schluessel ?? '');
  const vorher = stand?.schluessel === key ? Number(stand.fehlversuche) || 0 : 0;
  const fehlversuche = vorher + 1;

  return { schluessel: key, fehlversuche, wiederholen: fehlversuche <= MAX_KI_WIEDERHOLUNGEN };
}

/**
 * Bibis Frage OHNE KI — aus dem Katalog, damit der Chat auch weitergeht, wenn
 * /api/pro/fallchat nicht antwortet: Wissensfrage mit Strategiebezug und
 * Auswahl, Feldfrage als „Bitte geben Sie „<Label>" an." plus Grund. `d` = die
 * KI-Antwort (frage/hinweis), wenn sie da ist — sie überstimmt den Katalogtext.
 */
export function katalogFrage(feld, d = null) {
  if (!feld) return '';
  if (istWissensfrage(feld)) {
    const frage = d?.frage || feld.frage || `Wie steht ${feld.bank} zu „${feld.label}"?`;
    const auswahl = (feld.optionen ?? []).map((o) => o.label).join(' · ');

    return `${frage}\n${d?.hinweis || feld.grund}\nBitte wählen: ${auswahl} — Bedingungen gern dazuschreiben.`;
  }
  const frage = d?.frage || `Bitte geben Sie „${feld.label}" an.`;
  const hinweis = String(d?.hinweis || feld.grund || '').trim();

  return hinweis ? `${frage}\n${hinweis}` : frage;
}

/**
 * Offene Wissensfragen der Bank (GET /api/antragsturbo/strategie-bankmatch →
 * `offeneFragen`) → Frage-Einträge im Format der Feldfragen, aber `art:'wissen'`
 * mit `kriterium` statt `pfad`. Je Kriterium genau EINE Frage (Strategienamen
 * werden zusammengeführt).
 *
 * `grund` (optional) ersetzt den Strategie-Grund — so kommen die Lernfragen aus
 * dem Bankkatalog (bankKatalogFragen.katalogAuswertung → lernfragen) mit.
 *
 * @param {{kriterium:string, frage?:string, strategien?:string[], grund?:string}[]} offeneFragen
 * @param {string} bankName
 * @returns {{art:'wissen', kriterium:string, label:string, typ:'select',
 *   optionen:{wert:string,label:string}[], bereich:'Bankwissen', frage:string,
 *   strategien:string[], grund:string, bank:string}[]}
 */
export function strategieFragen(offeneFragen, bankName) {
  const bank = String(bankName ?? '').trim();
  const proKriterium = new Map();
  for (const q of Array.isArray(offeneFragen) ? offeneFragen : []) {
    const kriterium = String(q?.kriterium ?? '').trim();
    if (!kriterium) continue;
    const namen = (Array.isArray(q?.strategien) ? q.strategien : [])
      .map((n) => String(n ?? '').trim())
      .filter(Boolean);
    const alt = proKriterium.get(kriterium.toLowerCase());
    if (alt) {
      for (const n of namen) if (!alt.strategien.includes(n)) alt.strategien.push(n);
      if (!alt.frage && q?.frage) alt.frage = String(q.frage).trim();
      if (!alt.grund && q?.grund) alt.grund = String(q.grund).trim();
      continue;
    }
    proKriterium.set(kriterium.toLowerCase(), {
      kriterium,
      frage: String(q?.frage ?? '').trim(),
      strategien: [...new Set(namen)],
      grund: String(q?.grund ?? '').trim()
    });
  }

  return [...proKriterium.values()].map(({ kriterium, frage, strategien, grund }) => {
    const text = frage || `Wie steht ${bank || 'die Bank'} zu „${kriterium}"?`;
    const wer = strategien.length
      ? `Für Strategie(n) ${strategien.map((n) => `„${n}"`).join(', ')}`
      : 'Für die Strategien dieses Falls';

    return {
      art: 'wissen',
      kriterium,
      label: kriterium,
      typ: 'select',
      optionen: WISSEN_OPTIONEN.map((o) => ({ ...o })),
      bereich: 'Bankwissen',
      frage: text,
      strategien,
      grund: grund || `${wer} muss geklärt sein: ${text}`,
      lernen: true,
      bank
    };
  });
}

/** Antragsteller-Präfixe der vorhandenen Antragsteller (AT1 immer, AT2 nur wenn erfasst). */
export function antragstellerBasen(daten) {
  const raus = [];
  for (const i of haushaltsIndizes(daten)) {
    const at1 = `households.${i}.applicants.firstApplicant`;
    const at2 = `households.${i}.applicants.secondApplicant`;
    if (i === 0 || istGefuellt(liesPfad(daten, `${at1}.personData`))) {
      raus.push({ basis: at1, name: `Antragsteller ${i * 2 + 1}` });
    }
    if (istGefuellt(liesPfad(daten, `${at2}.personData`))) {
      raus.push({ basis: at2, name: `Antragsteller ${i * 2 + 2}` });
    }
  }

  return raus;
}

/**
 * EP2-Pflichtfelder, die noch leer sind — Grundliste (bankunabhängig).
 *
 * @param {object} daten            applicantData der Pro-Akte
 * @param {{turboAnpassungen?:object[]}} [extra] Anpassungen der Turbo-Variante
 * @returns {{pfad:string, label:string, typ:string, optionen?:object[], bereich:string, grund?:string}[]}
 */
export function offeneFelder(daten, { turboAnpassungen = [] } = {}) {
  const raus = [];
  const gesehen = new Set();
  const nimm = (f, bereich, grund) => {
    if (!f?.pfad || gesehen.has(f.pfad)) return;
    gesehen.add(f.pfad);
    raus.push({
      pfad: f.pfad,
      label: f.label ?? f.pfad,
      typ: f.typ ?? 'text',
      optionen: Array.isArray(f.optionen) ? f.optionen : undefined,
      bereich,
      grund
    });
  };

  for (const { basis, name } of antragstellerBasen(daten)) {
    for (const f of antragstellerFelderRelevant(basis, daten)) {
      if (f.nurLesen) continue;
      if (!istGefuellt(liesPfad(daten, f.pfad))) nimm(f, name);
    }
  }
  for (const f of IMMO_FELDER) if (!istGefuellt(liesPfad(daten, f.pfad))) nimm(f, 'Immobilie');
  for (const f of VORHABEN_FELDER) if (!istGefuellt(liesPfad(daten, f.pfad))) nimm(f, 'Vorhaben');

  // Bankspezifische Anpassungen: auch gefüllte Felder, wenn die Bank sie anders
  // verlangt — der Vermittler soll sie sehen und bestätigen.
  for (const a of Array.isArray(turboAnpassungen) ? turboAnpassungen : []) {
    const pfad = String(a?.pfad ?? a?.feld ?? '');
    if (!pfad) continue;
    nimm(
      { pfad, label: a?.label ?? pfad, typ: a?.typ ?? 'text' },
      'Bankanpassung',
      a?.grund ?? a?.begruendung ?? ''
    );
  }

  return raus;
}

/**
 * Nachforderungen der Bank (Bibi-Annahmescoring) → offene Pro-Felder.
 * Nur Datenpunkte mit bekannter Feldzuordnung und noch leerem Feld.
 *
 * @param {object} daten
 * @param {{feldPfad:string,label?:string,kriterien?:string[],banken?:string[]}[]} nachforderungen
 *        aus angebotsAnforderungen.nachforderungen(scoring)
 */
export function bankFelder(daten, nachforderungen) {
  const raus = [];
  const gesehen = new Set();
  for (const n of Array.isArray(nachforderungen) ? nachforderungen : []) {
    const feldPfad = String(n?.feldPfad ?? '');
    const wer = (n?.banken ?? []).join(', ') || 'Die Bank';
    const was = (n?.kriterien ?? []).join(', ') || n?.label || feldPfad;
    const grund = `${wer} prüft: ${was}`;
    const zuordnung = KENNZAHL_ZU_FELD[feldPfad];
    const kandidaten = [];
    if (zuordnung?.pfad) {
      kandidaten.push({ pfad: zuordnung.pfad, label: zuordnung.label, typ: zuordnung.typ });
    } else if (zuordnung?.at) {
      for (const { basis, name } of antragstellerBasen(daten)) {
        kandidaten.push({
          pfad: `${basis}.${zuordnung.at}`,
          label: `${zuordnung.label} (${name})`,
          typ: zuordnung.typ
        });
      }
    }
    // Andere Regelpfade (EP2-Kundenangaben-Vokabular, 'at1.probezeit' u. ä.)
    // haben in der Pro-Akte keinen sicheren Gegenpart — sie bleiben Kontext für
    // den Prompt, werden aber nicht als Feldfrage geraten.
    for (const k of kandidaten) {
      if (gesehen.has(k.pfad) || istGefuellt(liesPfad(daten, k.pfad))) continue;
      gesehen.add(k.pfad);
      raus.push({ ...k, bereich: 'Bankanforderung', grund });
    }
  }

  return raus;
}

/**
 * Die Fragenliste des Fallchats — BANKSPEZIFISCH.
 *
 * Ohne Bank = Grundcheck: nur bankneutrale EP2-Pflichtangaben (keine
 * Bankanpassungen, keine Wissens-/Katalogfragen). Mit Bank (Bankcheck):
 * Nachforderungen der Bank → Katalog-Fallfragen → EP2-Pflichtfelder und
 * Turbo-Anpassungen (mit Bankbezug im Grund) → zum Schluss die Lernfragen
 * (Wissensfragen der Strategien + Katalogkriterien ohne Bankangabe), abzüglich
 * gelernter Ausschlüsse und nicht relevanter Felder.
 *
 * @param {object} daten applicantData
 * @param {{
 *   bank?: {bankName?:string}|null,
 *   nachforderungen?: object[],
 *   turboAnpassungen?: object[],
 *   regeln?: object[],
 *   strategieFragen?: {kriterium:string, frage?:string, strategien?:string[]}[],
 *   katalogFragen?: object[],  // art 'fall' (bankKatalogFragen.katalogAuswertung → fragen)
 *   lernfragen?: {kriterium:string, frage?:string, grund?:string}[] // → Wissensfragen am Schluss
 * }} [opts]
 */
export function fragenFuer(daten, opts = {}) {
  const bankName = String(opts.bank?.bankName ?? '').trim();
  // Ohne Bank = Bibi-GRUNDCHECK (Martin 12.09.2026): nur die bankneutralen
  // EP2-Pflichtangaben; die Bank-Sonderfelder kommen im Bankcheck je Variante.
  if (!bankName) {
    return ohneUnnoetige(
      offeneFelder(daten, { turboAnpassungen: opts.turboAnpassungen })
        .filter((f) => f.bereich !== 'Bankanpassung')
        .map((f) => ({
          ...f,
          bank: '',
          grund: f.grund || 'EP2-Pflichtangabe für die Einreichung'
        })),
      opts.regeln,
      daten
    );
  }

  const gesehen = new Set();
  const raus = [];
  const nimm = (f) => {
    const schluessel = frageSchluessel(f);
    if (!schluessel || gesehen.has(schluessel)) return;
    gesehen.add(schluessel);
    raus.push({ ...f, bank: bankName });
  };

  for (const f of bankFelder(daten, opts.nachforderungen)) nimm(f);
  for (const f of Array.isArray(opts.katalogFragen) ? opts.katalogFragen : []) {
    if (f?.art === 'fall') nimm(f);
  }
  for (const f of offeneFelder(daten, { turboAnpassungen: opts.turboAnpassungen })) {
    nimm(
      f.bereich === 'Bankanpassung'
        ? f
        : { ...f, grund: f.grund || `EP2-Pflichtangabe für die Einreichung bei ${bankName}` }
    );
  }
  // Zum Schluss: was Bibi über die Bank noch lernen will.
  const lernen = [
    ...(Array.isArray(opts.strategieFragen) ? opts.strategieFragen : []),
    ...(Array.isArray(opts.lernfragen) ? opts.lernfragen : [])
  ];
  for (const f of strategieFragen(lernen, bankName)) nimm(f);

  return ohneUnnoetige(raus, opts.regeln, daten);
}

export default offeneFelder;
