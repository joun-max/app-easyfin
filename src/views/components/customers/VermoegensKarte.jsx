import { Icon } from '@iconify/react';
import { Box, Button, Card, Chip, Collapse, Stack, Tooltip, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';

import ErrorBoundary from '@/services/ErrorBoundary';
import BilanzVollausbau from '../../../pro/native/module/bilanz-vollausbau/BilanzVollausbau';

import {
  istUebernehmbar,
  vertragZuPosition
} from '../../../pro/native/module/bilanz-vollausbau/vertragAusgabenMapping';
import { vertraegeLaden } from '../../../moduleNativ/vertraege/datenquelle';

/**
 * ── Vermögensbilanz in der Kundenakte (Martin 21.08.2026) ────────────────────
 *
 * Platzierung: IN der Übersicht, unter Verträgen und Beziehungen, ein- und
 * ausklappbar („sodass man sie dort einblenden oder ausblenden kann"); der
 * Klappzustand liegt im localStorage und überlebt den Seitenwechsel.
 *
 * Angezeigt wird die ECHTE Pro-Ansicht (`BilanzVollausbau`) — dieselbe
 * Komponente wie in der Fallakte, nicht ein vereinfachter Nachbau
 * („bitte die vollständige schöne vermögensansicht von pro"). Damit stimmen
 * Zahlen, Aufbau und Bezeichnungen zwangsläufig mit der Akte überein.
 *
 * **NUR LESEND:** `aendere` ist bewusst eine leere Funktion. Die Pro-Ansicht
 * speichert sonst beim Feldwechsel (Autosave) in den Fall — aus der Kundenakte
 * heraus soll niemand versehentlich einen Vorgang verändern. Bearbeitet wird
 * weiterhin in der Fallakte; der Kopf verlinkt sie.
 *
 * Quelle ist der vollständigste Vorgang des Kunden (vermoegenQuelle.server.js,
 * Martins Regel „immer die aktuellste mit den vollständigsten Objekten").
 */

const SPEICHER = 'ef-vermoegen-offen';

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

/** Autosave abschalten: die Kundenakte zeigt die Bilanz nur an. */
const NICHT_AENDERN = () => {};

export default function VermoegensKarte({ kundeId }) {
  const [sicht, setSicht] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [offen, setOffen] = useState(true);
  /**
   * Versicherungen des Kunden aus dem Vertragsbestand — für den Abgleich in der
   * Ausgabenspalte (Martin 21.08.2026). Fehler bleiben still: ohne Verträge
   * fehlt nur der Abgleichblock, die Bilanz steht trotzdem.
   */
  const [vertragsVorschlaege, setVertragsVorschlaege] = useState([]);
  /** Rohe Verträge — für den Abgleich je Bilanzzeile (vertraegeAktiva.js). */
  const [kundenVertraege, setKundenVertraege] = useState([]);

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
        if (!abgebrochen) setFehler(e?.message || 'Vermögensbilanz nicht ermittelbar');
      })
      .finally(() => {
        if (!abgebrochen) setLaden(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [kundeId]);

  useEffect(() => {
    if (!kundeId) return;
    let abgebrochen = false;
    vertraegeLaden(kundeId)
      .then((d) => {
        if (abgebrochen) return;
        const liste = Array.isArray(d) ? d : (d?.data ?? d?.vertraege ?? []);
        const alle = Array.isArray(liste) ? liste : [];
        setKundenVertraege(alle);
        setVertragsVorschlaege(alle.filter(istUebernehmbar).map(vertragZuPosition));
      })
      .catch(() => {});

    return () => {
      abgebrochen = true;
    };
  }, [kundeId]);

  // Kein Vorgang mit Substanz → keine Karte (lieber nichts als eine Nullbilanz).
  if (laden) return null;
  if (!fehler && !sicht?.fall) return null;

  const q = sicht?.quelle;

  return (
    <Card sx={{ p: 2.5, mb: 3 }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Icon icon="tabler:scale" width={20} />
        <Typography as="p" variant="label1" sx={{ textTransform: 'uppercase' }}>
          Vermögensbilanz
        </Typography>
        {q?.caseId ? (
          <Tooltip title="Vorgang, aus dem die Bilanz stammt — dort wird auch bearbeitet">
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
            Aus dem vollständigsten Vorgang des Kunden
            {q?.stand ? ` (Stand ${String(q.stand).slice(0, 10)})` : ''}
            {sicht?.geprueft ? ` · ${sicht.geprueft} Vorgang/Vorgänge geprüft` : ''}
            {q?.guete?.objekte ? ` · ${q.guete.objekte} Objekt(e)` : ''} · Ansicht nur lesend,
            Bearbeitung in der Fallakte.
          </Typography>

          {/* Dieselbe Komponente wie in der Fallakte — ohne `aendere`, damit der
              Autosave der Pro-Ansicht hier nicht in den Vorgang schreibt. */}
          <ErrorBoundary>
            {/* Schreibschutz NUR auf den Eingabefeldern — ein pauschales
                pointerEvents:'none' auf dem ganzen Block hat auch die
                Klapp-Pfeile der Abschnitte tot gestellt (Martins Befund
                21.08.2026: „diese müssen aufklappbar sein"). */}
            <Box
              sx={{ '& input, & textarea, & select': { pointerEvents: 'none' } }}
              aria-readonly="true"
            >
              <BilanzVollausbau
                daten={sicht.fall}
                aendere={NICHT_AENDERN}
                at2Vorhanden={Boolean(sicht.at2Vorhanden)}
                fallId={q?.fallId}
                nurAnsicht
                vertragsVorschlaege={vertragsVorschlaege}
                kundenVertraege={kundenVertraege}
                ueberschrift="Vermögensbilanz des Haushalts"
                unterzeile="Aktiva, Passiva und Reinvermögen — Stand des Vorgangs, hier nur zur Ansicht"
              />
            </Box>
          </ErrorBoundary>
        </Collapse>
      )}
    </Card>
  );
}
