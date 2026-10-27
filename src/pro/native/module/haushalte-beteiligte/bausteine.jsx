// ─────────────────────────────────────────────────────────────────────────────
// Kleine gemeinsame UI-Bausteine des Bereichs „Haushalte & Beteiligte".
// Ersetzt das toast()/showModal() des Originals durch MUI-Bordmittel, damit
// die Komponenten ohne globale Helfer auskommen (kein window-Zugriff).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Alert, Box, Snackbar, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

export const BLAU = '#0177b3';
export const BLAU_D = '#016192';
export const TEAL_D = '#014e75';
export const AMBER = 'var(--ef-ton-text-gelb)';
export const ORANGE = '#EA580C';

/** toast()-Ersatz: liefert { melde, leiste } — leiste ins JSX hängen. */
export function useHinweis() {
  const [stapel, setStapel] = React.useState([]);
  const melde = React.useCallback((text, art = 'info') => {
    if (!text) return;
    setStapel((v) => [...v, { id: `${Date.now()}-${Math.random()}`, text, art }]);
  }, []);
  const schliesse = (id) => setStapel((v) => v.filter((e) => e.id !== id));

  const leiste = (
    <>
      {stapel.map((e, i) => (
        <Snackbar
          key={e.id}
          open
          autoHideDuration={e.art === 'warn' ? 9000 : 5000}
          onClose={() => schliesse(e.id)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={{ mb: `${i * 62}px` }}
        >
          <Alert
            severity={e.art === 'warn' ? 'warning' : e.art === 'ok' ? 'success' : 'info'}
            variant="filled"
            onClose={() => schliesse(e.id)}
            sx={{ maxWidth: 460, fontSize: 14 }}
          >
            {e.text}
          </Alert>
        </Snackbar>
      ))}
    </>
  );

  return { melde, leiste };
}

/** Blaue Abschnitts-Kopfleiste wie in ProAkteNativ.jsx. */
export function Kopfleiste({ icon, titel, rechts }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={2}
      borderRadius={0.5}
      color="#fff"
      p={2}
      mt={3}
      mb={2}
      sx={{ backgroundColor: BLAU }}
    >
      <Icon icon={icon} width={20} />
      <Typography color="inherit" fontWeight={600}>
        {titel}
      </Typography>
      {rechts ? <Box ml="auto">{rechts}</Box> : null}
    </Stack>
  );
}

/** Weiße Karte mit Rahmen — Grundform aller Blöcke der Gesamtbetrachtung. */
export function Karte({ children, sx }) {
  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={1}
      borderColor="divider"
      borderRadius="10px"
      p="14px 16px"
      sx={sx}
    >
      {children}
    </Box>
  );
}

/** Kleiner Pill-Badge (Original: inline-Spans mit Pastellhintergrund). */
export function Badge({ text, bg = '#eff6ff', farbe = '#1d4ed8' }) {
  return (
    <Box
      component="span"
      sx={{
        fontSize: 12,
        fontWeight: 700,
        px: '8px',
        py: '2px',
        borderRadius: '20px',
        background: bg,
        color: farbe,
        whiteSpace: 'nowrap'
      }}
    >
      {text}
    </Box>
  );
}

export const monoSx = { fontFamily: 'inherit' };

export const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('de-DE');
export const fmt2 = (n) =>
  (Number(n) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
