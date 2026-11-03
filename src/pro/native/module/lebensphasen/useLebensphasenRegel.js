// ─────────────────────────────────────────────────────────────────────────────
// lebensphasen · Hook: die in der Lebensphasenplanung GEWÄHLTE Prüflogik für
// andere Oberflächen (Tragfähigkeitstabelle im Einkommensbereich) — Martin
// 01.10.2026 „Bankregel nachziehen".
//
// In der Akte steht nur die Regel-Id (proAnalyse.lebensphasen.bankRegelId);
// die Regel selbst kommt über lebensphasenLogikenLaden(). Geladen wird NUR,
// wenn eine Regel gewählt ist (sonst Standard ohne Netzaufruf). Die Liste wird
// je Seitenaufruf einmal geholt und geteilt (Promise-Cache im Browser, kein
// Fachzustand). Fehler → Standard-Näherung, nie blockierend.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';
import { lebensphasenLogikenLaden } from './lebensphasenDienst';
import { gewaehlteLebensphasenLogik, lebensphasenRegelGewaehlt } from './lebensphasenQuelle';

let ladeVersprechen = null;

/** Geteilter Ladeaufruf; nach einem Fehler wird beim nächsten Mal neu geladen. */
export function lebensphasenLogikenGeteilt() {
  if (!ladeVersprechen) {
    ladeVersprechen = lebensphasenLogikenLaden().catch((f) => {
      ladeVersprechen = null;
      throw f;
    });
  }

  return ladeVersprechen;
}

/** Nach dem Pflegen einer Regel (Dialog) den Cache verwerfen. */
export function lebensphasenLogikenVerwerfen() {
  ladeVersprechen = null;
}

/**
 * @param {object} daten applicationData
 * @returns {{regel: object|null, laedt: boolean, fehler: string}}
 */
export default function useLebensphasenRegel(daten) {
  const gewaehlt = lebensphasenRegelGewaehlt(daten);
  const [logiken, setLogiken] = useState([]);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState('');

  useEffect(() => {
    if (!gewaehlt) return undefined;
    let abgebrochen = false;
    setLaedt(true);
    lebensphasenLogikenGeteilt()
      .then((liste) => {
        if (abgebrochen) return;
        setLogiken(liste);
        setFehler('');
      })
      .catch((f) => {
        if (!abgebrochen) setFehler(String(f?.message ?? f));
      })
      .finally(() => {
        if (!abgebrochen) setLaedt(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [gewaehlt]);

  const regel = useMemo(() => gewaehlteLebensphasenLogik(daten, logiken), [daten, logiken]);

  return { regel, laedt, fehler };
}
