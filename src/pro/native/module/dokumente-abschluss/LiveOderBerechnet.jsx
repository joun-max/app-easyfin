// ─────────────────────────────────────────────────────────────────────────────
// „Live oder berechnet" — Nativ-Port von odLiveOrComputed / odLiveBadge /
// odRenderEp2 / odPrettyKey (easybaufi-workflow.html 8674–8713).
//
// Warum das wichtig ist: Ohne sichtbare Quellenkennzeichnung hält der Berater
// berechnete Richtwerte für Bankdaten. Drei Zustände, Farben wie im Original:
//   ok      grün  „EP2 live"
//   laden   blau  „EP2 live wird geladen…"
//   fehler  amber „berechnet (EP2-Live nicht verfügbar)" + gekürzte Fehlermeldung
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';

const ZUSTAENDE = {
  ok: { farbe: '#16a34a', bg: '#ECFDF5', rand: '#a7f3d0', text: 'EP2 live' },
  fehler: {
    farbe: 'var(--ef-ton-text-gelb)',
    bg: '#FFF7ED',
    rand: '#fed7aa',
    text: 'berechnet (EP2-Live nicht verfügbar)'
  },
  laden: { farbe: '#1d6fbf', bg: '#EFF6FF', rand: '#bfdbfe', text: 'EP2 live wird geladen…' }
};

export function QuellenBadge({ zustand }) {
  const z = ZUSTAENDE[zustand] ?? ZUSTAENDE.laden;
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.75}
      sx={{
        display: 'inline-flex',
        fontSize: 12,
        fontWeight: 800,

        letterSpacing: '.04em',
        color: z.farbe,
        bgcolor: z.bg,
        border: `1px solid ${z.rand}`,
        borderRadius: '20px',
        px: 1.1,
        py: '2px',
        mb: 1
      }}
    >
      <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: z.farbe }} />
      {z.text}
    </Stack>
  );
}

export function prettyKey(k) {
  return String(k)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

/** Rendert beliebiges, nicht typisiertes EP2-JSON tolerant. */
export function Ep2Wert({ wert, tiefe = 0 }) {
  if (wert === null || wert === undefined)
    return (
      <Typography component="span" color="text.disabled">
        —
      </Typography>
    );

  if (Array.isArray(wert)) {
    if (!wert.length)
      return (
        <Typography component="span" fontSize={12.5} color="text.disabled" fontStyle="italic">
          leer
        </Typography>
      );
    return wert.map((item, i) => (
      <Box key={i} borderLeft="2px solid var(--ef-rahmen)" pl={1.25} my={0.9}>
        {typeof item === 'object' && item !== null ? null : (
          <Typography component="span" fontSize={12} color="text.disabled">
            #{i + 1}{' '}
          </Typography>
        )}
        <Ep2Wert wert={item} tiefe={tiefe + 1} />
      </Box>
    ));
  }

  if (typeof wert === 'object') {
    return Object.keys(wert).map((k) => {
      const v = wert[k];
      if (v === null || typeof v !== 'object') {
        return (
          <Stack
            key={k}
            direction="row"
            justifyContent="space-between"
            gap={1.5}
            py={0.9}
            fontSize={14}
            borderBottom="1px solid #f8fafc"
          >
            <Typography fontSize={14} color="text.secondary">
              {prettyKey(k)}
            </Typography>
            <Typography fontSize={14} fontFamily="inherit" textAlign="right">
              {v === null || v === undefined ? '—' : String(v)}
            </Typography>
          </Stack>
        );
      }
      return (
        <Box key={k} mt={1}>
          <Typography
            fontSize={12.5}
            fontWeight={800}
            color="text.secondary"

            letterSpacing=".04em"
          >
            {prettyKey(k)}
          </Typography>
          <Ep2Wert wert={v} tiefe={tiefe + 1} />
        </Box>
      );
    });
  }

  return (
    <Typography component="span" fontFamily="inherit" fontSize={14}>
      {String(wert)}
    </Typography>
  );
}

/**
 * Lädt lazy die EP2-Detaildaten und rendert sie; bei Fehler fällt die Ansicht
 * transparent auf `berechnet` zurück — mit sichtbarem amber-Badge.
 *
 * @param {boolean} live      nur bei Live-Angeboten wird geladen
 * @param {Function} laden    () => Promise<any>
 * @param {string} cacheKey   angebotId|tab
 * @param {React.ReactNode} berechnet Fallback-Ansicht
 */
export default function LiveOderBerechnet({ live, laden, cacheKey, berechnet }) {
  const [zustand, setZustand] = useState(live ? 'laden' : null);
  const [daten, setDaten] = useState(null);
  const [fehler, setFehler] = useState('');

  useEffect(() => {
    if (!live || typeof laden !== 'function') return undefined;
    let abgebrochen = false;
    setZustand('laden');
    laden()
      .then((d) => {
        if (abgebrochen) return;
        setDaten(d);
        setZustand('ok');
      })
      .catch((e) => {
        if (abgebrochen) return;
        setFehler(String(e?.message ?? e));
        setZustand('fehler');
      });
    return () => {
      abgebrochen = true;
    };
  }, [live, cacheKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!live) return berechnet;

  if (zustand === 'ok')
    return (
      <Box>
        <QuellenBadge zustand="ok" />
        <Box border="1px solid #f1f5f9" borderRadius="6px" p="10px 14px" mt={0.5}>
          <Ep2Wert wert={daten} />
        </Box>
      </Box>
    );

  if (zustand === 'fehler')
    return (
      <Box>
        <QuellenBadge zustand="fehler" />
        <Typography fontSize={12.5} color="text.secondary" mb={1.25}>
          EP2-Live-Daten nicht verfügbar{fehler ? ` (${fehler.slice(0, 90)})` : ''}. Berechnete
          Ansicht:
        </Typography>
        {berechnet}
      </Box>
    );

  return (
    <Box>
      <QuellenBadge zustand="laden" />
      <Stack direction="row" alignItems="center" gap={1.25} mt={1} color="text.secondary">
        <CircularProgress size={16} />
        <Typography fontSize={14}>EP2-Live-Daten werden geladen…</Typography>
      </Stack>
    </Box>
  );
}
