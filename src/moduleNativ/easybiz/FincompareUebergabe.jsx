// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz · Übergabe an FinCompare/fynbiz — Dialogbaustein.
//
// Ablauf: Öffnen → DRY-RUN (Route liefert Payload-Vorschau + Lückenliste) →
// fehlende Application-Felder direkt hier ergänzen → „An FinCompare senden".
// Gesendet wird NUR auf ausdrücklichen Klick und nur ohne Pflichtlücken; der
// Exportbeleg (Antwort + Zeitpunkt) landet am Vorgang (workflowState.easybiz
// .fincompare) und bleibt damit in EasyFin nachvollziehbar.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';

import { Icon } from '@iconify/react';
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
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import { FynbizZeichen } from '@/views/components/FynbizLogo';

import { fincompareUebergabe } from './datenquelle';
import { FINCOMPARE_PRODUKTE, FINCOMPARE_ZWECKE } from './fincompareMapping';

export default function FincompareUebergabe({ caseId, offen, onSchliessen, bizDaten }) {
  const [laedt, setLaedt] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState('');
  const [vorschau, setVorschau] = useState(null); // { payload, fehlend }
  const [eingaben, setEingaben] = useState({ product: 'credit', purposes: [] });

  const schonGesendet = bizDaten?.fincompare?.gesendetAm ?? null;

  // Dry-Run bei jedem Öffnen und nach jeder Eingaben-Änderung (entprellt).
  useEffect(() => {
    if (!offen || !caseId) return undefined;
    const timer = setTimeout(async () => {
      setLaedt(true);
      setFehler('');
      try {
        const d = await fincompareUebergabe(caseId, { eingaben, senden: false });
        setVorschau(d);
      } catch (e) {
        setFehler(e?.message || 'Vorschau fehlgeschlagen');
      } finally {
        setLaedt(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [offen, caseId, eingaben]);

  const senden = async () => {
    setSendet(true);
    setFehler('');
    try {
      const d = await fincompareUebergabe(caseId, { eingaben, senden: true });
      setVorschau((v) => ({ ...(v ?? {}), gesendet: true, antwort: d?.antwort }));
    } catch (e) {
      setFehler(e?.message || 'Übergabe fehlgeschlagen');
    } finally {
      setSendet(false);
    }
  };

  const fehlend = vorschau?.fehlend ?? [];
  const gesendet = vorschau?.gesendet === true;

  const setze = (feld) => (e) => setEingaben((x) => ({ ...x, [feld]: e.target.value }));

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.25 }}
      >
        <FynbizZeichen groesse={22} />
        Übergabe an fynbiz (ehemals FinCompare)
      </DialogTitle>
      <DialogContent>
        {schonGesendet && !gesendet ? (
          <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
            {`Dieser Vorgang wurde bereits am ${new Date(schonGesendet).toLocaleString(
              'de-DE'
            )} übergeben — erneutes Senden erzeugt bei fynbiz einen neuen Lead.`}
          </Alert>
        ) : null}

        {fehler ? (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setFehler('')}>
            {fehler}
          </Alert>
        ) : null}

        {gesendet ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            Übergabe erfolgreich — der Exportbeleg ist am Vorgang gespeichert.
          </Alert>
        ) : (
          <>
            {/* Application-Kernfelder — der Rest kommt aus Firma/Antragsteller. */}
            <Stack direction="row" flexWrap="wrap" gap={1.5} mb={2}>
              <TextField
                select
                size="small"
                label="Produkt"
                value={eingaben.product ?? 'credit'}
                onChange={setze('product')}
                sx={{ minWidth: 180 }}
              >
                {FINCOMPARE_PRODUKTE.map((p) => (
                  <MenuItem key={p.wert} value={p.wert}>
                    {p.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                size="small"
                label="Finanzierungsbetrag (€)"
                value={eingaben.financing_amount ?? ''}
                onChange={setze('financing_amount')}
                sx={{ minWidth: 180 }}
              />
              <TextField
                size="small"
                label="Laufzeit (Monate)"
                value={eingaben.term ?? ''}
                onChange={setze('term')}
                sx={{ minWidth: 150 }}
              />
              <TextField
                select
                size="small"
                label="Verwendungszweck"
                value={Array.isArray(eingaben.purposes) ? (eingaben.purposes[0] ?? '') : ''}
                onChange={(e) => setEingaben((x) => ({ ...x, purposes: [e.target.value] }))}
                sx={{ minWidth: 280 }}
              >
                {FINCOMPARE_ZWECKE.map((z) => (
                  <MenuItem key={z} value={z}>
                    {z.length > 60 ? `${z.slice(0, 60)}…` : z}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            {laedt ? (
              <Stack alignItems="center" py={2}>
                <CircularProgress size={22} />
              </Stack>
            ) : vorschau ? (
              <>
                <Stack direction="row" alignItems="center" gap={1} mb={1}>
                  <Typography fontSize={14} fontWeight={700}>
                    Vorschau der Übergabedaten
                  </Typography>
                  <Chip
                    size="small"
                    color={fehlend.length ? 'warning' : 'success'}
                    label={
                      fehlend.length
                        ? `${fehlend.length} Pflichtfeld${fehlend.length === 1 ? '' : 'er'} fehlen`
                        : 'vollständig'
                    }
                    sx={{ height: 21, fontSize: 12 }}
                  />
                </Stack>

                {fehlend.length ? (
                  <Alert severity="warning" sx={{ mb: 1.5, fontSize: 13.5 }}>
                    {`Fehlt: ${fehlend.join(', ')} — bitte im Vorgang (Unternehmen/Personen) ergänzen oder oben eingeben.`}
                  </Alert>
                ) : null}

                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 1.5,
                    borderRadius: 1,
                    border: '1px solid var(--ef-rahmen)',
                    bgcolor: 'var(--ef-ton-blau)',
                    fontSize: 12.5,
                    maxHeight: 260,
                    overflow: 'auto'
                  }}
                >
                  {JSON.stringify(vorschau.payload, null, 2)}
                </Box>
              </>
            ) : null}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onSchliessen} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
        {!gesendet ? (
          <Button
            variant="contained"
            disabled={sendet || laedt || fehlend.length > 0}
            onClick={senden}
            startIcon={
              sendet ? <CircularProgress size={14} /> : <Icon icon="tabler:send" width={15} />
            }
            sx={{ textTransform: 'none' }}
          >
            An fynbiz senden
          </Button>
        ) : null}
      </DialogActions>
    </Dialog>
  );
}
