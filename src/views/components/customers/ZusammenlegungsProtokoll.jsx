/**
 * ── Protokoll der Kundenzusammenlegungen mit Rückgängig ──────────────────────
 *
 * Beschluss Martin 09.09.2026: Weil der Massenlauf die Datentiefe per KI
 * automatisch entscheidet, muss das Rückgängig ein Klick sein — für jeden
 * Lauf (Dialog wie Massenlauf). Zwei Einbauorte:
 *   · Einstellungen → Kundenzusammenlegung → Reiter „Protokoll" (ohne kundeId)
 *   · Kundenakte (mit kundeId): nur Läufe dieser Akte
 *
 * Daten: GET /api/kunden/detailmerge/protokoll; Rückgängig: POST
 * /api/kunden/detailmerge/rueckgaengig. Ein Lauf ist gesperrt, solange ein
 * jüngerer Lauf dieselbe Akte berührt (Reihenfolge, s. Route).
 */
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';

import { fehlerText, suiteFetch } from './suiteFetch';

const MODUS_TEXT = { dialog: 'Dialog', auto: 'Massenlauf (KI)', alt: 'vor Detailmerge' };
const QUELLE_TEXT = { ki: 'KI', mensch: 'Berater', regel: 'Regel' };

const zeit = (d) => {
  if (!d) return '—';
  const t = new Date(d);

  return Number.isNaN(t.getTime()) ? String(d) : t.toLocaleString('de-DE');
};

function Entscheidungen({ liste }) {
  if (!liste.length) {
    return (
      <Typography variant="caption" color="text.secondary">
        Keine Feldentscheidungen (nur Verweise und Listen).
      </Typography>
    );
  }

  return (
    <Stack gap={0.5} mt={1}>
      {liste.map((e, i) => (
        <Stack key={`${e.pfad}-${i}`} direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Chip
            size="small"
            variant="outlined"
            color={e.quelle === 'ki' ? 'secondary' : 'default'}
            label={QUELLE_TEXT[e.quelle] ?? e.quelle}
          />
          <Typography variant="body2">
            <strong>{e.label ?? e.pfad}:</strong> „{e.vorher || '—'}“ → „{e.nachher || '—'}“
          </Typography>
          {e.begruendung && (
            <Typography variant="caption" color="text.secondary">
              {e.begruendung}
            </Typography>
          )}
        </Stack>
      ))}
    </Stack>
  );
}

