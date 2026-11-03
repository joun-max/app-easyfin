// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Parser für den EP2-Erfolgsaussichten-Block.
//
// 1:1-Port der Logik aus easyhypo/pages/api/bibi/ep2-hinweise.ts. Reine
// Funktionen ohne Datenbank- oder Netzzugriff, damit sie prüfbar bleiben; die
// API-Route setzt aus dem Ergebnis die Beobachtungen zusammen.
//
// Hintergrund: Europace bewertet je Fall 52 Parameter, zeigt aber nur die
// Verletzungen. Der Berater kopiert diesen Hinweisblock hier hinein; jede
// erkannte Hinweiszeile wird zu einer Beobachtung mit erfuellt=false — so
// entsteht über viele Fälle hinweg das Bild der Annahmebereiche einer Bank.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Zuordnung Hinweistext → Kriteriumname + Bereich.
 * Reihenfolge ist bedeutsam: der ERSTE Treffer gewinnt (deshalb steht z. B.
 * /alter/ hinter den spezifischeren Mustern).
 */
export const PARAMETER_MUSTER = [
  { re: /darlehensbetrag/i, parameter: 'Darlehensbetrag', bereich: 'Vorhaben' },
  { re: /gewerbliche nutzung/i, parameter: 'Gewerbliche Nutzung', bereich: 'Immobilie' },
  {
    re: /kredit-?restschuld|nicht abgelöste/i,
    parameter: 'Nicht abgelöste Kredit-Restschuld',
    bereich: 'Antragsteller'
  },
  { re: /baujahr/i, parameter: 'Baujahr', bereich: 'Immobilie' },
  { re: /wohnfläche/i, parameter: 'Wohnfläche', bereich: 'Immobilie' },
  { re: /beleihungsauslauf/i, parameter: 'Beleihungsauslauf', bereich: 'Vorhaben' },
  { re: /eigenkapital/i, parameter: 'Eigenkapital', bereich: 'Vorhaben' },
  { re: /haushalts/i, parameter: 'Haushaltsrechnung', bereich: 'Antragsteller' },
  { re: /alter/i, parameter: 'Alter Antragsteller', bereich: 'Antragsteller' },
  {
    re: /beschäftigung|probezeit|befrist/i,
    parameter: 'Beschäftigungsverhältnis',
    bereich: 'Antragsteller'
  },
  { re: /selbständig|selbstständig/i, parameter: 'Selbständigkeit', bereich: 'Antragsteller' },
  { re: /objektart|nutzungsart/i, parameter: 'Objektart', bereich: 'Immobilie' },
  { re: /zinsbindung/i, parameter: 'Zinsbindung', bereich: 'Vorhaben' },
  { re: /tilgung/i, parameter: 'Tilgung', bereich: 'Vorhaben' },
  { re: /schufa|bonität/i, parameter: 'Schufaeintrag', bereich: 'Antragsteller' }
];

/**
 * Erfolgsquote aus dem Fließtext ziehen („5 von 10 …" bzw. „5/10").
 * @param {string} text
 * @returns {string} z. B. '5/10' oder ''
 */
export function erfolgsquoteAus(text) {
  const treffer = String(text ?? '').match(/(\d+)\s*(?:von|\/)\s*(\d+)/);

  return treffer ? treffer.slice(1, 3).join('/') : '';
}

/**
 * Hinweiszeilen aus dem eingefügten Block herausfiltern.
 *
 * Behalten wird eine Zeile nur, wenn sie länger als 15 Zeichen ist UND eines
 * der Signalwörter enthält (bereich / erfolgsaussicht / reduziert / existiert)
 * UND keine der Rahmenzeilen ist (Zähler-, Überschrifts- und Help-Center-Zeilen).
 *
 * @param {string} text
 * @returns {string[]}
 */
export function hinweisZeilen(text) {
  return String(text ?? '')
    .split(/\n|•|·/)
    .map((z) => z.trim())
    .filter(
      (z) =>
        z.length > 15 &&
        /bereich|erfolgsaussicht|reduziert|existiert/i.test(z) &&
        !/ausgewerteten Parametern|wurden beim Produktanbieter|Erfolgsaussichten zur Kreditentscheidung|Help Center/i.test(
          z
        )
    );
}

/**
 * Kriteriumname + Bereich zu einer Hinweiszeile.
 * Ohne Musterzuordnung wird der Zeilenanfang (60 Zeichen) als Parametername
 * verwendet — genau wie im Original, damit nichts verloren geht.
 *
 * @param {string} zeile
 * @returns {{parameter: string, bereich: string}}
 */
export function parameterFuerZeile(zeile) {
  const m = PARAMETER_MUSTER.find((p) => p.re.test(zeile));

  return { parameter: m ? m.parameter : String(zeile).slice(0, 60), bereich: m?.bereich ?? '' };
}

/**
 * Kompletter Parselauf: Block → Beobachtungsentwürfe.
 *
 * @param {string} text
 * @returns {{erfolgsquote: string, treffer: {parameter: string, bereich: string, hinweisText: string}[]}}
 */
export function hinweiseParsen(text) {
  const erfolgsquote = erfolgsquoteAus(text);
  const treffer = hinweisZeilen(text).map((zeile) => ({
    ...parameterFuerZeile(zeile),
    hinweisText: zeile
  }));

  return { erfolgsquote, treffer };
}
