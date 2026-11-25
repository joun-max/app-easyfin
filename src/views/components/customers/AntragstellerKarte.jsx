import { Icon } from '@iconify/react';
import { Box, Button, Card, Chip, Collapse, Stack, Tooltip, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';

import ErrorBoundary from '@/services/ErrorBoundary';
import AntragstellerBasis from '@/pro/nativ/module/antragsteller-basis/AntragstellerBasis';

/**
 * ── Pro-Antragstellersicht in der Kundenakte → Details (Martin 21.08.2026) ────
 *
 * „unter details kannst du die gesamte Easybaufi Pro Antragssteller ansicht
 * hinzufügen" — eingebettet wird die ECHTE Pro-Komponente `AntragstellerBasis`,
 * nicht ein Nachbau. Dieselbe Mechanik wie bei der Vermögensbilanz
 * (VermoegensKarte): Quelle ist der vollständigste Vorgang des Kunden,
 * die Ansicht ist NUR LESEND.
 *
 * NUR LESEND heißt konkret: `aendere` ist eine leere Funktion (die Pro-Maske
 * speichert sonst beim Feldwechsel in den Vorgang) und der Schreibschutz liegt
 * auf den EINGABEFELDERN, nicht auf dem Container — sonst wären auch die
 * Klapp-Abschnitte tot (Befund vom selben Tag an der Bilanz).
 */

const SPEICHER = 'ef-antragsteller-offen';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

const NICHT_AENDERN = () => {};

export default function AntragstellerKarte({ kundeId }) {
  const [sicht, setSicht] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [offen, setOffen] = useState(true);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SPEICHER) === '0') setOffen(false);
    } catch {
      /* Standard bleibt offen */
    }
  }, []);

  const klappen = () =>
    setOffen((o) => {
      try {
        window.localStorage.setItem(SPEICHER, o ? '0' : '1');
      } catch {
        /* Merken ist Komfort, kein Muss */
      }

      return !o;
    });

  useEffect(() => {
    if (!kundeId) return;
    let abgebrochen = false;
    setLaden(true);
    // Dieselbe Quelle wie die Vermögensbilanz: der Vorgang mit der meisten
    // Substanz (vermoegenQuelle.server.js) — dort steckt auch die
    // vollständigste Antragstellererfassung.
    fetch(`/api/kunden/vermoegen-uebersicht?externeKundeId=${encodeURIComponent(kundeId)}`, {
      credentials: 'include',
      headers: suiteToken() ? { Authorization: `Bearer ${suiteToken()}` } : {}
    })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (abgebrochen) return;
        if (!r.ok) {
          setFehler(j?.error || `HTTP ${r.status}`);

          return;
        }
        setSicht(j);
      })
      .catch((e) => {
        if (!abgebrochen) setFehler(e?.message || 'Antragstellerdaten nicht ermittelbar');
      })
      .finally(() => {
        if (!abgebrochen) setLaden(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [kundeId]);

  if (laden) return null;
  if (!fehler && !sicht?.fall) return null;

  const q = sicht?.quelle;

  return (
    <Card sx={{ p: 2.5, mt: 3 }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Icon icon="tabler:users" width={20} />
        <Typography as="p" variant="label1" sx={{ textTransform: 'uppercase' }}>
          Antragstellerdaten aus EasyBaufi Pro
        </Typography>
        {q?.caseId ? (
          <Tooltip title="Vorgang, aus dem die Angaben stammen — dort wird auch bearbeitet">
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="tabler:folder" width={14} />}
              label={`Vorgang ${q.caseId}`}
              onClick={q.fallId ? () => window.open(`/easybaufi/${q.fallId}`, '_blank') : undefined}
            />
          </Tooltip>
        ) : null}
        <Box flex={1} />
        <Button size="small" onClick={klappen}>
          {offen ? 'Ausblenden' : 'Einblenden'}
        </Button>
      </Stack>

      {fehler ? (
        <Typography as="p" variant="body2" color="error" mt={1}>
          {fehler}
        </Typography>
      ) : (
        <Collapse in={offen}>
          <Typography as="p" variant="body2" color="text.secondary" mt={0.5} mb={1.5}>
            Vollständige Antragstellererfassung des vollständigsten Vorgangs
            {q?.stand ? ` (Stand ${String(q.stand).slice(0, 10)})` : ''} · Ansicht nur lesend,
            Bearbeitung in der Fallakte.
          </Typography>

          <ErrorBoundary>
            <Box
              sx={{ '& input, & textarea, & select': { pointerEvents: 'none' } }}
              aria-readonly="true">
              <AntragstellerBasis daten={sicht.fall} aendere={NICHT_AENDERN} />
            </Box>
          </ErrorBoundary>
        </Collapse>
      )}
    </Card>
  );
}
