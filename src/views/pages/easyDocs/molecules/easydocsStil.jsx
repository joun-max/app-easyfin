import { Icon } from '@iconify/react';
import { Chip, Stack, Typography } from '@mui/material';
import React from 'react';

/* ── EasyDocs im EasyFin-Design (docs/specs/easyfin-design-durchgang.md) ────
   Martin 01.10.2026: „überarbeite nochmal die grafik und an easyfin anpassen".
   Gemeinsame Bausteine der Spalten „Benötigte Unterlagen" und „Checkliste":
   Aufklapper mit Primärblau-Kopf wie KlappAbschnitt (easymod), Status als
   dezente Ton-Chips statt Knallfarben, Schriftstufen 12 / 13,5 / 15 px. */

export const BLAU = '#0177b3';

export const chipStil = {
  height: 24,
  fontSize: 12,
  borderRadius: '4px',
  '& .MuiChip-label': { px: '7px' },
  '& .MuiChip-icon': { ml: '6px', mr: '-2px', color: 'inherit' }
};

export const TON = {
  neutral: { bgcolor: 'var(--ef-flaeche-stark)', color: 'var(--ef-text-leise)' },
  blau: { bgcolor: 'var(--ef-ton-blau)', color: 'var(--ef-marke)' },
  amber: { bgcolor: 'var(--ef-ton-orange)', color: 'var(--ef-ton-text-orange)' },
  rahmen: {
    bgcolor: 'transparent',
    color: 'var(--ef-text-leise)',
    border: '1px solid var(--ef-rahmen-stark)'
  }
};

export function StatusChip({ ton = 'neutral', icon, label }) {
  return (
    <Chip
      size="small"
      label={label}
      icon={icon ? <Icon icon={icon} width={13} /> : undefined}
      sx={{ ...chipStil, ...TON[ton] }}
    />
  );
}

/** Aufklapper-Kopf im EasyFin-Stil (wie KlappAbschnitt in easymod). */
export function SektionKopf({ titel, zaehler, offen, onToggle }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      onClick={onToggle}
      sx={{
        bgcolor: BLAU,
        color: '#fff',
        borderRadius: offen ? '4px 4px 0 0' : '4px',
        px: '10px',
        py: '7px',
        cursor: 'pointer',
        userSelect: 'none'
      }}
    >
      <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
      <Typography sx={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: 'inherit' }}>
        {titel}
      </Typography>
      <Chip
        size="small"
        label={zaehler}
        sx={{
          height: 22,
          fontSize: 12,
          fontWeight: 600,
          bgcolor: 'rgba(255,255,255,.22)',
          color: '#fff',
          fontVariantNumeric: 'tabular-nums'
        }}
      />
    </Stack>
  );
}

/** Rumpf unter einem SektionKopf: getönte Fläche, Karten mit Abstand. */
export const sektionRumpf = {
  p: 1,
  bgcolor: 'var(--ef-flaeche)',
  border: '1px solid var(--ef-rahmen)',
  borderTop: 'none',
  borderRadius: '0 0 4px 4px'
};

/** Positionskarte; erledigt = zarte Markenblau-Tönung. */
export const positionsKarte = (erledigt) => ({
  p: '9px 10px',
  bgcolor: erledigt ? 'var(--ef-marke-ton)' : 'var(--ef-karte)',
  border: '1px solid',
  borderColor: erledigt ? 'var(--ef-marke-rand)' : 'var(--ef-rahmen)',
  borderRadius: '6px',
  transition: 'background .15s, border-color .15s'
});

export const kaestchenStil = {
  padding: 0,
  color: 'var(--ef-rahmen-stark)',
  '&.Mui-checked': { color: BLAU },
  '&.Mui-checked.Mui-disabled': { color: BLAU, opacity: 0.6 }
};

export const positionsText = (erledigt) => ({
  fontSize: 13.5,
  lineHeight: 1.4,
  color: erledigt ? 'var(--ef-text-leise)' : 'var(--ef-tinte)',
  hyphens: 'auto',
  overflowWrap: 'anywhere',
  '& a': { color: 'var(--ef-marke)', textDecoration: 'none' },
  '& a:hover': { textDecoration: 'underline' }
});
