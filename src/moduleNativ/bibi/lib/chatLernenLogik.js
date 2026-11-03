// ─────────────────────────────────────────────────────────────────────────────
// Bibi lernt aus dem Chat — reine Logik (kein Mongoose, kein Anthropic).
//
// Auftrag Martin 31.07.2026: „wenn ein vermittler der easyfin nutzt dem system
// eine information über banken gibt, dass er es im chat mit bibi ihr sagt, bibi
// entscheidet dann ist es eine information die in der datenbank bereits steht
// oder wird sie ergänzt. so lernt die datenbank über den chat immer dazu."
//
// ── DREI EINSTUFUNGEN ───────────────────────────────────────────────────────
//   deckungsgleich → steht schon so in `bibiwikieintrags`, nichts zu tun.
//   ergaenzend     → neue Information zum Thema, eigener fachlicher Schlüssel.
//   widerspruch    → widerspricht einem vorhandenen Stand. Dann trägt der
//                    Vorschlag DENSELBEN Schlüssel wie der Bezugseintrag
//                    (typ + Anbieter + Titel), damit wissenSpeichern() ihn als
//                    neuen Stand an die Versionskette hängt und zusätzlich eine
//                    'erkenntnis' mit dem Diff schreibt.
//
// ── WARUM PRÜFLISTE UND NICHT DIREKT SCHREIBEN ──────────────────────────────
// Bibi-Wissen ist firmenweit (organizationId: null) — jeder Mandant liest es.
// Eine ungeprüfte Chat-Aussage („Bank X macht jetzt 110 %") würde damit sofort
// für alle zur Tatsache. Deshalb landet jede Meldung erst als Vorschlag in
// `bibichatmeldungs` (Status 'offen') und wird nur nach Freigabe über
// wissenSpeichern() gelernt. Die Freigabe-Schranke ist eine bewusste
// fachliche Entscheidung, keine technische Zwischenlösung.
//
// Diese Datei ist absichtlich frei von Seiteneffekten, damit die Regeln ohne
// Datenbank und ohne KI prüfbar sind (scripts/bibiChatLernenAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

/** Wie Bibi eine gemeldete Aussage gegen den Bestand einstuft. */
export const EINSTUFUNGEN = ['deckungsgleich', 'ergaenzend', 'widerspruch'];

/** Lebenslauf einer Meldung. */
export const MELDUNG_STATUS = ['offen', 'uebernommen', 'verworfen'];

/**
 * Wissenstypen, die aus einem Chat entstehen dürfen — Teilmenge von
 * BIBI_WISSEN_TYPEN (src/server/modelle/BibiWikiEintrag.js).
 *
 * Bewusst NICHT dabei: 'erkenntnis' (schreibt ausschließlich wissenSpeichern()
 * selbst beim Diff), 'dokument'/'formular'/'firma' (entstehen aus Dateien bzw.
 * dem Handelsregister, nicht aus Zuruf).
 */
export const AUSSAGE_TYPEN = ['kondition', 'kriterium', 'kontakt', 'produktregel', 'sonstiges'];

/**
 * Konfidenz einer unbestätigten Vermittlermeldung. Deutlich unter 1 (= belegt),
 * damit der Wissenskontext des Avatars und die Wiki-Ansicht erkennbar halten,
 * dass hier jemand etwas erzählt hat.
 */
export const KONFIDENZ_MELDUNG = 0.6;

/** Tag an jedem gelernten Chat-Eintrag — macht die Herkunft filterbar. */
export const TAG_HERKUNFT = 'vermittlermeldung';

/** Kürzeste Nachricht, in der überhaupt eine Bankinformation stecken kann. */
const TEXT_MIN = 12;
/** Längenkappung, damit ein eingefügter Mailverlauf den Prompt nicht sprengt. */
const TEXT_MAX = 4000;
/** Länge der übernommenen Aussage im Wissenseintrag. */
const AUSSAGE_MAX = 1500;

/**
 * Wörter, die eine Nachricht als MITTEILUNG statt als Frage kennzeichnen. Eine
 * Frage („macht die BHW 110 %?") darf keine Meldung erzeugen, eine Mitteilung
 * („die BHW macht jetzt 110 %") schon.
 */
const MITTEILUNG_MARKER = [
  'hat mir',
  'hat uns',
  'sagt',
  'sagte',
  'teilt mit',
  'teilte mit',
  'mitgeteilt',
  'bestätigt',
  'bestaetigt',
  'laut ',
  'neu ist',
  'ab sofort',
  'seit ',
  'macht jetzt',
  'akzeptiert',
  'verlangt',
  'lehnt ab',
  'geht nur',
  'geht nicht',
  'zur info',
  'info:',
  'neuer ansprechpartner',
  'ansprechpartner ist',
  'telefonnummer',
  'erhöht',
  'erhoeht',
  'gesenkt',
  'angehoben'
];

