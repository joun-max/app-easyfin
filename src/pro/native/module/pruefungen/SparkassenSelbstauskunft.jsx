// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Selbstauskunft Sparkassen" — befüllt den Original-Vordruck
// (DSV 194252000, gilt für alle Sparkassen) aus der Pro-Analyse.
//
// Die Vorschau rechnet lokal (gleiches Mapping wie der Server), das PDF baut
// /api/pro/selbstauskunft-sparkasse. Fehlende Angaben werden als Lücken
// ausgewiesen — sie werden bewusst nicht geraten.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';
import { anlagenUebersicht } from './sparkassenAnlagen';
import { sparkassenSelbstauskunft } from './sparkassenFormular';

/**
 * Anlagen, die die Sparkassen zusätzlich zur Selbstauskunft verlangen. Sie
 * entstehen aus DENSELBEN Falldaten wie der Vordruck (eine Lesestelle) über
 * /api/pro/anlagen-sparkasse.
 */
// Exportiert seit 24.08.2026: das AngebotDetailModal (Reiter „Dokumente &
// Unterlagen") zeigt je Angebot die passenden Zusatzformulare an und matcht
// über diesen Katalog (Martin: „diese beiden hier mit den Angeboten matchen").
export const ANLAGEN_KNOEPFE = [
  {
    schluessel: 'mietaufstellung',
    titel: 'Mietaufstellung',
    icon: 'tabler:building-community',
    zaehler: (u) => `${u.mietaufstellung.anzahl.objekte} vermietete Objekte`
  },
  {
    schluessel: 'vermoegensaufstellung',
    titel: 'Vermögensaufstellung',
    icon: 'tabler:pig-money',
    zaehler: (u) =>
      `${u.vermoegensaufstellung.anzahl.immobilien} Immobilien · ${u.vermoegensaufstellung.anzahl.kapital} Kapitalanlagen`
  },
  {
    schluessel: 'bankenspiegel',
    titel: 'Bankenspiegel',
    icon: 'tabler:credit-card',
    zaehler: (u) => `${u.bankenspiegel.anzahl.positionen} Verbindlichkeiten`
  },
  {
    schluessel: 'zusatzformular',
    titel: 'Zusatzformular (je Objekt)',
    icon: 'tabler:file-text',
    zaehler: (u) => `${u.zusatzformular.anzahl.objekte} Objekte`
  }
];

const ZAEHLER = [
  { schluessel: 'felder', label: 'Felder befüllt', icon: 'tabler:forms' },
  { schluessel: 'kinder', label: 'Kinder', icon: 'tabler:baby-carriage' },
  { schluessel: 'vermoegen', label: 'Vermögenswerte', icon: 'tabler:pig-money' },
  { schluessel: 'immobilien', label: 'Immobilien', icon: 'tabler:building-estate' },
  { schluessel: 'finanzierungen', label: 'Finanzierungen', icon: 'tabler:credit-card' },
  { schluessel: 'absicherungen', label: 'Absicherungen', icon: 'tabler:shield-half' },
  { schluessel: 'versicherungen', label: 'Versicherungsbeiträge', icon: 'tabler:shield-check' }
];

