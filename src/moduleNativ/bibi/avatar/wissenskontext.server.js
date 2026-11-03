// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Wissenskontext der Chat-Route.
//
// NEU gegenüber dem easyhypo-Original: dort war der Chat wissenlos (nur Persona).
// Hier bekommt das Modell vor jeder Antwort zwei Stufen Bibi-Wissen mit:
//
//   (a) IMMER — statisch portierte Bestände aus src/moduleNativ/bibi/lib:
//       Grundschuld-Kapitalisierung, ZV-Stufen samt Heilungstexten,
//       Spezialfinanzierungen-Stand, Kennzahlen des Darlehensgeber-Verzeichnisses.
//       Kein Netz, keine Datenbank, konstante Größe.
//
//   (b) NUR BEI BEDARF — Treffer aus der Bibi-Wissensdatenbank (Mongo,
//       Collections `bibiwikieintrags` / `bibibanks`).
//
// ── AUSBAU 30.07.2026 (Bibi-Feed) ───────────────────────────────────────────────
// Drei belegte Schwächen des ersten Standes sind behoben:
//
//   1. ZWEI SUCHPFADE → EINER. Der Chat legte eine eigene $text-Suche über
//      {titel, inhalt}; die Module suchen über wissenSuchen()
//      (src/server/bibiWissen.js), das bewusst auf Regex-Substring umgestellt
//      wurde, weil der Textindex wortweise arbeitet und deutsche Komposita
//      („Blankodarlehen" zu „blanko") nicht findet. Jetzt ruft der Chat
//      ausschließlich wissenSuchen() auf — eine Suche, ein Verhalten.
//
//   2. ALLE TYPEN, NICHT NUR DER LESETEXT. Die Massentypen (kondition ·
//      erkenntnis · produktregel · kontakt · dokument · firma · kriterium)
//      wurden über den Volltext theoretisch gefunden, fielen aber bei 5 Treffern
//      à 1500 Zeichen praktisch immer heraus, und das strukturierte Feld `daten`
//      (sollZins, effektivZins, Kriterienwerte …) kam NIE in den Prompt. Jetzt
//      wird je Typ ein eigener Platz reserviert (MAX_JE_TYP) und `daten` als
//      kompakte Feldliste mitgegeben.
//
//   3. KURZE BEGRIFFE. Die alte Zerlegung nahm nur Wörter ab vier Zeichen —
//      BHW/ING/BKM/LBS/CIR/EK fielen weg. Die Zerlegung liegt jetzt in
//      ./suchbegriffe.js: lange Token gehen in die Volltextsuche, Kürzel (2–3
//      Zeichen, ohne deutsche Funktionswörter) NUR als exaktes
//      Anbieter-/Tag-Match.
//
// ⚑ Die großen Kataloge (bibi-gewerbefinanzierer-katalog.js 612 KB,
//   bibi-regulierung-katalog.js 156 KB, bibi-normtexte.json 177 KB) dürfen NIE
//   komplett in den Prompt — nur gefiltert. Deshalb sind sie hier bewusst
//   nicht eingebunden.
//
// ⚑ Rechtsnahe Texte (ZV-Heilung, § 10 ZVG-Kapitalisierung) werden WÖRTLICH aus
//   der lib übernommen und nicht umformuliert.
//
// ⚑ MANDANT: gelesen wird firmenweites Wissen (organizationId fehlt/null) plus
//   das des eigenen Mandanten — nie das fremder Mandanten. OHNE orgId wird
//   NICHTS gelesen; das steht jetzt AUSDRÜCKLICH im Prompt, damit „kein Mandant"
//   nicht wie „kein Treffer" aussieht (Befund der Bestandsaufnahme).
//
// Diese Datei importiert mongoose (über die Modelle) — nur aus API-Routen laden.
// ─────────────────────────────────────────────────────────────────────────────
import {
  GS_KAPITALISIERUNG_BANKEN,
  GS_KAPITALISIERUNG_DEFAULT,
  SPEZIALFIN_HINWEIS,
  SPEZIALFIN_QUELLE,
  SPEZIALFIN_STAND,
  ZV_HEILUNG,
  ZV_STUFEN,
  verzeichnisKennzahlen
} from '@/moduleNativ/bibi/lib';
import { wissenSuchen } from '@/server/bibiWissen';
import { verbinde } from '@/server/suiteDb';
import { BibiBankModell } from '@/server/modelle/Bibi';

