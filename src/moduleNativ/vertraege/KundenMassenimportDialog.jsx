// ─────────────────────────────────────────────────────────────────────────────
// Kunden-Massenimport blau direkt → Suite (Dialog an der Zugangskachel)
//
// MARTINS AUFTRAG (verbatim, 17.08.2026): „Kundenmassenimport button fehlt
// hier" — an der Kachel des blau-direkt-Integrationskontos.
//
// HINTERGRUND: Der Signalabgleich fand für den grössten Teil des Bestands kein
// Gegenstück, weil die Kunden in der Suite gar nicht existieren (Livestand:
// 304 von 339). Dieser Dialog legt sie an und zieht die Brücke gleich mit —
// erst danach kann der Abgleich überhaupt etwas finden.
//
// ZWEI SCHRITTE, wie beim Bestandsabgleich: erst VORSCHAU (schreibt nichts),
// dann auf ausdrücklichen Klick der Schreiblauf. Der Knopf trägt die Zahl, die
// er anlegen wird — niemand soll auf „Import" drücken und raten müssen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Radio,
  RadioGroup,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { massenimportAnlegen, massenimportVorschau } from './datenquelle';

const PRIMAER = '#0177b3';

function Kennzahl({ label, wert, farbe }) {
  return (
    <Box border={1} borderColor="divider" borderRadius="8px" p="8px 12px" minWidth={104}>
      <Typography fontSize={12} fontWeight={700} color="text.secondary">
        {label}
      </Typography>
      <Typography fontSize={19} fontWeight={800} color={farbe ?? 'text.primary'}>
        {wert}
      </Typography>
    </Box>
  );
}

