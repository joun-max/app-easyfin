// ─────────────────────────────────────────────────────────────────────────────
// Produktoptionen der Bank — Anzeige in der Angebots-Detailansicht
// (Aufklappzeile der Pro-Angebotsliste + AngebotDetailModal).
//
// Martin 01.10.2026: Produktoptionserweiterungen der Bank zeigen —
// Tilgungsänderungsoptionen, Sonderprodukte wie „Münchener Reverse".
// Daten: daten/produktOptionenKatalog.json (Ernte aus allen Bankenblättern,
// scripts/produktOptionenErnte.mjs). Der Katalog wird erst beim Aufklappen
// nachgeladen, damit er nicht im Haupt-Bundle der Akte steckt.
//
// Interne Vermittlerinfo — erscheint bewusst NICHT im Kunden-PDF/-Mail.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Box, Chip, Link, Stack, Tooltip, Typography } from '@mui/material';

import { kurztext, produktOptionenFuerAnbieter } from './produktOptionenLogik';

let katalogVersprechen = null;
function ladeKatalog() {
  if (!katalogVersprechen) {
    katalogVersprechen = import('./daten/produktOptionenKatalog.json')
      .then((m) => m.default ?? m)
      .catch(() => {
        katalogVersprechen = null;

        return null;
      });
  }

  return katalogVersprechen;
}

const deDatum = (iso) => {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);

  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
};

function OptionZeile({ option, voll }) {
  const text = voll ? option.text : kurztext(option.text);
  const gekuerzt = text !== option.text.replace(/\s+/g, ' ').trim();
  const inhalt = (
    <Box>
      <Stack direction="row" alignItems="center" gap={0.5}>
        {option.verneint && <Icon icon="tabler:circle-x" width={12} color="#9ca3af" />}
        <Typography fontSize={10.5} color="text.secondary" fontWeight={600}>
          {option.label}
        </Typography>
      </Stack>
      <Typography
        fontSize={11.5}
        color={option.verneint ? 'text.secondary' : 'text.primary'}
        sx={{ whiteSpace: voll ? 'pre-line' : 'normal', lineHeight: 1.4 }}>
        {text}
      </Typography>
    </Box>
  );

  return gekuerzt ? (
    <Tooltip
      title={<Box sx={{ whiteSpace: 'pre-line', fontSize: 12 }}>{option.text}</Box>}
      placement="top-start">
      {inhalt}
    </Tooltip>
  ) : (
    inhalt
  );
}

/**
 * @param {{ anbieterNamen: string[], dicht?: boolean }} props
 *   anbieterNamen  Produktanbieter des Angebots (Zeile + je Darlehensbaustein);
 *                  je zugeordnetem Bankenblatt ein Abschnitt.
 *   dicht          kompaktere Abstände (Aufklappzeile der Liste)
 *   aussenSx       Außenabstände des Rahmens (nur wenn etwas angezeigt wird)
 */
export default function ProduktOptionenBlock({ anbieterNamen = [], dicht = false, aussenSx }) {
  const [katalog, setKatalog] = useState(null);
  const [voll, setVoll] = useState(false);

  useEffect(() => {
    let aktiv = true;
    ladeKatalog().then((k) => {
      if (aktiv) setKatalog(k);
    });

    return () => {
      aktiv = false;
    };
  }, []);

  const namenSchluessel = anbieterNamen.filter(Boolean).join('|');
  const abschnitte = useMemo(() => {
    if (!katalog?.banken) return [];
    const gesehen = new Set();
    const out = [];
    for (const name of namenSchluessel.split('|').filter(Boolean)) {
      const p = produktOptionenFuerAnbieter(katalog.banken, name);
      if (!p || gesehen.has(p.bank)) continue;
      gesehen.add(p.bank);
      out.push(p);
    }

    return out;
  }, [katalog, namenSchluessel]);

  if (!abschnitte.length) return null;

  return (
    <Box
      sx={{
        mt: 1,
        p: dicht ? 1.25 : 1.5,
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: '6px',
        bgcolor: 'background.paper',
        ...aussenSx
      }}>
      {abschnitte.map((p, i) => (
        <Box key={p.bank} sx={{ mt: i ? 1.5 : 0 }}>
          <Stack direction="row" alignItems="baseline" gap={1} mb={0.75} flexWrap="wrap">
            <Icon icon="tabler:adjustments-horizontal" width={14} />
            <Typography fontSize={12} fontWeight={700}>
              Produktoptionen der Bank
            </Typography>
            <Typography fontSize={11} color="text.secondary">
              {p.bank} · laut Bankenblatt (myQ){p.stand ? `, Stand ${deDatum(p.stand)}` : ''}
            </Typography>
            {i === 0 && (
              <Link
                component="button"
                type="button"
                underline="hover"
                fontSize={11}
                sx={{ ml: 'auto' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setVoll((v) => !v);
                }}>
                {voll ? 'Kurzfassung' : 'Volltext'}
              </Link>
            )}
          </Stack>

          {p.sonderprodukte.length > 0 && (
            <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1}>
              <Typography fontSize={10.5} color="text.secondary" sx={{ alignSelf: 'center' }}>
                Sonderprodukte:
              </Typography>
              {p.sonderprodukte.map((s) => (
                <Tooltip
                  key={s.name}
                  title={
                    <Box sx={{ fontSize: 12 }}>
                      <b>{s.quelle}</b>
                      <br />
                      {s.auszug}
                    </Box>
                  }>
                  <Chip
                    size="small"
                    variant="outlined"
                    color="primary"
                    icon={<Icon icon="tabler:sparkles" width={12} />}
                    label={s.name}
                    sx={{ fontSize: 11, height: 22 }}
                  />
                </Tooltip>
              ))}
            </Stack>
          )}

          {p.gruppen.map((g) => (
            <Box key={g.key} sx={{ mb: 0.75 }}>
              <Typography
                fontSize={10}
                fontWeight={700}
                color="text.secondary"
                sx={{ textTransform: 'uppercase', letterSpacing: 0.4, mb: 0.25 }}>
                {g.titel}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: voll ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))',
                  columnGap: 2,
                  rowGap: 0.75
                }}>
                {g.optionen.map((o) => (
                  <OptionZeile key={o.slug} option={o} voll={voll} />
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
