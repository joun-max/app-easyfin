/**
 * Kündigungsschreiben + Maklermandat aus der Vertragsansicht (Martin
 * 25.09.2026, Vorbild AMEISE): Das PDF entsteht serverseitig
 * (/api/vertraege/kuendigung bzw. /api/vermittler/maklermandat) mit der im
 * Vermittlerprofil hinterlegten digitalen Unterschrift.
 */
import { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { toast } from 'react-toastify';

import { pdfHerunterladen } from '@/moduleNativ/vermittler/datenquelle';

const GRUENDE = [
  { key: 'ordentlich', label: 'Ordentliche Kündigung', text: '' },
  {
    key: 'beitrag',
    label: 'Sonderkündigung wegen Beitragserhöhung',
    text: 'Die Kündigung erfolgt als Sonderkündigung aufgrund der mitgeteilten Beitragserhöhung.'
  },
  {
    key: 'schaden',
    label: 'Kündigung nach Schadenfall',
    text: 'Die Kündigung erfolgt im Anschluss an die Regulierung des Schadenfalls.'
  },
  {
    key: 'verkauf',
    label: 'Veräußerung / Wegfall des Risikos',
    text: 'Die Kündigung erfolgt aufgrund der Veräußerung bzw. des Wegfalls des versicherten Risikos.'
  },
  { key: 'frei', label: 'Eigener Text …', text: '' }
];

const HINWEIS_OHNE_UNTERSCHRIFT =
  'PDF erstellt — ohne Unterschrift: im Vermittlerprofil unter „Digitale Unterschrift“ hinterlegen.';

export function KuendigungDialog({ offen, onClose, vertrag, onErstellt }) {
  const [empfaenger, setEmpfaenger] = useState(String(vertrag?.gesellschaft ?? ''));
  const [termin, setTermin] = useState('');
  const [grund, setGrund] = useState('ordentlich');
  const [freitext, setFreitext] = useState('');
  const [kundeUnterschreibt, setKundeUnterschreibt] = useState(false);
  const [vollmachtAnbei, setVollmachtAnbei] = useState(true);
  const [arbeitet, setArbeitet] = useState(false);
  const [fehler, setFehler] = useState('');

  async function erstellen() {
    setFehler('');
    setArbeitet(true);
    try {
      const g = GRUENDE.find((x) => x.key === grund);
      const r = await pdfHerunterladen(
        '/api/vertraege/kuendigung',
        {
          vertragId: String(vertrag?._id ?? ''),
          empfaenger: empfaenger.split('\n').map((z) => z.trim()),
          termin,
          grund: grund === 'frei' ? freitext : (g?.text ?? ''),
          kundeUnterschreibt,
          vollmachtAnbei
        },
        'Kuendigung.pdf'
      );
      if (r.unterschrift === 'fehlt') toast.warning(HINWEIS_OHNE_UNTERSCHRIFT);
      else toast.success('Kündigungsschreiben mit Ihrer Unterschrift erstellt');
      // Die Route schreibt einen Verlaufseintrag — die Ansicht lädt ihn nach.
      onErstellt?.();
      onClose?.();
    } catch (e) {
      setFehler(e.message);
    } finally {
      setArbeitet(false);
    }
  }

  return (
    <Dialog open={offen} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Kündigung erstellen</DialogTitle>
      <DialogContent>
        <Stack gap={2.5} sx={{ pt: 1 }}>
          <TextField
            label="Empfänger (Gesellschaft + Anschrift, eine Zeile je Zeile)"
            multiline
            minRows={3}
            value={empfaenger}
            onChange={(e) => setEmpfaenger(e.target.value)}
            helperText="Versicherer-Anschrift ergänzen — der Katalog führt noch keine Postanschriften."
          />
          <TextField
            label="Kündigen zum"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={termin}
            onChange={(e) => setTermin(e.target.value)}
            helperText={
              vertrag?.ablauf
                ? `Leer = nächstmöglicher Zeitpunkt · Ablauf laut Vertrag: ${vertrag.ablauf}`
                : 'Leer = nächstmöglicher Zeitpunkt'
            }
          />
          <TextField
            select
            label="Kündigungsart"
            value={grund}
            onChange={(e) => setGrund(e.target.value)}>
            {GRUENDE.map((g) => (
              <MenuItem key={g.key} value={g.key}>
                {g.label}
              </MenuItem>
            ))}
          </TextField>
          {grund === 'frei' && (
            <TextField
              label="Zusatztext"
              multiline
              minRows={2}
              value={freitext}
              onChange={(e) => setFreitext(e.target.value)}
            />
          )}
          <FormControlLabel
            control={
              <Checkbox
                checked={vollmachtAnbei}
                onChange={(e) => setVollmachtAnbei(e.target.checked)}
              />
            }
            label="Maklervollmacht liegt bei"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={kundeUnterschreibt}
                onChange={(e) => setKundeUnterschreibt(e.target.checked)}
              />
            }
            label="Zusätzliche Unterschriftslinie für den Kunden"
          />
          <Alert severity="info">
            Ihre hinterlegte Unterschrift wird automatisch eingesetzt. Textentwurf — juristische
            Freigabe steht noch aus.
          </Alert>
          {fehler && <Alert severity="error">{fehler}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button
          variant="contained"
          disabled={arbeitet}
          startIcon={<Icon icon="mdi:file-pdf-box" />}
          onClick={erstellen}>
          PDF erstellen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Maklermandat für den Kunden dieses Vertrags (Kundendaten aus der Akte). */
export async function maklermandatFuerVertrag(vertrag) {
  try {
    const r = await pdfHerunterladen(
      '/api/vermittler/maklermandat',
      { kundeId: String(vertrag?.kundeId ?? '') },
      'Maklermandat.pdf'
    );
    if (r.unterschrift === 'fehlt') toast.warning(HINWEIS_OHNE_UNTERSCHRIFT);
    else toast.success('Maklermandat mit Ihrer Unterschrift erstellt');
  } catch (e) {
    toast.error(e.message);
  }
}
