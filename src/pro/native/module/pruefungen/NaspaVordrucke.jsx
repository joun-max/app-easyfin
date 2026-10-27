// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Originalbankvordrucke" — Teilpanel Nassauische Sparkasse.
//
// Befüllt das Mietenverzeichnis der Naspa (Formular 000713) aus dem Baufi-Fall,
// je vermietetem Bestandsobjekt ein PDF. Die Vorschau rechnet lokal (gleiches
// Mapping wie der Server), die PDFs baut /api/pro/vordrucke-naspa. Fehlende
// Angaben werden als Lücken ausgewiesen — sie werden bewusst nicht geraten.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';
import { mietenverzeichnisse } from './naspaFormular';

export default function NaspaVordrucke({ daten }) {
  const [fehler, setFehler] = useState(null);
  const [erzeugt, setErzeugt] = useState(null);
  const [laedt, setLaedt] = useState(false);

  const satz = useMemo(() => {
    try {
      return mietenverzeichnisse(daten ?? {});
    } catch (e) {
      return { fehler: e?.message };
    }
  }, [daten]);

  const erzeugen = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/vordrucke-naspa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `Mietenverzeichnis fehlgeschlagen (HTTP ${antwort.status})`);
      }

      // Ein Objekt → PDF, mehrere → ZIP; der Name kommt aus dem Server-Kopf.
      const kopf = antwort.headers.get('Content-Disposition') || '';
      const name = /filename="([^"]+)"/.exec(kopf)?.[1] || 'Mietenverzeichnis-Naspa.pdf';
      const blob = await antwort.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || 'Mietenverzeichnis konnte nicht erzeugt werden.');
    } finally {
      setLaedt(false);
    }
  };

  if (satz.fehler) {
    return (
      <Alert severity="warning" sx={{ fontSize: 12 }}>
        Vorschau des Naspa-Mietenverzeichnisses fehlgeschlagen: {satz.fehler}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Das Mietenverzeichnis der Nassauischen Sparkasse (Formular 000713) wird aus dem Baufi-Fall
        vorausgefüllt — je vermietetem Objekt ein Vordruck mit Eigentümer, allen Mieteinheiten
        (Mieter, Lage, Fläche, Umlage, Nettomiete) und der Summe der Nettomieten. Belegte
        Mietabtretungen werden angekreuzt und auf Seite 2 erläutert.
      </Typography>

      <Grid container spacing={1} mb={2}>
        <Grid item>
          <Chip
            size="small"
            icon={<Icon icon="tabler:building-community" width={14} />}
            label={`Vermietete Objekte: ${satz.anzahl.objekte}`}
            sx={{ fontSize: 11, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
          />
        </Grid>
        <Grid item>
          <Chip
            size="small"
            icon={<Icon icon="tabler:users" width={14} />}
            label={`Mietzeilen: ${satz.anzahl.mieter}`}
            sx={{ fontSize: 11, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
          />
        </Grid>
      </Grid>

      {satz.luecken?.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 12, mb: 2 }}>
          <strong>Noch offen im Vordruck:</strong> {satz.luecken.join(' · ')}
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
          disabled={laedt || !satz.anzahl.objekte}
          startIcon={
            laedt ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:file-download" />
            )
          }
          sx={{ textTransform: 'none' }}
          onClick={erzeugen}
        >
          Naspa-Mietenverzeichnis erzeugen
        </Button>
        {erzeugt && (
          <Typography fontSize={11.5} color={FARBEN.gruenD}>
            Zuletzt erzeugt um {erzeugt} Uhr
          </Typography>
        )}
      </Stack>

      <Alert severity="info" sx={{ fontSize: 11.5, mt: 2 }}>
        Der Vordruck ist ein dynamisches XFA-Formular aus OSPlus: Er zeigt die Inhalte nur im{' '}
        <strong>Adobe Acrobat/Reader</strong>. Browser-Vorschauen blenden stattdessen die
        Hinweisseite des Formulars ein — das ist kein Fehler der Befüllung. Vor der Weitergabe prüft
        der Eigentümer die Angaben, beantwortet die beiden Schlussfragen und unterschreibt.
      </Alert>
    </Box>
  );
}
