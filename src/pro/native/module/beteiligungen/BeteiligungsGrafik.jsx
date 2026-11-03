// ─────────────────────────────────────────────────────────────────────────────
// Beteiligungsgrafik der Pro-Akte (Martin 30.09.2026: „wir brauchen eine
// Beteiligungsgrafik in der proakte wenn Firmen im Spiel sind").
//
// Zeichnung: beteiligungsGrafikSvg.js (dieselbe wie im Selbstauskunft-Druck).
// Struktur: beteiligungsStruktur.js. Hier nur Rahmen, Kennzahlen und Hinweise.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo } from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { beteiligungsStruktur } from './beteiligungsStruktur';
import { beteiligungsGrafikSvg, euro } from './beteiligungsGrafikSvg';

const P = 'proAnalyse';

export default function BeteiligungsGrafik({ daten, inhaber }) {
  const beteiligungen = daten?.[P]?.beteiligungen;
  const verbindlichkeiten = daten?.[P]?.verbindlichkeiten;
  const struktur = useMemo(
    () => beteiligungsStruktur(beteiligungen, { inhaber, verbindlichkeiten }),
    [beteiligungen, verbindlichkeiten, inhaber]
  );
  const { svg } = useMemo(() => beteiligungsGrafikSvg(struktur), [struktur]);

  const firmen = struktur.knoten.filter((k) => k.typ === 'firma');
  if (!firmen.length) return null;
  const direkt = firmen.filter((k) => !k.mittelbar);
  const summeDirekt = direkt.reduce((s, k) => s + (k.anteilswert ?? 0), 0);
  const buergschaft = firmen.reduce((s, k) => s + (k.buergschaft?.summe ?? 0), 0);
  const offen = firmen.filter((k) => k.status === 'anteilOffen').length;

  return (
    <Box>
      <Stack direction="row" gap={1} flexWrap="wrap" mb={1.5}>
        <Chip size="small" label={`${firmen.length} Firmen · ${direkt.length} direkt`} />
        <Chip size="small" label={`Anteilswerte (Bilanz) ${euro(summeDirekt)}`} />
        {buergschaft ? (
          <Chip
            size="small"
            label={`Bürgschaften für Firmen ${euro(buergschaft)}`}
            sx={{ bgcolor: 'var(--ef-ton-rot)', color: 'var(--ef-ton-text-rot)', fontWeight: 600 }}
          />
        ) : null}
        {offen ? (
          <Chip
            size="small"
            label={`${offen} Anteil${offen === 1 ? '' : 'e'} nicht belegt`}
            sx={{
              bgcolor: 'var(--ef-ton-gelb)',
              color: 'var(--ef-ton-text-gelb)',
              fontWeight: 600
            }}
          />
        ) : null}
      </Stack>
      <Box
        sx={{
          overflowX: 'auto',
          bgcolor: '#ffffff',
          border: '1px solid var(--ef-rand, #e5e7eb)',
          borderRadius: 1,
          p: 1
        }}
        // Reiner, lokal erzeugter SVG-Text (alle Texte escaped).
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {struktur.warnungen.length ? (
        <Typography fontSize={13.5} color="var(--ef-ton-text-gelb)" mt={1}>
          {struktur.warnungen.join(' · ')}
        </Typography>
      ) : null}
      <Typography fontSize={12.5} color="text.secondary" mt={1}>
        Struktur aus den Firmenbeteiligungen der Vermögensbilanz: „Gehalten über“ bestimmt die
        Mutterfirma, „Anteil (%)“ den Anteil des Halters. Bürgschaften werden über den
        Hauptschuldner bzw. den Firmennamen zugeordnet.
      </Typography>
    </Box>
  );
}
