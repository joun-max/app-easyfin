/**
 * ── Matching-Panel „blau direkt abgleichen" ──────────────────────────────────
 *
 * Zwei Schritte, dazwischen eine Bestätigung — bewusst so gebaut, weil hier als
 * einzige Stelle des Bereichs eine Verknüpfung ENTSTEHT.
 *
 *   1. „blau direkt abgleichen (Vorschau)"  → POST /api/blaudirekt/abgleich
 *      mit { trocken: true }. Zeigt vier Gruppen: gematcht · unsicher ·
 *      nur Suite · nur blau direkt, je Zeile mit BEGRÜNDUNG (welche Signale).
 *      Es wird garantiert nichts geschrieben.
 *
 *   2. „N Kunden zuordnen"  → Bestätigungsdialog → POST mit { zuordnen: true }.
 *      Legt nur FEHLENDE Verknüpfungen an (Collection `kundebrueckes`);
 *      Vertragsbestand und Kundenstamm werden nicht angefasst. Unsichere Fälle
 *      werden NIE automatisch zugeordnet.
 *
 * Martins Direktive (verbatim, 29.07.2026): „ich möchte nicht, dass das aktuelle
 * update direkt unseren aktuellen datenstamm zerstört." Der Dialog benennt
 * deshalb ausdrücklich, was geschrieben wird und was nicht.
 */
import { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  Typography
} from '@mui/material';

import { abgleichVorschau, abgleichZuordnen } from './datenquelle';

const GRUPPEN = [
  { key: 'gematcht', label: 'Gematcht' },
  { key: 'unsicher', label: 'Unsicher' },
  { key: 'nurSuite', label: 'Nur Suite' },
  { key: 'nurBlaudirekt', label: 'Nur blau direkt' },
  { key: 'schonVerknuepft', label: 'Schon verknüpft' }
];