import { kuerzelRegex, kurzTokens, langTokens, regexAus } from './suchbegriffe';
// Deckelung und Typ-Balancierung liegen als reine Funktionen daneben, damit die
// Regel ohne Datenbank prüfbar ist (scripts/bibiFeedAssertions.mjs).
import { ZEICHEN_MIN, balanciereTypen, zeichenJeEintrag } from './wissensAuswahl';

/** Wie viele Felder aus `daten` je Eintrag ausgewiesen werden. */
const MAX_DATEN_FELDER = 12;
/** Länge eines einzelnen `daten`-Werts. */
const MAX_DATEN_WERT = 160;
/** Bank-Treffer. */
const MAX_BANKEN = 5;
const SUCH_TIMEOUT_MS = 4000;
/** Trefferdeckel je Einzelabfrage (es laufen mehrere). */
const TREFFER_JE_ABFRAGE = 12;

/* ── (a) Statisches Bibi-Wissen ─────────────────────────────────────────────*/

let statischCache = '';

/**
 * Kompakte Fakten, die IMMER mitgehen. Wird einmal je Prozess gebaut.
 * @returns {string}
 */
export function statischesWissen() {
  if (statischCache) return statischCache;

  const kennzahlen = verzeichnisKennzahlen();

  const gsBanken = GS_KAPITALISIERUNG_BANKEN.map(
    (b) =>
      `  - Gläubiger-Muster "${b.pattern}": ${b.jahre} Jahre, ${b.nebenleistungPct} % Nebenleistung`
  ).join('\n');

  const zv = ZV_STUFEN.map((stufe, i) => `  ${i + 1}. ${stufe}: ${ZV_HEILUNG[stufe] ?? ''}`).join(
    '\n'
  );

  statischCache = [
    'BIBI-WISSEN (fest hinterlegt, gilt immer):',
    '',
    'Grundschuld-Kapitalisierung (Beleihungs-/ZVG-Betrachtung, § 10 Abs. 1 Nr. 4 ZVG:',
    'zwei Jahre Rückstände + laufendes Jahr):',
    '  Formel: effektive Belastung = Betrag × (1 + Zins% × Jahre + Nebenleistung%), kaufmännisch gerundet.',
    `  Richtwert ohne Bankzuordnung: ${GS_KAPITALISIERUNG_DEFAULT.jahre} Jahre, ${GS_KAPITALISIERUNG_DEFAULT.nebenleistungPct} % Nebenleistung.`,
    '  Bankspezifische Richtwerte:',
    gsBanken,
    '',
    'Zwangsvollstreckung — Stufen des Zeitstrahls und was eine Wiederaufnahme der',
    'Zahlung auf der jeweiligen Stufe bewirkt (Texte wörtlich, nicht umformulieren):',
    zv,
    '',
    'Spezialfinanzierungen „Wer macht was?":',
    `  Stand: ${SPEZIALFIN_STAND} · Quelle: ${SPEZIALFIN_QUELLE}`,
    `  Vorbehalt: ${SPEZIALFIN_HINWEIS}`,
    '',
    'Darlehensgeber-Verzeichnis (EP2-Auszug):',
    `  ${kennzahlen.banken} Banken, ${kennzahlen.kontakte} hinterlegte Kontakte,` +
      ` davon ${kennzahlen.ohneUnterstuetzung} ohne unterstützten Anfrageweg.`
  ].join('\n');

  return statischCache;
}

/* ── (b) Treffer aus der Wissensdatenbank ───────────────────────────────────*/

/**
 * Mandanten-Filter für die Bank-Abfrage (Muster aus wissenSuchen()):
 * firmenweites Wissen (organizationId fehlt/null) plus das des eigenen
 * Mandanten — nie das fremder Mandanten.
 */
