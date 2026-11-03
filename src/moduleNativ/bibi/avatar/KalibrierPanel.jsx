// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Kalibrier-Overlay der Bühne.
//
// Port des KalibrierPanel aus easyhypo/components/BibiAvatar.jsx: zehn Regler in
// fester Reihenfolge, alle Werte in Pixeln des Quellbilds (1145 × 1216).
// Geometrie (oben rechts, 230 px breit, weiße Karte) wie im Original; die
// Regler sind auf MUI-Slider umgestellt (Suite-Bauregel: MUI statt nackter
// <input type="range">).
//
// ⚑ Kein localStorage (Suite-Bauregel): der Bereich hält die Kalibrierung im
//   React-State. Ein Reload setzt sie auf DEFAULT_CAL zurück — offener Punkt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';

// LABELS_STATISCH statt der namensabhängigen baueLabels(): die beiden hier
// benutzten Beschriftungen tragen keinen Biber-Namen, also braucht das Panel
// auch keinen durchgereichten Namen.
import { KALIBRIER_GRENZEN, KALIBRIER_LABELS, LABELS_STATISCH } from './konstanten';

/**
 * Baut die Reglerliste: [label, wert, min, max, (v) => neueKalibrierung].
 * Reihenfolge ist bindend und entspricht KALIBRIER_LABELS/KALIBRIER_GRENZEN.
 */
function reglerListe(cal) {
  const setzer = [
    (v) => ({ ...cal, head: { ...cal.head, cx: v } }),
    (v) => ({ ...cal, head: { ...cal.head, cy: v } }),
    (v) => ({ ...cal, head: { ...cal.head, rx: v } }),
    (v) => ({ ...cal, head: { ...cal.head, ry: v } }),
    (v) => ({ ...cal, jawY: v }),
    (v) => ({ ...cal, mundBreite: v }),
    (v) => ({ ...cal, eyes: [{ ...cal.eyes[0], x: v }, cal.eyes[1]] }),
    (v) => ({ ...cal, eyes: [{ ...cal.eyes[0], y: v }, cal.eyes[1]] }),
    (v) => ({ ...cal, eyes: [cal.eyes[0], { ...cal.eyes[1], x: v }] }),
    (v) => ({ ...cal, eyes: [cal.eyes[0], { ...cal.eyes[1], y: v }] })
  ];
  const werte = [
    cal.head.cx,
    cal.head.cy,
    cal.head.rx,
    cal.head.ry,
    cal.jawY,
    cal.mundBreite,
    cal.eyes[0].x,
    cal.eyes[0].y,
    cal.eyes[1].x,
    cal.eyes[1].y
  ];

  return KALIBRIER_LABELS.map((label, i) => ({
    label,
    wert: werte[i],
    min: KALIBRIER_GRENZEN[i][0],
    max: KALIBRIER_GRENZEN[i][1],
    next: setzer[i]
  }));
}

export default function KalibrierPanel({ cal, onChange, onReset }) {
  const regler = reglerListe(cal);

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 8,
        right: 8,
        width: 230,
        p: 1.25,
        borderRadius: '10px',
        background: 'rgba(255,255,255,.94)',
        boxShadow: '0 2px 12px rgba(0,0,0,.18)',
        color: '#20221f',
        font: '12px system-ui, sans-serif'
      }}
    >
      <Typography
        component="strong"
        sx={{ display: 'block', mb: 0.75, fontWeight: 700, fontSize: 13.5 }}
      >
        {LABELS_STATISCH.kalibrierUeberschrift}
      </Typography>

      {regler.map(({ label, wert, min, max, next }) => (
        <Box key={label} sx={{ mb: 0.25 }}>
          <Typography component="label" sx={{ display: 'block', fontSize: 13.5 }}>
            {label}: {wert}
          </Typography>
          <Slider
            size="small"
            min={min}
            max={max}
            value={wert}
            aria-label={label}
            onChange={(_e, v) => onChange(next(Number(Array.isArray(v) ? v[0] : v)))}
            sx={{ py: 0.5, mt: -0.5 }}
          />
        </Box>
      ))}

      <Button
        type="button"
        size="small"
        variant="outlined"
        fullWidth
        onClick={onReset}
        sx={{ mt: 0.75 }}
      >
        {LABELS_STATISCH.kalibrierZuruecksetzen}
      </Button>
    </Box>
  );
}
