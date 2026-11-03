// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Institutswissen — Namensabgleich und Verdichtung (reine Funktionen)
//
// Gemeinsamer Kern von scripts/bibiInstitutsImport.mjs (Schreiblauf) und
// scripts/bibiInstitutsAssertions.mjs (Prüfungen). Bewusst OHNE Importe: die
// Datei wird sowohl von Next (Alias `@/moduleNativ/…`) als auch von den
// .mjs-Skripten direkt per file-URL geladen.
//
// ── WARUM EINE EIGENE NORMALISIERUNG ────────────────────────────────────────
//
// `normalisiereAnbieter()` aus lib/blanko/ep2Match darf hier NICHT verwendet
// werden. Jene Funktion ist für den EP2-Abgleich absichtlich tolerant und
// entfernt u. a. das Wort „bank"; im Gewerbe-Seed vom 28.07.2026 wurde dadurch
// „Deutsche Bank" zu `deutsche`, und über den Substring-Vergleich rasteten 13
// verschiedene Gesellschaften (Deutsche Leasing, Deutsche Factoring Bank, IKB …)
// auf denselben Bestandsdatensatz ein.
//
// Diese Normalisierung ist deshalb konservativ:
//   • KEIN Substring-Vergleich — nur vollständige Gleichheit des Schlüssels.
//   • Bedeutungstragende Namensteile (`bank`, `leasing`, `factoring`, `finance`,
//     `deutsche`, `sparkasse`, `volksbank`) bleiben stehen.
//   • Entfernt werden ausschließlich Rechtsform-Kürzel, Füllwörter und
//     Klammerzusätze; Verbundkürzel werden auf ihre Langform gebracht.
//   • Mehrdeutigkeit ist ein ERGEBNIS, kein Fehler: passt ein Name auf mehr als
//     einen Bestandsdatensatz, wird KEINE Bank zugeordnet (der Wissenseintrag
//     entsteht trotzdem, nur mit `anbieter` statt `bankId`).
// ─────────────────────────────────────────────────────────────────────────────

/** Rechtsform-Kürzel — tragen keine Institutsidentität. */
export const RECHTSFORM_TOKEN = new Set([
  'eg',
  'ag',
  'gmbh',
  'mbh',
  'kg',
  'kgaa',
  'ohg',
  'se',
  'ev',
  'ug',
  'co',
  'aktiengesellschaft',
  'sa',
  'nv',
  'bv',
  'plc',
  'ltd',
  'llc'
]);

/** Füllwörter. Bewusst knapp: je mehr hier steht, desto mehr Namen fallen zusammen. */
export const FUELL_TOKEN = new Set([
  'der',
  'die',
  'das',
  'des',
  'den',
  'dem',
  'und',
  'fuer',
  'von',
  'vom',
  'zu',
  'zur',
  'zum',
  'im',
  'in',
  'am',
  'an'
]);

/**
 * Verbundkürzel → Langform. Der EP2-Auszug führt die Institute abgekürzt
 * („KSK Tübingen", „VoBa Mittelhessen"), der Bankstamm teils ausgeschrieben.
 * Nur eindeutige Gattungskürzel — `IBB`, `ISB`, `TAB`, `SAB` sind mehrdeutig
 * („Internationales Bankhaus Bodensee" ist keine Investitionsbank) und stehen
 * deshalb NICHT in dieser Tabelle.
 */
export const KUERZEL_TOKEN = new Map([
  ['spk', 'sparkasse'],
  ['ksk', 'kreissparkasse'],
  ['ssk', 'stadtsparkasse'],
  ['sspk', 'stadtsparkasse'],
  ['voba', 'volksbank'],
  ['vb', 'volksbank'],
  ['vvb', 'vereinigtevolksbank'],
  ['vrb', 'vr'],
  ['rb', 'raiffeisenbank'],
  ['raiba', 'raiffeisenbank']
]);

/**
 * Wortpaare, die dieselbe Firmierung in zwei Schreibweisen erzeugen
 * („Sparda-Bank Augsburg" ↔ „Sparda Augsburg", „VR Bank Kempten" ↔ „VR Kempten").
 * Angewandt auf die Tokenfolge, damit `bank` nur DORT entfällt, wo ein
 * Verbundkürzel davorsteht — global entfernt würde es Namen zerstören.
 */
