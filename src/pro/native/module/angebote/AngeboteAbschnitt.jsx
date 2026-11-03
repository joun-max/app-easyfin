// ─────────────────────────────────────────────────────────────────────────────
// Angebote-Abschnitt am Ende der Fallseite (Klassisch UND Pro, jeder Reiter).
//
// Martin 01.10.2026: „die grafische anpassung an das easyfin design für die
// angebote ist noch nicht vorgenommen, außerdem müssen die angebote in allen
// reitern unten immer rechenbar und anzeigbar sein".
//
// Bauform wie Erfassung/KlappAbschnitt (docs/specs/easyfin-design-durchgang.md):
// Primärblau-Kopf, weiße Schrift 15 px, Chevron + Icon links, Rumpf als Paper
// outlined. Ersetzt die frühere Inline-Box mit „×" (31.07.2026) und den
// Aktualisieren-Sprungknopf unter den Formularen.
//
// Zustand: Der Inhalt (ApplicationOffers samt Pools, Abruf, Filtern) wird beim
// ersten Aufklappen montiert und danach NIE abgebaut — Zuklappen blendet nur
// aus (abschnittMontage). Die Fallseite rendert den Abschnitt mit festem
// Schlüssel außerhalb der Reiter, damit Reiter- und Ansichtswechsel ihn nicht
// neu aufbauen.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useRef } from 'react';
import { Box, Chip, Collapse, Paper, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import { FARBE } from '@/pro/nativ/module/bilanz-vollausbau/bilanzKonstanten';
import { abschnittMontage } from './angeboteAbschnittLogik';

/**
 * @param {{
 *   offen: boolean,
 *   onUmschalten: () => void,
 *   gespeichert?: number,   Anzahl gespeicherter Angebote (Kopf-Chip)
 *   children: React.ReactNode
 * }} props
 */
export default function AngeboteAbschnitt({ offen, onUmschalten, gespeichert = 0, children }) {
  const jeGeoeffnet = useRef(false);
  if (offen) jeGeoeffnet.current = true;
  const { montiert } = abschnittMontage({ offen, jeGeoeffnet: jeGeoeffnet.current });

  return (
    <Box id="angebote-inline" mt={3} mb={2} sx={{ scrollMarginTop: '16px' }}>
      <Stack
        component="button"
        type="button"
        direction="row"
        alignItems="center"
        gap={1.5}
        onClick={onUmschalten}
        aria-expanded={offen ? 'true' : 'false'}
        aria-controls="angebote-inhalt"
        sx={{
          width: '100%',
          px: 2.5,
          py: 1.5,
          border: 0,
          borderRadius: offen ? '6px 6px 0 0' : '6px',
          bgcolor: FARBE.primaer,
          color: '#fff',
          fontFamily: 'inherit',
          textAlign: 'left',
          cursor: 'pointer',
          userSelect: 'none',
          boxShadow: '0 2px 6px rgba(47, 43, 61, 0.10)',
          '&:hover': { bgcolor: FARBE.primaerDunkel },
          '&:focus-visible': { outline: `2px solid ${FARBE.primaerDunkel}`, outlineOffset: 2 }
        }}
      >
        <Icon
          icon="tabler:chevron-right"
          width={18}
          style={{ flexShrink: 0, transition: 'transform .15s', transform: offen ? 'rotate(90deg)' : 'none' }}
        />
        <Icon icon="tabler:report-money" width={20} style={{ flexShrink: 0 }} />
        <Typography component="span" color="inherit" fontSize={15} fontWeight={600} flex={1}>
          Angebote
        </Typography>
        {gespeichert > 0 ? (
          <Chip
            component="span"
            size="small"
            label={`${gespeichert} gespeichert`}
            sx={{ height: 24, fontSize: 13, bgcolor: 'rgba(255,255,255,.22)', color: '#fff' }}
          />
        ) : null}
        <Typography component="span" color="inherit" fontSize={14} sx={{ opacity: 0.9 }}>
          {offen ? 'Zuklappen' : 'Aufklappen'}
        </Typography>
      </Stack>
      {/* Collapse ohne unmountOnExit: einmal montiert, bleibt der Inhalt samt
          Zustand erhalten — Zuklappen blendet nur aus. */}
      <Collapse in={offen}>
        <Paper
          id="angebote-inhalt"
          variant="outlined"
          sx={{ p: 2, borderTop: 'none', borderRadius: '0 0 6px 6px' }}
        >
          {montiert ? children : null}
        </Paper>
      </Collapse>
    </Box>
  );
}
