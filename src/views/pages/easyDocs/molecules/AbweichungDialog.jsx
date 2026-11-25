import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

import { setzePfad } from '../../../../moduleNativ/easydocs/kiSelbstauskunft';
import { saveLoanApplicationApi, showLoanApplicationApi } from '@/services/api/private';

/**
 * EasyDocs — Abweichungen zwischen KI-Auslesung und Selbstauskunft.
 *
 * MARTINS AUFTRAG (30.08.2026): „die daten könnten nun direkt in die
 * Selbstauskunft übernommen werden, bzw. eingabefehler in Easybaufi
 * korrigiert werden". Leere Felder füllt die Pipeline automatisch; BELEGTE
 * Felder werden NIE still überschrieben — weicht der Dokumentwert ab, landet
 * er hier und der Vermittler entscheidet je Feld per Haken. Erst „Übernehmen"
 * schreibt (frischer show→save, damit zwischenzeitliche Änderungen der
 * KI-Übernahme nicht verloren gehen).
 */

const FELD_LABELS = {
  vorname: 'Vorname',
  nachname: 'Nachname',
  geburtsdatum: 'Geburtsdatum',
  geburtsort: 'Geburtsort',
  strasse: 'Straße',
  hausnummer: 'Hausnummer',
  plz: 'PLZ',
  ort: 'Ort',
  wohnhaftSeit: 'Wohnhaft seit',
  email: 'E-Mail',
  telefonVorwahl: 'Telefon-Vorwahl',
  telefonNummer: 'Telefonnummer',
  steuerId: 'Steuer-ID',
  beruf: 'Beruf',
  arbeitgeber: 'Arbeitgeber',
  nettoEinkommenMonat: 'Nettoeinkommen/Monat',
  ausweisNummer: 'Ausweisnummer',
  ausweisAusstellungsdatum: 'Ausweis ausgestellt am',
  ausweisAusstellungsbehoerde: 'Ausstellungsbehörde'
};

const AT_LABEL = { firstApplicant: 'AT1', secondApplicant: 'AT2' };

function AbweichungDialog({ fallId, abweichungen, onSchliessen, onUebernommen }) {
  const [gewaehlt, setGewaehlt] = useState(() => abweichungen.map((_, i) => i));
  const [laeuft, setLaeuft] = useState(false);

  const umschalten = (i) =>
    setGewaehlt((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const uebernehmen = async () => {
    const auswahl = abweichungen.filter((_, i) => gewaehlt.includes(i));
    if (!auswahl.length) {
      onSchliessen();

      return;
    }
    setLaeuft(true);
    try {
      const show = await showLoanApplicationApi(fallId);
      if (!show?.success) throw new Error('Vorgang konnte nicht gelesen werden');
      let households = Array.isArray(show?.data?.application?.households)
        ? show.data.application.households
        : [];
      auswahl.forEach((a) => {
        const pfad = String(a.pfad).replace(/^households\./, '');
        households = setzePfad(households, pfad, a.neu);
      });
      const gespeichert = await saveLoanApplicationApi(fallId, { households });
      if (!gespeichert?.success) throw new Error('Speichern am Vorgang fehlgeschlagen');
      toast.success(
        `${auswahl.length} Feld${auswahl.length === 1 ? '' : 'er'} aus dem Dokument in die Selbstauskunft korrigiert.`
      );
      if (typeof onUebernommen === 'function') onUebernommen();
      onSchliessen();
    } catch (f) {
      toast.error(f?.message || 'Korrektur fehlgeschlagen');
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <Dialog open onClose={laeuft ? undefined : onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 15 }}>
        <Icon icon="tabler:alert-triangle" width={18} color="#e08a00" />
        Abweichungen zwischen Dokument und Selbstauskunft
      </DialogTitle>
      <DialogContent dividers>
        <Typography sx={{ fontSize: 12.5, color: 'var(--ef-text-leise)', mb: 1.5 }}>
          Diese Felder sind in der Akte bereits gefüllt, das Dokument nennt aber andere Werte.
          Angehakte Werte werden beim Übernehmen in die Selbstauskunft geschrieben — nichts passiert
          automatisch.
        </Typography>
        <Stack gap={1}>
          {abweichungen.map((a, i) => (
            <Stack
              key={`${a.pfad}-${i}`}
              direction="row"
              alignItems="flex-start"
              gap={1}
              sx={{
                border: '1px solid #e0e4ea',
                borderRadius: '6px',
                p: 1,
                bgcolor: gewaehlt.includes(i) ? 'var(--ef-ton-blau)' : 'transparent'
              }}
            >
              <Checkbox
                size="small"
                checked={gewaehlt.includes(i)}
                onChange={() => umschalten(i)}
                sx={{ p: 0.25, mt: 0.25 }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                  {FELD_LABELS[a.feld] ?? a.feld}
                  <Typography
                    component="span"
                    sx={{ fontSize: 11, color: 'var(--ef-text-leise)', ml: 0.75 }}
                  >
                    {AT_LABEL[a.applicant] ?? ''}
                    {a.dokument ? ` · ${a.dokument}` : ''}
                  </Typography>
                </Typography>
                <Typography sx={{ fontSize: 12 }}>
                  <Typography
                    component="span"
                    sx={{ fontSize: 12, color: '#b3261e', textDecoration: 'line-through' }}
                  >
                    {String(a.bisher)}
                  </Typography>
                  {' → '}
                  <Typography
                    component="span"
                    sx={{ fontSize: 12, fontWeight: 700, color: '#1b7f3b' }}
                  >
                    {String(a.neu)}
                  </Typography>
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button size="small" onClick={onSchliessen} disabled={laeuft}>
          Nicht übernehmen
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={uebernehmen}
          disabled={laeuft || !gewaehlt.length}
          startIcon={
            laeuft ? <CircularProgress size={12} /> : <Icon icon="tabler:check" width={14} />
          }
        >
          {gewaehlt.length} Feld{gewaehlt.length === 1 ? '' : 'er'} übernehmen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AbweichungDialog;
