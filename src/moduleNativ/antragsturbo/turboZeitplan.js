// ─────────────────────────────────────────────────────────────────────────────
// Turbo-Zeitplan — Port von easyhypo/lib/antrag/turboZeitplan.ts.
//
// Reine Heuristik-Funktion OHNE I/O: schätzt je Vorgang, wie schnell der Antrag
// bei aktiviertem Bibi-Antragsturbo bei den Banken eingereicht sein kann — und
// woran es hängt (kritischer Pfad).
//
// Lanes: bibi (automatisch) · vermittler (Pflicht-Freigaben) · kunde (fehlende
// Angaben/Unterlagen) · beteiligte (Dritte) · bank (nach der Einreichung).
// Wartezeiten laufen PARALLEL an — Gesamtzeit = max(parallele Lanes) +
// sequentielles Finish. Jede Minutenzahl ist eine dokumentierte Annahme,
// KEINE Zusage an den Kunden.
// ─────────────────────────────────────────────────────────────────────────────

/** SLA-Ziel: 4 Stunden (obere Kante der 3–4-h-Vorgabe). */
export const TURBO_ZIEL_MINUTEN = 240;

/** Von Bibi automatisch erstellbare Dokumente. */
export const BIBI_GENERIERBAR_RX =
  /baubeschreibung|baukostenaufstellung|wohnfl[äa]chenberechnung|wohnfl[äa]che|mieteinnahmen[- ]?aufstellung|eigenkapital[- ]?aufstellung|modernisierungsaufstellung|selbstauskunft/i;

/** Unterlagen, die typischerweise Dritte liefern (Beteiligten-Lane). */
export const BETEILIGTEN_DOK_RX =
  /teilungserkl|grundbuch|energieausweis|expos[ée]|kaufvertrag(sentwurf)?|baugenehmigung|lageplan|flurkarte|wohngeldabrechnung|verwalter/i;

/** Klassifiziert ein fehlendes Dokument: Wer kann es am schnellsten liefern? */
export function klassifiziereDokument(nameOderLabel) {
  if (BIBI_GENERIERBAR_RX.test(nameOderLabel)) return 'bibi';
  if (BETEILIGTEN_DOK_RX.test(nameOderLabel)) return 'beteiligte';

  return 'kunde';
}

function feldLabels(felder, max = 6) {
  const labels = felder.map((f) => f.label);

  return labels.length > max
    ? [...labels.slice(0, max), `… +${labels.length - max} weitere`]
    : labels;
}

/**
 * Schätzt den Turbo-Zeitplan eines Vorgangs (rein, deterministisch).
 *
 * @param {object} ctx { reife, offeneDatenpunkteAnzahl, ableitbareFeldPfade,
 *                       ableitbareBankPunkteAnzahl, varianten }
 */
