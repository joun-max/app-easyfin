// ─────────────────────────────────────────────────────────────────────────────
// „AT2 aus Kundenmodul" — Suchdialog + Übernahme.
// Original: easybaufi-workflow.html
//   • at2LeerSlotHtml() ........ Z. 26466–26483
//   • openAT2KundenPicker() .... Z. 26555–26605 (ladeEinzelkunden Z. 26512)
//   • waehleAT2Kunde() ......... Z. 26608–26635
//
// ABWEICHUNG ZUM ORIGINAL (bewusst): der Offline-Demo-Pool des Prototyps ist
// NICHT portiert. Erfundene Personen in einer Selbstauskunft wären ein echtes
// Datenrisiko — bei Fehlern kommt eine ehrliche Meldung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { kundenSuche } from './dienste';

const BLAU = '#0177b3';

function initialen(k) {
  return `${(k.vorname || '').charAt(0)}${(k.nachname || '').charAt(0)}`.toUpperCase() || '?';
}

export default function At2KundenPicker({ offen, onSchliessen, onUebernehmen }) {
  const [suche, setSuche] = React.useState('');
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [liste, setListe] = React.useState([]);
  const [geladen, setGeladen] = React.useState(false);

  const laden = React.useCallback(async (q) => {
    setLaeuft(true);
    setFehler('');
    try {
      const json = await kundenSuche(q ?? '');
      setListe(Array.isArray(json?.kunden) ? json.kunden : []);
    } catch (f) {
      setFehler(f?.message || 'Kundenmodul nicht erreichbar.');
      setListe([]);
    } finally {
      setLaeuft(false);
      setGeladen(true);
    }
  }, []);

  React.useEffect(() => {
    if (offen && !geladen) laden('');
  }, [offen, geladen, laden]);

  // filterAT2Kunden(): Live-Filter über Name, Ort und Geburtsdatum.
  const gefiltert = React.useMemo(() => {
    const q = suche.trim().toLowerCase();
    if (!q) return liste;

    return liste.filter((k) =>
      [k.vorname, k.nachname, k.ort, k.geburtsdatum]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [liste, suche]);

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
        <Stack direction="row" alignItems="center" gap={1.25}>
          <Icon icon="tabler:users" width={20} color={BLAU} />
          Antragsteller 2 aus dem Kundenmodul
        </Stack>
      </DialogTitle>
      <DialogContent>
        <TextField
          size="small"
          fullWidth
          autoFocus
          placeholder="Suche nach Name, Ort oder Geburtsdatum"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          sx={{ mb: 2 }}
        />
        {laeuft ? (
          <Stack direction="row" alignItems="center" gap={1} py={2}>
            <CircularProgress size={16} />
            <Typography fontSize={14}>Kunden werden geladen …</Typography>
          </Stack>
        ) : null}
        {fehler ? (
          <Alert severity="warning" sx={{ fontSize: 14 }}>
            {fehler} Bitte den zweiten Antragsteller manuell erfassen — es werden bewusst keine
            Beispieldaten eingesetzt.
          </Alert>
        ) : null}
        {!laeuft && !fehler && !gefiltert.length ? (
          <Typography fontSize={14} color="text.secondary">
            Kein Treffer.
          </Typography>
        ) : null}
        <Stack gap={1}>
          {gefiltert.map((k) => (
            <Stack
              key={k.id}
              direction="row"
              alignItems="center"
              gap={1.5}
              px={1.5}
              py={1.25}
              border={1}
              borderColor="divider"
              borderRadius={1}
            >
              <Avatar sx={{ width: 34, height: 34, bgcolor: BLAU, fontSize: 14 }}>
                {initialen(k)}
              </Avatar>
              <Box flex={1}>
                <Typography fontSize={14} fontWeight={700}>
                  {`${k.vorname ?? ''} ${k.nachname ?? ''}`.trim() || 'Ohne Namen'}
                </Typography>
                <Typography fontSize={12.5} color="text.secondary">
                  {[k.geburtsdatum, [k.plz, k.ort].filter(Boolean).join(' '), k.email]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
              </Box>
              <Button
                size="small"
                variant="contained"
                sx={{ background: BLAU, textTransform: 'none' }}
                onClick={() => onUebernehmen(k)}
              >
                Übernehmen
              </Button>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
