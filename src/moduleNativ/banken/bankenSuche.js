// ─────────────────────────────────────────────────────────────────────────────
// Unscharfe Kreditinstituts-Suche — EIN Helfer für alle Bankauswahlfelder
// (Auftrag Martin 11.08.2026: „bei der Bankauswahl die suchfunktion schärfen,
// sodass wenn ich einen namen einer bank ungefair eingebe, dass die richtige
// angezeigt wird. dass bitte für alle Kreditinstitutsauswahlfelder übernehmen").
//
// BEWUSST OHNE KI (Martins „ggf. leichter AI abgleich mit Haiku … oder free
// ai SLM" als Option geprüft und verworfen): Namensabgleich gegen einen
// bekannten Katalog ist deterministisch in <1 ms lösbar — Tokens,
// Abkürzungs-Wörterbuch und Tippfehler-Toleranz treffen „Spk Vorderpfalz"
// oder „Deutsche Bnak" zuverlässig, offline, kostenlos und reproduzierbar.
// Ein Modellaufruf je Tastendruck wäre langsamer, teurer und würde bei
// gleicher Eingabe nicht garantiert gleich sortieren. Wenn später doch ein
// KI-Notnagel gewünscht ist, gehört er SERVERSEITIG hinter „0 Treffer",
// nicht in den Tipp-Pfad.
//
// Verfahren je Kandidat:
//   1. Normalisieren (Kleinschreibung, Umlaute, Satzzeichen raus).
//   2. Abkürzungen expandieren (spk→sparkasse, voba→volksbank, …) — in
//      Eingabe UND Kandidat, damit beide Richtungen treffen.
//   3. Jedes Eingabe-Token muss im Kandidaten sitzen: als Präfix eines
//      Kandidaten-Tokens (stark), als Teilstring (mittel) oder mit
//      Levenshtein-Abstand ≤ 1–2 (Tippfehler, schwach). Ein Token ohne
//      jeden Treffer disqualifiziert den Kandidaten.
//   4. Score = Summe der Token-Treffer + Bonus für Präfix am Namensanfang.
// ─────────────────────────────────────────────────────────────────────────────

/** Gängige Kurzformen im Bankenumfeld (beidseitig expandiert). */
const ABKUERZUNGEN = {
  spk: 'sparkasse',
  ksk: 'kreissparkasse',
  voba: 'volksbank',
  vb: 'volksbank',
  rb: 'raiffeisenbank',
  vr: 'volksbank raiffeisenbank',
  db: 'deutsche bank',
  coba: 'commerzbank',
  hvb: 'hypovereinsbank',
  lbbw: 'landesbank baden wuerttemberg',
  muhyp: 'muenchener hypothekenbank',
  psd: 'psd bank',
  diba: 'ing',
  dibadu: 'ing',
  bhw: 'bhw bausparkasse',
  lbs: 'lbs bausparkasse',
  wuero: 'wuestenrot',
  dsl: 'dsl bank',
  pc24: 'procheck24'
};

/** Kleinschreibung, Umlaute/ß auflösen, alles außer Buchstaben/Ziffern → Leerzeichen. */
export function normalisiereBankName(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function expandiere(tokens) {
  const raus = [];
  for (const t of tokens) {
    const voll = ABKUERZUNGEN[t];
    if (voll) raus.push(...voll.split(' '));
    else raus.push(t);
  }

  return raus;
}

function tokensVon(s) {
  const n = normalisiereBankName(s);

  return n ? expandiere(n.split(' ').filter(Boolean)) : [];
}

/**
 * Editierabstand mit Abbruch — OSA-Variante: der klassische Buchstabendreher
 * („Bnak" → „Bank") zählt als EIN Schritt, sonst fiele genau der häufigste
 * Tippfehler durchs Raster.
 */
function levenshtein(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const zeilen = [Array.from({ length: b.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= a.length; i += 1) {
    const zeile = [i];
    let minimum = i;
    for (let j = 1; j <= b.length; j += 1) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      let wert = Math.min(zeilen[i - 1][j] + 1, zeile[j - 1] + 1, zeilen[i - 1][j - 1] + kosten);
      // Transposition benachbarter Zeichen (Damerau/OSA).
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        wert = Math.min(wert, zeilen[i - 2][j - 2] + 1);
      }
      zeile.push(wert);
      if (wert < minimum) minimum = wert;
    }
    if (minimum > max) return max + 1;
    zeilen.push(zeile);
  }

  return zeilen[a.length][b.length];
}

/**
 * Treffergüte einer Eingabe gegen einen Kandidaten-Namen.
 * 0 = kein Treffer (mindestens ein Eingabe-Token findet nichts).
 */
export function bankTrefferScore(eingabe, kandidat) {
  const suchTokens = tokensVon(eingabe);
  if (!suchTokens.length) return 1; // leere Eingabe: alles zeigen
  const kandTokens = tokensVon(kandidat);
  if (!kandTokens.length) return 0;

  let score = 0;
  for (const [idx, st] of suchTokens.entries()) {
    let best = 0;
    for (const [kIdx, kt] of kandTokens.entries()) {
      let punkte = 0;
      if (kt === st) punkte = 10;
      else if (kt.startsWith(st)) punkte = 7;
      else if (st.length >= 3 && kt.includes(st)) punkte = 4;
      else if (st.length >= 4) {
        const max = st.length >= 6 ? 2 : 1;
        if (levenshtein(st, kt, max) <= max) punkte = 3;
      }
      // Bonus: erstes Eingabe-Token trifft den Namensanfang.
      if (punkte && idx === 0 && kIdx === 0) punkte += 3;
      if (punkte > best) best = punkte;
    }
    if (!best) return 0;
    score += best;
  }

  return score;
}

/**
 * `filterOptions`-Fabrik für MUI-Autocomplete: unscharf filtern UND nach
 * Treffergüte sortieren (statt der stur alphabetischen Substring-Suche).
 *
 * @param {(option:any)=>string} getLabel  Anzeige-/Suchtext eines Eintrags
 */
export function bankFilterOptions(getLabel = (o) => String(o ?? '')) {
  return (optionen, zustand) => {
    const eingabe = String(zustand?.inputValue ?? '').trim();
    if (!eingabe) return optionen;
    const bewertet = [];
    for (const o of optionen) {
      const score = bankTrefferScore(eingabe, getLabel(o));
      if (score > 0) bewertet.push({ o, score });
    }
    bewertet.sort((a, b) => b.score - a.score);

    return bewertet.map((x) => x.o);
  };
}