function mandantenFilter(orgId) {
  return {
    $or: [
      { organizationId: { $exists: false } },
      { organizationId: null },
      { organizationId: orgId }
    ]
  };
}

/** Ein `daten`-Wert als kurze, lesbare Zeile. */
function datenWert(wert) {
  if (wert === null || wert === undefined) return '';
  if (typeof wert === 'object') {
    const roh = JSON.stringify(wert);

    return roh.length > MAX_DATEN_WERT ? `${roh.slice(0, MAX_DATEN_WERT)}…` : roh;
  }
  const text = String(wert);

  return text.length > MAX_DATEN_WERT ? `${text.slice(0, MAX_DATEN_WERT)}…` : text;
}

/**
 * Strukturierte Felder eines Eintrags als Prompt-Zeilen.
 *
 * Das ist der eigentliche Zugewinn gegenüber dem ersten Stand: sollZins,
 * effektivZins, zinsbindung, Kriterienwerte usw. stehen in `daten` und waren für
 * das Modell bisher unsichtbar.
 *
 * @param {object} eintrag
 * @returns {string}
 */
export function datenZeilen(eintrag) {
  const daten = eintrag?.daten;
  if (!daten || typeof daten !== 'object' || Array.isArray(daten)) return '';

  const felder = Object.entries(daten)
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .slice(0, MAX_DATEN_FELDER)
    .map(([k, v]) => `${k}=${datenWert(v)}`)
    .filter(Boolean);

  return felder.length ? `  Daten: ${felder.join(' · ')}` : '';
}

/**
 * Ein Wissens-Eintrag als Prompt-Block.
 *
 * @param {object} e Dokument aus wissenSuchen()
 * @param {number} zeichen Budget für den Lesetext
 * @returns {string}
 */
export function wissensBlock(e, zeichen) {
  const gueltig = [e.gueltigAb, e.gueltigBis].filter(Boolean).join(' bis ');
  const kopfTeile = [
    e.typ ? `typ: ${e.typ}` : '',
    e.kategorie || '',
    e.anbieter ? `Anbieter: ${e.anbieter}` : '',
    e.stand ? `Stand: ${e.stand}` : '',
    e.quelle ? `Quelle: ${e.quelle}` : '',
    gueltig ? `gültig ${gueltig}` : ''
  ].filter(Boolean);

  const text = String(e.inhalt ?? '')
    .slice(0, Math.max(ZEICHEN_MIN, zeichen))
    .replace(/\s+/g, ' ')
    .trim();

  return [`- ${e.titel} [${kopfTeile.join(', ')}]`, text ? `  ${text}` : '', datenZeilen(e)]
    .filter(Boolean)
    .join('\n');
}

/** Ein Bank-Treffer als Prompt-Block. */
function bankBlock(b) {
  const teile = [
    `- ${b.name} (${b.kategorie || 'ohne Kategorie'}, Status ${b.status || 'unbekannt'})`
  ];
  if (b.anbindung) teile.push(`  Anbindung: ${b.anbindung}`);
  if (b.sla) teile.push(`  SLA: ${b.sla}`);
  if (b.notizen)
    teile.push(`  Notiz: ${String(b.notizen).slice(0, 400).replace(/\s+/g, ' ').trim()}`);

  return teile.join('\n');
}

/**
 * Banken, deren Name in der Frage vorkommt.
 *
 * Gegenüber dem ersten Stand geschärft: dort lag die Regex-Alternative ALLER
 * Fragewörter auf `name`, wodurch mehrwortige Fragen beliebige Banken trafen
 * („bei", „für" …). Jetzt gehen nur lange Token (≥ 4 Zeichen) und Kürzel als
 * WORT in die Suche.
 */
async function bankTreffer(orgId, lang, kurz) {
  const muster = [];
  const rxLang = regexAus(lang);
  if (rxLang) muster.push({ name: rxLang });
  for (const k of kurz) {
    const rx = kuerzelRegex(k);
    if (rx) muster.push({ name: rx });
  }
  if (!muster.length) return [];

  return BibiBankModell.find(
    { $and: [{ $or: muster }, mandantenFilter(orgId)] },
    { name: 1, kategorie: 1, status: 1, sla: 1, anbindung: 1, notizen: 1 }
  )
    .limit(MAX_BANKEN)
    .maxTimeMS(SUCH_TIMEOUT_MS)
    .lean();
}