/**
 * Lohnt es, die Nachricht überhaupt der Erkennung vorzulegen?
 *
 * Sparfilter vor dem KI-Aufruf — jede Chatnachricht durch ein zweites Modell zu
 * schicken wäre teuer und meist sinnlos. Bewusst großzügig: im Zweifel wird
 * geprüft, denn eine verlorene Bankinformation ist teurer als ein Aufruf.
 *
 * @param {string} text Nachricht des Vermittlers
 * @returns {boolean}
 */
export function lohntPruefung(text) {
  const roh = String(text ?? '').trim();
  if (roh.length < TEXT_MIN) return false;

  const klein = roh.toLowerCase();
  const istFrage = roh.endsWith('?');
  const hatMarker = MITTEILUNG_MARKER.some((m) => klein.includes(m));

  // Eine reine Frage ohne Mitteilungsmarker ist keine Meldung. Alles andere
  // — Aussagesatz, oder Frage MIT Mitteilung („die BHW macht jetzt 110 %,
  // passt das?") — geht in die Prüfung.
  return hatMarker || !istFrage;
}

/** Text beschneiden, ohne mitten in einem Wort zu enden. */
export function kappe(text, max) {
  const roh = String(text ?? '').trim();
  if (roh.length <= max) return roh;

  const teil = roh.slice(0, max);
  const luecke = teil.lastIndexOf(' ');

  return `${luecke > max * 0.6 ? teil.slice(0, luecke) : teil}…`;
}

/** Nachricht für den Prompt vorbereiten. */
export function promptText(text) {
  return kappe(text, TEXT_MAX);
}

/**
 * Rohes Modellergebnis auf die erlaubten Werte ziehen. Alles Unbekannte fällt
 * auf den harmlosesten Wert zurück; eine Aussage ohne Inhalt oder ohne Institut
 * wird verworfen (null), denn ohne Anbieter hätte der Eintrag keinen tragfähigen
 * fachlichen Schlüssel.
 *
 * @param {object} roh Ein Element aus der KI-Antwort
 * @returns {{institut:string, thema:string, aussage:string, typ:string,
 *            einstufung:string, bezugEintragId:string, begruendung:string,
 *            konfidenzKi:number}|null}
 */
export function normalisiereAussage(roh) {
  const institut = String(roh?.institut ?? '').trim();
  const aussage = kappe(roh?.aussage ?? '', AUSSAGE_MAX);
  if (!institut || !aussage) return null;

  const typ = AUSSAGE_TYPEN.includes(String(roh?.typ ?? '').trim())
    ? String(roh.typ).trim()
    : 'sonstiges';

  const einstufung = EINSTUFUNGEN.includes(String(roh?.einstufung ?? '').trim())
    ? String(roh.einstufung).trim()
    : // Unbekannt heißt: lieber als Ergänzung vorlegen als still verwerfen.
      'ergaenzend';

  const konfidenzRoh = Number(roh?.konfidenz);

  return {
    institut,
    thema: kappe(roh?.thema ?? aussage, 120),
    aussage,
    typ,
    einstufung,
    bezugEintragId: String(roh?.bezugEintragId ?? '').trim(),
    begruendung: kappe(roh?.begruendung ?? '', 400),
    konfidenzKi: Number.isFinite(konfidenzRoh) ? Math.min(1, Math.max(0, konfidenzRoh)) : 0
  };
}

/**
 * Der Wissensvorschlag zu einer Meldung — genau die Felder, die bei Freigabe an
 * wissenSpeichern() gehen.
 *
 * Bei 'widerspruch' MIT Bezugseintrag werden typ, Titel und Anbieter des
 * Bezugseintrags übernommen. Nur so entsteht derselbe fachliche Schlüssel
 * (wissensSchluessel = typ + Bank/Anbieter + Titel) und der neue Stand hängt
 * sich als Version an den alten, statt daneben zu liegen.
 *
 * @param {object} aussage Ergebnis von normalisiereAussage()
 * @param {{bankId?:string, anbieter?:string}} [bank] aufgelöstes Institut
 * @param {{titel?:string, typ?:string, anbieter?:string, schluessel?:string}} [bezug]
 *        vorhandener Eintrag, dem widersprochen wird
 * @param {{melder?:string, gemeldetAm?:string}} [melder]
 * @returns {{typ:string, titel:string, anbieter:string, bankId?:string,
 *            inhalt:string, daten:object, tags:string[], konfidenz:number,
 *            stand:string, bezugSchluessel:string}}
 */
