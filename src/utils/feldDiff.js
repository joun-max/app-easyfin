// ─────────────────────────────────────────────────────────────────────────────
// Feldweises Diff zweier Wertebäume — Grundlage der Klassik↔Pro-Regel
// „es gilt immer der letzte Änderungseintrag" (Martin 18.08.2026).
//
// Problem: Formik-Formulare (Klassik) halten eine KOPIE des Akten-Stands vom
// Mount-Zeitpunkt. Schreibt ihr Submit den ganzen Zweig zurück (Spread), dann
// überschreibt der ÄLTERE Formularstand jede Änderung, die Pro-Module in der
// Zwischenzeit direkt in applicantData gemacht haben — der zuletzt SPEICHERNDE
// gewann, nicht die zuletzt GEÄNDERTE Eingabe.
//
// Lösung: Beim Submit nur die Felder übernehmen, die sich im Formular seit dem
// letzten Submit WIRKLICH geändert haben (Blatt-Diff). Unberührte Felder
// behalten den (ggf. neueren) Stand aus der Akte.
//
// Regeln:
//  · Blätter (Primitive) werden einzeln verglichen; '@type' ist ein normaler
//    Schlüssel (Punktnotation, kompatibel zu schreibePfad in feldWerkzeuge).
//  · Arrays gelten als EIN Wert: ungleich → ganzer Array wird übernommen
//    (EP2-Listen wie desiredParameter sind als Einheit gepflegt).
//  · In `neu` fehlende Schlüssel, die in `alt` gefüllt waren, ergeben
//    [pfad, undefined] — das Formular hat das Feld geleert.
// ─────────────────────────────────────────────────────────────────────────────

const istObjekt = (w) => w !== null && typeof w === 'object' && !Array.isArray(w);

// EP2-Wert/Einheit-Paare (Nebenkosten: { worth, unit }) gehören ZUSAMMEN —
// blattweise gediffte Hälften würden Paare zerreißen (worth 5 % auf unit EURO).
const istWertEinheit = (w) => istObjekt(w) && 'worth' in w && 'unit' in w;

const gleich = (a, b) => {
  if (a === b) return true;
  // '1' und 1 gelten als gleich — Formulare liefern Zahlen mal als String.
  if (a !== null && b !== null && a !== undefined && b !== undefined) {
    if (typeof a !== 'object' && typeof b !== 'object' && String(a) === String(b)) return true;
  }
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
};

/**
 * @param {object} neu  aktueller Formularstand
 * @param {object} alt  Stand beim letzten Submit (bzw. Mount)
 * @param {string} [basis] interner Pfad-Präfix
 * @returns {[string, any][]} geänderte Blätter als [pfad, wert]
 */
export function feldDiff(neu, alt, basis = '') {
  const aenderungen = [];
  const schluessel = new Set([
    ...Object.keys(istObjekt(neu) ? neu : {}),
    ...Object.keys(istObjekt(alt) ? alt : {})
  ]);

  schluessel.forEach((k) => {
    const pfad = basis ? `${basis}.${k}` : k;
    const n = istObjekt(neu) ? neu[k] : undefined;
    const a = istObjekt(alt) ? alt[k] : undefined;

    if (istWertEinheit(n) || istWertEinheit(a)) {
      // Wert/Einheit-Paar als EIN Eintrag übernehmen.
      if (!gleich(n, a)) aenderungen.push([pfad, n]);
    } else if (istObjekt(n) && istObjekt(a)) {
      aenderungen.push(...feldDiff(n, a, pfad));
    } else if (istObjekt(n) && a === undefined) {
      // Neuer Teilbaum: alle gefüllten Blätter übernehmen.
      aenderungen.push(...feldDiff(n, {}, pfad));
    } else if (!gleich(n, a)) {
      aenderungen.push([pfad, n]);
    }
  });

  return aenderungen;
}

/** Tiefe, JSON-sichere Kopie für Submit-Schnappschüsse. */
export function strukturKopie(wert) {
  if (wert === undefined || wert === null) return wert;
  try {
    return JSON.parse(JSON.stringify(wert));
  } catch {
    return wert;
  }
}
