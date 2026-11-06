// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Zeitformatierung der Liste „Zuletzt bearbeitete Vorgänge".
//
// Reine Logik, bewusst aus ZuletztListe.jsx herausgehalten: nur so lässt sie
// sich in den Assertions mit `node` prüfen (JSX-Dateien kann Node nicht laden).
// Gleiche Trennung wie bei vollstaendigkeitRechnen.js und
// module/angebote/angebotsAnforderungen.js.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Relativzeit in der Schreibweise der übrigen Module („heute", „vor 3 Tagen").
 * `updatedAt` kommt als JSON-String — erst parsen, dann prüfen.
 *
 * `jetzt` ist injizierbar, damit die Funktion ohne Zeitreise prüfbar ist; die
 * Oberfläche ruft sie einstellig auf. Ein Zeitstempel in der Zukunft (Uhr-
 * Schieflage zwischen Server und Browser) wird als Datum gezeigt statt als
 * „in -1 Tagen".
 *
 * @param {string|undefined} iso
 * @param {number} [jetzt] Vergleichszeitpunkt in ms
 */
export function relativZeit(iso, jetzt = Date.now()) {
  const ms = iso ? new Date(iso).getTime() : NaN;
  if (!Number.isFinite(ms)) return '—';
  const tage = (jetzt - ms) / 86400000;
  if (tage < 0) return new Date(ms).toLocaleDateString('de-DE');
  if (tage < 1) return 'heute';
  if (tage < 2) return 'vor 1 Tag';
  if (tage < 30) return `vor ${Math.floor(tage)} Tagen`;

  return new Date(ms).toLocaleDateString('de-DE');
}

/**
 * Exakter Zeitstempel für den Tooltip der Zuletzt-Zelle.
 * `undefined` bei unlesbarem Wert — dann setzt die Zelle gar kein title-Attribut,
 * statt einen leeren Tooltip zu zeigen.
 */
export function genauerZeitpunkt(iso) {
  const ms = iso ? new Date(iso).getTime() : NaN;
  if (!Number.isFinite(ms)) return undefined;

  return `zuletzt geändert am ${new Date(ms).toLocaleString('de-DE')}`;
}
