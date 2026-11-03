// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — gemeinsame Kleinbausteine der fünf Ansichten.
//
// Entspricht den Helfern des Originals (Pill, bibi-card, Kennzahlkarte,
// SBox/InfoGrid), hier auf MUI umgesetzt. Bewusst schlank gehalten: die
// Bibi-Optik lebt von wenigen, wiederkehrenden Formen — Karte, Pille,
// Kennzahlkachel, farbige Hinweisbox.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Paper, Typography } from '@mui/material';

import { anzeigeWert } from './konfiguration';

/** Karte im Bibi-Look (Original: .bibi-card). */
export function Karte({ children, sx, ...rest }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: '0.5px solid #e1e5ea',
        borderRadius: '10px',
        background: 'var(--ef-karte)',
        ...sx
      }}
      {...rest}
    >
      {children}
    </Paper>
  );
}

/** Kleine, farbige Pille (Original: Pill). */
export function Pille({ label, bg, fg, titel }) {
  return (
    <Box
      component="span"
      title={titel}
      sx={{
        display: 'inline-block',
        padding: '3px 9px',
        borderRadius: '20px',
        fontSize: '10.5px',
        fontWeight: 600,
        background: bg || '#eef2f7',
        color: fg || '#475569',
        whiteSpace: 'nowrap'
      }}
    >
      {label}
    </Box>
  );
}

/** Filter-/Auswahlpille mit Aktiv-Zustand (Original: .bibi-pill als <button>). */
export function FilterPille({ label, aktiv, onClick, bg, fg }) {
  const hintergrund = aktiv ? fg || '#1a2332' : bg || '#fff';
  const schrift = aktiv ? '#fff' : fg || '#5a6a7a';

  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        padding: '4px 11px',
        borderRadius: '20px',
        fontSize: '11.5px',
        fontWeight: 600,
        border: `0.5px solid ${aktiv ? fg || '#1a2332' : '#e1e5ea'}`,
        background: hintergrund,
        color: schrift,
        lineHeight: 1.6
      }}
    >
      {label}
    </Box>
  );
}

/** Kennzahlkachel im Kopfbereich (Label oben klein, Wert groß). */
export function KennzahlKarte({ label, wert, ton }) {
  return (
    <Karte sx={{ padding: '13px' }}>
      <Typography
        sx={{
          fontSize: '10px',
          color: '#9aa3b0',

          letterSpacing: '0.4px',
          fontWeight: 600,
          marginBottom: '5px'
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: '19px', fontWeight: 600, color: ton || '#1a2332' }}>
        {wert}
      </Typography>
    </Karte>
  );
}

/** Farbige Hinweisbox mit Kopfzeile (Original: SBox). */
export function HinweisBox({ titel, bg, border, fg, children, sx }) {
  return (
    <Box
      sx={{
        background: bg,
        border: `0.5px solid ${border}`,
        borderRadius: '7px',
        padding: '10px 12px',
        ...sx
      }}
    >
      {titel ? (
        <Typography
          sx={{
            fontSize: '10.5px',
            fontWeight: 700,
            color: fg,

            letterSpacing: '0.4px',
            marginBottom: '4px'
          }}
        >
          {titel}
        </Typography>
      ) : null}
      {children}
    </Box>
  );
}

/**
 * Zweispaltiges Label/Wert-Raster (Original: InfoGrid). Leere Werte fallen
 * heraus; bleibt nichts übrig, erscheint der Kursivhinweis des Originals.
 */
export function InfoRaster({ eintraege, spalten = 2 }) {
  const zeilen = (eintraege ?? []).filter((e) => e && anzeigeWert(e.val).trim() !== '');
  if (!zeilen.length) {
    return (
      <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0', fontStyle: 'italic' }}>
        Keine Angaben hinterlegt — über „Bearbeiten" ergänzen.
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: `repeat(${spalten}, 1fr)` },
        gap: '9px 18px'
      }}
    >
      {zeilen.map((e, i) => (
        <Box key={i} sx={{ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '9.5px',

              letterSpacing: '.04em',
              color: '#9aa3b0',
              fontWeight: 700
            }}
          >
            {e.label}
          </Typography>
          <Typography sx={{ fontSize: '12px', color: 'var(--ef-tinte)', wordBreak: 'break-word' }}>
            {anzeigeWert(e.val)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

/** Seitenrahmen der Vollbild-Reiter (Regulierung, Spezialfinanzierungen). */
export function SeitenRahmen({ children }) {
  return (
    <Box
      sx={{
        flex: 1,
        background: 'var(--ef-flaeche)',
        padding: { xs: '14px', sm: '22px' },
        overflowY: 'auto'
      }}
    >
      <Box sx={{ maxWidth: 980, margin: '0 auto' }}>{children}</Box>
    </Box>
  );
}

/** Rahmen der Bank-Detail-Reiter (schmalerer Innenabstand, kein Grauhintergrund). */
export function TabRahmen({ children }) {
  return (
    <Box sx={{ padding: { xs: '14px', sm: '18px 22px' }, overflowY: 'auto', flex: 1 }}>
      {children}
    </Box>
  );
}

/** Leerzustand als zentrierte Karte. */
export function LeerHinweis({ children }) {
  return (
    <Karte sx={{ padding: '30px', textAlign: 'center', color: '#9aa3b0', fontSize: '12.5px' }}>
      {children}
    </Karte>
  );
}
