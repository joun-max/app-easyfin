// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — wiederkehrende Darstellungsbausteine.
//
// Nativer Ersatz für die Helfer des Originals (bibi-modul.html): SBox, Pill,
// InfoGrid, _chip, _fmt. Umgesetzt mit MUI statt Inline-Styles; die Labels und
// die Struktur bleiben unverändert.
//
// Muster: src/pro/nativ/FeldKatalog.jsx (datengetriebene Feldliste) und
// src/pro/nativ/PositionsListe.jsx (Kopfzeile + Aktion rechts).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { FARBEN, anzeige } from './konstanten';
import { TEXTE } from './texte';

/**
 * Abschnittskarte mit farbiger Kopfzeile — Ersatz für SBox().
 * `farbe` ist die Akzentfarbe der Überschrift (Blockfarben des Originals).
 */
export function Abschnitt({ titel, farbe = FARBEN.primaer, hintergrund, rahmen, children, sx }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.75,
        mb: 1.5,
        borderColor: rahmen || FARBEN.rahmen,
        bgcolor: hintergrund || 'var(--ef-karte)',
        ...sx
      }}
    >
      {titel ? (
        <Typography sx={{ fontSize: '.78rem', fontWeight: 700, color: farbe, mb: 1.25 }}>
          {titel}
        </Typography>
      ) : null}
      {children}
    </Paper>
  );
}

/** Farbige Statuspille — Ersatz für Pill(). */
export function Pille({ label, bg, fg, sx }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 20,
        fontSize: '.66rem',
        fontWeight: 600,
        bgcolor: bg || '#eef2f7',
        color: fg || '#475569',
        '& .MuiChip-label': { px: 1 },
        ...sx
      }}
    />
  );
}

/** Einzelner Merkmalschip — Ersatz für _chip(). */
export function Merkmal({ label, bg, fg }) {
  return <Pille label={label} bg={bg} fg={fg} />;
}

/**
 * Zweispaltiges Label/Wert-Raster — Ersatz für InfoGrid().
 * Leere Werte werden ausgeblendet; sind ALLE leer, erscheint der
 * Original-Hinweis „Keine Angaben hinterlegt — über ‚Bearbeiten' ergänzen."
 */
export function InfoRaster({ eintraege, spalten = 2 }) {
  const zeilen = (eintraege || []).filter((e) => e && anzeige(e.wert).trim() !== '');

  if (!zeilen.length) {
    return (
      <Typography sx={{ fontSize: '.72rem', color: FARBEN.textSehrLeise, fontStyle: 'italic' }}>
        {TEXTE.infoLeer}
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: `repeat(${Math.min(spalten, 2)},1fr)`,
          md: `repeat(${spalten},1fr)`
        },
        columnGap: 2.25,
        rowGap: 1.15
      }}
    >
      {zeilen.map((e, i) => (
        <Box key={`${e.label}-${i}`} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '.6rem',

              letterSpacing: '.04em',
              color: FARBEN.textSehrLeise,
              fontWeight: 700
            }}
          >
            {e.label}
          </Typography>
          <Typography sx={{ fontSize: '.76rem', color: 'var(--ef-tinte)', wordBreak: 'break-word' }}>
            {anzeige(e.wert)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

/** Kopfzeile eines Reiters: Text links, Aktion rechts. */
export function ReiterKopf({ text, children }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} mb={1.5} flexWrap="wrap" useFlexGap>
      <Typography sx={{ fontSize: '.75rem', color: FARBEN.textLeise }}>{text}</Typography>
      <Box sx={{ ml: 'auto' }}>{children}</Box>
    </Stack>
  );
}

/** Zentrierter Leerzustand mit Symbol, Titel, Erklärtext und optionaler Aktion. */
export function Leerzustand({ symbol, titel, text, children }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 2.5, color: FARBEN.textSehrLeise }}>
      {symbol ? <Box sx={{ fontSize: '2.5rem', mb: 1 }}>{symbol}</Box> : null}
      {titel ? (
        <Typography sx={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--ef-text-leise)', mb: 0.5 }}>
          {titel}
        </Typography>
      ) : null}
      {text ? <Typography sx={{ fontSize: '.72rem', mb: 1.75 }}>{text}</Typography> : null}
      {children}
    </Box>
  );
}

/** Kennzahlkachel der Übersicht (Label · Wert · Unterzeile). */
export function Kachel({ label, wert, unterzeile, farbe }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderColor: FARBEN.rahmen }}>
      <Typography
        sx={{
          fontSize: '.6rem',
          color: FARBEN.textSehrLeise,

          letterSpacing: '.4px',
          fontWeight: 700,
          mb: 0.5
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.2 }}>
        {wert === '' || wert === undefined || wert === null ? '—' : wert}
      </Typography>
      <Typography sx={{ fontSize: '.66rem', color: farbe || FARBEN.textLeise, mt: 0.25 }}>
        {unterzeile}
      </Typography>
    </Paper>
  );
}
