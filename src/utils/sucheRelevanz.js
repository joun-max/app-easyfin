// ─────────────────────────────────────────────────────────────────────────────
// Suche · RELEVANZ- UND TREFFERLOGIK — eine Quelle für alle Suchfelder
//
// Bündelt, was globale Suche, Fall-Liste und Kundenliste bisher jeweils NICHT
// hatten und was zu den gemeldeten Fehltreffern führte:
//
//   • Mehrwort-Suche. Das Backend (api.easyfin.io, geschlossen) bekommt EINEN
//     q-String und prüft ihn feldweise. „Waqar Khan" trifft deshalb nichts:
//     kein einzelnes Feld enthält beide Wörter (Vorname/Nachname sind getrennt).
//     Wir schicken serverseitig das TRENNSCHÄRFSTE Token und filtern die
//     Antwort clientseitig gegen ALLE Tokens nach (`passtAufAlleTokens`).
//   • Relevanz. Die Listen-APIs sortieren nach Änderungsdatum, nicht nach
//     Treffergüte. Bei „khan" stand deshalb ein „Mohammad Akmal Khan" vor dem
//     exakten Nachnamen-Treffer. `relevanz()` rankt: exakt < Wortanfang <
//     enthalten.
//   • Umlaute/Diakritik. „Mueller" fand „Müller" nicht und „Sagiroglu" nicht
//     „Sağıroğlu". Verglichen wird gegen ZWEI Normalformen (siehe `formen`).
//
// Rein funktional und ohne React/DOM-Bezug — deshalb direkt aus
// scripts/sucheAssertions.mjs heraus testbar.
// ─────────────────────────────────────────────────────────────────────────────

/** Kein Treffer. Bewusst groß, damit Treffer beim Sortieren immer vorn stehen. */
export const KEIN_TREFFER = 9999;

/** Kombinierbare Akzentzeichen (Unicode-Block „Combining Diacritical Marks"). */
const AKZENTE = /[̀-ͯ]/g;

/**
 * Zwei Normalformen eines Textes, weil beide Schreibgewohnheiten vorkommen:
 *   basis      „Müller" → „muller"   (Diakritik ersatzlos gestrichen)
 *   expandiert „Müller" → „mueller"  (deutsche Umlaut-Umschrift)
 * Ein Treffer zählt, wenn er in EINER der beiden Formen passt — so findet
 * „Muller", „Mueller" und „Müller" jeweils denselben Kunden.
 */
export function formen(text) {
  const roh = String(text ?? '').toLowerCase();
  const expandiert = roh
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(AKZENTE, '');
  const basis = roh
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(AKZENTE, '')
    // Türkisch/Polnisch/Kroatisch: ı, ł, đ tragen keine kombinierbare Diakritik
    // und überleben NFD — ohne diese Zeile findet „Sagiroglu" kein „Sağıroğlu".
    .replace(/ı/g, 'i')
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd');

  return { basis, expandiert };
}