export function vorschlagAus(aussage, bank = {}, bezug = null, melder = {}) {
  const widerspruch = Boolean(aussage.einstufung === 'widerspruch' && bezug && bezug.titel);

  const typ = widerspruch && bezug.typ ? String(bezug.typ) : aussage.typ;
  const anbieter = String(bank.anbieter || bezug?.anbieter || aussage.institut).trim();
  const titel = widerspruch
    ? String(bezug.titel)
    : `Vermittlerhinweis: ${aussage.thema} (${anbieter})`;

  const gemeldetAm = String(melder.gemeldetAm ?? '').slice(0, 10);
  const melderName = String(melder.melder ?? '').trim();

  const inhalt = [
    aussage.aussage,
    '',
    `Gemeldet im ${melderName ? `Bibi-Chat von ${melderName}` : 'Bibi-Chat'}${
      gemeldetAm ? ` am ${gemeldetAm}` : ''
    }.`,
    widerspruch
      ? `Widerspricht dem bisherigen Stand „${bezug.titel}" — dieser Eintrag ist der neue Stand.`
      : ''
  ]
    .filter((zeile) => zeile !== '')
    .join('\n');

  return {
    typ,
    titel,
    anbieter,
    ...(bank.bankId ? { bankId: String(bank.bankId) } : {}),
    inhalt,
    daten: {
      aussage: aussage.aussage,
      thema: aussage.thema,
      institut: aussage.institut,
      einstufung: aussage.einstufung,
      ...(melderName ? { melder: melderName } : {}),
      ...(gemeldetAm ? { gemeldetAm } : {}),
      ...(bezug?.schluessel ? { bezugSchluessel: String(bezug.schluessel) } : {})
    },
    tags: [...new Set([TAG_HERKUNFT, aussage.typ, ...(widerspruch ? ['widerspruch'] : [])])],
    konfidenz: KONFIDENZ_MELDUNG,
    stand: gemeldetAm,
    bezugSchluessel: String(bezug?.schluessel ?? '')
  };
}

/**
 * Bestätigungssatz, den Bibi im Chat anhängt. Er sagt AUSDRÜCKLICH, dass noch
 * nichts gelernt wurde — sonst hält der Vermittler seine Meldung für erledigt.
 *
 * @param {Array<{einstufung:string, institut:string, thema:string}>} meldungen
 * @returns {string}
 */
export function zusammenfassung(meldungen) {
  const liste = Array.isArray(meldungen) ? meldungen : [];
  if (!liste.length) return '';

  const offen = liste.filter((m) => m.einstufung !== 'deckungsgleich');
  const bekannt = liste.length - offen.length;

  const zeilen = offen.map(
    (m) =>
      `• ${m.institut}: ${m.thema}${
        m.einstufung === 'widerspruch' ? ' (widerspricht dem bisherigen Stand)' : ''
      }`
  );

  const teile = [];
  if (offen.length) {
    teile.push(
      `Notiert — ${offen.length} Information${
        offen.length === 1 ? '' : 'en'
      } liegen zur Freigabe in der Lern-Prüfliste:`,
      ...zeilen,
      'Gelernt wird erst nach Freigabe, dann sehen es alle Nutzer.'
    );
  }
  if (bekannt) {
    teile.push(
      `${bekannt} Angabe${
        bekannt === 1 ? '' : 'n'
      } steht bereits so in der Wissensdatenbank — nichts zu ändern.`
    );
  }

  return teile.join('\n');
}

/**
 * Darf über eine Meldung noch entschieden werden? Eine übernommene Meldung
 * bleibt übernommen — die Wissensdatenbank ist additiv, ein Zurücknehmen wäre
 * ein neuer Stand, kein Löschen.
 *
 * @param {string} status
 * @returns {boolean}
 */
export function entscheidungErlaubt(status) {
  return String(status ?? '') === 'offen';
}

/**
 * Zählt Meldungen je Status — Grundlage der Kachel „x offen".
 *
 * @param {Array<{status:string}>} meldungen
 * @returns {Record<string, number>}
 */
export function statusZaehlen(meldungen) {
  const zaehler = Object.fromEntries(MELDUNG_STATUS.map((s) => [s, 0]));
  for (const m of Array.isArray(meldungen) ? meldungen : []) {
    const status = String(m?.status ?? '');
    if (status in zaehler) zaehler[status] += 1;
  }

  return zaehler;
}