/**
 * Treffer aus der Wissensdatenbank über wissenSuchen() — mehrere Abfragen, EIN
 * Suchverhalten:
 *   · je langes Token eine Substring-Suche über titel|inhalt|anbieter|tags,
 *   · je Kürzel eine Anbieter-Suche (exakt als Wort) und eine Tag-Suche.
 *
 * Anschließend werden die Treffer nach `typ` gebündelt und je Typ auf MAX_JE_TYP
 * beschnitten, damit die Massenbestände die anderen Typen nicht verdrängen.
 *
 * @param {string} orgId
 * @param {string[]} lang
 * @param {string[]} kurz
 * @returns {Promise<object[]>}
 */
export async function wissensTreffer(orgId, lang, kurz) {
  const abfragen = [];

  for (const wort of lang) {
    abfragen.push({ text: wort, orgId, limit: TREFFER_JE_ABFRAGE });
  }
  for (const kuerzel of kurz) {
    // Kürzel NIE als Volltext (siehe suchbegriffe.js): nur Anbieter und Tag.
    //
    // `anbieter` ist der tragende Weg — wissenSuchen() legt darauf eine
    // Regex OHNE Rücksicht auf Groß-/Kleinschreibung, „bhw" findet also „BHW
    // Bausparkasse".
    //
    // ⚑ `tags` vergleicht dagegen EXAKT ($all mit Strings, siehe
    //   src/server/bibiWissen.js) und damit auch Groß-/Kleinschreibung. Ein Tag
    //   „BHW" wird von „bhw" NICHT gefunden. Beide Schreibweisen werden deshalb
    //   abgefragt; eine Änderung von wissenSuchen() wäre hier der falsche Ort,
    //   weil /api/pro/zusatzangaben/katalog.js sich auf den exakten Vergleich
    //   verlässt.
    abfragen.push({ anbieter: kuerzel, orgId, limit: TREFFER_JE_ABFRAGE });
    abfragen.push({ tags: kuerzel, orgId, limit: TREFFER_JE_ABFRAGE });
    const gross = kuerzel.toUpperCase();
    if (gross !== kuerzel) {
      abfragen.push({ tags: gross, orgId, limit: TREFFER_JE_ABFRAGE });
    }
  }
  if (!abfragen.length) return [];

  const ergebnisse = await Promise.all(
    abfragen.map((f) =>
      wissenSuchen(f).catch((fehler) => {
        console.warn('[bibi/avatar] Teilsuche fehlgeschlagen:', fehler?.message || fehler);

        return [];
      })
    )
  );

  // Dubletten über die _id entfernen, Reihenfolge = Fundreihenfolge (die erste
  // Abfrage entspricht dem ersten Fragebegriff).
  const gesehen = new Set();
  const flach = [];
  for (const liste of ergebnisse) {
    for (const e of liste) {
      const id = String(e?._id ?? '');
      if (!id || gesehen.has(id)) continue;
      gesehen.add(id);
      flach.push(e);
    }
  }

  return balanciereTypen(flach);
}

/**
 * Quellenangabe je Eintrag — genau das, was die Chat-Antwort als aufklappbare
 * Fußnote ausweist („welche Wissenseinträge flossen ein").
 *
 * @param {object} e
 * @returns {{id:string, titel:string, typ:string, anbieter:string, stand:string,
 *            kategorie:string, schluessel:string, mitDaten:boolean}}
 */
export function quelleAus(e) {
  return {
    id: String(e?._id ?? ''),
    titel: String(e?.titel ?? '').trim(),
    typ: String(e?.typ ?? '').trim(),
    anbieter: String(e?.anbieter ?? '').trim(),
    stand: String(e?.stand ?? '').trim(),
    kategorie: String(e?.kategorie ?? '').trim(),
    schluessel: String(e?.schluessel ?? '').trim(),
    mitDaten: Boolean(e?.daten && Object.keys(e.daten).length)
  };
}