export default function SparkassenSelbstauskunft({ daten, kunde = {} }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [erzeugt, setErzeugt] = useState(null);
  // Welche Anlage gerade erzeugt wird ('' = keine) — der Server rechnet noch
  // einmal selbst, die Vorschau hier ist nur die Anzeige.
  const [anlageLaedt, setAnlageLaedt] = useState('');

  const satz = useMemo(() => {
    try {
      return sparkassenSelbstauskunft(daten ?? {});
    } catch (e) {
      return {
        werte: {},
        listen: {},
        luecken: [`Vorschau fehlgeschlagen: ${e?.message}`],
        anzahl: {}
      };
    }
  }, [daten]);

  const anlagen = useMemo(() => {
    try {
      return anlagenUebersicht(daten ?? {});
    } catch (e) {
      return { fehler: e?.message };
    }
  }, [daten]);

  /**
   * Lädt eine Datei aus einer Antwort herunter. Die Route liefert je nach Lage
   * eine einzelne Datei oder ein ZIP (mehrere Blätter/Objekte) — der Dateiname
   * steht deshalb im Content-Disposition-Kopf und wird nicht hier geraten.
   */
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

  const anlageErzeugen = async (schluessel, titel) => {
    setAnlageLaedt(schluessel);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/anlagen-sparkasse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten, dokument: schluessel })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `${titel} fehlgeschlagen (HTTP ${antwort.status})`);
      }

      await speichere(antwort, `${titel}.xlsx`);
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || `${titel} konnte nicht erzeugt werden.`);
    } finally {
      setAnlageLaedt('');
    }
  };

  const erzeugen = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/selbstauskunft-sparkasse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `PDF fehlgeschlagen (HTTP ${antwort.status})`);
      }

      const blob = await antwort.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        `Selbstauskunft-Sparkasse-${satz.werte.NAME1 || kunde.name || 'Kunde'}.pdf`.replace(
          /\s+/g,
          '-'
        );
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || 'PDF konnte nicht erzeugt werden.');
    } finally {
      setLaedt(false);
    }
  };

  return (
    <Box>
      <Typography fontSize={14} color={FARBEN.g600} mb={1.5}>
        Der Original-Vordruck der Sparkassen-Finanzgruppe (DSV 194252000) wird aus der Pro-Analyse
        vorausgefüllt — Personendaten, Einnahmen/Ausgaben, Vermögen, Immobilien und laufende
        Finanzierungen. Der Vordruck gilt für alle Sparkassen.
      </Typography>

      <Grid container spacing={1} mb={2}>
        {ZAEHLER.map((z) => (
          <Grid item key={z.schluessel}>
            <Chip
              size="small"
              icon={<Icon icon={z.icon} width={14} />}
              label={`${z.label}: ${satz.anzahl?.[z.schluessel] ?? 0}`}
              sx={{ fontSize: 12.5, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD, fontWeight: 600 }}
            />
          </Grid>
        ))}
      </Grid>

      {satz.luecken?.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 13.5, mb: 2 }}>
          <strong>Noch offen im Vordruck:</strong> {satz.luecken.join(' · ')}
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
        <Button
          variant="contained"
          size="small"
          disabled={laedt}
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
          Sparkassen-Selbstauskunft erzeugen
        </Button>
        {erzeugt && (
          <Typography fontSize={12.5} color={FARBEN.gruenD}>
            Zuletzt erzeugt um {erzeugt} Uhr
          </Typography>
        )}
      </Stack>

      {/* ── Anlagen, die die Sparkassen zusätzlich verlangen ─────────────── */}
      <Box mt={3} pt={2.5} borderTop={`1px solid ${FARBEN.g200}`}>
        <Typography fontSize={14} fontWeight={700} color={FARBEN.g700} mb={0.5}>
          Anlagen zur Selbstauskunft
        </Typography>
        <Typography fontSize={14} color={FARBEN.g600} mb={1.5}>
          Mietaufstellung, Vermögensaufstellung und Bankenspiegel entstehen in den
          Original-Excel-Vordrucken, das Zusatzformular im Original-Vordruck der Sparkasse — je
          Objekt eines. Gerechnet wird aus derselben Quelle wie die Selbstauskunft. Reichen die
          Zeilen eines Vordrucks nicht, entsteht ein weiteres Blatt; die Dateien kommen dann als
          ZIP.
        </Typography>

        {anlagen.fehler ? (
          <Alert severity="warning" sx={{ fontSize: 13.5, mb: 1.5 }}>
            Vorschau der Anlagen fehlgeschlagen: {anlagen.fehler}
          </Alert>
        ) : (
          <Stack direction="row" gap={1} flexWrap="wrap">
            {ANLAGEN_KNOEPFE.map((anlage) => (
              <Button
                key={anlage.schluessel}
                variant="outlined"
                size="small"
                disabled={!!anlageLaedt}
                startIcon={
                  anlageLaedt === anlage.schluessel ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <Icon icon={anlage.icon} />
                  )
                }
                sx={{ textTransform: 'none', fontSize: 13.5 }}
                onClick={() => anlageErzeugen(anlage.schluessel, anlage.titel)}
              >
                {anlage.titel}
                <Typography component="span" fontSize={12.5} color={FARBEN.g500} ml={0.75}>
                  ({anlage.zaehler(anlagen)})
                </Typography>
              </Button>
            ))}
            <Button
              variant="contained"
              size="small"
              color="secondary"
              disabled={!!anlageLaedt}
              startIcon={
                anlageLaedt === 'alle' ? (
                  <CircularProgress size={14} color="inherit" />
                ) : (
                  <Icon icon="tabler:package" />
                )
              }
              sx={{ textTransform: 'none', fontSize: 13.5 }}
              onClick={() => anlageErzeugen('alle', 'Anlagen-Sparkasse')}
            >
              Alle Anlagen als ZIP
            </Button>
          </Stack>
        )}

        {anlagen.luecken?.length > 0 && (
          <Alert severity="warning" sx={{ fontSize: 13.5, mt: 1.5 }}>
            <strong>Noch offen in den Anlagen:</strong> {anlagen.luecken.join(' · ')}
            <br />
            Diese Felder bleiben leer — sie werden nicht geschätzt.
          </Alert>
        )}
      </Box>

      <Alert severity="info" sx={{ fontSize: 12.5, mt: 2 }}>
        Der Vordruck ist ein dynamisches XFA-Formular der Sparkassen-Finanzgruppe: Er zeigt die
        Inhalte nur im <strong>Adobe Acrobat/Reader</strong>. Browser-Vorschauen (Chrome, Edge,
        macOS) blenden stattdessen die Hinweisseite des Formulars ein — das ist kein Fehler der
        Befüllung. Vor der Weitergabe an Kunde oder Bank die Angaben prüfen und unterschreiben
        lassen.
      </Alert>
    </Box>
  );
}
