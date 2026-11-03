// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Fachlogik des Modernisierungsdarlehens (rein, kein React, kein Netz).
//
// Auftrag Martin 06.08.2026: „Das EasyMod bitte in die Form von EasyBaufi Pro
// umbauen, aber um die Felder kürzen die nicht notwendig sind für ein
// Modernisierungsdarlehen, dafür aber die Felder hinzufügen die relevant sind."
//
// Diese Datei hält die Felder, die dabei NEU dazugekommen sind. Sie liegt
// bewusst neben ./rechenkern und nicht darin: der Rechenkern ist ein
// port-treuer 1:1-Nachbau der Live-Engine v3.5 und darf keine neue Fachlogik
// aufnehmen (siehe Kopf dort). Die Annuität selbst rechnet weiterhin
// computeDirectOffer(); hier entsteht nur der BETRAG, der da hineingeht.
//
// Kernrechnung — der Darlehensbedarf eines Modernisierungsvorhabens:
//
//     Maßnahmenkosten
//   − anrechenbare Eigenleistung   (Muskelhypothek, tarifseitig gedeckelt)
//   − erwarteter Förderzuschuss    (KfW/BAFA, vom Berater erfasst)
//   = Darlehensbedarf
//
// WARUM DIE EIGENLEISTUNG GEDECKELT WIRD: Institute rechnen Muskelhypothek nur
// bis zu einem Anteil der Maßnahmenkosten an (Materialkosten bleiben außen vor).
// Der Deckel steht als `eigenleistungMaxProzent` am Tarif; ohne Pflege (0)
// gilt er als „nicht begrenzt", damit Altdatensätze nicht plötzlich rechnen.
//
// KEINE FÖRDERQUOTEN IM CODE: Der Katalog unten führt Programme nur als
// Referenz (Nummer + Name). Sätze und Höchstbeträge ändern sich mehrmals
// jährlich; der erwartete Zuschuss wird deshalb als EUR-Betrag erfasst und
// nicht gerechnet. Programmstände gehören fachlich geprüft, bevor sie in
// Kundenunterlagen wandern.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maßnahmenarten eines Modernisierungsvorhabens.
 *
 * `foerderbar` markiert die Maßnahmen, für die es überhaupt einen KfW-/BAFA-
 * Bezug geben kann — es ist ein Hinweis für die Beratung, KEINE Zusage.
 */
export const MASSNAHMEN_ARTEN = [
  { value: 'heizung', label: 'Heizung / Wärmepumpe', foerderbar: true },
  { value: 'fenster_tueren', label: 'Fenster & Außentüren', foerderbar: true },
  { value: 'daemmung', label: 'Dämmung Dach / Fassade / Keller', foerderbar: true },
  { value: 'pv_speicher', label: 'Photovoltaik & Speicher', foerderbar: true },
  { value: 'lueftung', label: 'Lüftungsanlage', foerderbar: true },
  { value: 'barriere', label: 'Barrierereduzierung', foerderbar: true },
  { value: 'bad', label: 'Bad / Sanitär', foerderbar: false },
  { value: 'elektro', label: 'Elektroinstallation', foerderbar: false },
  { value: 'dach', label: 'Dachsanierung / Eindeckung', foerderbar: false },
  { value: 'innenausbau', label: 'Innenausbau / Renovierung', foerderbar: false },
  { value: 'aussenanlagen', label: 'Außenanlagen / Garage', foerderbar: false },
  { value: 'sonstiges', label: 'Sonstiges', foerderbar: false }
];

/**
 * Förderprogramme als REFERENZ — Nummer und Name, sonst nichts.
 *
 * Bewusst ohne Sätze, Höchstbeträge und Boni: die ändern sich mehrmals jährlich
 * und stünden hier binnen Monaten falsch im Code. Der erwartete Zuschuss wird
 * vom Berater als Betrag erfasst (Feld `foerderZuschuss`).
 */
export const FOERDER_PROGRAMME = [
  { value: '', label: 'Keine Förderung eingeplant' },
  { value: 'kfw_261', label: 'KfW 261 — Wohngebäude Kredit (Effizienzhaus / Sanierung)' },
  { value: 'kfw_358_359', label: 'KfW 358/359 — Ergänzungskredit Heizungstausch' },
  { value: 'kfw_458', label: 'KfW 458 — Heizungsförderung (Zuschuss)' },
  { value: 'kfw_159', label: 'KfW 159 — Altersgerecht Umbauen (Kredit)' },
  { value: 'kfw_455b', label: 'KfW 455-B — Barrierereduzierung (Zuschuss)' },
  { value: 'beg_em', label: 'BAFA / BEG EM — Einzelmaßnahmen Gebäudehülle & Anlagentechnik' },
  { value: 'landesfoerderung', label: 'Landesförderung / kommunales Programm' },
  { value: 'sonstige', label: 'Sonstige Förderung' }
];

/** Stand des Verwendungsnachweises (Angebote/Rechnungen der Handwerker). */
export const NACHWEIS_OPTIONEN = [
  { value: 'liegt_vor', label: 'Angebote / Rechnungen liegen vollständig vor' },
  { value: 'teilweise', label: 'Teilweise — einzelne Gewerke fehlen noch' },
  { value: 'offen', label: 'Noch offen' }
];

/** Auszahlungsform des Darlehens. */
export const AUSZAHLUNG_OPTIONEN = [
  { value: 'einmal', label: 'Einmalauszahlung' },
  { value: 'baufortschritt', label: 'Nach Baufortschritt / Rechnungsvorlage' }
];

