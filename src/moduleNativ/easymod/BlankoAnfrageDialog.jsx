// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Anfrage-Dialog der Blanko-Karten (Original: openBlankoAnfrage).
//
// KEIN automatischer Versand — das ist der Kern des Originals und bleibt so:
//   • Handelsvertreter → es wird ein mailto-Entwurf geöffnet; der Makler prüft
//     und sendet selbst aus seinem E-Mail-Programm.
//   • Plattform        → Europace 2 öffnet in einem neuen Tab; den Vorgang legt
//     der Makler dort an.
// Es werden keine Kundendaten an einen Server geschickt und nichts gespeichert.
//
// Wortlaut der Hinweistexte und Beschriftungen 1:1 aus dem Original
// (konstanten.js → TEXTE, juristische Freigabe offen).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { EUROPACE_URL, FARBEN, HV_EMAIL_DEFAULT, TEXTE } from './konstanten';

const LEER = { kunde: '', kontakt: '', empfaenger: HV_EMAIL_DEFAULT, betrag: '', notiz: '' };

export default function BlankoAnfrageDialog({ anfrage, onSchliessen, onMeldung }) {
  const [werte, setzeWerte] = React.useState(LEER);

  const offen = Boolean(anfrage);
  const istHv = anfrage?.weg === 'handelsvertreter';
  const produkt = anfrage?.produkt;

  React.useEffect(() => {
    if (offen) setzeWerte({ ...LEER, empfaenger: HV_EMAIL_DEFAULT });
  }, [offen, anfrage?.produkt?.anbieter, anfrage?.weg]);

  const setze = (feld) => (e) => setzeWerte((w) => ({ ...w, [feld]: e.target.value }));

  function ausfuehren() {
    if (!produkt) return;

    if (istHv) {
      const kunde = werte.kunde.trim();
      const kontakt = werte.kontakt.trim();
      const notiz = werte.notiz.trim();
      const empfaenger = werte.empfaenger.trim();
      const betreff = `Blankodarlehen-Anfrage: ${produkt.anbieter}${kunde ? ` — ${kunde}` : ''}`;
      const rumpf = [
        `Anbieter: ${produkt.anbieter}`,
        `Produkt: ${produkt.produktname || 'Blankodarlehen'}`,
        'Einreichungsweg: Handelsvertreter (EasyFin)',
        kunde ? `Kunde: ${kunde}` : null,
        kontakt ? `Kontakt: ${kontakt}` : null,
        notiz ? `Notiz: ${notiz}` : null,
        '',
        '— erstellt aus EasyMod (Blankodarlehen)'
      ]
        .filter((x) => x != null)
        .join('\n');

      // mailto öffnet das Mailprogramm des Nutzers mit einem ENTWURF.
      if (typeof window !== 'undefined') {
        window.location.href = `mailto:${empfaenger}?subject=${encodeURIComponent(
          betreff
        )}&body=${encodeURIComponent(rumpf)}`;
      }
      onMeldung?.(TEXTE.anfrageHvErfolg);
    } else {
      try {
        if (typeof window !== 'undefined') window.open(EUROPACE_URL, '_blank', 'noopener');
      } catch {
        /* Popup-Blocker — der Hinweis bleibt trotzdem korrekt */
      }
      onMeldung?.(TEXTE.anfragePfErfolg);
    }

    onSchliessen();
  }

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="xs" fullWidth>
      <Box
        sx={{
          background: istHv ? FARBEN.combo : '#607d8b',
          color: '#fff',
          px: 2.25,
          py: 1.75
        }}
      >
        <Typography sx={{ fontSize: '.95rem', fontWeight: 700 }}>
          {istHv ? `🤝 ${TEXTE.anfrageHvTitel}` : `🔗 ${TEXTE.anfragePfTitel}`}
        </Typography>
        <Typography sx={{ fontSize: '.76rem', opacity: 0.9 }}>
          {`${produkt?.anbieter ?? ''} · ${produkt?.produktname || 'Blankodarlehen'}`}
        </Typography>
      </Box>

      <DialogContent>
        <Alert severity="info" sx={{ mb: 1.75, fontSize: '.78rem' }}>
          {istHv ? TEXTE.anfrageHvInfo : TEXTE.anfragePfInfo}
        </Alert>

        <TextField
          fullWidth
          size="small"
          label="Kundenname"
          placeholder="Vor- und Nachname"
          value={werte.kunde}
          onChange={setze('kunde')}
          sx={{ mb: 1.25 }}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.25} sx={{ mb: 1.25 }}>
          <TextField
            fullWidth
            size="small"
            label="Kontakt (E-Mail / Telefon)"
            placeholder="optional"
            value={werte.kontakt}
            onChange={setze('kontakt')}
          />
          {istHv ? (
            <TextField
              fullWidth
              size="small"
              label="An (EasyFin-Handelsvertreter)"
              placeholder="handelsvertreter@…"
              value={werte.empfaenger}
              onChange={setze('empfaenger')}
            />
          ) : (
            <TextField
              fullWidth
              size="small"
              label="Finanzierungsbedarf (€)"
              placeholder="optional"
              value={werte.betrag}
              onChange={setze('betrag')}
            />
          )}
        </Stack>
        <TextField
          fullWidth
          multiline
          minRows={2}
          size="small"
          label="Notiz"
          placeholder="z. B. Modernisierung, Wunschrate…"
          value={werte.notiz}
          onChange={setze('notiz')}
        />
      </DialogContent>

      <DialogActions sx={{ px: 2.25, pb: 2.25 }}>
        <Button onClick={onSchliessen}>Abbrechen</Button>
        <Box sx={{ flex: 1 }} />
        <Button
          variant="contained"
          onClick={ausfuehren}
          sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
        >
          {istHv ? TEXTE.anfrageHvAktion : TEXTE.anfragePfAktion}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
