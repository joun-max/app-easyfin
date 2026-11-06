// ─────────────────────────────────────────────────────────────────────────────
// Rückfragen — Karte im Seitenpanel der Pro-Akte (AbschnittKarte-Design).
//
// Martin 01./02.10.2026: Reiter an der Seite, Rückfragenliste zum aktuellen
// Stand als PDF, Abgleich mit der EasyDocs-Nachforderung, Hinweise in der
// Kundenansicht, Versand an den Kunden. Zähler offen/erledigt, Liste nach
// Bereich mit Prio-Marke, Haken „erledigt", Kommentar, Verlauf einklappbar.
// Rein darstellend — Zustand/Abrufe in useRueckfragen.js.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import AbschnittKarte, { EF_BLAU, HinweisBox } from '../../AbschnittKarte';
import { BEREICHE, PRIO_LABEL, VON_LABEL } from './rueckfragenRechnen';
import useRueckfragen from './useRueckfragen';

const PRIO_FARBE = {
  P1: { bg: 'var(--ef-ton-rot)', text: 'var(--ef-ton-text-rot)', border: '#fca5a5' },
  P2: { bg: 'var(--ef-ton-gelb)', text: 'var(--ef-ton-text-gelb)', border: '#fde68a' },
  P3: { bg: 'var(--ef-flaeche)', text: 'var(--ef-text-leise)', border: 'var(--ef-rahmen)' }
};

function PrioMarke({ prio }) {
  const f = PRIO_FARBE[prio] ?? PRIO_FARBE.P3;

  return (
    <Tooltip title={PRIO_LABEL[prio] ?? ''}>
      <Box
        component="span"
        sx={{
          fontSize: 11,
          fontWeight: 800,
          px: 0.6,
          lineHeight: '18px',
          borderRadius: '4px',
          bgcolor: f.bg,
          color: f.text,
          border: `1px solid ${f.border}`,
          flexShrink: 0
        }}>
        {prio}
      </Box>
    </Tooltip>
  );
}

function Punkt({ p, onStatus, onKommentar }) {
  const [kommentarOffen, setKommentarOffen] = useState(false);
  const [entwurf, setEntwurf] = useState(p.kommentar ?? '');
  const erledigt = p.status === 'erledigt';

  return (
    <Stack direction="row" alignItems="flex-start" gap={0.5} mb={0.5}>
      <Checkbox
        size="small"
        checked={erledigt}
        onChange={(e) => onStatus(p.id, e.target.checked)}
        sx={{ p: 0.25, mt: '1px' }}
        inputProps={{ 'aria-label': erledigt ? 'wieder öffnen' : 'erledigt' }}
      />
      <Box flex={1} minWidth={0}>
        <Stack direction="row" alignItems="center" gap={0.75}>
          <PrioMarke prio={p.prio} />
          <Typography
            fontSize={13}
            lineHeight={1.4}
            sx={{
              textDecoration: erledigt ? 'line-through' : 'none',
              color: erledigt ? 'text.secondary' : 'var(--ef-tinte)'
            }}
            title={p.befund}>
            {p.titel}
          </Typography>
        </Stack>
        <Typography fontSize={12} color="text.secondary" lineHeight={1.4}>
          {p.befund}
        </Typography>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mt={0.25}>
          <Typography fontSize={11.5} color="text.secondary" title={VON_LABEL[p.von] ?? ''}>
            {`Von: ${p.von}`}
          </Typography>
          {p.fachName ? (
            <Typography fontSize={11.5} sx={{ color: EF_BLAU }} title="EasyDocs-Fach">
              <Icon icon="tabler:folder" width={12} style={{ verticalAlign: '-2px' }} />{' '}
              {p.fachName}
              {p.erledigtDurch === 'easydocs'
                ? ` (${p.seiten} Seite${p.seiten === 1 ? '' : 'n'})`
                : ''}
            </Typography>
          ) : null}
          <Button
            size="small"
            variant="text"
            onClick={() => setKommentarOffen((v) => !v)}
            sx={{ textTransform: 'none', fontSize: 11.5, minWidth: 0, p: 0, lineHeight: 1.4 }}>
            {p.kommentar ? 'Kommentar bearbeiten' : 'Kommentar'}
          </Button>
        </Stack>
        {p.kommentar && !kommentarOffen ? (
          <Typography fontSize={12} sx={{ color: 'var(--ef-text-leise)', fontStyle: 'italic' }}>
            {p.kommentar}
          </Typography>
        ) : null}
        <Collapse in={kommentarOffen} unmountOnExit>
          <TextField
            size="small"
            fullWidth
            multiline
            minRows={1}
            value={entwurf}
            placeholder="Anmerkung (steht im PDF)"
            onChange={(e) => setEntwurf(e.target.value)}
            onBlur={() => {
              if (entwurf !== (p.kommentar ?? '')) onKommentar(p.id, entwurf);
            }}
            sx={{ mt: 0.5, '& .MuiInputBase-input': { fontSize: 12.5 } }}
          />
        </Collapse>
      </Box>
    </Stack>
  );
}

/**
 * @param {{ daten:object, aendere:Function, fallId:string, fallNummer?:string }} p
 */
