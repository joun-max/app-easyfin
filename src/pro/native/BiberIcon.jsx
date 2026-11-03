// ─────────────────────────────────────────────────────────────────────────────
// <BiberIcon zeichen="💼" groesse={18}/> — rendert das Biber-Piktogramm zum
// Emoji aus biberIcons.js. Fällt auf das Emoji selbst zurück, wenn kein
// Mapping existiert ODER die PNG-Datei (noch) fehlt (onError). Dadurch sind
// Teilausbauten gefahrlos: nicht generierte Motive sehen aus wie bisher.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { biberIconPfad } from './biberIcons';

export default function BiberIcon({ zeichen, groesse = 18, alt, style, ...rest }) {
  const [fehlgeschlagen, setFehlgeschlagen] = useState(false);
  const pfad = biberIconPfad(zeichen);

  if (!pfad || fehlgeschlagen) {
    return (
      <span style={{ fontSize: groesse, lineHeight: 1, ...style }} {...rest}>
        {zeichen}
      </span>
    );
  }

  return (
    <img
      src={pfad}
      width={groesse}
      height={groesse}
      alt={alt ?? zeichen}
      onError={() => setFehlgeschlagen(true)}
      style={{ display: 'inline-block', verticalAlign: '-0.125em', ...style }}
      {...rest}
    />
  );
}