export const PAAR_KOLLAPS = [
  ['sparda', 'bank'],
  ['vr', 'bank'],
  // PSD-Banken firmieren als „PSD Bank <Ort>", Vorlagen und Alt-Seeds schreiben
  // „PSD <Ort>" — ohne den Kollaps verfehlte der Spezialfin-Abgleich alle drei
  // PSD-Institute (Befund 30.07.2026).
  ['psd', 'bank']
];

/** Umlaute und Diakritika auflösen. */
function entschaerfe(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Konservativer Vergleichsschlüssel eines Institutsnamens.
 *
 * @param {string} name
 * @returns {string} '' wenn nichts Vergleichbares übrig bleibt
 */
export function normalisiereInstitutsname(name) {
  const token = entschaerfe(name)
    // Klammerzusätze weg: „(RK)", „(Baufi)", „(ehemals VON ESSEN Bank)".
    // Folge: Bestandsdubletten wie „Consors Finanz (RK)" fallen mit
    // „Consors Finanz (ehemals …)" zusammen und werden MEHRDEUTIG — genau
    // deshalb ordnet der Auflöser dort nichts zu.
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((wort) => KUERZEL_TOKEN.get(wort) ?? wort)
    .filter((wort) => !RECHTSFORM_TOKEN.has(wort) && !FUELL_TOKEN.has(wort));

  const gefiltert = [];
  for (let i = 0; i < token.length; i += 1) {
    const paar = PAAR_KOLLAPS.find(([a, b]) => token[i] === a && token[i + 1] === b);
    gefiltert.push(token[i]);
    if (paar) i += 1; // zweites Wort des Paares überspringen
  }

  return gefiltert.join('');
}

/**
 * Nachschlagewerk über den Bankstamm.
 *
 * @param {{_id:any, name:string, notizen?:string}[]} banken
 * @returns {{nachExakt:Map<string,object[]>, nachNorm:Map<string,object[]>,
 *            nachEp2:Map<string,object[]>}}
 */
export function institutsIndex(banken) {
  const nachExakt = new Map();
  const nachNorm = new Map();
  const nachEp2 = new Map();

  const lege = (karte, schluessel, bank) => {
    if (!schluessel) return;
    if (!karte.has(schluessel)) karte.set(schluessel, []);
    karte.get(schluessel).push(bank);
  };

  for (const bank of banken ?? []) {
    lege(nachExakt, String(bank?.name ?? '').trim(), bank);
    lege(nachNorm, normalisiereInstitutsname(bank?.name), bank);
    const marker = /EP2-bankId:\s*([A-Z0-9_]+)/.exec(String(bank?.notizen ?? ''));
    if (marker) lege(nachEp2, marker[1], bank);
  }

  return { nachExakt, nachNorm, nachEp2 };
}

/**
 * Institut auflösen — Stufen in dieser Reihenfolge, jede muss EINDEUTIG sein:
 *   1. 'exakt'        identischer Name im Bankstamm
 *   2. 'ep2marker'    EP2-bankId aus `notizen` (vom EP2-Seed hinterlassen)
 *   3. 'normalisiert' gleicher Vergleichsschlüssel
 * Sonst 'mehrdeutig' (mehrere Kandidaten) bzw. 'kein-treffer' — beide ohne Bank.
 *
 * @param {{nachExakt:Map, nachNorm:Map, nachEp2:Map}} index
 * @param {{name?:string, ep2BankId?:string}} gesucht
 * @returns {{wie:'exakt'|'ep2marker'|'normalisiert'|'mehrdeutig'|'kein-treffer', bank:object|null}}
 */
export function loeseInstitutAuf(index, gesucht = {}) {
  const stufen = [
    ['exakt', index.nachExakt?.get(String(gesucht.name ?? '').trim())],
    ['ep2marker', gesucht.ep2BankId ? index.nachEp2?.get(String(gesucht.ep2BankId)) : undefined],
    ['normalisiert', index.nachNorm?.get(normalisiereInstitutsname(gesucht.name))]
  ];

  let mehrdeutig = false;
  for (const [wie, treffer] of stufen) {
    if (!treffer?.length) continue;
    if (treffer.length === 1) return { wie, bank: treffer[0] };
    mehrdeutig = true;
  }

  return { wie: mehrdeutig ? 'mehrdeutig' : 'kein-treffer', bank: null };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Verdichtung der EP2-Finanzierungskriterien
   ═══════════════════════════════════════════════════════════════════════════ */

/** Statuswerte des EP2-Features, Reihenfolge = Aussagekraft für die Fallprüfung. */
export const KRITERIUM_STATUS = ['NICHT_MACHBAR', 'VORBEHALTLICH', 'MACHBAR', 'INFORMATION'];

/** Restliche Auszeichnungen entfernen (der Bestand ist bereits gestrippt). */
export function htmlZuText(text) {
  return String(text ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|tr)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Text auf `max` Zeichen kürzen, Kürzung sichtbar machen. */
export function kuerze(text, max) {
  const t = String(text ?? '');

  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/**
 * Verdichtet ALLE Kriterienaussagen EINER Bank zu einem Wissensobjekt.
 *
 * Absicht: EIN Eintrag je Bank statt eines je Bank × Kriterium. 658 Banken ×
 * 69 Kriterien wären ~45.000 Einzeleinträge — die Wissensdatenbank wäre danach
 * für Menschen unbenutzbar, und jede Nachpflege einer einzelnen Zelle erzeugte
 * eine eigene Versionskette.
 *
 * @param {{parameter:string, bereich?:string, wert?:string, hinweisText?:string,
 *          datumIso?:string}[]} aussagen
 * @param {{maxAussage?:number}} [optionen]
 * @returns {{anzahl:number, statusZaehler:Record<string,number>,
 *            jeBereich:Record<string,number>, nichtMachbar:string[],
 *            machbar:string[], vorbehaltlich:string[], stand:string,
 *            kriterien:{bereich:string,kriterium:string,status:string,aussage:string}[]}}
 */
export function verdichteKriterien(aussagen, optionen = {}) {
  const maxAussage = Number(optionen.maxAussage) || 600;

  // Stabile Reihenfolge — sonst hinge der inhaltHash an der Lesereihenfolge der
  // Datenbank und jeder Lauf erzeugte einen „neuen Stand".
  const sortiert = [...(aussagen ?? [])].sort(
    (a, b) =>
      String(a?.bereich ?? '').localeCompare(String(b?.bereich ?? ''), 'de') ||
      String(a?.parameter ?? '').localeCompare(String(b?.parameter ?? ''), 'de')
  );

  const statusZaehler = {};
  const jeBereich = {};
  const nichtMachbar = [];
  const machbar = [];
  const vorbehaltlich = [];
  const kriterien = [];
  let stand = '';

  for (const a of sortiert) {
    const kriterium = String(a?.parameter ?? '').trim();
    if (!kriterium) continue;
    const bereich = String(a?.bereich ?? '').trim() || 'Sonstiges';
    const status =
      String(a?.wert ?? '')
        .trim()
        .toUpperCase() || 'INFORMATION';

    statusZaehler[status] = (statusZaehler[status] ?? 0) + 1;
    jeBereich[bereich] = (jeBereich[bereich] ?? 0) + 1;
    if (status === 'NICHT_MACHBAR') nichtMachbar.push(kriterium);
    else if (status === 'MACHBAR') machbar.push(kriterium);
    else if (status === 'VORBEHALTLICH') vorbehaltlich.push(kriterium);

    const datum = String(a?.datumIso ?? '').slice(0, 10);
    if (datum && datum > stand) stand = datum;

    kriterien.push({
      bereich,
      kriterium,
      status,
      aussage: kuerze(htmlZuText(a?.hinweisText), maxAussage)
    });
  }

  return {
    anzahl: kriterien.length,
    statusZaehler,
    jeBereich,
    nichtMachbar,
    machbar,
    vorbehaltlich,
    stand,
    kriterien
  };
}

/**
 * Lesbare Fassung der Verdichtung — Grundlage von Volltextsuche und
 * Avatar-Kontext. Harte Zeichenobergrenze, weil `inhalt` im Schreibdienst bei
 * 12.000 Zeichen abgeschnitten wird: würde hier ungebremst Text entstehen,
 * verlöre die Suche die hinteren Kriterien.
 *
 * @param {string} anbieter
 * @param {ReturnType<typeof verdichteKriterien>} verdichtung
 * @param {{budget?:number}} [optionen]
 * @returns {string}
 */
export function kriterienInhalt(anbieter, verdichtung, optionen = {}) {
  const budget = Number(optionen.budget) || 11500;
  const kopf = [
    `Erweiterte Finanzierungskriterien — ${anbieter}`,
    `Aussagen mit Inhalt: ${verdichtung.anzahl}` +
      (verdichtung.stand ? ` · Pflegestand ${verdichtung.stand}` : ''),
    KRITERIUM_STATUS.filter((s) => verdichtung.statusZaehler[s])
      .map((s) => `${s}: ${verdichtung.statusZaehler[s]}`)
      .join(' · '),
    verdichtung.nichtMachbar.length
      ? `Nicht machbar: ${verdichtung.nichtMachbar.join(', ')}`
      : 'Nicht machbar: —',
    ''
  ];

  const zeilen = [...kopf];
  let laenge = zeilen.join('\n').length;
  let ausgelassen = 0;

  for (const k of verdichtung.kriterien) {
    const zeile = `${k.bereich} · ${k.kriterium}: ${k.status}${k.aussage ? ` — ${k.aussage}` : ''}`;
    if (laenge + zeile.length + 1 > budget) {
      ausgelassen += 1;
      continue;
    }
    zeilen.push(zeile);
    laenge += zeile.length + 1;
  }

  if (ausgelassen) {
    zeilen.push(
      `… ${ausgelassen} weitere Kriterien nur in den strukturierten Daten (daten.kriterien).`
    );
  }

  return zeilen.join('\n');
}

/**
 * Verdichtet die Kontaktliste EINES Darlehensgebers.
 *
 * Ein Eintrag je Institut, nicht je Person: die fachliche Frage lautet „wen
 * frage ich bei Bank X nach Bestandsdaten", nicht „welche Personen gibt es".
 * Kontakte ohne E-Mail bleiben in der Liste, werden aber gezählt und markiert —
 * im EP2-Auszug steckt dort teils die Postadresse im Namensfeld, als Empfänger
 * sind sie unbrauchbar.
 *
 * @param {{bank:string, kontakte?:{name?:string,email?:string}[],
 *          nichtUnterstuetzt?:boolean, direktAbruf?:boolean,
 *          abrufHinweis?:string, extraFelder?:string[]}} geber
 * @returns {object}
 */
export function verdichteKontakte(geber) {
  const kontakte = (geber?.kontakte ?? [])
    .map((k) => ({ name: String(k?.name ?? '').trim(), email: String(k?.email ?? '').trim() }))
    .filter((k) => k.name || k.email)
    .sort((a, b) => a.name.localeCompare(b.name, 'de') || a.email.localeCompare(b.email, 'de'));

  const mitMail = kontakte.filter((k) => k.email).length;
  const modus = geber?.nichtUnterstuetzt
    ? 'nicht-unterstuetzt'
    : geber?.direktAbruf
      ? 'direktabruf'
      : 'mail';

  return {
    darlehensgeber: String(geber?.bank ?? '').trim(),
    anfrageModus: modus,
    anzahlKontakte: kontakte.length,
    anzahlMitMailadresse: mitMail,
    kontakte,
    ...(geber?.abrufHinweis ? { abrufHinweis: String(geber.abrufHinweis) } : {}),
    ...(geber?.extraFelder?.length ? { extraFelder: [...geber.extraFelder] } : {}),
    zweck: 'Bestandsdaten-Anfrage: Restschuld, Zinsbindung, Rate, Sicherheiten'
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Verdichtung der Spezialfinanzierungen („Wer macht was?")
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Verdichtet die kuratierte Vertriebsinfo „Spezialfinanzierungen: Wer macht
 * was?" in ZWEI Sichten — beide werden gebraucht und beantworten verschiedene
 * Fragen:
 *
 *   kategorien[]  „Wer finanziert Pflegeimmobilien?"  — ein Eintrag je
 *                 Sonderkonstellation mit der Spezialistenliste. Ohne Bankbezug,
 *                 denn die Aussage gehört zur Konstellation, nicht zu einem Haus.
 *   banken[]      „Was macht die PSD Hannover an Sonderfällen?" — ein Eintrag je
 *                 Institut mit allen seinen Konstellationen. NUR so erscheint das
 *                 Wissen im Bank-Tab, der über `bankId` liest.
 *
 * Die Bankzuordnung kommt von außen (`zuordnen`), weil sie zwei Quellen
 * verbindet: die bereits in der Datenbank aufgelösten Beobachtungen und —
 * hilfsweise — den konservativen Namensabgleich. Als reine Funktion bleibt die
 * Verdichtung damit ohne Datenbank prüfbar.
 *
 * @param {{stand?:string, quelle?:string, hinweis?:string, kategorien?:object[]}} rohdaten
 *        Inhalt von spezialfinanzierungenDaten.json
 * @param {(eintrag:{kategorieKey:string, roh:string, matchName:string}) =>
 *          ({bankId?:string, bankName?:string, zuordnung?:string}|null)} zuordnen
 * @returns {{stand:string, kategorien:object[], banken:object[],
 *            anzahlEintraege:number, ohneBank:string[]}}
 */
export function verdichteSpezialfinanzierungen(rohdaten, zuordnen) {
  const stand = String(rohdaten?.stand ?? '').slice(0, 10);
  const aufloesen = typeof zuordnen === 'function' ? zuordnen : () => null;

  const kategorien = [];
  /** Sammelt je Institut seine Konstellationen. */
  const jeBank = new Map();
  const ohneBank = [];
  let anzahlEintraege = 0;

  for (const kategorie of rohdaten?.kategorien ?? []) {
    const key = String(kategorie?.key ?? '').trim();
    const label = String(kategorie?.label ?? '').trim() || key;
    const banken = [];

    for (const eintrag of kategorie?.banken ?? []) {
      const roh = String(eintrag?.roh ?? '').trim();
      const matchName = String(eintrag?.matchName ?? '').trim();
      if (!roh && !matchName) continue;
      anzahlEintraege += 1;

      const treffer = aufloesen({ kategorieKey: key, roh, matchName }) ?? {};
      const bankId = treffer.bankId ? String(treffer.bankId) : '';
      const bankName = String(treffer.bankName ?? '').trim();
      // 'unsicher' stammt aus der Quelle: das Kürzel der Vorlage war nicht
      // auflösbar. Das ist eine Aussage über die INFORMATION, nicht über unseren
      // Abgleich — beide Angaben bleiben deshalb getrennt erhalten.
      const unsicher = Boolean(eintrag?.unsicher);

      const bank = {
        vorlagenBezeichnung: roh,
        anzeigename: bankName || matchName || roh,
        ...(matchName ? { matchName } : {}),
        ...(eintrag?.region ? { region: String(eintrag.region).trim() } : {}),
        ...(unsicher ? { unsicher: true } : {}),
        ...(eintrag?.hinweis ? { hinweis: String(eintrag.hinweis).trim() } : {}),
        ...(bankId ? { bankId } : {}),
        zuordnung: String(treffer.zuordnung ?? (bankId ? 'unbekannt' : 'kein-treffer'))
      };
      banken.push(bank);
      if (!bankId) ohneBank.push(`${label}: ${roh || matchName} → ${bank.zuordnung}`);

      // Gruppierung: ohne bankId hält die Vorlagenbezeichnung den Eintrag
      // zusammen — sonst verschwände ein nicht zugeordnetes Institut ganz.
      const gruppe = bankId || `roh:${roh || matchName}`;
      if (!jeBank.has(gruppe)) {
        jeBank.set(gruppe, {
          ...(bankId ? { bankId } : {}),
          anbieter: bank.anzeigename,
          vorlagenBezeichnung: roh,
          ...(unsicher ? { unsicher: true } : {}),
          zuordnung: bank.zuordnung,
          kategorien: []
        });
      }
      jeBank.get(gruppe).kategorien.push({
        key,
        label,
        ...(eintrag?.region ? { region: String(eintrag.region).trim() } : {}),
        ...(eintrag?.hinweis ? { hinweis: String(eintrag.hinweis).trim() } : {})
      });
    }

    kategorien.push({
      key,
      label,
      beschreibung: String(kategorie?.beschreibung ?? '').trim(),
      synonyme: [...(kategorie?.synonyme ?? [])].map((s) => String(s).trim()).filter(Boolean),
      kriterienBezug: [...(kategorie?.kriterienBezug ?? [])]
        .map((s) => String(s).trim())
        .filter(Boolean),
      anzahlBanken: banken.length,
      // Stabile Reihenfolge — Grundlage der Idempotenz (s. verdichteKriterien).
      banken: banken.sort((a, b) => a.anzeigename.localeCompare(b.anzeigename, 'de'))
    });
  }

  return {
    stand,
    anzahlEintraege,
    ohneBank,
    kategorien: kategorien.sort((a, b) => a.label.localeCompare(b.label, 'de')),
    banken: [...jeBank.values()]
      .map((b) => ({
        ...b,
        anzahlKategorien: b.kategorien.length,
        kategorien: b.kategorien.sort((x, y) => x.label.localeCompare(y.label, 'de'))
      }))
      .sort((a, b) => a.anbieter.localeCompare(b.anbieter, 'de'))
  };
}

/** Slug für Tags („Leasinggesellschaften" → „leasinggesellschaften"). */
export function tagSlug(text) {
  return entschaerfe(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}
