// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Kinder im Haushalt (Pendant zum ChildrenBlock der Klassik-Akte).
//
// Erfasst wird, was ein Institut für die Haushaltsrechnung braucht: Name,
// Geburtsdatum und ob Kindergeld bezogen bzw. Unterhalt gezahlt oder erhalten
// wird.
//
// KINDERGELD BLEIBT EINE QUELLE (Dauerregel): der Betrag wird NICHT je Kind
// summiert, sondern einmal unter „Weitere Einnahmen → Kindergeld mtl." erfasst.
// Zwei Erfassungsorte hätten den Betrag doppelt in die Rechnung gebracht —
// genau der Fehler, den die Regel verhindert. Hier steht deshalb nur das
// Kennzeichen „Kindergeld wird bezogen", nicht die Summe.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { FARBEN } from './konstanten';

const KLEIN = { size: 'small', fullWidth: true };

const KIND_START = {
  name: '',
  geburtsdatum: '',
  kindergeldBezogen: true,
  unterhaltGezahlt: '',
  unterhaltErhalten: ''
};

/**
 * @param {object}   p
 * @param {object[]} p.kinder    Liste aus der Akte (`daten.kinder`)
 * @param {Function} p.onAendern (naechsteListe) => void
 */
export default function KinderListe({ kinder = [], onAendern }) {
  const liste = Array.isArray(kinder) ? kinder : [];

  const setzeFeld = (index, feld, wert) =>
    onAendern(liste.map((k, i) => (i === index ? { ...k, [feld]: wert } : k)));

  return (
    <Box>
      {liste.length === 0 ? (
        <Typography fontSize={14} color={FARBEN.gedaempft} mb={1.5}>
          Keine Kinder erfasst.
        </Typography>
      ) : null}

      <Stack gap={2}>
        {liste.map((kind, i) => (
          <Box
            key={i}
            sx={{
              border: `1px solid ${FARBEN.rahmen}`,
              borderRadius: 1,
              p: 1.5,
              position: 'relative'
            }}
          >
            <Stack direction="row" alignItems="center" mb={1}>
              <Typography fontSize={13.5} fontWeight={800} color={FARBEN.gedaempft}>
                {`KIND ${i + 1}`}
              </Typography>
              <Box flex={1} />
              <IconButton
                size="small"
                aria-label={`Kind ${i + 1} entfernen`}
                onClick={() => onAendern(liste.filter((_, x) => x !== i))}
              >
                <Icon icon="tabler:trash" width={16} />
              </IconButton>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} mb={1.25}>
              <TextField
                {...KLEIN}
                label="Name"
                value={kind.name ?? ''}
                onChange={(e) => setzeFeld(i, 'name', e.target.value)}
              />
              <TextField
                {...KLEIN}
                type="date"
                label="Geburtsdatum"
                InputLabelProps={{ shrink: true }}
                value={String(kind.geburtsdatum ?? '').slice(0, 10)}
                onChange={(e) => setzeFeld(i, 'geburtsdatum', e.target.value)}
              />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems="center">
              <TextField
                {...KLEIN}
                type="number"
                label="Unterhalt gezahlt mtl."
                InputLabelProps={{ shrink: true }}
                InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
                value={kind.unterhaltGezahlt ?? ''}
                onChange={(e) => setzeFeld(i, 'unterhaltGezahlt', e.target.value)}
              />
              <TextField
                {...KLEIN}
                type="number"
                label="Unterhalt erhalten mtl."
                InputLabelProps={{ shrink: true }}
                InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
                value={kind.unterhaltErhalten ?? ''}
                onChange={(e) => setzeFeld(i, 'unterhaltErhalten', e.target.value)}
              />
              <FormControlLabel
                sx={{ flexShrink: 0, mr: 0 }}
                control={
                  <Checkbox
                    size="small"
                    checked={Boolean(kind.kindergeldBezogen)}
                    onChange={(e) => setzeFeld(i, 'kindergeldBezogen', e.target.checked)}
                  />
                }
                label={<Typography fontSize={14}>Kindergeld wird bezogen</Typography>}
              />
            </Stack>
          </Box>
        ))}
      </Stack>

      <Button
        size="small"
        variant="outlined"
        startIcon={<Icon icon="tabler:plus" width={15} />}
        onClick={() => onAendern([...liste, { ...KIND_START }])}
        sx={{ textTransform: 'none', mt: 1.75 }}
      >
        Kind hinzufügen
      </Button>

      <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1.25} lineHeight={1.5}>
        Der Kindergeldbetrag wird einmal unter „Weitere Einnahmen“ erfasst, nicht je Kind — sonst
        stünde er doppelt in der Haushaltsrechnung.
      </Typography>
    </Box>
  );
}