export default function RueckfragenKarte({ daten, aendere, fallId, fallNummer = '' }) {
  const r = useRueckfragen({ daten, aendere, fallId, fallNummer });
  const [erledigteOffen, setErledigteOffen] = useState(false);
  const [verlaufOffen, setVerlaufOffen] = useState(false);

  const gruppen = BEREICHE.map(([id, titel]) => ({
    id,
    titel,
    offen: r.offen.filter((p) => p.bereich === id)
  })).filter((g) => g.offen.length);

  return (
    <AbschnittKarte
      icon="tabler:message-question"
      titel="Rückfragen"
      untertitel={`${r.offen.length} offen · ${r.erledigt.length} erledigt${
        r.stand ? ` · Stand ${new Date(r.stand).toLocaleDateString('de-DE')}` : ''
      }`}
      status={r.laedtFaecher ? <CircularProgress size={14} sx={{ color: '#fff' }} /> : null}
      standardOffen
      mb={2}>
      {r.rechenFehler ? (
        <HinweisBox ton="fehler">{`Rückfragen konnten nicht berechnet werden: ${r.rechenFehler}`}</HinweisBox>
      ) : null}
      {r.faecherFehler ? <HinweisBox ton="warnung">{r.faecherFehler}</HinweisBox> : null}
      {r.meldung ? <HinweisBox ton={r.meldung.ton}>{r.meldung.text}</HinweisBox> : null}

      {/* Aktionen */}
      <Stack direction="row" gap={1} flexWrap="wrap" mb={1.5}>
        <Button
          size="small"
          variant="contained"
          disabled={!fallId || !r.offen.length || !!r.beschaeftigt}
          onClick={r.pdfErzeugen}
          startIcon={
            r.beschaeftigt === 'pdf' ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:file-type-pdf" width={16} />
            )
          }
          sx={{ textTransform: 'none', fontSize: 12.5 }}>
          Rückfragenliste als PDF (EasyDocs)
        </Button>
        <Tooltip
          title={
            r.empfaenger.email
              ? `Mail mit PDF und Link zur Kundenansicht an ${r.empfaenger.email}`
              : 'Keine E-Mail-Adresse des Antragstellers 1 in der Akte'
          }>
          <span>
            <Button
              size="small"
              variant="outlined"
              disabled={!fallId || !r.offen.length || !r.empfaenger.email || !!r.beschaeftigt}
              onClick={r.anKundenSenden}
              startIcon={
                r.beschaeftigt === 'senden' ? (
                  <CircularProgress size={14} />
                ) : (
                  <Icon icon="tabler:send" width={16} />
                )
              }
              sx={{ textTransform: 'none', fontSize: 12.5 }}>
              An Kunden senden
            </Button>
          </span>
        </Tooltip>
        <Button
          size="small"
          variant="text"
          onClick={r.faecherLaden}
          disabled={r.laedtFaecher}
          startIcon={<Icon icon="tabler:refresh" width={15} />}
          sx={{ textTransform: 'none', fontSize: 12.5 }}>
          EasyDocs abgleichen
        </Button>
      </Stack>

      {!r.offen.length ? (
        <Typography fontSize={13} color="text.secondary">
          Keine offenen Rückfragen — die Akte ist nach den belegten Prüfungen vollständig.
        </Typography>
      ) : null}

      {gruppen.map((g) => (
        <Box key={g.id} mb={1.25}>
          <Typography fontSize={13} fontWeight={700} color="var(--ef-tinte)" mb={0.5}>
            {`${g.titel} (${g.offen.length})`}
          </Typography>
          <Box pl={0.5} borderLeft="2px solid var(--ef-rahmen)">
            {g.offen.map((p) => (
              <Punkt key={p.id} p={p} onStatus={r.setzeStatus} onKommentar={r.setzeKommentar} />
            ))}
          </Box>
        </Box>
      ))}

      {r.erledigt.length ? (
        <Box mt={1} pt={1} borderTop={1} borderColor="divider">
          <Button
            size="small"
            variant="text"
            onClick={() => setErledigteOffen((v) => !v)}
            startIcon={
              <Icon
                icon={erledigteOffen ? 'tabler:chevron-down' : 'tabler:chevron-right'}
                width={15}
              />
            }
            sx={{ textTransform: 'none', fontSize: 12.5 }}>
            {`Erledigt (${r.erledigt.length})`}
          </Button>
          <Collapse in={erledigteOffen} unmountOnExit>
            <Box pl={0.5} mt={0.5}>
              {r.erledigt.map((p) => (
                <Punkt key={p.id} p={p} onStatus={r.setzeStatus} onKommentar={r.setzeKommentar} />
              ))}
            </Box>
          </Collapse>
        </Box>
      ) : null}

      {r.verlauf.length ? (
        <Box mt={0.5}>
          <Button
            size="small"
            variant="text"
            onClick={() => setVerlaufOffen((v) => !v)}
            startIcon={
              <Icon
                icon={verlaufOffen ? 'tabler:chevron-down' : 'tabler:chevron-right'}
                width={15}
              />
            }
            sx={{ textTransform: 'none', fontSize: 12.5 }}>
            {`Verlauf (${r.verlauf.length})`}
          </Button>
          <Collapse in={verlaufOffen} unmountOnExit>
            <Box maxHeight={200} overflow="auto" pl={0.5} mt={0.5}>
              {[...r.verlauf].reverse().map((e, i) => (
                <Typography
                  key={`${e.am}-${i}`}
                  fontSize={12}
                  color="text.secondary"
                  lineHeight={1.5}>
                  {`${new Date(e.am).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })} · ${e.aktion}${
                    e.text ? ` · ${e.text}` : ''
                  }`}
                </Typography>
              ))}
            </Box>
          </Collapse>
        </Box>
      ) : null}
    </AbschnittKarte>
  );
}
