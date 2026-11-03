// ─────────────────────────────────────────────────────────────────────────────
// ABSCHLUSS → BESTANDSOBJEKT: der Auslöser (Browserseite)
//
// Martins Auftrag (verbatim, 17.08.2026): „wenn abgeschlossen muss das projekt
// im kunden zum Bestandsobjekt werden".
//
// Die REGEL sitzt im Aggregator (kundenObjekte.server.js, istAbschlussStage):
// ein abgeschlossener Fall macht sein Finanzierungsobjekt zum 'bestand'. Damit
// sie nicht erst beim nächsten manuellen „Importieren"-Klick in der Kundenakte
// greift, stößt diese Funktion den Objektlauf genau dann an, wenn ein Fall auf
// Abschluss gesetzt wird — an allen drei Stellen, an denen die Suite eine Stage
// schreibt (StageChange, KanbanBoard, StageAbgleichDialog) und zusätzlich nach
// der automatischen Übernahme beim Import.
//
// ── STILL UND UNKRITISCH ─────────────────────────────────────────────────────
// Der Stage-Wechsel ist zu diesem Zeitpunkt bereits gelungen und bleibt es,
// egal was hier passiert. Deshalb: kein Wurf, kein Toast, keine Blockade. Die
// Funktion wird bewusst NICHT awaited aufgerufen — der Objektlauf liest alle
// Fälle des Kunden und darf die Oberfläche nicht aufhalten.
//
// ── KEINE KUNDEN-ID NÖTIG ────────────────────────────────────────────────────
// Die Aufrufstellen kennen den Fall, nicht zwingend den Kunden. Die Route
// /api/vertraege/kundenobjekte löst ihn seit 17.08.2026 selbst auf (über die
// profileId des Antragstellers). Findet sie keine, antwortet sie mit
// { ok:false, grund } und HTTP 200 — auch das ist hier folgenlos.
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';
import { istAbschlussStage } from '@/moduleNativ/vertraege/kundenObjekte.server';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

/**
 * Objektlauf des Kunden anstoßen, wenn der Fall gerade abgeschlossen wurde.
 *
 * @param {object} p
 * @param {string} p.loanApplicationId  Fall, dessen Stage eben gesetzt wurde
 * @param {string} p.stage              die neu gesetzte Stage
 * @returns {Promise<{ausgeloest:boolean, ok?:boolean, grund?:string}>}
 *          Wirft nie. `ausgeloest:false` heißt: war kein Abschluss.
 */
export async function objektlaufNachAbschluss({ loanApplicationId, stage } = {}) {
  const id = String(loanApplicationId ?? '').trim();
  if (!id || !istAbschlussStage(stage)) return { ausgeloest: false };

  try {
    const token = suiteToken();
    const antwort = await fetch('/api/vertraege/kundenobjekte', {
      method: 'POST',
      // Die Route reicht den Cookie an die App-API weiter (die Sitzung ist
      // stateful) — deshalb muss der Browser ihn mitschicken.
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ loanApplicationId: id })
    });
    const daten = await antwort.json().catch(() => null);

    return {
      ausgeloest: true,
      ok: Boolean(antwort.ok && daten?.ok !== false),
      grund: String(daten?.grund ?? daten?.error ?? '')
    };
  } catch (fehler) {
    return { ausgeloest: true, ok: false, grund: String(fehler?.message ?? fehler) };
  }
}

export default objektlaufNachAbschluss;