/** Suchbegriff in Tokens zerlegen; Trenner sind Leerraum, Komma und Semikolon. */
export function tokenisiere(q) {
  return String(q ?? '')
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Position eines Tokens im Text, über beide Normalformen geprüft.
 * Gibt −1 zurück, wenn das Token nicht vorkommt.
 */
function position(text, token) {
  const t = formen(text);
  const s = formen(token);
  const iBasis = s.basis ? t.basis.indexOf(s.basis) : -1;
  const iExp = s.expandiert ? t.expandiert.indexOf(s.expandiert) : -1;
  if (iBasis < 0) return iExp;
  if (iExp < 0) return iBasis;

  return Math.min(iBasis, iExp);
}

/** Steht das Token am Anfang eines Wortes im Text? (Nachname-Treffer!) */
function amWortanfang(text, token) {
  const i = position(text, token);
  if (i < 0) return false;
  if (i === 0) return true;

  return /[\s\-.,/(]/.test(formen(text).basis.charAt(i - 1));
}

/**
 * Treffergüte EINES Textes gegen den GESAMTEN Suchbegriff.
 * Kleiner ist besser:
 *    0  Text ist exakt der Suchbegriff        („Khan"       bei q=„khan")
 *   10  Suchbegriff beginnt den Text          („Khan Ahmad")
 *   20+ Suchbegriff steht am Wortanfang       („Waqar Khan")
 *   30+ Suchbegriff steht irgendwo im Text    („Alkhan")    — plus Fundposition
 * KEIN_TREFFER, wenn nicht alle Tokens vorkommen.
 */
export function relevanz(text, q) {
  const tokens = tokenisiere(q);
  if (!tokens.length) return KEIN_TREFFER;
  const norm = formen(text);
  const ganz = formen(tokens.join(' '));
  if (norm.basis === ganz.basis || norm.expandiert === ganz.expandiert) return 0;

  let schlechtestes = 0;
  for (const token of tokens) {
    const i = position(text, token);
    if (i < 0) return KEIN_TREFFER;
    const wert =
      i === 0 ? 10 : amWortanfang(text, token) ? 20 + Math.min(i, 9) : 30 + Math.min(i, 60);
    if (wert > schlechtestes) schlechtestes = wert;
  }

  return schlechtestes;
}

/**
 * Beste Treffergüte über mehrere Felder eines Datensatzes (Name, Kunden-Nr.,
 * E-Mail …). Ein Datensatz ist so gut wie sein bestes Feld.
 */
export function relevanzFelder(felder, q) {
  let beste = KEIN_TREFFER;
  for (const feld of felder ?? []) {
    const wert = relevanz(feld, q);
    if (wert < beste) beste = wert;
  }

  return beste;
}

/**
 * Mehrwort-Nachfilter: Trifft der Datensatz JEDES Token — auch wenn die Tokens
 * auf VERSCHIEDENE Felder verteilt sind? Genau das kann das Backend nicht,
 * weil es jedes Feld einzeln gegen den ganzen q-String prüft.
 * „Waqar Khan" ⇒ Vorname trägt „Waqar", Nachname „Khan" ⇒ Treffer.
 */
export function passtAufAlleTokens(felder, q) {
  const tokens = tokenisiere(q);
  if (!tokens.length) return true;
  const liste = (felder ?? []).filter((f) => f != null && f !== '');

  return tokens.every((token) => liste.some((feld) => position(feld, token) >= 0));
}

/**
 * Das trennschärfste Token für die Server-Anfrage: das längste. Kurze Tokens
 * („von", „Dr") liefern zu viele Treffer; das längste hält die Antwortmenge
 * klein genug, dass der Nachfilter überhaupt etwas zu filtern bekommt.
 */
export function serverToken(q) {
  const tokens = tokenisiere(q);
  if (!tokens.length) return '';

  return tokens.reduce((a, b) => (b.length > a.length ? b : a));
}

/**
 * Datensätze nach Relevanz sortieren — stabil, damit die Backend-Reihenfolge
 * (zuletzt geändert zuerst) innerhalb gleicher Güte erhalten bleibt.
 * `felderVon` liefert die durchsuchbaren Felder eines Datensatzes.
 */
export function sortiereNachRelevanz(daten, felderVon, q) {
  return (daten ?? [])
    .map((eintrag, index) => ({ eintrag, index, guete: relevanzFelder(felderVon(eintrag), q) }))
    .sort((a, b) => a.guete - b.guete || a.index - b.index)
    .map((x) => x.eintrag);
}

/**
 * Text in Segmente für die Hervorhebung zerlegen: [{ text, treffer }].
 * Markiert JEDES Token — die alte Fassung markierte nur das erste Vorkommen
 * des ganzen Suchstrings und ließ Mehrwort-Suchen komplett unmarkiert.
 */
export function highlightSegmente(text, q) {
  const roh = String(text ?? '');
  const tokens = tokenisiere(q);
  if (!roh || !tokens.length) return [{ text: roh, treffer: false }];

  // Trefferbereiche über die BASIS-Form suchen. Die Umschrift ä→ae verschiebt
  // Indizes, taugt hier also nicht — die Basis-Form ist zeichentreu.
  const heu = formen(roh).basis;
  const bereiche = [];
  for (const token of tokens) {
    const nadel = formen(token).basis;
    if (!nadel) continue;
    let von = heu.indexOf(nadel);
    while (von >= 0) {
      bereiche.push([von, von + nadel.length]);
      von = heu.indexOf(nadel, von + nadel.length);
    }
  }
  if (!bereiche.length) return [{ text: roh, treffer: false }];

  bereiche.sort((a, b) => a[0] - b[0]);
  const segmente = [];
  let pos = 0;
  for (const [von, bis] of bereiche) {
    if (bis <= pos) continue; // vollständig in einem früheren Bereich enthalten
    const start = Math.max(von, pos);
    if (start > pos) segmente.push({ text: roh.slice(pos, start), treffer: false });
    segmente.push({ text: roh.slice(start, bis), treffer: true });
    pos = bis;
  }
  if (pos < roh.length) segmente.push({ text: roh.slice(pos), treffer: false });

  return segmente;
}
