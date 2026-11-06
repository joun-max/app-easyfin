// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Dashboard (view-dash im Original).
// 4 Kennzahl-Kacheln + Besichtigungskalender (Monatsnavigation, Mo–So,
// 42 Zellen, Restwoche nur wenn belegt) + Verlinkung in die Einstellungen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Link, Paper, Stack, Typography } from '@mui/material';
import { FARBE, TEXTE } from './konstanten';
import { Banner, KennzahlKachel } from './bausteine';
import { alleTermine, kalenderRaster } from './rechnen';

const WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export default function Dashboard({ objekte, aufObjekt, aufEinstellungen }) {
  const [kal, setKal] = React.useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const termine = React.useMemo(() => alleTermine(objekte), [objekte]);

  const kennzahlen = React.useMemo(() => {
    const heute = new Date(new Date().toDateString());
    const kommend = termine.filter((e) => new Date(e.iso) >= heute).length;
    const aktiv = objekte.filter((o) => o.status === 'Aktiv').length;
    const inter = objekte.reduce((s, o) => s + (o.interessenten || []).length, 0);
    return [
      ['Objekte', objekte.length],
      ['Aktive Vermarktung', aktiv],
      ['Interessenten', inter],
      ['Anstehende Besichtigungen', kommend]
    ];
  }, [objekte, termine]);

  const wochen = React.useMemo(
    () => kalenderRaster(kal.y, kal.m, termine),
    [kal.y, kal.m, termine]
  );

  const blaettern = (d) =>
    setKal((alt) => {
      let m = alt.m + d;
      let y = alt.y;
      if (m < 0) {
        m = 11;
        y -= 1;
      }
      if (m > 11) {
        m = 0;
        y += 1;
      }
      return { y, m };
    });

  return (
    <Box>
      {/* Abstände ans EasyFin-Suite-Design angeglichen (Martin 31.07.2026:
          „besser an das design easyfin anpassen weiterer abstand"). */}
      <Typography fontSize={22} fontWeight={800} mb={3}>
        Dashboard
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          mb: 4
        }}
      >
        {kennzahlen.map(([l, n]) => (
          <KennzahlKachel key={l} label={l} zahl={n} />
        ))}
      </Box>

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ px: 3, py: 2, borderBottom: `1px solid ${FARBE.linie}`, bgcolor: FARBE.bg2 }}
        >
          <Typography fontWeight={700} fontSize={13.5} sx={{ flex: 1 }}>
            Besichtigungskalender
          </Typography>
          <Button size="small" onClick={() => blaettern(-1)} sx={{ minWidth: 34 }}>
            ‹
          </Button>
          <Typography fontSize={14} fontWeight={700} sx={{ minWidth: 150, textAlign: 'center' }}>
            {new Date(kal.y, kal.m, 1).toLocaleDateString('de-DE', {
              month: 'long',
              year: 'numeric'
            })}
          </Typography>
          <Button size="small" onClick={() => blaettern(1)} sx={{ minWidth: 34 }}>
            ›
          </Button>
        </Stack>

        <Box sx={{ overflowX: 'auto', p: 3 }}>
          <Box component="table" sx={{ width: '100%', minWidth: 640, borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {WOCHENTAGE.map((t) => (
                  <Box
                    key={t}
                    component="th"
                    sx={{
                      fontSize: 12.5,
                      color: FARBE.soft,
                      fontWeight: 700,
                      textAlign: 'left',
                      pb: 0.75
                    }}
                  >
                    {t}
                  </Box>
                ))}
              </tr>
            </thead>
            <tbody>
              {wochen.map((woche, wi) => (
                <tr key={wi}>
                  {woche.map((zelle, zi) => (
                    <Box
                      key={zi}
                      component="td"
                      sx={{
                        verticalAlign: 'top',
                        width: `${100 / 7}%`,
                        height: 78,
                        border: `1px solid ${FARBE.linie}`,
                        p: 0.6,
                        bgcolor:
                          zelle.tag === null
                            ? 'var(--ef-flaeche)'
                            : zelle.heute
                              ? 'var(--ef-ton-blau)'
                              : 'var(--ef-karte)'
                      }}
                    >
                      {zelle.tag === null ? null : (
                        <>
                          <Typography
                            fontSize={12.5}
                            fontWeight={zelle.heute ? 800 : 600}
                            color={zelle.heute ? FARBE.primaer : FARBE.soft}
                          >
                            {zelle.tag}
                          </Typography>
                          {zelle.events.map((e, ei) => (
                            <Box
                              key={ei}
                              title={`${e.who || ''} · Objekt ${e.o.immoNr || ''}`}
                              onClick={() => aufObjekt(e.o.id)}
                              sx={{
                                mt: 0.4,
                                px: 0.6,
                                py: 0.25,
                                borderRadius: 0.75,
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                                color: '#fff',
                                bgcolor: /best|kontakt/i.test(e.status || '')
                                  ? FARBE.ok
                                  : FARBE.primaer,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              {e.iso.slice(11, 16)} {String(e.who || '').split(' ')[0]}
                            </Box>
                          ))}
                        </>
                      )}
                    </Box>
                  ))}
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>
        <Banner>{TEXTE.kalenderBanner}</Banner>
      </Paper>

      <Paper variant="outlined" sx={{ mt: 3, p: 2.5, borderRadius: 2, bgcolor: FARBE.bg2 }}>
        <Typography fontSize={14}>
          Kalender mit Google, Microsoft oder Apple abgleichen? →{' '}
          <Link
            component="button"
            underline="hover"
            onClick={aufEinstellungen}
            sx={{ fontWeight: 700 }}
          >
            Einstellungen · Kalender-Konten
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
