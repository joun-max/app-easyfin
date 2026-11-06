// ─────────────────────────────────────────────────────────────────────────────
// Effektiven Strategiekatalog laden (Server) — Basis aus dem Code + Overlay.
//
// DIE EINE Ladefunktion. Jede Route, die Strategien rechnet, ruft sie auf —
// sonst zeigen Panel, Katalogübersicht, Wissensabgleich und KI-Auslese
// unterschiedliche Kataloge für denselben Fall.
//
// NUR aus API-Routen importieren (zieht mongoose).
// ─────────────────────────────────────────────────────────────────────────────
import { verbinde } from '@/server/suiteDb';
import StrategieRegelModell from '@/server/modelle/StrategieRegel';

import strategieRegelnData from './strategieRegeln.json';
import { baueEffektivenKatalog, mergeZaehler } from './strategieMerge';

export const KATALOG_ID = 'antragsturbo-strategien';

/** Basiskatalog aus dem Code — unverändert, als Port-Anker zu easyhypo. */
export const BASIS_REGELN = strategieRegelnData?.regeln ?? [];

/**
 * Effektiver Katalog für einen Mandanten.
 *
 * Geladen werden firmenweite Overlays (`organizationId: null`, Martins
 * Entscheidung 30.08.2026: „Firmenweit für alle Partner") UND — falls später
 * genutzt — die des eigenen Mandanten. Fremde Mandanten-Overlays sind
 * ausgeschlossen.
 *
 * Fällt die Datenbank aus, gilt der Basiskatalog. Ein Ladefehler darf den
 * Antragsturbo nicht lahmlegen; er wird gemeldet, nicht verschluckt.
 *
 * @param {string} orgId
 * @returns {Promise<{regeln:Array, meldungen:Array, zaehler:object, overlayAnzahl:number}>}
 */
export async function ladeStrategieKatalog(orgId) {
  try {
    await verbinde();
    const overlays = await StrategieRegelModell.find({
      katalogId: KATALOG_ID,
      $or: [{ organizationId: null }, { organizationId: orgId }]
    })
      // Deterministische Reihenfolge: bei zwei Overlays auf dieselbe Basisregel
      // gewinnt sonst mal das eine, mal das andere.
      .sort({ organizationId: 1, updatedAt: 1, _id: 1 })
      .lean();

    const { regeln, meldungen } = baueEffektivenKatalog(BASIS_REGELN, overlays);

    return {
      regeln,
      meldungen,
      zaehler: mergeZaehler(regeln),
      overlayAnzahl: overlays.length
    };
  } catch (fehler) {
    console.error('[strategieRegeln.server] Overlay nicht ladbar:', fehler?.message || fehler);

    return {
      regeln: BASIS_REGELN.map((r) => ({ ...r, herkunft: 'basis' })),
      meldungen: [
        {
          art: 'overlay-nicht-ladbar',
          regelId: '',
          text: 'Angepasste Strategien konnten nicht geladen werden — es gilt der Basiskatalog.'
        }
      ],
      zaehler: mergeZaehler(BASIS_REGELN),
      overlayAnzahl: 0
    };
  }
}
