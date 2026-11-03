// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Reiter „Tarifpflege (Admin)" (nur über ?mode=admin erreichbar).
//
// Nativer Nachbau von renderTariffTable()/renderHeaderStats()/handleImport() und
// des JSON-Bereichs aus easyhypo/public/easymod.html. Das Formular selbst liegt
// in ./TarifFormular.
//
// Gespeichert wird in der Datenbank (./datenquelle), nicht mehr im
// localStorage. Ein eventuell vorhandener Altbestand aus dem iframe-Stand wird
// erkannt und kann per Knopfdruck übernommen werden — er wird dabei NICHT
// gelöscht, damit der alte Stand notfalls noch da ist.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import TarifFormular from './TarifFormular';
import { BEISPIEL_TARIFE, FARBEN, TEXTE } from './konstanten';
import {
  formatMoney,
  formatPercent,
  labelZweck,
  normalisiereTarif,
  nurKatalogfelder,
  textMassnahmenliste,
  truthy
} from './formatierung';
import { altbestandLesen } from './datenquelle';

/**
 * Konditionsspalte der Tabelle (Original: rateText).
 *
 * Die Zweige für Kombikredit (VF-/Darlehenszins) und Bausparvertrag
 * (Habenzins) sind mit dem Zuschnitt auf das Modernisierungsdarlehen entfallen
 * (Martin 06.08.2026).
 */
function konditionsText(t) {
  return `Soll ${formatPercent(t.blankoNominalRate)} · Effektiv ${formatPercent(
    t.blankoEffectiveRate
  )}`;
}

const KOPF_SX = { fontSize: '.74rem', fontWeight: 700, color: '#616161' };