/**
 * Anrechenbare Eigenleistung. Der Tarif deckelt sie als Anteil der
 * Maßnahmenkosten; `maxProzent` 0 (oder fehlend) heißt „nicht begrenzt".
 *
 * @param {number} massnahmenKosten Maßnahmenkosten gesamt (EUR)
 * @param {number} eigenleistung    Erklärte Eigenleistung (EUR)
 * @param {number} maxProzent       Tariflicher Deckel in % der Kosten
 * @returns {number} anrechenbarer Betrag, nie negativ und nie über den Kosten
 */
export function anrechenbareEigenleistung(massnahmenKosten, eigenleistung, maxProzent = 0) {
  const kosten = Math.max(0, Number(massnahmenKosten) || 0);
  const erklaert = Math.max(0, Number(eigenleistung) || 0);
  const deckelProzent = Number(maxProzent) || 0;

  // Ohne Kosten ist nichts anrechenbar — sonst stünde die Muskelhypothek eines
  // leeren Vorhabens als Abzug in der Rechnung.
  if (kosten <= 0) return 0;

  const obergrenze = deckelProzent > 0 ? (kosten * deckelProzent) / 100 : kosten;

  return Math.min(erklaert, obergrenze, kosten);
}

/**
 * Darlehensbedarf eines Modernisierungsvorhabens.
 *
 * Liefert die Zwischengrößen mit zurück, damit die Oberfläche die Herleitung
 * zeigen kann, ohne sie ein zweites Mal zu rechnen (eine Wahrheit).
 *
 * @param {object} p
 * @param {number} p.massnahmenKosten       Maßnahmenkosten gesamt (EUR)
 * @param {number} [p.eigenleistung]        Erklärte Eigenleistung (EUR)
 * @param {number} [p.foerderZuschuss]      Erwarteter Zuschuss KfW/BAFA (EUR)
 * @param {number} [p.eigenleistungMaxProzent] Tariflicher Deckel (%)
 * @returns {{kosten:number, eigenleistungAnrechenbar:number,
 *            eigenleistungGekuerzt:number, zuschuss:number, bedarf:number}}
 */
export function darlehensBedarf({
  massnahmenKosten = 0,
  eigenleistung = 0,
  foerderZuschuss = 0,
  eigenleistungMaxProzent = 0
} = {}) {
  const kosten = Math.max(0, Number(massnahmenKosten) || 0);
  const erklaert = Math.max(0, Number(eigenleistung) || 0);
  const anrechenbar = anrechenbareEigenleistung(kosten, erklaert, eigenleistungMaxProzent);

  // Der Zuschuss kann die Kosten nicht übersteigen: ein Vorhaben, das mehr
  // Förderung als Kosten hätte, wäre eine Fehleingabe, kein Negativdarlehen.
  const zuschuss = Math.min(Math.max(0, Number(foerderZuschuss) || 0), kosten);

  return {
    kosten,
    eigenleistungAnrechenbar: anrechenbar,
    // Was der Tarif von der erklärten Eigenleistung NICHT anerkennt — die
    // Oberfläche weist das aus, sonst wundert sich der Berater über den Bedarf.
    eigenleistungGekuerzt: Math.max(0, erklaert - anrechenbar),
    zuschuss,
    bedarf: Math.max(0, kosten - anrechenbar - zuschuss)
  };
}

/**
 * Deckt der Tarif alle gewählten Maßnahmenarten ab?
 *
 * Ein Tarif ohne gepflegte Liste (`allowedMeasures` leer) gilt als offen für
 * alles — sonst würde jeder Altdatensatz stumm aus der Trefferliste fallen.
 */
export function tarifDecktMassnahmen(tarif, gewaehlteArten) {
  const erlaubt = Array.isArray(tarif?.allowedMeasures) ? tarif.allowedMeasures : [];
  if (!erlaubt.length) return true;

  const gewaehlt = Array.isArray(gewaehlteArten) ? gewaehlteArten.filter(Boolean) : [];
  if (!gewaehlt.length) return true;

  return gewaehlt.every((art) => erlaubt.includes(art));
}

/**
 * Verlangt der Tarif einen Verwendungsnachweis, der noch nicht vorliegt?
 * Reine Beratungsauskunft — sie filtert NICHT, sondern erzeugt einen Hinweis.
 *
 * @returns {string} leer, wenn nichts zu melden ist
 */
export function nachweisHinweis(tarif, nachweisStand) {
  const verlangt = tarif?.proofRequired === 'true' || tarif?.proofRequired === true;
  if (!verlangt) return '';
  if (nachweisStand === 'liegt_vor') return '';

  const frist = Number(tarif?.proofDeadlineMonths) || 0;
  const fristText = frist > 0 ? ` Nachweisfrist: ${frist} Monate nach Auszahlung.` : '';

  return `Dieser Tarif verlangt einen Verwendungsnachweis (Rechnungen der ausführenden Betriebe).${fristText}`;
}

/** Beschriftung einer Maßnahmenart. */
export function labelMassnahme(value) {
  return (MASSNAHMEN_ARTEN.find((m) => m.value === value) || { label: String(value ?? '') }).label;
}

/** Beschriftung eines Förderprogramms. */
export function labelFoerderprogramm(value) {
  return (FOERDER_PROGRAMME.find((f) => f.value === value) || { label: String(value ?? '') }).label;
}

/** Beschriftung des Nachweisstands. */
export function labelNachweis(value) {
  return (NACHWEIS_OPTIONEN.find((n) => n.value === value) || { label: '—' }).label;
}
