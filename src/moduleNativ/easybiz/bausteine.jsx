// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — gemeinsame Oberflächen-Bausteine (MUI).
//
// Entsprechungen zu den CSS-Klassen des HTML-Embeds:
//   .card / .card-hdr / .card-body → <Karte titel= aktion= />
//   .info-row .info-col            → <InfoZeile k= v= />
//   .card-body.ph                  → <Platzhalter />
//   .src-pill / .auto-pill         → <Pille />
//   .chip                          → <Chipchen />
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { FARBE } from './konstanten';

export const KLEIN = { size: 'small', fullWidth: true };

/** Karte mit optionaler Kopfzeile und Aktionsbereich rechts. */
export function Karte({ titel, unterTitel, aktion, kopfSx, sx, bodySx, children }) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, mb: 1.75, overflow: 'hidden', ...sx }}>
      {titel ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 1.25,
            borderBottom: `1px solid ${FARBE.rahmen}`,
            background: FARBE.flaeche,
            flexWrap: 'wrap',
            ...kopfSx
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{titel}</Typography>
            {unterTitel ? (
              <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.2 }}>
                {unterTitel}
              </Typography>
            ) : null}
          </Box>
          <Box sx={{ flex: 1 }} />
          {aktion}
        </Box>
      ) : null}
      <Box sx={{ p: 2, ...bodySx }}>{children}</Box>
    </Paper>
  );
}

/** Beschriftete Wertzeile (zweispaltige Unternehmensdaten). */
export function InfoZeile({ k, v, mono }) {
  return (
    <Box sx={{ py: 0.75, borderBottom: `1px solid ${FARBE.rahmen}` }}>
      <Typography
        sx={{
          fontSize: 12,
          color: 'text.secondary',

          letterSpacing: '.04em'
        }}
      >
        {k}
      </Typography>
      <Typography
        sx={{
          fontSize: 14,
          mt: 0.25,
          fontFamily: mono ? 'inherit' : undefined,
          wordBreak: 'break-word'
        }}
      >
        {v === undefined || v === null || v === '' ? '–' : v}
      </Typography>
    </Box>
  );
}

/** Kleines Großbuchstaben-Label über einer Feldgruppe. */
export function Kleinlabel({ children, sx }) {
  return (
    <Typography
      sx={{
        fontSize: 12.5,
        fontWeight: 800,
        color: 'text.secondary',

        letterSpacing: '.05em',
        mb: 1,
        ...sx
      }}
    >
      {children}
    </Typography>
  );
}

/** Leerer Reiter mit Icon, Titel und Erläuterung. */
export function Platzhalter({ icon, titel, text, kinder }) {
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: 2, p: 4, textAlign: 'center', color: 'text.secondary' }}
    >
      <Typography sx={{ fontSize: 30, mb: 1 }}>{icon}</Typography>
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: 'text.primary' }}>{titel}</Typography>
      <Typography sx={{ fontSize: 14, mt: 0.75 }}>{text}</Typography>
      {kinder ? <Box sx={{ mt: 1.5 }}>{kinder}</Box> : null}
    </Paper>
  );
}

/** Quellen-/Auto-Plakette („✓ Handelsregister"). */
export function Pille({ children, farbe = FARBE.gruenDunkel, hintergrund = '#dcfce7', sx }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: 1,
        py: '2px',
        borderRadius: 5,
        fontSize: 12,
        fontWeight: 700,
        color: farbe,
        background: hintergrund,
        border: `1px solid ${farbe}33`,
        ...sx
      }}
    >
      {children}
    </Box>
  );
}

/** Chip in der Vorgangs-Kopfzeile (Vorgangs-ID, Bonitätsnote). */
export function Chipchen({ children, mono }) {
  return (
    <Box
      component="span"
      sx={{
        px: 1,
        py: '2px',
        border: `1px solid ${FARBE.rahmen}`,
        borderRadius: 5,
        fontSize: 12.5,
        color: 'text.secondary',
        fontFamily: mono ? 'inherit' : undefined
      }}
    >
      {children}
    </Box>
  );
}

/** Ampelpunkt (Sub-Reiter §34i/§34c und Kopfzeilen-Plakette). */
export function AmpelPunkt({ ampel, groesse = 8 }) {
  const farbe =
    ampel === 'g'
      ? FARBE.gruen
      : ampel === 'y'
        ? FARBE.gelb
        : ampel === 'r'
          ? FARBE.rot
          : '#cbd5e1';

  return (
    <Box
      component="span"
      sx={{
        width: groesse,
        height: groesse,
        borderRadius: '50%',
        background: farbe,
        display: 'inline-block',
        flexShrink: 0
      }}
    />
  );
}

/** Hinweiszeile im Ergebnispanel des Lizenz-Checks. */
export function Hinweis({ art, children }) {
  const warn = art === 'w';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        alignItems: 'flex-start',
        p: 1.25,
        mb: 0.75,
        borderRadius: 1,
        fontSize: 13.5,
        lineHeight: 1.55,
        background: warn ? FARBE.gelbHell : FARBE.tealHell,
        border: `1px solid ${warn ? '#fde68a' : '#b6dcef'}`,
        color: warn ? 'var(--ef-ton-text-gelb)' : FARBE.dunkel
      }}
    >
      <Box component="span">{warn ? '⚠️' : 'ℹ️'}</Box>
      <Box component="span">{children}</Box>
    </Box>
  );
}
