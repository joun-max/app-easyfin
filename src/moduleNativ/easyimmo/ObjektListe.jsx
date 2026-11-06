// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Objektliste (view-list im Original).
// Kachelraster (auto-fill minmax(300px,1fr)) mit Bild/Platzhalter, Status-Badge
// links, Objektnummer rechts, Titel, Ort, Fakten-Chips und Preiszeile.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Pagination, Paper, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE } from './konstanten';
import { fE, fP, kp, objektTitel } from './rechnen';

function StatusBadge({ status }) {
  const farbe = status === 'Aktiv' ? FARBE.ok : status === 'Verkauft' ? FARBE.warn : FARBE.soft;
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 8,
        left: 8,
        px: 1,
        py: 0.3,
        borderRadius: 1,
        fontSize: 12.5,
        fontWeight: 700,
        color: '#fff',
        bgcolor: farbe,
        zIndex: 2
      }}
    >
      {status || 'Aktiv'}
    </Box>
  );
}

function Fakt({ children }) {
  return (
    <Box
      component="span"
      sx={{
        px: 0.9,
        py: 0.25,
        borderRadius: 1,
        bgcolor: FARBE.bg2,
        border: `1px solid ${FARBE.linie}`,
        fontSize: 12.5,
        color: FARBE.soft
      }}
    >
      {children}
    </Box>
  );
}

export default function ObjektListe({
  objekte,
  gesamt,
  seite,
  seiten,
  suche,
  aufSeite,
  aufOeffnen,
  aufNeu
}) {
  return (
    <Box>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5} mb={2}>
        <Typography fontSize={22} fontWeight={800}>
          Objekte{' '}
          <Box component="span" sx={{ color: FARBE.soft, fontWeight: 600, fontSize: 16 }}>
            ({gesamt}
            {suche ? ' Treffer' : ''})
          </Box>
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Button
          variant="contained"
          startIcon={<Icon icon="tabler:plus" />}
          onClick={aufNeu}
          sx={{
            textTransform: 'none',
            bgcolor: FARBE.primaer,
            '&:hover': { bgcolor: FARBE.dunkel }
          }}
        >
          Neues Objekt
        </Button>
      </Stack>

      {!objekte.length ? (
        <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
          <Typography fontSize={15} fontWeight={600} mb={0.5}>
            🏠 Noch keine Objekte.
          </Typography>
          <Typography fontSize={13.5} color={FARBE.soft}>
            Legen Sie mit <b>Neues Objekt</b> das erste an.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
          }}
        >
          {objekte.map((o) => (
            <Paper
              key={o.id}
              variant="outlined"
              onClick={() => aufOeffnen(o.id)}
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'box-shadow .15s, transform .15s',
                '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' }
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  height: 150,
                  bgcolor: 'var(--ef-ton-blau)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                {o.bildUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={o.bildUrl}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <Icon icon="tabler:home" width={44} color="#7d99b3" />
                )}
                <StatusBadge status={o.status} />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    px: 1,
                    py: 0.3,
                    borderRadius: 1,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: FARBE.tinte,
                    bgcolor: 'rgba(255,255,255,.9)',
                    zIndex: 2
                  }}
                >
                  {o.immoNr || '–'}
                </Box>
              </Box>
              <Box sx={{ p: 1.75 }}>
                <Typography
                  fontSize={14}
                  fontWeight={700}
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    minHeight: 38
                  }}
                >
                  {objektTitel(o)}
                </Typography>
                <Typography fontSize={14} color={FARBE.soft} mt={0.5}>
                  {`${o.plz || ''} ${o.stt || ''}`.trim()}
                  {o.str ? ` · ${o.str}${o.hausnr ? ' ' + o.hausnr : ''}` : ''}
                </Typography>
                <Stack direction="row" spacing={0.75} mt={1} flexWrap="wrap" useFlexGap>
                  {o.anzZi ? <Fakt>{o.anzZi} Zimmer</Fakt> : null}
                  {o.fl ? <Fakt>{o.fl} m²</Fakt> : null}
                  {o.aussenProv ? <Fakt>Provision {fP(o.aussenProv)}</Fakt> : null}
                </Stack>
                <Stack
                  direction="row"
                  alignItems="baseline"
                  spacing={1}
                  mt={1.5}
                  pt={1.25}
                  sx={{ borderTop: `1px solid ${FARBE.linie}` }}
                >
                  <Typography fontSize={17} fontWeight={800} color={FARBE.tinte}>
                    {fE(kp(o))}
                  </Typography>
                  <Typography fontSize={13.5} color={FARBE.soft}>
                    {o.vermarktungsart || ''}
                  </Typography>
                </Stack>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      {seiten > 1 ? (
        <Stack alignItems="center" mt={3}>
          <Pagination
            count={seiten}
            page={seite}
            onChange={(_e, s) => aufSeite(s)}
            color="primary"
            size="small"
          />
        </Stack>
      ) : null}
    </Box>
  );
}
