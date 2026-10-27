// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Originalbankvordrucke" — Teilpanel Volksbank pur eG.
//
// Befüllt den Original-Fragebogen „Darlehensnehmer mit gewerblichen
// Einkünften" (Stand 04.07.2024, 4 Seiten) je selbständigem Betrieb aus der
// Pro-Analyse. Die Vorschau rechnet lokal (gleiches Mapping wie der Server),
// das PDF baut /api/pro/vordrucke-volksbank. Fehlende Angaben werden als
// Lücken ausgewiesen — sie werden bewusst nicht geraten.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';
import { volksbankUebersicht } from './volksbankFormular';

export default function VolksbankVordrucke({ daten }) {
  const [fehler, setFehler] = useState(null);
  const [erzeugt, setErzeugt] = useState(null);
  const [laedt, setLaedt] = useState(false);

  const uebersicht = useMemo(() => {
    try {
      return volksbankUebersicht(daten ?? {});
    } catch (e) {
      return { fehler: e?.message };
    }
  }, [daten]);

  /** Dateiname kommt aus dem Content-Disposition-Kopf, nicht geraten. */
  const speichere = async (antwort, ersatzname) => {
    const kopf = antwort.headers.get('Content-Disposition') || '';
    const name = /filename="([^"]+)"/.exec(kopf)?.[1] || ersatzname;
    const blob = await antwort.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const erzeugen = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/vordrucke-volksbank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten, dokument: 'fragebogenGewerblich' })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `Fragebogen fehlgeschlagen (HTTP ${antwort.status})`);
      }

      await speichere(antwort, 'Fragebogen-gewerblich-VB-pur.pdf');
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || 'Fragebogen konnte nicht erzeugt werden.');
    } finally {
      setLaedt(false);
    }
  };

  if (uebersicht.fehler) {
    return (
      <Alert severity="warning" sx={{ fontSize: 12 }}>
        Vorschau des Volksbank-Fragebogens fehlgeschlagen: {uebersicht.fehler}
      </Alert>
    );
  }

  const betriebe = uebersicht.fragebogenGewerblich.anzahl.betriebe;

  return (
    <Box>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Der Original-Fragebogen „Darlehensnehmer mit gewerblichen Einkünften" der Volksbank pur eG
        (Stand 04.07.2024, 4 Seiten) wird je selbständigem Betrieb aus der Pro-Analyse vorausgefüllt
        — Firma, Rechtsform, Register, Branche, Gründung und „selbständig seit".
      </Typography>

      <Grid container spacing={1} mb={2}>
        <Grid item>
          <Chip
            size="small"
            icon={<Icon icon="tabler:briefcase" width={14} />}
            label={`Selbständige Betriebe: ${betriebe}`}
            sx={{ fontSize: 11, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
          />
        </Grid>
      </Grid>

      {uebersicht.luecken?.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 12, mb: 2 }}>
          <strong>Noch offen im Fragebogen:</strong> {uebersicht.luecken.join(' · ')}
          <br />
          Diese Felder bleiben leer — sie werden nicht geschätzt.
        </Alert>
      )}

      {fehler && (
        <Alert severity="error" sx={{ fontSize: 12, mb: 2 }}>
          {fehler}
        </Alert>
      )}

      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Button
          variant="contained"
          size="small"
          disabled={laedt || !betriebe}
          startIcon={
            laedt ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:file-download" />
            )
          }
          sx={{ textTransform: 'none', fontSize: 12 }}
          onClick={erzeugen}
        >
          Fragebogen gewerbliche Einkünfte erzeugen
        </Button>
        {erzeugt && (
          <Typography fontSize={11.5} color={FARBEN.gruenD}>
            Zuletzt erzeugt um {erzeugt} Uhr
          </Typography>
        )}
      </Stack>

      <Alert severity="info" sx={{ fontSize: 11.5, mt: 2 }}>
        Der Fragebogen ist ein flaches PDF ohne Formularfelder — die Angaben werden fest in den
        Vordruck gedruckt. Die Einschätzungen (künftige Entwicklung, Investitionen, Kundenstruktur,
        Risiken) trägt der Kunde selbst ein. Vor der Weitergabe an die Bank prüfen und
        unterschreiben lassen.
      </Alert>
    </Box>
  );
}
