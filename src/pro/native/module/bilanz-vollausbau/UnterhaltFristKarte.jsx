// ─────────────────────────────────────────────────────────────────────────────
// Reguläre Unterhaltsfrist — abgeleitete Anzeige unter einer Position der
// „Unterhaltsverpflichtungen" (Martin 30.09.2026: „beim Unterhalt immer die
// reguläre Frist berechnen für den Unterhalt, ist für die
// Lebensphasenplanung wichtig").
//
// NUR ANZEIGE: Die Karte schreibt nichts. Ein erfasstes „Befristet bis" hat
// Vorrang; ist es leer, zeigt sie die berechnete Frist als abgeleiteten Wert.
// Rechnung: unterhaltFrist.js (rein, getestet in unterhaltFristAssertions).
// Bauform wie KlappAbschnitt (moduleNativ/easymod/AkteBausteine.jsx):
// Kopfzeile im EasyFin-Primärblau, Chevron links, Chip rechts, darunter der
// umrandete Inhalt. Erklärtexte in 14 px.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Collapse, Paper, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE } from './bilanzKonstanten';
import { deDatum, unterhaltFrist } from './unterhaltFrist';

const CHIP_TEXT = { manuell: 'erfasst', berechnet: 'berechnet', offen: 'offen' };

export default function UnterhaltFristKarte({ eintrag, kinder }) {
  const [offen, setOffen] = React.useState(true);
  const frist = React.useMemo(() => unterhaltFrist(eintrag, { kinder }), [eintrag, kinder]);

  return (
    <Box mt={-1.5} data-unterhalt-frist={frist.quelle}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        color="#fff"
        px={1.25}
        py={0.75}
        onClick={() => setOffen((o) => !o)}
        sx={{
          backgroundColor: FARBE.primaer,
          borderRadius: offen ? '4px 4px 0 0' : '4px',
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
        <Icon icon="tabler:calendar-time" width={17} />
        <Typography color="inherit" fontWeight={600} fontSize={14} flex={1}>
          {frist.titel}
        </Typography>
        <Chip
          size="small"
          label={CHIP_TEXT[frist.quelle]}
          sx={{ height: 24, fontSize: 13.5, bgcolor: 'rgba(255,255,255,.22)', color: '#fff' }}
        />
      </Stack>
      <Collapse in={offen}>
        <Paper variant="outlined" sx={{ p: 1.5, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
          <Typography fontSize={14} fontWeight={600} color="var(--ef-text, #1F2937)">
            {frist.kurz}
          </Typography>
          {frist.geburtsdatum ? (
            <Typography fontSize={14} color="text.secondary" mt={0.5}>
              Geburtsdatum des Kindes {deDatum(frist.geburtsdatum)} — Quelle:{' '}
              {frist.geburtsdatumQuelle}
            </Typography>
          ) : null}
          {frist.hinweis ? (
            <Stack direction="row" gap={0.75} alignItems="flex-start" mt={0.75}>
              <Icon
                icon="tabler:alert-circle"
                width={16}
                color={frist.abgelaufen ? 'var(--ef-ton-text-rot)' : FARBE.primaer}
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <Typography
                fontSize={14}
                color={frist.abgelaufen ? 'var(--ef-ton-text-rot)' : 'var(--ef-text, #1F2937)'}
              >
                {frist.hinweis}
              </Typography>
            </Stack>
          ) : null}
          <Typography fontSize={14} color="text.secondary" mt={0.75}>
            {frist.erklaerung}
          </Typography>
        </Paper>
      </Collapse>
    </Box>
  );
}
