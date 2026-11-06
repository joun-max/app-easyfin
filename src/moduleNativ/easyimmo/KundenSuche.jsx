// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Auswahl aus dem Kundenstamm.
// Eine Komponente für beide Nutzungen des Originals:
//   „Interessent aus Kundenstamm"  und  „Eigentümer aus Kundenstamm".
// Live-Suche über /api/kunden?q=…&limit=15 (entprellt).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE } from './konstanten';
import { kundenSuchen } from './datenquelle';

export default function KundenSuche({ offen, titel, demo, aufWahl, aufSchliessen }) {
  const [q, setQ] = React.useState('');
  const [treffer, setTreffer] = React.useState([]);
  const [laedt, setLaedt] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  React.useEffect(() => {
    if (!offen) return;
    setQ('');
    setTreffer([]);
    setFehler('');
  }, [offen]);

  React.useEffect(() => {
    if (!offen || demo) return undefined;
    let aktiv = true;
    setLaedt(true);
    const timer = setTimeout(async () => {
      try {
        const liste = await kundenSuchen(q);
        if (aktiv) {
          setTreffer(liste);
          setFehler('');
        }
      } catch (e) {
        if (aktiv) {
          setTreffer([]);
          setFehler(e?.message || 'Kundensuche fehlgeschlagen');
        }
      } finally {
        if (aktiv) setLaedt(false);
      }
    }, 250);
    return () => {
      aktiv = false;
      clearTimeout(timer);
    };
  }, [q, offen, demo]);

  return (
    <Dialog open={Boolean(offen)} onClose={aufSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', fontSize: 16, fontWeight: 700 }}>
        <Box sx={{ flex: 1 }}>{titel}</Box>
        <IconButton size="small" onClick={aufSchliessen} aria-label="Schließen">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <TextField
          size="small"
          fullWidth
          label="Kunde suchen"
          placeholder="Name, Kundennummer oder E-Mail"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Box sx={{ maxHeight: 320, overflow: 'auto' }}>
          {demo ? (
            <Typography fontSize={14} color={FARBE.soft}>
              Demo-Modus: Die Kundensuche benötigt eine Anmeldung.
            </Typography>
          ) : fehler ? (
            <Typography fontSize={14} color={FARBE.rot}>
              {fehler}
            </Typography>
          ) : laedt && !treffer.length ? (
            <Typography fontSize={14} color={FARBE.soft}>
              Wird gesucht …
            </Typography>
          ) : !treffer.length ? (
            <Typography fontSize={14} color={FARBE.soft}>
              Keine Treffer.
            </Typography>
          ) : (
            treffer.map((p) => (
              <Stack
                key={p.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => aufWahl?.(p)}
                sx={{
                  px: 0.75,
                  py: 1.1,
                  borderBottom: `1px solid ${FARBE.linie}`,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: FARBE.bg2 }
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={13.5} fontWeight={700}>
                    {p.name}
                  </Typography>
                  <Typography fontSize={13.5} color={FARBE.soft}>
                    #{p.cid}
                    {p.kontakt ? ` · ${p.kontakt}` : ''}
                  </Typography>
                </Box>
                <Typography fontSize={14} fontWeight={600} color={FARBE.primaer}>
                  auswählen →
                </Typography>
              </Stack>
            ))
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}