export default function TarifPflege({
  tarife,
  onAnlegen,
  onAktualisieren,
  onLoeschen,
  onImportieren,
  schreibbar,
  onMeldung
}) {
  const [entwurf, setzeEntwurf] = React.useState(null);
  const [jsonText, setzeJsonText] = React.useState('');
  const [altbestand, setzeAltbestand] = React.useState(null);
  const formularRef = React.useRef(null);

  React.useEffect(() => {
    setzeAltbestand(altbestandLesen());
  }, []);

  const anbieterAnzahl = React.useMemo(
    () => new Set(tarife.map((t) => t.provider).filter(Boolean)).size,
    [tarife]
  );

  function zumFormular() {
    // Nach „Neuer Tarif"/„Bearbeiten" springt das Original an den Formularanker.
    window.requestAnimationFrame(() => {
      formularRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function neuerTarif() {
    // Leerer Satz → normalisiereTarif füllt alle Defaults des Feldkatalogs,
    // productType inklusive ('direct' ist seit dem Zuschnitt der einzige Wert).
    // Vorher stand hier ein hart gesetztes 'combo' — das gibt es nicht mehr.
    setzeEntwurf(normalisiereTarif({}));
    zumFormular();
  }

  function bearbeite(t) {
    setzeEntwurf({ ...t });
    zumFormular();
  }

  async function speichere() {
    if (!entwurf) return;
    const vorhanden = tarife.some((t) => t.id === entwurf.id);
    const ergebnis = vorhanden
      ? await onAktualisieren(entwurf.id, entwurf)
      : await onAnlegen(entwurf);
    if (ergebnis?.ok) {
      setzeEntwurf(null);
      onMeldung?.(vorhanden ? 'Tarif gespeichert.' : 'Tarif angelegt.');
    } else {
      onMeldung?.(ergebnis?.fehler || 'Speichern fehlgeschlagen.', 'error');
    }
  }

  async function loesche(t) {
    if (typeof window !== 'undefined' && !window.confirm(TEXTE.tarifLoeschenFrage)) return;
    const ergebnis = await onLoeschen(t.id);
    if (ergebnis?.ok) onMeldung?.('Tarif gelöscht.');
    else onMeldung?.(ergebnis?.fehler || 'Löschen fehlgeschlagen.', 'error');
  }

  function jsonErzeugen() {
    setzeJsonText(JSON.stringify(tarife.map(nurKatalogfelder), null, 2));
    onMeldung?.('JSON erzeugt — kann kopiert werden.');
  }

  async function jsonImportieren() {
    let geparst;
    try {
      geparst = JSON.parse(jsonText);
    } catch {
      onMeldung?.('Das JSON konnte nicht gelesen werden.', 'error');

      return;
    }
    if (!Array.isArray(geparst) || !geparst.length) {
      onMeldung?.('Erwartet wird eine nicht-leere Liste von Tarifen.', 'error');

      return;
    }
    await ersetzeBestand(geparst.map(normalisiereTarif), `${geparst.length} Tarife importiert.`);
  }

  async function ersetzeBestand(liste, erfolgstext) {
    if (
      typeof window !== 'undefined' &&
      tarife.length &&
      !window.confirm(
        `Der bisherige Bestand (${tarife.length} Tarife) wird dabei ERSETZT. Fortfahren?`
      )
    ) {
      return;
    }
    const ergebnis = await onImportieren(liste);
    if (ergebnis?.ok) onMeldung?.(erfolgstext);
    else onMeldung?.(ergebnis?.fehler || 'Import fehlgeschlagen.', 'error');
  }

  return (
    <Box>
      {!schreibbar && (
        <Alert severity="warning" sx={{ mb: 2, fontSize: '.82rem' }}>
          Die Tarif-Datenbank ist nicht erreichbar — angezeigt werden Demo-Tarife. Änderungen werden
          derzeit nicht gespeichert.
        </Alert>
      )}

      {altbestand && (
        <Alert
          severity="info"
          sx={{ mb: 2, fontSize: '.82rem' }}
          action={
            <Button
              size="small"
              disabled={!schreibbar}
              onClick={() =>
                ersetzeBestand(
                  altbestand.tarife,
                  `${altbestand.tarife.length} Tarife aus dem Altbestand übernommen.`
                )
              }
            >
              Übernehmen
            </Button>
          }
        >
          {`In diesem Browser liegt noch ein Tarifbestand aus dem alten EasyMod-Stand (${altbestand.tarife.length} Tarife, Schlüssel ${altbestand.schluessel}). Er kann einmalig in die Datenbank übernommen werden; der alte Eintrag bleibt dabei erhalten.`}
        </Alert>
      )}

      {/* ── Tarifliste ───────────────────────────────────────────────── */}
      <Paper variant="outlined" sx={{ mb: 2.25, overflow: 'hidden' }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap={1}
          flexWrap="wrap"
          sx={{
            px: 2,
            py: 1.5,
            background: `linear-gradient(90deg, ${FARBEN.combo}, #1976d2)`,
            color: '#fff'
          }}
        >
          <Box>
            <Typography sx={{ fontSize: '.95rem', fontWeight: 700 }}>
              {TEXTE.tarifeTitel}
            </Typography>
            <Typography sx={{ fontSize: '.76rem', opacity: 0.9 }}>
              {`${tarife.length} ${tarife.length === 1 ? 'Tarif' : 'Tarife'} · ${anbieterAnzahl} Anbieter`}
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<Icon icon="mdi:plus" />}
            onClick={neuerTarif}
            sx={{
              background: 'var(--ef-karte)',
              color: FARBEN.combo,
              fontWeight: 700,
              '&:hover': { background: 'var(--ef-flaeche-stark)' }
            }}
          >
            Neuer Tarif
          </Button>
        </Stack>

        {!tarife.length ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '1.5rem', mb: 1 }}>🏦</Typography>
            <Typography sx={{ fontWeight: 600, color: 'var(--ef-tinte)', mb: 0.5 }}>
              {TEXTE.tarifeLeerTitel}
            </Typography>
            <Typography sx={{ fontSize: '.78rem', color: FARBEN.gedaempft }}>
              {TEXTE.tarifeLeerText}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ maxHeight: 380, overflow: 'auto' }}>
            <Table size="small" stickyHeader sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ ...KOPF_SX, width: 30 }}>#</TableCell>
                  <TableCell sx={KOPF_SX}>Anbieter / Produkt</TableCell>
                  <TableCell sx={KOPF_SX}>Art</TableCell>
                  <TableCell sx={KOPF_SX}>Betrag</TableCell>
                  <TableCell sx={KOPF_SX}>Konditionen</TableCell>
                  <TableCell sx={KOPF_SX}>Hinweis</TableCell>
                  <TableCell sx={{ ...KOPF_SX, width: 170 }}>Aktionen</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tarife.map((t, i) => (
                  <TableRow key={t.id} hover>
                    <TableCell sx={{ color: FARBEN.gedaempft, fontSize: '.78rem' }}>
                      {i + 1}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: '.82rem', fontWeight: 700 }}>
                        {t.provider}
                      </Typography>
                      <Typography sx={{ fontSize: '.75rem', color: 'var(--ef-text-leise)' }}>
                        {t.product}
                        {t.tariffCode ? ` · ${t.tariffCode}` : ''}
                      </Typography>
                      <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft }}>
                        {textMassnahmenliste(t.allowedMeasures)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" gap={0.5} alignItems="center">
                        {/* Die Produktart-Plakette ist mit dem Zuschnitt auf
                            das Modernisierungsdarlehen bedeutungslos geworden
                            (nur noch 'direct'). An ihre Stelle tritt die
                            Angabe, ob der Tarif einen Verwendungsnachweis
                            verlangt — die unterscheidet die Tarife wirklich. */}
                        {truthy(t.proofRequired) && (
                          <Chip
                            size="small"
                            label="Nachweis"
                            sx={{
                              height: 20,
                              fontSize: '.66rem',
                              bgcolor: 'var(--ef-ton-orange)',
                              color: '#e65100'
                            }}
                          />
                        )}
                        {truthy(t.demo) && (
                          <Chip size="small" label="Demo" sx={{ height: 20, fontSize: '.66rem' }} />
                        )}
                      </Stack>
                      <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft, mt: '3px' }}>
                        {labelZweck(t.purpose)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontSize: '.78rem', whiteSpace: 'nowrap' }}>
                      {`${formatMoney(t.minAmount)}–${formatMoney(t.maxAmount)}`}
                    </TableCell>
                    <TableCell sx={{ fontSize: '.78rem' }}>
                      {konditionsText(t)}
                      <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft }}>
                        {t.badge || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: '.76rem',
                        color: 'var(--ef-text-leise)',
                        maxWidth: 160,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {t.notes || '—'}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" gap={0.75} flexWrap="wrap">
                        <Button size="small" variant="outlined" onClick={() => bearbeite(t)}>
                          Bearbeiten
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          disabled={!schreibbar}
                          onClick={() => loesche(t)}
                        >
                          <Icon icon="mdi:delete-outline" />
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Paper>

      {/* ── Formular ─────────────────────────────────────────────────── */}
      <Box ref={formularRef}>
        {entwurf && (
          <Paper variant="outlined" sx={{ p: 2, mb: 2.25 }}>
            <TarifFormular
              tarif={entwurf}
              bearbeitet={tarife.some((t) => t.id === entwurf.id)}
              onAendern={setzeEntwurf}
              onSpeichern={speichere}
              onAbbrechen={() => setzeEntwurf(null)}
            />
          </Paper>
        )}
      </Box>

      {/* ── JSON Import / Export ─────────────────────────────────────── */}
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box sx={{ px: 2, py: 1.25, background: '#616161', color: 'var(--ef-karte)' }}>
          <Typography sx={{ fontSize: '.9rem', fontWeight: 700 }}>
            📦 JSON Import / Export & Demo-Daten
          </Typography>
        </Box>
        <Box
          sx={{
            p: 2,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 2
          }}
        >
          <Box>
            <TextField
              fullWidth
              multiline
              minRows={6}
              size="small"
              label="Tarifdaten (JSON)"
              placeholder='[{"provider":"LBS Süd",...}]'
              value={jsonText}
              onChange={(e) => setzeJsonText(e.target.value)}
              InputProps={{ sx: { fontFamily: 'inherit', fontSize: '.75rem' } }}
            />
            <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ mt: 1 }}>
              <Button size="small" variant="outlined" onClick={jsonErzeugen}>
                JSON erzeugen
              </Button>
              <Button
                size="small"
                variant="contained"
                disabled={!schreibbar}
                onClick={jsonImportieren}
                sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
              >
                JSON importieren
              </Button>
              <Button
                size="small"
                disabled={!schreibbar}
                onClick={() =>
                  ersetzeBestand(
                    BEISPIEL_TARIFE.map(normalisiereTarif),
                    `${BEISPIEL_TARIFE.length} Demo-Tarife geladen.`
                  )
                }
              >
                Demo-Tarife laden
              </Button>
            </Stack>
          </Box>
          <Box>
            <Alert severity="info" sx={{ fontSize: '.8rem' }}>
              <strong>Aufruf der Tarifpflege:</strong> Dieser Reiter ist bewusst nur über
              <Box
                component="code"
                sx={{
                  mx: 0.5,
                  px: 0.75,
                  background: 'var(--ef-karte)',
                  borderRadius: 0.5,
                  fontSize: '.9em'
                }}
              >
                /easymod?mode=admin
              </Box>
              erreichbar — in der Beratung soll er nicht im Weg stehen.
            </Alert>
            <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ mt: 1 }}>
              <Chip size="small" label="?mode=widget = Kundenwidget" />
              <Chip size="small" label="?mode=admin = Tarifpflege" />
              <Chip size="small" label="?mode=blanko = Blankodarlehen" />
            </Stack>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
