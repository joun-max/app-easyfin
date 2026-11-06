// ─────────────────────────────────────────────────────────────────────────────
// Anbieter-Normalisierung — Port von `normalisiereAnbieter` aus
// easyhypo/lib/blanko/ep2Match.ts.
//
// Zweck: EP2-/EasyFin-Ergebnislisten liefern rohe Anbieternamen. Sie werden
// tolerant (Kleinschreibung, Umlaut-Transliteration, Rechtsform-Wörter raus)
// auf einen kompakten Schlüssel gebracht, damit Schreibvarianten wie
// 'LBS Hessen-Thüringen' / 'lbs hessen thueringen' zusammenfinden.
//
// ⚠ BEKANNTE SCHWÄCHE (Memory-Befund Gewerbefinanzierung): die Funktion
// entfernt u. a. 'bank' und 'deutschland' — sehr generische Namen können
// dadurch kollidieren. Sie wird hier deshalb NUR für die Bankkandidaten-
// Auflösung genutzt (Match gegen BibiBank), nie für Bestandsabgleiche.
//
// Der Blanko-Produktkatalog des Originals ist bewusst NICHT mitportiert — der
// Antragsturbo braucht daraus nur die Anbieter-Identifikation.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normalisiert einen Anbieternamen für toleranten Vergleich.
 * @param {string} roh
 * @returns {string} kompakter alphanumerischer Schlüssel ('' bei leerer Eingabe)
 */
export function normalisiereAnbieter(roh) {
  let s = String(roh ?? '')
    .toLowerCase()
    .trim();
  // Umlaute / ß transliterieren
  s = s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  // Trennzeichen vereinheitlichen
  s = s.replace(/[._/\\-]+/g, ' ');
  // Gängige Rechtsform-/Füllwörter entfernen
  s = s.replace(
    /\b(ag|se|kgaa|gmbh|co|kg|ev|eg|bausparkasse|bank|ls|lebensversicherung|versicherung|deutschland|hypothekenbank)\b/g,
    ' '
  );
  // Alles außer a-z0-9 zu Leerzeichen, dann komprimieren
  s = s
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

export default normalisiereAnbieter;
