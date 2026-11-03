// ─────────────────────────────────────────────────────────────────────────────
// Angebote-Abschnitt der Fallseite — reine Zustandslogik (ohne React/MUI).
//
// Martin 01.10.2026: „die angebote [müssen] in allen reitern unten immer
// rechenbar und anzeigbar sein". Die Fallseite rendert den Abschnitt deshalb
// EINMAL am Seitenende (gleicher Schlüssel in Klassisch und Pro) — er bleibt
// über Reiter- und Ansichtswechsel montiert, gewählte Pools, abgerufene
// Angebote und Filter bleiben erhalten, nichts lädt neu.
//
// Hier liegen nur die zwei Entscheidungen, die sich ohne Browser prüfen lassen
// (scripts/angeboteAbschnittAssertions.mjs):
//   1. MONTAGE   — wann der Inhalt montiert/sichtbar ist (lazy beim ersten
//                  Aufklappen, danach dauerhaft montiert, nur ausgeblendet).
//   2. ABRUF     — „Aktualisieren" rechnet immer auf dem GESPEICHERTEN Stand:
//                  ungesicherte Eingaben laufen vorher durch die normale
//                  Speicherpipeline der Fallseite (handleSave → submitForms →
//                  saveLoanApplicationApi), der Abruf wartet darauf.
// Datenpfade, API-Aufrufe und Angebotslogik bleiben unberührt.
// ─────────────────────────────────────────────────────────────────────────────

/** Startzustand des Abschnitts (Vorgabe 01.10.2026: zu). */
export const ANGEBOTE_START_OFFEN = true; // Martin 19.08. „immer offen“ / 01.10.2026 „immer rechenbar und anzeigbar“

/**
 * Montage des Abschnittsinhalts.
 * Erst beim ersten Aufklappen montieren (kein Pool-/Angebotsabruf beim
 * Seitenaufbau), danach nie wieder abbauen — Zuklappen blendet nur aus.
 * @param {{ offen: boolean, jeGeoeffnet: boolean }} z
 * @returns {{ montiert: boolean, sichtbar: boolean }}
 */
export function abschnittMontage({ offen, jeGeoeffnet }) {
  return { montiert: Boolean(offen || jeGeoeffnet), sichtbar: Boolean(offen) };
}

/**
 * Lage der Speicherpipeline der Fallseite.
 *   'laeuft'      — Speichern angestoßen oder unterwegs
 *   'ungesichert' — Formular meldet Änderungen, nichts läuft (Tipp-Pause oder
 *                   nach einem Speicherfehler)
 *   'gesichert'   — Server-Stand = Bildschirmstand
 * @param {{ formDirty?: boolean, saving?: boolean, submitForms?: boolean }} z
 */
export function speicherLage({ formDirty, saving, submitForms } = {}) {
  if (saving || submitForms) return 'laeuft';
  if (formDirty) return 'ungesichert';
  return 'gesichert';
}

/**
 * Warteschlange für Angebotsabrufe, die auf das Speichern warten.
 * `melde(lage)` wird bei jeder Zustandsänderung der Pipeline aufgerufen:
 *   'laeuft'      → weiter warten
 *   'gesichert'   → alle Wartenden mit true freigeben (Abruf darf rechnen)
 *   'ungesichert' → Speichern ist gelaufen, aber gescheitert → false (Abruf
 *                   unterbleibt, statt auf veralteten Daten zu rechnen)
 * Das 'ungesichert' VOR dem Anstoß des Speicherns meldet die Seite nicht —
 * sie stößt in dem Fall handleSave() an, das sofort auf 'laeuft' kippt.
 */
export function erstelleAbrufWarteschlange() {
  let wartende = [];

  return {
    anmelden(freigabe) {
      wartende.push(freigabe);
    },
    melde(lage) {
      if (lage === 'laeuft' || wartende.length === 0) return 0;
      const ok = lage === 'gesichert';
      const liste = wartende;
      wartende = [];
      liste.forEach((freigabe) => freigabe(ok));

      return liste.length;
    },
    anzahl() {
      return wartende.length;
    }
  };
}
