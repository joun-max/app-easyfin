// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — generisches Feld-Modal.
// Ersetzt das eine, per JS umkonfigurierte Modal des Originals: Karten-Editor,
// „Neues Objekt anlegen", „Finanzierung anstoßen", „Alle Felder bearbeiten",
// „Neuen Kunden anlegen". Schließen per ×, Backdrop-Klick und ESC (MUI-Dialog).
//
// Feldbeschreibung (identisch zum Original):
//   { k, l, s?:OPT-Key, opts?:[], n?:Zahl, cb?:Checkbox, ta?:Textarea,
//     d?:Datum, full?:volle Breite, sec?:Abschnittstrenner }
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE, OPT } from './konstanten';

/** Rohwert eines Feldes für die Anzeige aufbereiten. */
function startWert(feld, quelle) {
  const v = quelle?.[feld.k];
  if (feld.cb) return Boolean(v);
  if (v === undefined || v === null) return feld.n ? '' : '';
  return v;
}

/** Eingabewert in den Zieltyp überführen (readField im Original). */
export function feldWertLesen(feld, entwurf) {
  const v = entwurf[feld.k];
  if (feld.cb) return Boolean(v);
  if (feld.n) return +v || 0;
  return v ?? '';
}

export default function FeldModal({
  offen,
  titel,
  felder,
  quelle,
  aktionTitel = 'Speichern',
  aufSchliessen,
  aufSpeichern,
  vorschau,
  hinweis,
  aktionAus
}) {
  const [entwurf, setEntwurf] = React.useState({});
  const [laeuft, setLaeuft] = React.useState(false);

  React.useEffect(() => {
    if (!offen) return;
    const start = {};
    (felder || []).forEach((f) => {
      if (f.sec) return;
      start[f.k] = startWert(f, quelle);
    });
    setEntwurf(start);
    setLaeuft(false);
    // quelle bewusst nur beim Öffnen lesen — sonst überschreiben Serverantworten
    // die laufende Eingabe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offen, titel]);

  const setzen = (k, v) => setEntwurf((alt) => ({ ...alt, [k]: v }));

  const speichern = async () => {
    if (!aufSpeichern) return;
    setLaeuft(true);
    try {
      const ok = await aufSpeichern(entwurf, setzen);
      if (ok !== false) aufSchliessen?.();
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <Dialog open={Boolean(offen)} onClose={aufSchliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 16, fontWeight: 700, pb: 1 }}
      >
        <Box sx={{ flex: 1 }}>{titel}</Box>
        <IconButton size="small" onClick={aufSchliessen} aria-label="Schließen">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }
          }}
        >
          {(felder || []).map((f, i) => {
            if (f.sec) {
              return (
                <Typography
                  key={`sec-${i}`}
                  fontSize={13.5}
                  fontWeight={800}
                  color={FARBE.primaer}
                  sx={{
                    gridColumn: '1 / -1',

                    letterSpacing: 0.5,
                    borderBottom: `1px solid ${FARBE.linie}`,
                    pb: 0.5,
                    mt: i ? 1 : 0
                  }}
                >
                  {f.sec}
                </Typography>
              );
            }
            const spalte = f.full || f.ta ? { gridColumn: '1 / -1' } : {};
            const wert = entwurf[f.k];

            if (f.cb) {
              return (
                <Box key={f.k} sx={spalte}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={Boolean(wert)}
                        onChange={(e) => setzen(f.k, e.target.checked)}
                      />
                    }
                    label={<Typography fontSize={13.5}>{f.l}</Typography>}
                  />
                </Box>
              );
            }

            const optionen = f.s ? OPT[f.s] : f.opts;
            if (optionen) {
              return (
                <TextField
                  key={f.k}
                  select
                  size="small"
                  fullWidth
                  label={f.l}
                  value={wert ?? ''}
                  sx={spalte}
                  onChange={(e) => setzen(f.k, e.target.value)}
                >
                  {optionen.map((x) => (
                    <MenuItem key={x || '_leer'} value={x}>
                      {x === '' ? '—' : x}
                    </MenuItem>
                  ))}
                </TextField>
              );
            }

            return (
              <TextField
                key={f.k}
                size="small"
                fullWidth
                label={f.l}
                value={wert ?? ''}
                multiline={Boolean(f.ta)}
                minRows={f.ta ? 3 : undefined}
                type={f.n ? 'number' : f.d ? 'date' : 'text'}
                InputLabelProps={f.d ? { shrink: true } : undefined}
                sx={spalte}
                onChange={(e) => setzen(f.k, e.target.value)}
              />
            );
          })}
          {vorschau ? <Box sx={{ gridColumn: '1 / -1' }}>{vorschau(entwurf)}</Box> : null}
          {hinweis ? (
            <Typography sx={{ gridColumn: '1 / -1' }} fontSize={13.5} color={FARBE.soft}>
              {hinweis}
            </Typography>
          ) : null}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={aufSchliessen} sx={{ textTransform: 'none' }}>
          Abbrechen
        </Button>
        {aktionAus ? null : (
          <Button
            variant="contained"
            disabled={laeuft}
            onClick={speichern}
            sx={{
              textTransform: 'none',
              bgcolor: FARBE.primaer,
              '&:hover': { bgcolor: FARBE.dunkel }
            }}
          >
            {laeuft ? 'Bitte warten …' : aktionTitel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