export function schaetzeTurboZeitplan(ctx) {
  const schritte = [];
  const fehlendeFelder = ctx?.reife?.fehlend ?? [];
  const fehlendeDoks = ctx?.reife?.dokumenteFehlen ?? [];
  const offeneBankPunkte = Math.max(0, ctx?.offeneDatenpunkteAnzahl ?? 0);
  const varianten = ctx?.varianten ?? {};

  // ── Parallele Wartezeiten ────────────────────────────────────────────
  const ableitbar = new Set(ctx?.ableitbareFeldPfade ?? []);
  const kundeFelder = fehlendeFelder.filter((f) => !ableitbar.has(f.feld));
  const bibiFelder = fehlendeFelder.filter((f) => ableitbar.has(f.feld));
  if (bibiFelder.length > 0) {
    schritte.push({
      schritt: `Bibi leitet ${bibiFelder.length} Angabe(n) aus Dokumenten/Berechnung ab (Vermittler bestätigt)`,
      lane: 'bibi',
      dauerMinutenMin: 3,
      dauerMinutenMax: 10,
      parallel: true,
      automatisierbar: true,
      details: feldLabels(bibiFelder)
    });
  }
  if (kundeFelder.length > 0) {
    schritte.push({
      schritt: `Kunde liefert ${kundeFelder.length} fehlende Angabe(n)`,
      lane: 'kunde',
      dauerMinutenMin: 30 + kundeFelder.length * 2,
      dauerMinutenMax: 120 + kundeFelder.length * 2,
      parallel: true,
      automatisierbar: false,
      details: feldLabels(kundeFelder)
    });
  }

  const bankPunkteAbleitbar = Math.min(
    offeneBankPunkte,
    Math.max(0, ctx?.ableitbareBankPunkteAnzahl ?? 0)
  );
  const bankPunkteRest = offeneBankPunkte - bankPunkteAbleitbar;
  if (bankPunkteAbleitbar > 0) {
    schritte.push({
      schritt: `Bibi leitet ${bankPunkteAbleitbar} bankspezifische(n) Datenpunkt(e) ab (z. B. erwartete Rente je Bank-Formel)`,
      lane: 'bibi',
      dauerMinutenMin: 2,
      dauerMinutenMax: 5,
      parallel: true,
      automatisierbar: true
    });
  }
  if (bankPunkteRest > 0) {
    schritte.push({
      schritt: `${bankPunkteRest} bankspezifische Datenpunkte klären (Wissensabgleich)`,
      lane: kundeFelder.length > 0 ? 'kunde' : 'vermittler',
      dauerMinutenMin: Math.min(15 + bankPunkteRest * 2, 60),
      dauerMinutenMax: Math.min(30 + bankPunkteRest * 4, 120),
      parallel: true,
      automatisierbar: false
    });
  }

  // Dokumente: je Lane bündeln (parallel angefordert bzw. generiert).
  const doksProLane = new Map();
  for (const d of fehlendeDoks) {
    const lane = klassifiziereDokument(d.label);
    const liste = doksProLane.get(lane);
    if (liste) liste.push(d);
    else doksProLane.set(lane, [d]);
  }
  const bibiDoks = doksProLane.get('bibi') ?? [];
  if (bibiDoks.length > 0) {
    schritte.push({
      schritt: `Bibi erstellt ${bibiDoks.length} Dokument(e) automatisch (Entwurf zur Prüfung)`,
      lane: 'bibi',
      dauerMinutenMin: 5,
      dauerMinutenMax: 15,
      parallel: true,
      automatisierbar: true,
      details: feldLabels(bibiDoks)
    });
  }
  const kundenDoks = doksProLane.get('kunde') ?? [];
  if (kundenDoks.length > 0) {
    schritte.push({
      schritt: `Kunde lädt ${kundenDoks.length} Unterlage(n) hoch`,
      lane: 'kunde',
      dauerMinutenMin: 45,
      dauerMinutenMax: 180,
      parallel: true,
      automatisierbar: false,
      details: feldLabels(kundenDoks)
    });
  }
  const beteiligtenDoks = doksProLane.get('beteiligte') ?? [];
  if (beteiligtenDoks.length > 0) {
    schritte.push({
      schritt: `Beteiligte liefern ${beteiligtenDoks.length} Unterlage(n) (Verkäufer/Makler/Architekt)`,
      lane: 'beteiligte',
      dauerMinutenMin: 60,
      dauerMinutenMax: 480,
      parallel: true,
      automatisierbar: false,
      details: feldLabels(beteiligtenDoks)
    });
  }

  // ── Sequentielles Finish ─────────────────────────────────────────────
  const nochKeineVarianten = !(
    varianten.geplant ||
    varianten.freigegeben ||
    varianten.vorgangErstellt
  );
  if (nochKeineVarianten || fehlendeFelder.length > 0) {
    schritte.push({
      schritt: 'Bibi: Wissensabgleich + Varianten-Plan (alle Banken, Dry-run)',
      lane: 'bibi',
      dauerMinutenMin: 2,
      dauerMinutenMax: 5,
      parallel: false,
      automatisierbar: true
    });
  }
  if (!varianten.freigegeben) {
    schritte.push({
      schritt: 'Vermittler: Pflicht-Freigabe der Varianten (Ampel/K.O.-Kontext)',
      lane: 'vermittler',
      dauerMinutenMin: 10,
      dauerMinutenMax: 30,
      parallel: false,
      automatisierbar: false
    });
  }
  schritte.push({
    schritt: 'Bibi: EP2-Vorgänge anlegen + einreichen (Batch à 10)',
    lane: 'bibi',
    dauerMinutenMin: 10,
    dauerMinutenMax: 30,
    parallel: false,
    automatisierbar: true
  });

  // ── Aggregation: max(parallel) + Summe(sequentiell) ──────────────────
  const parallele = schritte.filter((s) => s.parallel);
  const sequentielle = schritte.filter((s) => !s.parallel);
  const parallelMin = parallele.reduce((m, s) => Math.max(m, s.dauerMinutenMin), 0);
  const parallelMax = parallele.reduce((m, s) => Math.max(m, s.dauerMinutenMax), 0);
  const seqMin = sequentielle.reduce((summe, s) => summe + s.dauerMinutenMin, 0);
  const seqMax = sequentielle.reduce((summe, s) => summe + s.dauerMinutenMax, 0);
  const mitTurboMinutenMin = parallelMin + seqMin;
  const mitTurboMinutenMax = parallelMax + seqMax;

  // Ohne Turbo: keine Sofort-Nachforderung/Erinnerung, keine Auto-Doks,
  // manuelle Bankauswahl/Anlage.
  const wartezeitOhne = parallele.length > 0 ? Math.max(parallelMax * 6, 480) : 0;
  const ohneTurboMinutenMin =
    (parallele.length > 0 ? Math.max(parallelMin * 4, 240) : 0) + seqMin * 4;
  const ohneTurboMinutenMax = wartezeitOhne + seqMax * 4;

  const engpassSchritt = [...schritte].sort((a, b) => b.dauerMinutenMax - a.dauerMinutenMax)[0];
  const automatisierbarProzent =
    schritte.length === 0
      ? 100
      : Math.round((schritte.filter((s) => s.automatisierbar).length / schritte.length) * 100);

  return {
    mitTurboMinutenMin,
    mitTurboMinutenMax,
    ohneTurboMinutenMin,
    ohneTurboMinutenMax,
    zielMinuten: TURBO_ZIEL_MINUTEN,
    zielErreichbar: mitTurboMinutenMax <= TURBO_ZIEL_MINUTEN,
    engpass: engpassSchritt?.schritt,
    automatisierbarProzent,
    schritte
  };
}