export default function KundenMassenimportDialog({ offen, schliessen, kontoName }) {
  const [laeuft, setLaeuft] = React.useState(false);
  const [schreibt, setSchreibt] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [vorschau, setVorschau] = React.useState(null);
  const [ergebnis, setErgebnis] = React.useState(null);
  const [nurMitVertraegen, setNurMitVertraegen] = React.useState(true);

  const laden = React.useCallback(async (mitVertraegen) => {
    setLaeuft(true);
    setFehler('');
    try {
      const d = await massenimportVorschau({ nurMitVertraegen: mitVertraegen });
      setVorschau(d);
    } catch (f) {
      setFehler(f?.message || 'Vorschau konnte nicht geladen werden.');
    } finally {
      setLaeuft(false);
    }
  }, []);

  // Beim Öffnen laden; beim Schliessen alles zurücksetzen, damit ein zweiter
  // Aufruf nicht das alte Ergebnis zeigt.
  React.useEffect(() => {
    if (!offen) {
      setVorschau(null);
      setErgebnis(null);
      setFehler('');
      setNurMitVertraegen(true);

      return;
    }
    laden(true);
  }, [offen, laden]);

  const umschalten = (wert) => {
    setNurMitVertraegen(wert);
    setErgebnis(null);
    laden(wert);
  };

  const z = vorschau?.zusammenfassung;
  const anzahl = z?.zurAnlage ?? 0;

  const jetztAnlegen = async () => {
    if (!anzahl) return;
    setSchreibt(true);
    setFehler('');
    try {
      const d = await massenimportAnlegen({ nurMitVertraegen });
      setErgebnis(d);
      // Vorschau nachziehen: nach dem Lauf ist „offen" kleiner.
      await laden(nurMitVertraegen);
    } catch (f) {
      setFehler(f?.message || 'Der Import ist fehlgeschlagen.');
    } finally {
      setSchreibt(false);
    }
  };

  return (
    <Dialog open={!!offen} onClose={schreibt ? undefined : schliessen} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 15, fontWeight: 800 }}>
        <Icon icon="tabler:users-plus" width={18} color={PRIMAER} />
        Bestandskunden in die Suite übernehmen
        <IconButton
          size="small"
          onClick={schliessen}
          disabled={schreibt}
          sx={{ ml: 'auto' }}
          aria-label="Schließen">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {kontoName ? (
          <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
            Zugang: <strong>{kontoName}</strong>
          </Typography>
        ) : null}

        <Typography fontSize={14} color="text.secondary" mb={2}>
          Kunden aus dem blau-direkt-Bestand, die es in der Suite noch nicht gibt, werden hier
          angelegt und sofort mit ihrem Bestand verknüpft. Erst danach erscheinen ihre Verträge in
          der Kundenakte. Es wird ausschliesslich angelegt — am Bestand und an vorhandenen Kunden
          ändert sich nichts.
        </Typography>

        {laeuft ? <LinearProgress sx={{ mb: 2 }} /> : null}
        {fehler ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {fehler}
          </Alert>
        ) : null}

        {z ? (
          <>
            <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
              <Kennzahl label="Bestand" wert={z.bestandGesamt} />
              <Kennzahl label="verknüpft" wert={z.schonVerknuepft} />
              <Kennzahl label="offen" wert={z.offen} farbe={z.offen ? 'var(--ef-ton-text-gelb)' : undefined} />
              <Kennzahl label="mit Verträgen" wert={z.mitVertraegen} farbe={PRIMAER} />
            </Stack>

            <Typography fontSize={13.5} fontWeight={700} mb={0.5}>
              Welche Kunden anlegen?
            </Typography>
            <RadioGroup
              value={nurMitVertraegen ? 'mit' : 'alle'}
              onChange={(e) => umschalten(e.target.value === 'mit')}>
              <FormControlLabel
                value="mit"
                disabled={laeuft || schreibt}
                control={<Radio size="small" />}
                label={
                  <Typography fontSize={14}>
                    Nur Kunden mit Verträgen ({z.mitVertraegen}){' '}
                    <Typography component="span" fontSize={13.5} color="text.secondary">
                      — empfohlen
                    </Typography>
                  </Typography>
                }
              />
              <FormControlLabel
                value="alle"
                disabled={laeuft || schreibt}
                control={<Radio size="small" />}
                label={
                  <Typography fontSize={14}>
                    Alle offenen Bestandskunden ({z.offen})
                    <Typography component="span" fontSize={13.5} color="text.secondary">
                      {' '}
                      — davon {z.ohneVertraege} ohne Vertrag
                    </Typography>
                  </Typography>
                }
              />
            </RadioGroup>

            {vorschau?.hinweis ? (
              <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
                {vorschau.hinweis}
              </Alert>
            ) : null}

            {/* Vollständigkeit sichtbar machen: ohne Geburtsdatum findet der
                spätere Abgleich den Kunden nur über den Namen. */}
            {vorschau?.kandidaten?.length ? (
              <>
                <Typography fontSize={13.5} fontWeight={700} mt={1.5} mb={0.5}>
                  Vorschau ({vorschau.kandidaten.length})
                </Typography>
                <Box
                  maxHeight={200}
                  overflow="auto"
                  border={1}
                  borderColor="divider"
                  borderRadius="8px">
                  {vorschau.kandidaten.map((k) => (
                    <Stack
                      key={k.kundeId}
                      direction="row"
                      alignItems="center"
                      gap={1}
                      px={1.25}
                      py={0.75}
                      borderBottom={1}
                      borderColor="divider">
                      <Box flex={1} minWidth={0}>
                        <Typography fontSize={14} fontWeight={600} noWrap>
                          {k.anzeige}
                        </Typography>
                        <Typography fontSize={12.5} color="text.secondary">
                          Nr. {k.kundeNummer || '—'}
                        </Typography>
                      </Box>
                      {k.vertraege ? (
                        <Chip size="small" variant="outlined" label={`${k.vertraege} Verträge`} />
                      ) : null}
                      {!k.hatGeburtsdatum ? (
                        <Chip
                          size="small"
                          variant="outlined"
                          color="warning"
                          label="ohne Geburtsdatum"
                        />
                      ) : null}
                    </Stack>
                  ))}
                </Box>
              </>
            ) : (
              <Typography fontSize={14} color="text.secondary" mt={1}>
                Nichts zu tun — alle passenden Bestandskunden sind bereits in der Suite.
              </Typography>
            )}
          </>
        ) : null}

        {ergebnis?.geschrieben ? (
          <Alert
            severity={ergebnis.geschrieben.fehler?.length ? 'warning' : 'success'}
            sx={{ mt: 2 }}>
            <strong>
              {ergebnis.geschrieben.angelegt} Kunden angelegt, {ergebnis.geschrieben.brueckenNeu}{' '}
              verknüpft.
            </strong>
            <br />
            {ergebnis.geschrieben.hinweis}
            {ergebnis.geschrieben.fehler?.length ? (
              <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
                {ergebnis.geschrieben.fehler.map((f, i) => (
                  <li key={i}>
                    <Typography fontSize={13.5}>
                      {f.kunde}: {f.grund}
                    </Typography>
                  </li>
                ))}
              </Box>
            ) : null}
          </Alert>
        ) : null}
      </DialogContent>

      <DialogActions>
        <Button
          size="small"
          onClick={schliessen}
          disabled={schreibt}
          sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
        <Button
          size="small"
          variant="contained"
          disableElevation
          disabled={!anzahl || laeuft || schreibt}
          onClick={jetztAnlegen}
          startIcon={
            schreibt ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:users-plus" width={16} />
            )
          }
          sx={{ textTransform: 'none', bgcolor: PRIMAER }}>
          {schreibt ? 'Legt an …' : `Anlegen (${anzahl})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
