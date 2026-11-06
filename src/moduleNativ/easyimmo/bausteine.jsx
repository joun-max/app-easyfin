// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — kleine, wiederverwendete UI-Bausteine.
// Bilden die CSS-Klassen des Originals nach (.card / .row / .banner / .stat /
// .badge / .reco / .scorebar / .placeholder), aber mit MUI-Mitteln.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { EA_FARBEN, FARBE } from './konstanten';

/** Karte mit Kopfzeile, optionalem Bearbeiten-Stift und Fuß-Banner. */
export function Karte({ titel, icon, aufBearbeiten, banner, breit, akzent, kinder, children }) {
  const rand = akzent === 'neu' ? '#7fc4a8' : akzent === 'easy' ? FARBE.primaer : FARBE.linie;
  return (
    <Paper
      variant="outlined"
      sx={{
        gridColumn: breit ? { xs: 'span 1', lg: 'span 2' } : 'span 1',
        borderRadius: 2,
        borderColor: rand,
        borderWidth: akzent ? 1.5 : 1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {titel ? (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ px: 2, py: 1.25, borderBottom: `1px solid ${FARBE.linie}`, bgcolor: FARBE.bg2 }}
        >
          {icon ? <Icon icon={icon} width={17} color={FARBE.primaer} /> : null}
          <Typography fontWeight={700} fontSize={13.5} sx={{ flex: 1 }}>
            {titel}
          </Typography>
          {aufBearbeiten ? (
            <Box
              component="button"
              type="button"
              onClick={aufBearbeiten}
              aria-label={`${titel} bearbeiten`}
              sx={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: FARBE.primaer,
                display: 'flex',
                p: 0.5
              }}
            >
              <Icon icon="tabler:pencil" width={16} />
            </Box>
          ) : null}
        </Stack>
      ) : null}
      <Box sx={{ px: 2, py: 1.25, flex: 1 }}>{children ?? kinder}</Box>
      {banner ? <Banner>{banner}</Banner> : null}
    </Paper>
  );
}

/** Hinweisleiste am Kartenfuß (.banner). */
export function Banner({ children, ton }) {
  const farbe = ton === 'warn' ? FARBE.warn : FARBE.primaer;
  return (
    <Box
      sx={{
        px: 2,
        py: 1,
        fontSize: 13.5,
        lineHeight: 1.5,
        color: FARBE.soft,
        bgcolor: ton === 'warn' ? '#fff8ec' : FARBE.bg2,
        borderTop: `1px solid ${FARBE.linie}`,
        borderLeft: `3px solid ${farbe}`
      }}
    >
      {children}
    </Box>
  );
}

/** Schlüssel-Wert-Zeile (.row). */
export function KVZeile({ label, wert, gross, verstecken }) {
  if (verstecken) return null;
  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      spacing={1.5}
      sx={{
        py: 0.85,
        borderBottom: `1px dashed ${FARBE.linie}`,
        '&:last-of-type': { borderBottom: 'none' }
      }}
    >
      <Typography fontSize={14} color={FARBE.soft} sx={{ flex: '0 0 46%' }}>
        {label}
      </Typography>
      <Box
        sx={{
          flex: 1,
          textAlign: 'right',
          fontSize: gross ? 16 : 13,
          fontWeight: gross ? 800 : 600,
          color: FARBE.tinte,
          wordBreak: 'break-word'
        }}
      >
        {wert}
      </Box>
    </Stack>
  );
}

/** Freitext-Abschnitt (txtBlock im Original). */
export function TextBlock({ label, wert }) {
  return (
    <Box sx={{ py: 1.25, borderBottom: `1px dashed ${FARBE.linie}` }}>
      <Typography fontSize={13.5} fontWeight={700} color={FARBE.soft} mb={0.5}>
        {label}
      </Typography>
      <Typography fontSize={13.5} sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
        {wert || '—'}
      </Typography>
    </Box>
  );
}