/**
 * Vollständiger Wissenskontext für eine Frage — MIT Quellenliste.
 *
 * @param {{orgId?: string, frage?: string}} p
 * @returns {Promise<{text:string, quellen:Array<object>, banken:Array<string>,
 *                    begriffe:{lang:string[], kurz:string[]}, hinweis:string}>}
 */
export async function wissenskontextMitQuellen({ orgId = '', frage = '' } = {}) {
  const teile = [statischesWissen()];
  const lang = langTokens(frage);
  const kurz = kurzTokens(frage);
  const leer = { quellen: [], banken: [], begriffe: { lang, kurz } };

  if (!orgId) {
    // Ohne Mandantenzuordnung wird die Wissensdatenbank NICHT gelesen. Das muss
    // im Prompt stehen, sonst antwortet Bibi „dazu weiß ich nichts", obwohl in
    // Wahrheit nur die Kontozuordnung fehlt.
    teile.push(
      '',
      'ZUGRIFF AUF DIE WISSENSDATENBANK: NICHT MÖGLICH — zu diesem Suite-Konto ist kein',
      'easyhypo-Mandant zugeordnet. Es wurde KEIN Eintrag der Bibi-Wissensdatenbank',
      'gelesen. Sage das ausdrücklich, statt „kein Treffer" zu behaupten.'
    );

    return {
      text: teile.join('\n'),
      ...leer,
      hinweis: 'Kein easyhypo-Mandant zugeordnet — Wissensdatenbank nicht gelesen.'
    };
  }

  if (!lang.length && !kurz.length) {
    return { text: teile.join('\n'), ...leer, hinweis: 'Keine auswertbaren Suchbegriffe.' };
  }

  try {
    await verbinde();
    const [wissen, banken] = await Promise.all([
      wissensTreffer(orgId, lang, kurz),
      bankTreffer(orgId, lang, kurz)
    ]);

    if (banken.length) {
      teile.push('', 'PASSENDE BANKEN AUS DER BIBI-DATENBANK:', banken.map(bankBlock).join('\n'));
    }

    if (wissen.length) {
      const zeichen = zeichenJeEintrag(wissen.length);
      teile.push(
        '',
        `PASSENDE EINTRÄGE AUS DER BIBI-WISSENSDATENBANK (${wissen.length} Treffer,`,
        'alle Typen: kondition · kriterium · kontakt · formular · produktregel ·',
        'erkenntnis · dokument · firma · sonstiges; „Daten:" sind die strukturierten',
        'Felder des Eintrags und gehen den Fließtexten vor):',
        wissen.map((e) => wissensBlock(e, zeichen)).join('\n')
      );
    }

    if (!wissen.length && !banken.length) {
      teile.push(
        '',
        `Zur Frage gibt es KEINEN Treffer in der Bibi-Wissensdatenbank (gesucht wurde nach: ${[...lang, ...kurz].join(', ')}).`
      );
    }

    return {
      text: teile.join('\n'),
      quellen: wissen.map(quelleAus),
      banken: banken.map((b) => String(b.name ?? '')),
      begriffe: { lang, kurz },
      hinweis: ''
    };
  } catch (fehler) {
    // Die Wissensdatenbank darf das Gespräch nicht kippen.
    console.warn('[bibi/avatar] Wissensdatenbank nicht erreichbar:', fehler?.message || fehler);
    teile.push('', 'Die Bibi-Wissensdatenbank ist gerade nicht erreichbar.');

    return { text: teile.join('\n'), ...leer, hinweis: 'Wissensdatenbank nicht erreichbar.' };
  }
}

/**
 * Textblock für den zweiten system-Block.
 *
 * Bleibt bestehen (gleicher Name, gleiche Signatur, gleicher Rückgabetyp) —
 * Aufrufer, die keine Quellenliste brauchen, müssen nicht angepasst werden.
 *
 * @param {{orgId?: string, frage?: string}} p
 * @returns {Promise<string>}
 */
export async function wissenskontextFuer(p = {}) {
  const { text } = await wissenskontextMitQuellen(p);

  return text;
}
