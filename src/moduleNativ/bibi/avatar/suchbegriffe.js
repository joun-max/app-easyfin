// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Suchbegriffe einer Frage zerlegen.
//
// REINE FUNKTIONEN, KEIN I/O (aus Browser, API-Route und `node` benutzbar).
//
// WARUM DIESE DATEI EXISTIERT
// Die bisherige Zerlegung in wissenskontext.server.js nahm ausschließlich Wörter
// AB VIER ZEICHEN (`.filter((w) => w.length >= 4)`) und legte sie als
// $text-Suche über {titel, inhalt}. Damit fielen genau die Begriffe weg, mit
// denen im Baufi-Alltag gefragt wird: BHW, ING, BKM, LBS, DSL, CIR, EK, KfW,
// SBG. Eine Frage wie „Was macht BHW bei Blanko?" hatte nach dem Filter nur noch
// den Begriff „blanko" — der Anbieter, um den es ging, war verschwunden.
//
// LÖSUNG: ZWEI KLASSEN VON TOKEN
//   lang  (≥ 4 Zeichen)  → Substring-/Regex-Suche über titel|inhalt|anbieter|tags
//                          (so sucht auch wissenSuchen() in src/server/bibiWissen.js;
//                          Substring statt $text, weil deutsche Komposita
//                          wortweise nicht gefunden werden: „Blankodarlehen"
//                          enthält „blanko").
//   kurz  (2–3 Zeichen)  → NUR als EXAKTES Anbieter-/Tag-Match verwendet, nie
//                          als Volltextsuche. Grund: „in", „am", „bei" wären als
//                          Substring in fast jedem Eintrag enthalten und würden
//                          die Trefferliste beliebig machen. Deutsche Funktions-
//                          wörter sind deshalb per Stoppliste ausgeschlossen.
//
// Die Stoppliste ist bewusst lang und rein deutsch/Fach: sie darf keine
// Anbieterkürzel enthalten. Wer ein Kürzel ergänzt, das gleichzeitig Anbieter
// ist, macht den Anbieter unsichtbar.
// ─────────────────────────────────────────────────────────────────────────────

/** Ab dieser Länge gilt ein Token als volltextfähig. */
export const LANG_MIN = 4;

/** Kürzeste Länge, die überhaupt noch als Kürzel durchgeht. */
export const KURZ_MIN = 2;

/** Wie viele Lang-Token höchstens in die Suche gehen. */
export const LANG_MAX = 8;

/** Wie viele Kürzel höchstens als Anbieter-/Tag-Match geprüft werden. */
export const KURZ_MAX = 4;

/**
 * Deutsche Funktions- und Füllwörter mit 2–3 Zeichen. Sie werden NIE als Kürzel
 * behandelt — sonst würde „in" jeden Eintrag treffen.
 *
 * ⚑ Hier darf kein Anbieterkürzel hinein (BHW, ING, BKM, LBS, DSL, SBG, KfW, …).
 */
export const KURZ_STOPPWOERTER = new Set([
  'ab',
  'am',
  'an',
  'auf',
  'aus',
  'bei',
  'bis',
  'da',
  'das',
  'dem',
  'den',
  'der',
  'des',
  'die',
  'du',
  'ein',
  'er',
  'es',
  'etw',
  'für',
  'fur',
  'geh',
  'hat',
  'ich',
  'ihm',
  'ihn',
  'ihr',
  'im',
  'in',
  'ins',
  'ist',
  'ja',
  'je',
  'kam',
  'man',
  'mir',
  'mit',
  'nach',
  'nur',
  'ob',
  'od',
  'per',
  'pro',
  'sei',
  'sie',
  'so',
  'um',
  'und',
  'uns',
  'vom',
  'von',
  'vor',
  'was',
  'wem',
  'wen',
  'wer',
  'wie',
  'wir',
  'wo',
  'zu',
  'zum',
  'zur',
  'ggf',
  'bzw',
  'usw',
  'ca',
  'ok',
  'ne',
  'nö',
  'noe',
  'the',
  'and',
  'for',
  'you',
  'gib',
  'sag',
  'tue',
  'tun',
  'los',
  'mal',
  'sw',
  'evtl'
]);

/**
 * Frage in Rohtoken zerlegen: alles außer Buchstaben, Zahlen, Bindestrich und
 * Leerraum fällt weg. Kleinschreibung, weil sowohl der Mongo-Textindex als auch
 * die Regex-Suche unabhängig von Groß-/Kleinschreibung arbeiten.
 *
 * @param {string} frage
 * @returns {string[]}
 */
export function rohTokens(frage) {
  return String(frage ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter(Boolean);
}

/**
 * Volltextfähige Token (≥ LANG_MIN Zeichen), Reihenfolge der Frage, ohne
 * Dubletten, auf LANG_MAX gedeckelt.
 *
 * @param {string} frage
 * @returns {string[]}
 */
export function langTokens(frage) {
  return [...new Set(rohTokens(frage).filter((w) => w.length >= LANG_MIN))].slice(0, LANG_MAX);
}

/**
 * Kürzel (2–3 Zeichen) OHNE deutsche Funktionswörter. Diese Token werden
 * ausschließlich als exaktes Anbieter-/Tag-Match verwendet.
 *
 * Reine Zahlenfolgen („10", „20") fallen ebenfalls weg: sie sind
 * Zinsbindungsjahre, keine Anbieter.
 *
 * @param {string} frage
 * @returns {string[]}
 */
export function kurzTokens(frage) {
  const treffer = rohTokens(frage).filter(
    (w) =>
      w.length >= KURZ_MIN && w.length < LANG_MIN && !KURZ_STOPPWOERTER.has(w) && !/^\d+$/.test(w)
  );

  return [...new Set(treffer)].slice(0, KURZ_MAX);
}

/**
 * Beide Klassen in einem Aufruf.
 *
 * @param {string} frage
 * @returns {{lang:string[], kurz:string[], alle:string[]}}
 */
export function suchbegriffe(frage) {
  const lang = langTokens(frage);
  const kurz = kurzTokens(frage);

  return { lang, kurz, alle: [...lang, ...kurz] };
}

/**
 * Regex-Sonderzeichen entschärfen (die Frage kommt aus einer Eingabezeile).
 *
 * @param {string} text
 * @returns {string}
 */
export function regexSicher(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Alternative über mehrere Token als Regex (Substring, ohne \b-Grenzen — sonst
 * fände „blanko" das Kompositum „Blankodarlehen" nicht).
 *
 * @param {string[]} worte
 * @returns {RegExp|null}
 */
export function regexAus(worte) {
  const teile = (Array.isArray(worte) ? worte : []).map(regexSicher).filter(Boolean);

  return teile.length ? new RegExp(teile.join('|'), 'i') : null;
}

/**
 * Regex, die ein Kürzel als EIGENES Wort verlangt — für Anbieterfelder und Tags.
 * „bhw" trifft „BHW Bausparkasse" und „Tarif BHW-Konstant", aber nicht
 * „Bhwabc" oder ein zufälliges Vorkommen mitten in einem längeren Wort.
 *
 * @param {string} kuerzel
 * @returns {RegExp|null}
 */
export function kuerzelRegex(kuerzel) {
  const k = regexSicher(String(kuerzel ?? '').trim());

  return k ? new RegExp(`(^|[^\\p{L}\\p{N}])${k}([^\\p{L}\\p{N}]|$)`, 'iu') : null;
}

export default suchbegriffe;
