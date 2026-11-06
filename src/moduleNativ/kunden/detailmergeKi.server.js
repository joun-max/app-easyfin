// ─────────────────────────────────────────────────────────────────────────────
// Detailmerge · KI-Entscheid der Datentiefe (NUR aus API-Routen importieren).
//
// Beschluss Martin 09.09.2026: Datentiefe-Konflikte entscheidet die KI — im
// Dialog mit Bestätigung, im Massenlauf automatisch (Rückgängig per Klick über
// das Protokoll). Läuft über den OpenRouter-Schlüssel des Brokers (Regel
// 04.09.2026, kiAufruf mit orgId), Aufgabe 'kunden-detailmerge' im Einsatz-
// katalog. Die KI sieht nur die Konfliktfelder der Datentiefe (Beruf,
// Arbeitgeber, Einkommen …) — keinen Namen, kein Geburtsdatum, keine Adresse.
//
// Rückgabe { ok, wahl, verworfen, fehlend, modell } — `wahl` ist bereits durch
// kiAntwortPruefen gelaufen (Wache gegen erfundene Werte). Assertions stubben
// wie in scripts/kiZugangAssertions.mjs über `ladeEintrag` + fetch.
// ─────────────────────────────────────────────────────────────────────────────
import { kiAufruf } from '@/server/bibiKi';

import { kiAnfrageBauen, kiAntwortPruefen } from './detailmerge';

const TIMEOUT_MS = 45_000;

/**
 * @param {{ orgId: string, vergleich: object, fuehrend?: object, dublette?: object, ladeEintrag?: Function }} p
 */
export async function kiEntscheidung({
  orgId,
  vergleich,
  fuehrend = null,
  dublette = null,
  ladeEintrag
}) {
  const anfrage = kiAnfrageBauen(vergleich, {
    aktualisiertA: fuehrend?.updatedAt ?? null,
    aktualisiertB: dublette?.updatedAt ?? null
  });
  if (!anfrage) return { ok: true, wahl: {}, verworfen: [], fehlend: [], modell: '' };

  const antwort = await kiAufruf({
    aufgabe: 'kunden-detailmerge',
    // 'standard': Abwägung je Feld, keine Massen-Extraktion und kein Votum.
    stufe: 'standard',
    system: anfrage.system,
    inhalt: anfrage.inhalt,
    schema: anfrage.schema,
    effort: 'low',
    maxTokens: 2000,
    timeoutMs: TIMEOUT_MS,
    orgId,
    ...(ladeEintrag ? { ladeEintrag } : {})
  });
  if (!antwort.ok) {
    return {
      ok: false,
      status: antwort.status,
      fehler: antwort.fehler,
      wahl: {},
      verworfen: [],
      fehlend: anfrage.felder
    };
  }
  const geprueft = kiAntwortPruefen(antwort.daten, vergleich);

  return { ok: true, ...geprueft, modell: antwort.modell ?? '' };
}
