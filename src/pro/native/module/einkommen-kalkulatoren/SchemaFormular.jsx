// ─────────────────────────────────────────────────────────────────────────────
// SchemaFormular — generischer Formularrenderer für die deklarativen
// Nebenbeschäftigungs-Schemata (required · min/max · showIf · multi · radio).
// FeldKatalog.jsx kennt diese Zusätze nicht und darf nicht geändert werden;
// dieses Formular arbeitet deshalb auf einem lokalen Werte-Objekt und liefert
// erst beim Speichern zurück.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Checkbox,
  FormControlLabel,
  FormLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';

const FEHLT_FARBE = '#dc2626';

export default function SchemaFormular({ felder, werte, onAendern, fehlend }) {
  const setze = (key, wert) => onAendern({ ...werte, [key]: wert });
  const fehlt = (key) => (fehlend ?? []).includes(key);

  const sichtbar = (felder ?? []).filter((f) => !f.showIf || f.showIf(werte ?? {}));

  return (
    <Grid container spacing={2}>
      {sichtbar.map((feld) => {
        // console.log('wwwwwww', feld);
        const wert = werte?.[feld.new_key];
        const label = feld.required ? `${feld.label} *` : feld.label;
        const hilfe = fehlt(feld.new_key) ? 'Pflichtangabe' : feld.hint;
        const spalten = feld.type === 'multi' ? { xs: 12 } : { xs: 12, sm: 6 };
        
        if (feld.type === 'radio') {
          return (
            <Grid item key={feld.new_key} {...spalten}>
              <FormLabel
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: fehlt(feld.new_key) ? FEHLT_FARBE : 'text.primary'
                }}>
                {label}
              </FormLabel>
              <RadioGroup
                row
                value={wert ?? ''}
                onChange={(e) => setze(feld.new_key, e.target.value)}>
                {(feld.options ?? []).map(([w, l]) => (
                  <FormControlLabel
                    key={w}
                    value={w}
                    control={<Radio size="small" />}
                    label={<Typography fontSize={14}>{l}</Typography>}
                  />
                ))}
              </RadioGroup>
              {hilfe ? (
                <Typography
                  fontSize={12.5}
                  color={fehlt(feld.new_key) ? FEHLT_FARBE : 'text.secondary'}>
                  {hilfe}
                </Typography>
              ) : null}
            </Grid>
          );
        }

        if (feld.type === 'multi') {
          const liste = Array.isArray(wert) ? wert : [];
          return (
            <Grid item key={feld.new_key} {...spalten}>
              <FormLabel
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: fehlt(feld.new_key) ? FEHLT_FARBE : 'text.primary'
                }}>
                {label}
              </FormLabel>
              <Stack direction="row" flexWrap="wrap">
                {(feld.options ?? []).map((o) => (
                  <FormControlLabel
                    key={o}
                    control={
                      <Checkbox
                        size="small"
                        checked={liste.includes(o)}
                        onChange={(e) =>
                          setze(
                            feld.new_key,
                            e.target.checked ? [...liste, o] : liste.filter((x) => x !== o)
                          )
                        }
                      />
                    }
                    label={<Typography fontSize={14}>{o}</Typography>}
                  />
                ))}
              </Stack>
              {hilfe ? (
                <Typography
                  fontSize={12.5}
                  color={fehlt(feld.new_key) ? FEHLT_FARBE : 'text.secondary'}>
                  {hilfe}
                </Typography>
              ) : null}
            </Grid>
          );
        }

        if (feld.type === 'select') {
          return (
            <Grid item key={feld.new_key} {...spalten}>
              <TextField
                select
                size="small"
                fullWidth
                label={label}
                error={fehlt(feld.new_key)}
                helperText={hilfe}
                value={wert ?? feld.default ?? ''}
                onChange={(e) => setze(feld.new_key, e.target.value)}>
                <MenuItem value="">
                  <em>—</em>
                </MenuItem>
                {(feld.options ?? []).map(([w, l]) => (
                  <MenuItem key={w} value={w}>
                    {l}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          );
        }

        const typProps =
          feld.type === 'date'
            ? { type: 'date', InputLabelProps: { shrink: true } }
            : feld.type === 'eur'
              ? {
                  type: 'number',
                  inputProps: { min: feld.min, max: feld.max, step: feld.step ?? 'any' },
                  InputProps: { endAdornment: <InputAdornment position="end">€</InputAdornment> }
                }
              : feld.type === 'number'
                ? {
                    type: 'number',
                    inputProps: { min: feld.min, max: feld.max, step: feld.step ?? 'any' }
                  }
                : {};

        return (
          <Grid item key={feld.new_key} {...spalten}>
            <TextField
              size="small"
              fullWidth
              label={label}
              error={fehlt(feld.new_key)}
              helperText={hilfe}
              value={wert ?? feld.default ?? ''}
              {...typProps}
              onChange={(e) =>
                setze(
                  feld.new_key,
                  feld.type === 'eur' || feld.type === 'number'
                    ? e.target.value === ''
                      ? ''
                      : Number(e.target.value)
                    : e.target.value
                )
              }
            />
          </Grid>
        );
      })}
      <Grid item xs={12}>
        <Box height={0} />
      </Grid>
    </Grid>
  );
}
