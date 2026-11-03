// ─────────────────────────────────────────────────────────────────────────────
// useBiberName() — der Biber-Wunschname des eingeloggten Vermittlers.
//
// Kein SWR im Repo (SwrProvider wird in _app.js nicht gerendert), deshalb das
// gelebte Muster „Modul-Singleton": EIN geteiltes Lager auf Modulebene, alle
// Hook-Instanzen (Sidebar-Label, Erst-Login-Dialog, Bibi-Modul-Kopf) hängen
// sich als Hörer dran → genau EIN Fetch je Seitenlauf, kein Doppel-Laden.
//
// Kein Flackern: Der Hook startet synchron mit dem Default (i/i → 'Bibi') und
// stellt erst nach der Serverantwort um. Server- und Erst-Client-Render zeigen
// damit identisch 'Bibi' — kein Hydration-Mismatch.
//
// Fehlerfall (API down, Sitzung abgelaufen): Default 'Bibi' bleibt stehen und
// `geladen` bleibt false — der Erst-Login-Dialog öffnet NUR bei einer echten
// Serverantwort mit entschieden=false, nie auf Verdacht.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';

import { anzeigeName, baueBiberName, VOKAL_STANDARD_1, VOKAL_STANDARD_2 } from '@/utils/biberName';

import { einstellungLaden, einstellungSpeichern, suiteToken } from './datenquelle';

/** Geteiltes Lager aller Hook-Instanzen (lebt bis zum nächsten Seitenlauf). */
const lager = {
  zustand: {
    vokal1: VOKAL_STANDARD_1,
    vokal2: VOKAL_STANDARD_2,
    entschieden: false,
    geladen: false,
    laedt: false
  },
  hoerer: new Set(),
  angefragt: false
};

function setze(teil) {
  lager.zustand = { ...lager.zustand, ...teil };
  lager.hoerer.forEach((melden) => melden(lager.zustand));
}

/** Einmal je Seitenlauf laden — weitere Mounts hängen sich nur noch dran. */
async function einmalLaden() {
  if (typeof window === 'undefined') return;
  if (lager.angefragt) return;

  // Ohne Token (noch nicht eingeloggt) gar nicht erst anfragen — der nächste
  // Hook-Mount nach dem Login versucht es dann wirklich.
  if (!suiteToken()) return;

  lager.angefragt = true;
  setze({ laedt: true });
  try {
    const antwort = await einstellungLaden();
    const daten = antwort?.data ?? {};
    setze({
      vokal1: daten.vokal1 ?? VOKAL_STANDARD_1,
      vokal2: daten.vokal2 ?? VOKAL_STANDARD_2,
      entschieden: Boolean(daten.entschieden),
      geladen: true,
      laedt: false
    });
  } catch {
    // Bewusst kein Retry-Gehämmer: Default 'Bibi' bleibt, geladen bleibt
    // false (kein Dialog), nächster Seitenlauf versucht es erneut.
    setze({ laedt: false });
  }
}

/**
 * @returns {{
 *   name: string, nameKlein: string,
 *   vokal1: string, vokal2: string,
 *   entschieden: boolean, geladen: boolean, laedt: boolean,
 *   speichern: (vokal1: string, vokal2: string) => Promise<object>
 * }}
 */
export default function useBiberName() {
  const [zustand, setZustand] = useState(lager.zustand);

  useEffect(() => {
    const melden = (neu) => setZustand(neu);
    lager.hoerer.add(melden);

    // Stand könnte sich zwischen Erst-Render und Effect geändert haben.
    setZustand(lager.zustand);
    einmalLaden();

    return () => {
      lager.hoerer.delete(melden);
    };
  }, []);

  const speichern = useCallback(async (vokal1, vokal2) => {
    const antwort = await einstellungSpeichern(vokal1, vokal2);
    const daten = antwort?.data ?? {};
    setze({
      vokal1: daten.vokal1 ?? vokal1,
      vokal2: daten.vokal2 ?? vokal2,
      entschieden: true,
      geladen: true
    });

    return daten;
  }, []);

  return {
    name: anzeigeName(zustand.vokal1, zustand.vokal2),
    nameKlein: baueBiberName(zustand.vokal1, zustand.vokal2),
    vokal1: zustand.vokal1,
    vokal2: zustand.vokal2,
    entschieden: zustand.entschieden,
    geladen: zustand.geladen,
    laedt: zustand.laedt,
    speichern
  };
}