export default function ZusammenlegungsProtokoll({ kundeId, limit = 50, onGeaendert }) {
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [laeufe, setLaeufe] = useState([]);
  const [hinweis, setHinweis] = useState('');
  const [offen, setOffen] = useState({});
  const [frage, setFrage] = useState(null);
  const [beschaeftigt, setBeschaeftigt] = useState('');
  const [meldung, setMeldung] = useState('');

  const lade = useCallback(async () => {
    setLaden(true);
    setFehler('');
    const q = new URLSearchParams();
    if (kundeId) q.set('kundeId', kundeId);
    q.set('limit', String(limit));
    const r = await suiteFetch(`/api/kunden/detailmerge/protokoll?${q.toString()}`);
    if (!r.ok) setFehler(fehlerText(r));
    else {
      setLaeufe(Array.isArray(r.daten?.laeufe) ? r.daten.laeufe : []);
      setHinweis(r.daten?.hinweis ?? '');
    }
    setLaden(false);
  }, [kundeId, limit]);

  useEffect(() => {
    lade();
  }, [lade]);

  const rueckgaengig = async () => {
    const lauf = frage;
    setFrage(null);
    setBeschaeftigt(lauf.archivId);
    setMeldung('');
    const r = await suiteFetch('/api/kunden/detailmerge/rueckgaengig', {
      method: 'POST',
      body: { archivId: lauf.archivId }
    });
    setBeschaeftigt('');
    if (!r.ok) {
      setMeldung(`Rückgängig fehlgeschlagen: ${fehlerText(r)}`);
    } else {
      setMeldung(
        `Zurückgenommen: „${lauf.dublette.anzeige}“ ist wieder eine eigene Akte (${r.daten?.zurueckgesetzt ?? 0} Einträge zurückgesetzt).`
      );
      await lade();
      if (typeof onGeaendert === 'function') onGeaendert();
    }
  };

  return (
    <Box>
      {meldung && (
        <Card sx={{ p: 2, mb: 2, borderLeft: '4px solid #0177b3' }}>
          <Typography variant="body2">{meldung}</Typography>
        </Card>
      )}
      {laden && (
        <Stack alignItems="center" py={4}>
          <CircularProgress size={24} />
        </Stack>
      )}
      {!laden && fehler && (
        <Typography variant="body2" color="error">
          {fehler}
        </Typography>
      )}
      {!laden && !fehler && !laeufe.length && (
        <Typography variant="body2" color="text.secondary">
          {hinweis ||
            (kundeId
              ? 'Zu dieser Akte gibt es keine Zusammenlegung.'
              : 'Noch keine Zusammenlegungen protokolliert.')}
        </Typography>
      )}
      {laeufe.map((l) => {
        const zurueck = Boolean(l.undoAngewendetAm);

        return (
          <Card key={l.archivId} sx={{ p: 2, mb: 1.5, opacity: zurueck ? 0.6 : 1 }}>
            <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
              <Box sx={{ flex: 1, minWidth: 260 }}>
                <Typography variant="label2" as="p">
                  „{l.dublette.anzeige}“ {l.dublette.nummer ? `(${l.dublette.nummer})` : ''} →{' '}
                  <Link href={`/customers/${l.fuehrend.id}/overview`}>„{l.fuehrend.anzeige}“</Link>{' '}
                  {l.fuehrend.nummer ? `(${l.fuehrend.nummer})` : ''}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {zeit(l.zeitpunkt)} · {l.ausgefuehrtVon || '—'}
                  {zurueck ? ` · zurückgenommen ${zeit(l.undoAngewendetAm)}` : ''}
                  {!l.abgeschlossen && !zurueck ? ' · Lauf nicht abgeschlossen' : ''}
                </Typography>
              </Box>
              <Stack direction="row" gap={0.5} flexWrap="wrap">
                <Chip size="small" variant="outlined" label={MODUS_TEXT[l.modus] ?? l.modus} />
                {l.kiEntscheide > 0 && (
                  <Chip
                    size="small"
                    color="secondary"
                    icon={<Icon icon="mdi:robot-outline" />}
                    label={`${l.kiEntscheide} KI`}
                  />
                )}
                {Object.keys(l.umgehaengt ?? {}).length > 0 && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={Object.entries(l.umgehaengt)
                      .map(([k, n]) => `${k}: ${n}`)
                      .join(', ')}
                  />
                )}
              </Stack>
              <Stack direction="row" gap={1}>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => setOffen((alt) => ({ ...alt, [l.archivId]: !alt[l.archivId] }))}
                  sx={{ textTransform: 'none' }}
                >
                  {offen[l.archivId] ? 'weniger' : `Details (${l.entscheidungen.length})`}
                </Button>
                <Tooltip
                  title={
                    zurueck
                      ? 'Bereits zurückgenommen'
                      : l.blockiertDurch
                        ? `Gesperrt: jüngerer Lauf ${zeit(l.blockiertDurch.zeitpunkt)} (${l.blockiertDurch.anzeige}) zuerst zurücknehmen`
                        : 'Lauf vollständig zurücknehmen (Undo-Log)'
                  }
                >
                  <span>
                    <Button
                      size="small"
                      variant="outlined"
                      color="warning"
                      disabled={!l.rueckgaengigMoeglich || Boolean(beschaeftigt)}
                      onClick={() => setFrage(l)}
                      startIcon={
                        beschaeftigt === l.archivId ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <Icon icon="mdi:undo" />
                        )
                      }
                      sx={{ textTransform: 'none' }}
                    >
                      Rückgängig
                    </Button>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>
            <Collapse in={Boolean(offen[l.archivId])}>
              <Entscheidungen liste={l.entscheidungen} />
            </Collapse>
          </Card>
        );
      })}

      <Dialog open={Boolean(frage)} onClose={() => setFrage(null)} maxWidth="sm">
        <DialogTitle>Zusammenlegung rückgängig machen</DialogTitle>
        <DialogContent>
          {frage && (
            <>
              <Typography variant="body2" mb={1.5}>
                „{frage.dublette.anzeige}“ wird wieder eine eigene Akte, alle Feldänderungen an „
                {frage.fuehrend.anzeige}“ und alle umgehängten Verweise werden auf den Stand vor dem
                Lauf zurückgesetzt.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Änderungen, die NACH dem Lauf an der führenden Akte gemacht wurden, bleiben nur
                erhalten, wenn sie andere Felder betreffen.
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setFrage(null)}>
            Abbrechen
          </Button>
          <Button size="small" variant="contained" color="warning" onClick={rueckgaengig}>
            Rückgängig machen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
