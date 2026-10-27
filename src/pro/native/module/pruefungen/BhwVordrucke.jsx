// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Originalbankvordrucke" — Teilpanel BHW Bausparkasse.
//
// Befüllt die Original-Vordrucke der BHW aus der Pro-Analyse:
//   · Immobilienübersicht (927 500 805) — je Bestandsobjekt ein PDF
//   · Selbstauskunft geschäftlich (927 330 102) — je selbständigem Betrieb
// Die Vorschau rechnet lokal (gleiches Mapping wie der Server), die PDFs baut
// /api/pro/vordrucke-bhw. Fehlende Angaben werden als Lücken ausgewiesen — sie
// werden bewusst nicht geraten.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';
import { bhwUebersicht } from './bhwFormular';

const KNOEPFE = [
  {
    schluessel: 'immobilienuebersicht',
    titel: 'Immobilienübersicht',
    icon: 'tabler:building-estate',
    zaehler: (u) => {
      const { objekte, blaetter } = u.immobilienuebersicht.anzahl;

      return `${objekte} Objekte${blaetter > objekte ? ` · ${blaetter} Blätter` : ''}`;
    }
  },
  {
    schluessel: 'selbstauskunftGeschaeftlich',
    titel: 'Selbstauskunft geschäftlich',
    icon: 'tabler:briefcase',
    zaehler: (u) => `${u.selbstauskunftGeschaeftlich.anzahl.betriebe} selbständige Betriebe`
  }
];

export default function BhwVordrucke({ daten }) {
  const [fehler, setFehler] = useState(null);
  const [erzeugt, setErzeugt] = useState(null);
  // Welcher Vordruck gerade erzeugt wird ('' = keiner) — der Server rechnet
  // noch einmal selbst, die Vorschau hier ist nur die Anzeige.
  const [laedt, setLaedt] = useState('');

  const uebersicht = useMemo(() => {
    try {
      return bhwUebersicht(daten ?? {});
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

  const erzeugen = async (schluessel, titel) => {
    setLaedt(schluessel);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/vordrucke-bhw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten, dokument: schluessel })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `${titel} fehlgeschlagen (HTTP ${antwort.status})`);
      }

      await speichere(antwort, `${titel}.pdf`);
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || `${titel} konnte nicht erzeugt werden.`);
    } finally {
      setLaedt('');
    }
  };

  if (uebersicht.fehler) {
    return (
      <Alert severity="warning" sx={{ fontSize: 13.5 }}>
        Vorschau der BHW-Vordrucke fehlgeschlagen: {uebersicht.fehler}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography fontSize={14} color={FARBEN.g600} mb={1.5}>
        Die Original-Vordrucke der BHW Bausparkasse werden aus der Pro-Analyse vorausgefüllt — die
        Immobilienübersicht (927 500 805) je Bestandsobjekt mit Einheiten und laufenden
        Finanzierungen, die Selbstauskunft geschäftlich (927 330 102) je selbständigem Betrieb in
        beiden Ausfertigungen (Bank und Kunde).
      </Typography>

      <Grid container spacing={1} mb={2}>
        <Grid item>
          <Chip
            size="small"
            icon={<Icon icon="tabler:building-estate" width={14} />}
            label={`Bestandsobjekte: ${uebersicht.immobilienuebersicht.anzahl.objekte}`}
            sx={{ fontSize: 12.5, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
          />
        </Grid>
        <Grid item>
          <Chip
            size="small"
            icon={<Icon icon="tabler:briefcase" width={14} />}
            label={`Selbständige Betriebe: ${uebersicht.selbstauskunftGeschaeftlich.anzahl.betriebe}`}
            sx={{ fontSize: 12.5, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
          />
        </Grid>
      </Grid>

      {uebersicht.luecken?.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 13.5, mb: 2 }}>
          <strong>Noch offen in den Vordrucken:</strong> {uebersicht.luecken.join(' · ')}
          <br />
          Diese Felder bleiben leer — sie werden nicht geschätzt.
        </Alert>
      )}

      {fehler && (
        <Alert severity="error" sx={{ fontSize: 13.5, mb: 2 }}>
          {fehler}
        </Alert>
      )}

      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        {KNOEPFE.map((knopf) => (
          <Button
            key={knopf.schluessel}
            variant="outlined"
            size="small"
            disabled={!!laedt}
            startIcon={
              laedt === knopf.schluessel ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <Icon icon={knopf.icon} />
              )
            }
            sx={{ textTransform: 'none', fontSize: 13.5 }}
            onClick={() => erzeugen(knopf.schluessel, knopf.titel)}
          >
            {knopf.titel}
            <Typography component="span" fontSize={12.5} color={FARBEN.g500} ml={0.75}>
              ({knopf.zaehler(uebersicht)})
            </Typography>
          </Button>
        ))}
        <Button
          variant="contained"
          size="small"
          disabled={!!laedt}
          startIcon={
            laedt === 'alle' ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:package" />
            )
          }
          sx={{ textTransform: 'none', fontSize: 13.5 }}
          onClick={() => erzeugen('alle', 'Vordrucke-BHW')}
        >
          Alle Vordrucke erzeugen
        </Button>
        {erzeugt && (
          <Typography fontSize={12.5} color={FARBEN.gruenD}>
            Zuletzt erzeugt um {erzeugt} Uhr
          </Typography>
        )}
      </Stack>

      <Alert severity="info" sx={{ fontSize: 12.5, mt: 2 }}>
        Die BHW-Vordrucke sind flache PDFs ohne Formularfelder — die Angaben werden fest in den
        Vordruck gedruckt und sind am Bildschirm nicht mehr änderbar. Betriebszahlen der
        Selbstauskunft geschäftlich (Bilanz/BWA, Vermögen, Fremdkapital) trägt der Kunde bzw. der
        Steuerberater nach. Vor der Weitergabe an Kunde oder Bank die Angaben prüfen und
        unterschreiben lassen.
      </Alert>
    </Box>
  );
}
