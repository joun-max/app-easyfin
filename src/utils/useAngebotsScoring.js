// ─────────────────────────────────────────────────────────────────────────────
// useAngebotsScoring — EIN Beschaffungsweg für das Bibi-Annahmescoring der
// gemerkten Banken, genutzt von Pro (SeitenPanel) UND Klassik
// (VollstaendigkeitKachel).
//
// Martin 30.08.2026: „die vervollständigungsanalyse muss anhand der
// Angebotsmerkung funktionieren und dem Bibi annahmescoring". Beide Ansichten
// zeigen dieselbe Analyse — also holen sie das Scoring auch über denselben Weg,
// sonst laufen die Prozentwerte auseinander.
//
// Bewusst NICHT bei jeder Eingabe neu bewerten: Auslöser sind die Merkliste und
// der Fall-Schlüssel, nicht jeder Tastendruck in applicantData. Das Scoring ist
// eine Momentaufnahme für die Anzeige, keine Live-Validierung.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';

import { bankNamenAusAngeboten } from './angebotsAnforderungen';

/**
 * @param {object} applicantData EP2-Kundenangaben-Body des Falls
 * @param {Array}  gemerkteAngebote Angebotsmerkung (savedOffers)
 * @returns {{scoring: object|null, fehler: string, laedt: boolean, bankNamen: string[]}}
 */
export default function useAngebotsScoring(applicantData, gemerkteAngebote) {
  const [scoring, setScoring] = useState(null);
  const [fehler, setFehler] = useState('');
  const [laedt, setLaedt] = useState(false);

  const bankNamen = useMemo(
    () => bankNamenAusAngeboten(gemerkteAngebote),
    [gemerkteAngebote]
  );
  // Schlüssel statt Array in den Dependencies: sonst feuert der Effekt bei
  // jedem Render neu (neue Array-Identität trotz identischer Namen).
  const bankNamenKey = bankNamen.join('|');
  const fallId = String(applicantData?._id ?? applicantData?.id ?? '');

  useEffect(() => {
    if (!bankNamenKey || !fallId) {
      setScoring(null);
      setFehler('');

      return undefined;
    }
    let abgebrochen = false;
    setLaedt(true);
    setFehler('');

    fetch('/api/pro/angebots-scoring', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bankNamen: bankNamenKey.split('|'), kundenangaben: applicantData })
    })
      .then(async (antwort) => {
        const daten = await antwort.json().catch(() => null);
        if (abgebrochen) return;
        if (!antwort.ok) {
          setScoring(null);
          setFehler(daten?.error || `Annahmescoring fehlgeschlagen (HTTP ${antwort.status})`);

          return;
        }
        setScoring(daten);
      })
      .catch(() => {
        if (abgebrochen) return;
        setScoring(null);
        setFehler('Annahmescoring nicht erreichbar.');
      })
      .finally(() => {
        if (!abgebrochen) setLaedt(false);
      });

    return () => {
      abgebrochen = true;
    };
    // applicantData bewusst nicht in den Dependencies — siehe Kopf-Kommentar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankNamenKey, fallId]);

  return { scoring, fehler, laedt, bankNamen };
}
