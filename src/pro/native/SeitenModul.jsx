// ─────────────────────────────────────────────────────────────────────────────
// SeitenModul — einklappbare Karte der rechten Spalte (SeitenPanel).
// Martin 02.10.2026: „alle seitenmodule sollten einklappbar sein". Der Kopf
// (Titel + Kennzahl rechts) bleibt sichtbar, der Inhalt klappt weg. Der
// Zustand gilt je Modul und Browser (localStorage) — fallübergreifend, damit
// ein weggeklapptes Modul beim nächsten Fall nicht wieder aufspringt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Collapse, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

const SPEICHER_PRAEFIX = 'ef.seitenpanel.zu.';

/** Auf-/Zu-Zustand eines Seitenmoduls, im Browser gemerkt. */
export function useEinklappen(id) {
  const [zu, setZu] = React.useState(false);

  // Erst nach dem Mount lesen — sonst Hydration-Abweichung (SSR rendert offen).
  React.useEffect(() => {
    try {
      setZu(window.localStorage.getItem(SPEICHER_PRAEFIX + id) === '1');
    } catch {
      // Ohne Speicher bleibt das Modul offen.
    }
  }, [id]);

  const umschalten = React.useCallback(() => {
    setZu((bisher) => {
      const neu = !bisher;
      try {
        window.localStorage.setItem(SPEICHER_PRAEFIX + id, neu ? '1' : '0');
      } catch {
        // Zustand gilt dann nur bis zum Neuladen.
      }

      return neu;
    });
  }, [id]);

  return { zu, umschalten };
}

/** Klickbarer Modulkopf: Titel links, Kennzahl + Pfeil rechts. */
export function KlappKopf({ titel, rechts, zu, umschalten, fontSize = 14, mb = 1.25 }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap={1}
      mb={zu ? 0 : mb}
      role="button"
      tabIndex={0}
      aria-expanded={!zu}
      onClick={umschalten}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          umschalten();
        }
      }}
      sx={{ cursor: 'pointer', userSelect: 'none', transition: 'margin .2s' }}
      title={zu ? 'Aufklappen' : 'Einklappen'}>
      <Typography fontSize={fontSize} fontWeight={700} sx={{ minWidth: 0 }} noWrap>
        {titel}
      </Typography>
      <Stack direction="row" alignItems="center" gap={0.5} flexShrink={0}>
        {rechts}
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            color: 'text.secondary',
            transition: 'transform .2s',
            transform: zu ? 'rotate(-90deg)' : 'none'
          }}>
          <Icon icon="tabler:chevron-down" width={16} />
        </Box>
      </Stack>
    </Stack>
  );
}

/** Komplette einklappbare Karte für die rechte Spalte. */
export default function SeitenModul({ id, titel, rechts, children }) {
  const { zu, umschalten } = useEinklappen(id);

  return (
    <Box bgcolor="var(--ef-karte)" border={1} borderColor="divider" borderRadius={1} p={2} mb={2}>
      <KlappKopf titel={titel} rechts={rechts} zu={zu} umschalten={umschalten} />
      <Collapse in={!zu} unmountOnExit={false}>
        {children}
      </Collapse>
    </Box>
  );
}
