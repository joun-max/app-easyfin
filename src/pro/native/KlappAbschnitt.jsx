// ─────────────────────────────────────────────────────────────────────────────
// Auf-/zuklappbares Hauptmodul der Pro-Akte (blauer Modulkopf, Pfeil LINKS wie
// in der Klassik-Ansicht — Martin 03.08.). Ausgelagert aus ProAkteNativ.jsx
// (18.08.2026), damit auch die Zusatzhaushalte (ZusatzHaushalte.jsx) dieselbe
// Modulansicht rendern können, ohne einen Import-Kreis ProAkteNativ ↔
// HaushalteBeteiligte zu erzeugen.
// Collapse OHNE unmountOnExit: Formularzustände (z. B. Kinder) bleiben erhalten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Collapse, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

export default function KlappAbschnitt({ icon, titel, offen, onToggle, children }) {
  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        gap={2}
        borderRadius={0.5}
        color="#fff"
        p={2}
        mt={3}
        mb={2}
        onClick={onToggle}
        sx={{ backgroundColor: 'primary.main', cursor: 'pointer', userSelect: 'none' }}
      >
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={18} />
        <Icon icon={icon} width={20} />
        <Typography color="inherit" fontWeight={600} flex={1}>
          {titel}
        </Typography>
      </Stack>
      <Collapse in={offen}>{children}</Collapse>
    </>
  );
}
