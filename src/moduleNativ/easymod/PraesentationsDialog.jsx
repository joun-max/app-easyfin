// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Angebotspräsentation (Ersatz für /angebots-praesentation.html).
//
// Das Original öffnete eine gemeinsame Präsentationsseite in einem neuen Tab und
// übergab die Nutzlast base64url im URL-Hash. Diese Seite ist in der Suite noch
// nicht nativ nachgebaut (offener Punkt); bis dahin zeigt dieser Dialog dieselbe
// Nutzlast an — Struktur und Wortlaut unverändert (./praesentation).
//
// Drucken läuft über window.print(): der Dialog ist so gestaltet, dass er im
// Ausdruck als Angebotsblatt trägt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { FARBEN, TEXTE } from './konstanten';

export default function PraesentationsDialog({ nutzlast, onSchliessen }) {
  const offen = Boolean(nutzlast);

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          background: `linear-gradient(135deg, ${FARBEN.combo} 0%, ${FARBEN.comboDunkel} 100%)`,
          color: '#fff',
          py: 1.75
        }}
      >
        <Typography sx={{ fontSize: '1rem', fontWeight: 700 }}>
          {nutzlast?.titel || TEXTE.praesentationTitel}
        </Typography>
        <Typography sx={{ fontSize: '.78rem', opacity: 0.9 }}>
          {`Stand ${nutzlast?.stand ?? ''} · ${nutzlast?.angebote?.length ?? 0} Angebot(e)`}
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ background: FARBEN.flaeche }}>
        {nutzlast && (
          <>
            <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
              {nutzlast.parameter.map((p) => (
                <Paper key={p.label} variant="outlined" sx={{ px: 1.5, py: 1 }}>
                  <Typography sx={{ fontSize: '.68rem', color: FARBEN.gedaempft }}>
                    {p.label}
                  </Typography>
                  <Typography sx={{ fontSize: '.88rem', fontWeight: 700 }}>{p.wert}</Typography>
                </Paper>
              ))}
            </Stack>

            {nutzlast.angebote.map((a, i) => (
              <Paper key={`${a.anbieter}-${i}`} variant="outlined" sx={{ mb: 1.5, p: 2 }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  gap={1}
                >
                  <Box>
                    <Typography sx={{ fontSize: '.95rem', fontWeight: 700 }}>
                      {a.anbieter}
                    </Typography>
                    <Typography sx={{ fontSize: '.8rem', color: 'var(--ef-text-leise)' }}>
                      {a.produkt}
                      {a.tarif ? ` · ${a.tarif}` : ''}
                    </Typography>
                    <Stack direction="row" gap={0.5} sx={{ mt: 0.5 }} flexWrap="wrap">
                      {a.badge ? (
                        <Chip
                          size="small"
                          label={a.badge}
                          sx={{ height: 20, fontSize: '.68rem' }}
                        />
                      ) : null}
                      {a.demo ? (
                        <Chip
                          size="small"
                          label="Demo"
                          sx={{
                            height: 20,
                            fontSize: '.68rem',
                            bgcolor: '#fff8e1',
                            color: '#e65100'
                          }}
                        />
                      ) : null}
                    </Stack>
                  </Box>
                  <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                    <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft }}>
                      {a.hauptKennzahl.label}
                    </Typography>
                    <Typography sx={{ fontSize: '1.3rem', fontWeight: 700, color: FARBEN.combo }}>
                      {a.hauptKennzahl.wert}
                    </Typography>
                  </Box>
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 1.25
                  }}
                >
                  {a.phasen.map((p) => (
                    <Box
                      key={p.titel}
                      sx={{
                        border: `1px solid ${FARBEN.rahmen}`,
                        borderRadius: 1,
                        p: '10px 12px'
                      }}
                    >
                      <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft }}>
                        {p.titel}
                      </Typography>
                      <Typography sx={{ fontSize: '1rem', fontWeight: 700 }}>{p.rate}</Typography>
                      <Typography sx={{ fontSize: '.72rem', color: '#616161' }}>
                        {p.detail}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                    gap: 1,
                    mt: 1.25
                  }}
                >
                  {a.kennzahlen.map((k) => (
                    <Box key={k.label}>
                      <Typography sx={{ fontSize: '.68rem', color: FARBEN.gedaempft }}>
                        {k.label}
                      </Typography>
                      <Typography sx={{ fontSize: '.85rem', fontWeight: 600 }}>{k.wert}</Typography>
                    </Box>
                  ))}
                </Box>

                {a.hinweis ? (
                  <Typography
                    sx={{ mt: 1.25, fontSize: '.76rem', color: '#616161', lineHeight: 1.5 }}
                  >
                    {a.hinweis}
                  </Typography>
                ) : null}
              </Paper>
            ))}

            <Typography sx={{ fontSize: '.72rem', color: FARBEN.gedaempft, lineHeight: 1.5 }}>
              {TEXTE.fussnote}
            </Typography>
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onSchliessen}>Schließen</Button>
        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:printer" />}
          onClick={() => typeof window !== 'undefined' && window.print()}
          sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
        >
          Drucken
        </Button>
      </DialogActions>
    </Dialog>
  );
}
