// ─────────────────────────────────────────────────────────────────────────────
// Pfad-Werkzeuge für den katalog-getriebenen Feldbaukasten (Phase 0 der
// Nativ-Migration). Pfade sind Punkt-Notation mit numerischen Segmenten für
// Arrays, z. B. 'households.0.applicants.firstApplicant.personData.dob'.
// '@type'-Segmente (EP2-Struktur) funktionieren als normale Schlüssel.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Feld-Optik als Konvention (Martin 11.08.2026: „eingabe felder heller weiß,
 * reine informationsfelder oder selbst kalkulierte Felder eher gräulich").
 *
 * Ein Blick soll genügen, um zu erkennen, wo man etwas eintragen KANN und wo
 * die Akte nur zeigt, was sie selbst gerechnet oder übernommen hat. Die Farbe
 * hängt deshalb NICHT am Füllstand, sondern an der Bearbeitbarkeit:
 * weiß = Eingabe, grau = abgeleitet, gerechnet oder nur lesbar.
 *
 * @param {boolean} nurLesen  true = Informations-/Rechenfeld
 * @returns {object} sx-Fragment für MUI-Eingaben
 */
export function feldStil(nurLesen) {
  // Modusfähig über die --ef-Tokens (globalStyles.js): hell bleibt die
  // 11.08.-Konvention (weiß/gräulich) unverändert; dunkel wird „Eingabe" zur
  // eingelassenen Fläche und „lesend" hebt sich heller davon ab.
  return {
    '& .MuiOutlinedInput-root': {
      backgroundColor: nurLesen ? 'var(--ef-flaeche-stark)' : 'var(--ef-feld)'
    }
  };
}

export function liesPfad(objekt, pfad) {
  if (!objekt || !pfad) return undefined;
  return pfad.split('.').reduce((akt, teil) => (akt == null ? undefined : akt[teil]), objekt);
}

// Immutables Schreiben: legt fehlende Zwischenobjekte/-arrays an, ohne die
// übrigen Zweige zu verändern (React-State-tauglich).
export function schreibePfad(objekt, pfad, wert) {
  const teile = pfad.split('.');

  const setze = (akt, tiefe) => {
    const schluessel = teile[tiefe];
    if (tiefe === teile.length - 1) {
      if (Array.isArray(akt)) {
        const kopie = [...akt];
        kopie[Number(schluessel)] = wert;
        return kopie;
      }
      return { ...(akt ?? {}), [schluessel]: wert };
    }
    const naechstesIstIndex = /^\d+$/.test(teile[tiefe + 1] ?? '');
    const kind = akt == null ? undefined : akt[schluessel];
    const neuesKind = setze(kind ?? (naechstesIstIndex ? [] : {}), tiefe + 1);
    if (Array.isArray(akt)) {
      const kopie = [...akt];
      kopie[Number(schluessel)] = neuesKind;
      return kopie;
    }
    return { ...(akt ?? {}), [schluessel]: neuesKind };
  };

  return setze(objekt ?? {}, 0);
}

export function istGefuellt(wert) {
  return wert !== undefined && wert !== null && String(wert).trim() !== '';
}
