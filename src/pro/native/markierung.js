// ─────────────────────────────────────────────────────────────────────────────
// Feldmarkierungen der Pro-Akte — „blau markierte Felder" (Martin 06.09.2026).
//
// Der geführte Bibi-Fallchat (module/fallchat/FallChat.jsx) befüllt Felder im
// Gespräch mit dem Vermittler. Jedes so gesetzte oder noch zu befüllende Feld
// wird in der Akte BLAU hervorgehoben, mit der Begründung als Hilfetext
// („warum wie angepasst"). Der Zustand lebt hier im Kontext, damit FeldKatalog
// (der jedes Feld rendert) ihn ohne Props-Durchreichen lesen kann.
//
//   markiert:    Map<pfad, { art: 'offen' | 'aktiv' | 'gesetzt', begruendung: string }>
//   markiere(pfad, art, begruendung), entferne(pfad), leeren()
//
// 'aktiv' (Martin 14.09.2026: „Bitte immer die Felder um die es gerade geht
// blau markieren") = das Feld, zu dem Bibi GERADE fragt — kräftiger als die
// übrigen offenen Felder, dazu scrollt der Chat es in den Sichtbereich
// (feldAttribute → data-feldpfad).
//
// Ohne Provider (Klassik, andere Seiten) ist der Kontext leer — FeldKatalog
// rendert dann wie bisher.
// ─────────────────────────────────────────────────────────────────────────────
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const MarkierungContext = createContext({
  markiert: new Map(),
  markiere: () => {},
  entferne: () => {},
  leeren: () => {}
});

export function MarkierungProvider({ children }) {
  const [markiert, setMarkiert] = useState(() => new Map());
  const markiere = useCallback((pfad, art = 'offen', begruendung = '') => {
    setMarkiert((alt) => {
      const neu = new Map(alt);
      neu.set(String(pfad), { art, begruendung: String(begruendung ?? '') });

      return neu;
    });
  }, []);
  const entferne = useCallback((pfad) => {
    setMarkiert((alt) => {
      if (!alt.has(String(pfad))) return alt;
      const neu = new Map(alt);
      neu.delete(String(pfad));

      return neu;
    });
  }, []);
  const leeren = useCallback(() => setMarkiert(new Map()), []);
  const wert = useMemo(
    () => ({ markiert, markiere, entferne, leeren }),
    [markiert, markiere, entferne, leeren]
  );

  return <MarkierungContext.Provider value={wert}>{children}</MarkierungContext.Provider>;
}

export function useMarkierung() {
  return useContext(MarkierungContext);
}

/** Farbe je Markierungsart — eine Stelle, damit Katalog und Sonderfelder gleich aussehen. */
export function markierungFarbe(eintrag) {
  if (!eintrag) return '';
  if (eintrag.art === 'gesetzt') return '#1976d2';
  if (eintrag.art === 'aktiv') return '#0d47a1';

  return '#42a5f5';
}

function markierungHintergrund(eintrag) {
  if (!eintrag) return 'transparent';
  if (eintrag.art === 'gesetzt') return 'rgba(25,118,210,0.06)';
  if (eintrag.art === 'aktiv') return 'rgba(13,71,161,0.14)';

  return 'rgba(66,165,245,0.10)';
}

/** Blau-Rahmen für ein markiertes Feld (MUI-sx), je Art etwas anders. */
export function markierungStil(eintrag) {
  if (!eintrag) return {};
  const farbe = markierungFarbe(eintrag);
  const breite = eintrag.art === 'aktiv' ? 3 : 2;

  return {
    '& .MuiOutlinedInput-root': {
      backgroundColor: markierungHintergrund(eintrag),
      '& fieldset': { borderColor: farbe, borderWidth: breite },
      '&:hover fieldset': { borderColor: farbe },
      '&.Mui-focused fieldset': { borderColor: farbe }
    },
    '& .MuiInputLabel-root': { color: farbe },
    '& .MuiFormHelperText-root': { color: farbe }
  };
}

/**
 * Rahmen-sx für Felder, die KEIN Outlined-TextField sind (RadioGroup, Checkbox-
 * Zeile): Die Antragstellerspalte rendert PEP, Anrede, Gütertrennung als Radios
 * — vorher blieben genau diese Felder ohne Blaumarkierung, obwohl Bibi danach
 * fragte (Martin 14.09.2026).
 */
export function markierungRahmen(eintrag) {
  if (!eintrag) return {};
  const farbe = markierungFarbe(eintrag);

  return {
    border: `${eintrag.art === 'aktiv' ? 3 : 2}px solid ${farbe}`,
    borderRadius: '6px',
    backgroundColor: markierungHintergrund(eintrag),
    px: 1,
    py: 0.5
  };
}

/** Attribut zum Wiederfinden des Feldes im DOM (Chat scrollt dorthin). */
export function feldAttribute(pfad) {
  return { 'data-feldpfad': String(pfad ?? '') };
}

/** Markiertes Feld in den Sichtbereich holen — still, wenn es nicht gerendert ist. */
export function scrolleZuFeld(pfad) {
  if (typeof document === 'undefined' || !pfad) return false;
  const ziel = document.querySelector(`[data-feldpfad="${String(pfad).replace(/"/g, '\\"')}"]`);
  if (!ziel) return false;
  ziel.scrollIntoView?.({ behavior: 'smooth', block: 'center' });

  return true;
}