function Tabelle({ gruppe, zeilen }) {
  if (!zeilen?.length) {
    return (
      <Typography as="p" variant="body2" color="text.disabled" sx={{ p: 2 }}>
        Keine Einträge in dieser Gruppe.
      </Typography>
    );
  }

  const zeigtBestand = gruppe !== 'nurSuite';
  const zeigtSuite = gruppe !== 'nurBlaudirekt';

  return (
    <TableContainer sx={{ maxHeight: 420 }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            {zeigtSuite && <TableCell>Suite-Kunde</TableCell>}
            {zeigtBestand && <TableCell>Bestand (blau direkt / AMEISE)</TableCell>}
            <TableCell>Signale</TableCell>
            <TableCell>Begründung</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {zeilen.map((z, i) => (
            <TableRow key={`${z.externeKundeId || z.kundeId || i}`}>
              {zeigtSuite && (
                <TableCell>
                  <Typography as="p" variant="label2">
                    {z.suiteAnzeige || '—'}
                  </Typography>
                  <Typography as="p" variant="body2" color="text.secondary">
                    {z.suiteNummer}
                  </Typography>
                </TableCell>
              )}
              {zeigtBestand && (
                <TableCell>
                  <Typography as="p" variant="label2">
                    {z.bestandAnzeige || '—'}
                  </Typography>
                  <Typography as="p" variant="body2" color="text.secondary">
                    {z.bestandNummer}
                    {z.legacyId ? ` · ${z.legacyId}` : ''}
                  </Typography>
                </TableCell>
              )}
              <TableCell>
                <Stack direction="row" gap={0.5} flexWrap="wrap">
                  {(z.signale ?? []).map((s) => (
                    <Chip key={s} size="small" label={s} />
                  ))}
                  {!z.signale?.length && '—'}
                </Stack>
              </TableCell>
              <TableCell>
                <Typography as="p" variant="body2">
                  {z.begruendung || '—'}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function AbgleichPanel({ onZugeordnet }) {
  const [laeuft, setLaeuft] = useState(false);
  const [schreibt, setSchreibt] = useState(false);
  const [ergebnis, setErgebnis] = useState(null);
  const [fehler, setFehler] = useState('');
  const [gruppe, setGruppe] = useState('gematcht');
  const [dialog, setDialog] = useState(false);
  const [geschrieben, setGeschrieben] = useState(null);

  async function vorschau() {
    setLaeuft(true);
    setFehler('');
    setGeschrieben(null);
    try {
      const d = await abgleichVorschau({});
      setErgebnis(d);
      setGruppe('gematcht');
    } catch (e) {
      setFehler(e?.message || 'Abgleich fehlgeschlagen');
    } finally {
      setLaeuft(false);
    }
  }

  async function zuordnen() {
    setSchreibt(true);
    setFehler('');
    try {
      const d = await abgleichZuordnen({});
      setErgebnis(d);
      setGeschrieben(d?.geschrieben ?? null);
      setDialog(false);
      onZugeordnet?.(d);
    } catch (e) {
      setFehler(e?.message || 'Zuordnung fehlgeschlagen');
      setDialog(false);
    } finally {
      setSchreibt(false);
    }
  }

  const z = ergebnis?.zusammenfassung;
  const anzahlMatch = ergebnis?.gematcht?.length ?? 0;

  return (
    <Card sx={{ p: 3, mb: 3 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
      >
        <Box>
          <Typography as="p" variant="label1">
            Bestandsabgleich mit blau direkt
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            Die Vorschau vergleicht die Suite-Kunden mit dem AMEISE-Bestand (Name, Geburtsdatum,
            Adresse, E-Mail — ab zwei übereinstimmenden Signalen gilt es als Treffer). Es wird
            nichts geschrieben, solange die Zuordnung nicht ausdrücklich bestätigt wird.
          </Typography>
        </Box>
        <Stack direction="row" gap={2}>
          <Button
            variant="outlined"
            disabled={laeuft}
            startIcon={
              laeuft ? <CircularProgress size={16} /> : <Icon icon="mdi:compare-horizontal" />
            }
            onClick={vorschau}
          >
            blau direkt abgleichen (Vorschau)
          </Button>
          <Button
            variant="contained"
            disabled={!anzahlMatch || schreibt}
            startIcon={<Icon icon="mdi:link-variant" />}
            onClick={() => setDialog(true)}
          >
            {anzahlMatch} Kunden zuordnen
          </Button>
        </Stack>
      </Stack>

      {fehler && (
        <Typography as="p" variant="body2" color="error" mt={2}>
          {fehler}
        </Typography>
      )}

      {geschrieben && (
        <Box
          mt={2}
          sx={{
            backgroundColor: 'var(--ef-ton-gruen)',
            border: '1px solid #a5d6a7',
            borderRadius: '4px',
            p: 2
          }}
        >
          <Typography as="p" variant="label2">
            {geschrieben.brueckenNeu} Verknüpfung(en) angelegt
            {geschrieben.uebersprungen ? `, ${geschrieben.uebersprungen} übersprungen` : ''}.
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            {geschrieben.hinweis}
            {geschrieben.wissen
              ? ` Bibi hat ${geschrieben.wissen.erkenntnisse} Sparten-Erkenntnis(se) und ${geschrieben.wissen.kontakte} Gesellschaft(en) gelernt.`
              : ''}
          </Typography>
        </Box>
      )}

      {z && (
        <>
          <Stack direction="row" gap={1} flexWrap="wrap" mt={3}>
            <Chip size="small" label={`Suite-Kunden: ${z.suiteKunden}`} />
            <Chip size="small" label={`Bestandskunden: ${z.bestandKunden}`} />
            <Chip size="small" color="success" label={`gematcht: ${z.gematcht}`} />
            <Chip size="small" color="warning" label={`unsicher: ${z.unsicher}`} />
            <Chip size="small" label={`nur Suite: ${z.nurSuite}`} />
            <Chip size="small" label={`nur blau direkt: ${z.nurBlaudirekt}`} />
            <Chip size="small" label={`schon verknüpft: ${z.schonVerknuepft}`} />
            {ergebnis.trocken && (
              <Chip size="small" variant="outlined" label="Vorschau – nichts geschrieben" />
            )}
          </Stack>

          <Tabs
            value={gruppe}
            onChange={(_, v) => setGruppe(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mt: 2 }}
          >
            {/* Zähler aus der Zusammenfassung, nicht aus der Listenlänge: die
                Liste ist für die Anzeige gekappt. Vorher stand im Chip
                „nur blau direkt: 308" und im Reiter „(200)" — dasselbe Ergebnis
                mit zwei Zahlen. Ist gekappt, sagt der Reiter „200 von 308". */}
            {GRUPPEN.map((g) => {
              const gezeigt = ergebnis[g.key]?.length ?? 0;
              const gesamt = z?.[g.key] ?? gezeigt;

              return (
                <Tab
                  key={g.key}
                  value={g.key}
                  label={
                    gezeigt < gesamt
                      ? `${g.label} (${gezeigt} von ${gesamt})`
                      : `${g.label} (${gesamt})`
                  }
                />
              );
            })}
          </Tabs>
          {ergebnis.hinweis && (
            <Typography as="p" variant="body2" sx={{ mt: 1, px: 1, color: 'warning.dark' }}>
              {ergebnis.hinweis}
            </Typography>
          )}
          <Tabelle gruppe={gruppe} zeilen={ergebnis[gruppe]} />
        </>
      )}

      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{anzahlMatch} Kunden zuordnen?</DialogTitle>
        <DialogContent>
          <Typography as="p" variant="body2" mb={2}>
            Für die {anzahlMatch} eindeutigen Treffer wird je Kunde eine Verknüpfung zum
            Bestandskunden angelegt. Danach erscheinen die Bestandsverträge in diesem Bereich.
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            Es werden ausschliesslich FEHLENDE Verknüpfungen eingefügt. Am Vertragsbestand und am
            Kundenstamm wird nichts geändert und nichts gelöscht; bestehende Verknüpfungen bleiben
            unverändert. Unsichere Fälle werden nicht zugeordnet.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Abbrechen</Button>
          <Button
            variant="contained"
            disabled={schreibt}
            startIcon={schreibt ? <CircularProgress size={16} /> : null}
            onClick={zuordnen}
          >
            {schreibt ? 'Zuordnen…' : 'Ja, zuordnen'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