/** Statuspille im Objektkopf. */
export function StatusPille({ status }) {
  const farbe = status === 'Aktiv' ? FARBE.ok : status === 'Verkauft' ? FARBE.warn : FARBE.soft;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.6,
        px: 1.2,
        py: 0.4,
        borderRadius: 5,
        fontSize: 13.5,
        fontWeight: 700,
        color: farbe,
        bgcolor: `${farbe}18`,
        border: `1px solid ${farbe}55`
      }}
    >
      ● {status || 'Aktiv'}
    </Box>
  );
}

/** Kennzahl-Kachel des Dashboards. */
export function KennzahlKachel({ zahl, label }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: FARBE.linie }}>
      <Typography fontSize={28} fontWeight={800} color={FARBE.primaer} lineHeight={1.1}>
        {zahl}
      </Typography>
      <Typography fontSize={14} color={FARBE.soft} mt={0.5}>
        {label}
      </Typography>
    </Paper>
  );
}

/** Leerzustands-/Platzhaltertext (.placeholder). */
export function Platzhalter({ children }) {
  return (
    <Typography fontSize={14} color={FARBE.soft} sx={{ py: 1.5, lineHeight: 1.6 }}>
      {children}
    </Typography>
  );
}

/** Farbige Energieeffizienzklasse (exakte Farben des Originals). */
export function EnergieBadge({ klasse }) {
  if (!klasse) return <>—</>;
  return (
    <Box
      component="span"
      sx={{
        bgcolor: EA_FARBEN[klasse] || FARBE.soft,
        color: '#fff',
        px: 1.25,
        py: 0.25,
        borderRadius: 1,
        fontWeight: 800
      }}
    >
      {klasse}
    </Box>
  );
}

/** Lage-Score-Balken (.scorebar). */
export function ScoreBalken({ score }) {
  if (!score) return null;
  return (
    <Box sx={{ height: 7, borderRadius: 4, bgcolor: FARBE.linie, mt: 1, overflow: 'hidden' }}>
      <Box sx={{ height: '100%', width: `${score}%`, bgcolor: FARBE.primaer }} />
    </Box>
  );
}

/** Empfehlungsbox (.reco / .reco.warn). */
export function RecoBox({ warn, titel, children, fuss }) {
  return (
    <Box
      sx={{
        mt: 1.5,
        p: 1.5,
        borderRadius: 1.5,
        border: `1px solid ${warn ? '#f0c08a' : '#bfe0d2'}`,
        bgcolor: warn ? '#fff7ec' : '#f0faf5',
        fontSize: 14,
        lineHeight: 1.6
      }}
    >
      <Typography fontSize={14} fontWeight={800} color={warn ? FARBE.warn : FARBE.ok} mb={0.5}>
        {titel}
      </Typography>
      {children}
      {fuss ? (
        <Typography fontSize={12.5} color={FARBE.soft} mt={0.75}>
          {fuss}
        </Typography>
      ) : null}
    </Box>
  );
}

/** Schritt-Zeile des Finanzierungs-Steppers (.step). */
export function SchrittZeile({ nummer, titel, text, erledigt }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ py: 1.25 }}>
      <Box
        sx={{
          flex: '0 0 28px',
          height: 28,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 800,
          fontSize: 14,
          color: '#fff',
          bgcolor: erledigt ? FARBE.ok : FARBE.soft
        }}
      >
        {erledigt ? '✓' : nummer}
      </Box>
      <Box>
        <Typography fontSize={13.5} fontWeight={700}>
          {titel}
        </Typography>
        <Typography fontSize={14} color={FARBE.soft} lineHeight={1.55}>
          {text}
        </Typography>
      </Box>
    </Stack>
  );
}

/** Karten-Raster der Detailansicht (auto-fit minmax(320px,1fr)). */
export function KartenRaster({ children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(2, minmax(0,1fr))',
          lg: 'repeat(3, minmax(0,1fr))'
        }
      }}
    >
      {children}
    </Box>
  );
}
