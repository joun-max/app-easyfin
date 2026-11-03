// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Haupt-Reiter „DOKUMENTE".
//
// Portiert aus renderDokumente() + dem statischen EasyDocs-Block im HTML-Embed:
//   • Quick-Stats ✓ OK / ⏳ Fehlend / ⚠ Fehler / Gesamt
//   • Karte „📑 Handelsregister-Dokumente" (Registerauszug JSON, Druckansicht
//     TXT, plus ggf. Dokumente aus dem OpenRegister-Satz)
//   • Schnell-Upload-Kacheln (BWA, EÜR, Bankenspiegel, …)
//
// Die Upload-Anbindung selbst gehört zu EasyDocs und ist hier — wie im Original —
// nicht implementiert: die Kacheln benennen die erwarteten Unterlagen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Grid, Typography } from '@mui/material';
import { Karte, Platzhalter } from './bausteine';
import { dateiLaden, dateiName, registerDruckText } from './firmaHelfer';
import { DOK_JAHRESABSCHLUSS_HINWEIS, DOK_SCHNELL_UPLOAD, FARBE } from './konstanten';
import { datumDe } from './rechnen';

function Kennzahl({ wert, label, farbe }) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 110,
        textAlign: 'center',
        py: 1.25,
        borderRight: `1px solid ${FARBE.rahmen}`
      }}
    >
      <Typography sx={{ fontSize: 18, fontWeight: 700, color: farbe }}>{wert}</Typography>
      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{label}</Typography>
    </Box>
  );
}

export default function TabDokumente({ register, onBankenspiegel, onMeldung }) {
  const dokumente = Array.isArray(register?.dokumente) ? register.dokumente : [];
  const zeilen = register?.name
    ? [
        {
          name: 'Registerauszug (strukturiert)',
          art: 'JSON · openregister.de',
          datum: register.abgefragtAm,
          aktion: 'json'
        },
        {
          name: 'Handelsregister-Auszug (Druckansicht)',
          art: 'TXT · aus Registerdaten',
          datum: register.abgefragtAm,
          aktion: 'txt'
        },
        ...dokumente.map((d) => ({
          name: d.name || d.art || 'Dokument',
          art: `${d.art || 'Handelsregister'} · openregister.de`,
          datum: d.datum,
          url: d.url
        }))
      ]
    : [];

  const laden = (art) => {
    const ok =
      art === 'json'
        ? dateiLaden(
            `Registerauszug_${dateiName(register.hrNummer || register.companyId)}.json`,
            JSON.stringify(register, null, 2),
            'application/json'
          )
        : dateiLaden(
            `Handelsregisterauszug_${dateiName(register.hrNummer || register.companyId)}.txt`,
            registerDruckText(register),
            'text/plain;charset=utf-8'
          );
    if (!ok) onMeldung?.('Download nicht möglich', 'warn');
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          border: `1px solid ${FARBE.rahmen}`,
          borderRadius: 2,
          background: 'var(--ef-karte)',
          mb: 1.75
        }}
      >
        <Kennzahl wert={zeilen.length} label="✓ OK" farbe={FARBE.primaer} />
        <Kennzahl wert={DOK_SCHNELL_UPLOAD.length} label="⏳ Fehlend" farbe={FARBE.orange} />
        <Kennzahl wert={0} label="⚠ Fehler" farbe={FARBE.rot} />
        <Kennzahl
          wert={zeilen.length + DOK_SCHNELL_UPLOAD.length}
          label="Gesamt"
          farbe="text.primary"
        />
      </Box>

      {zeilen.length ? (
        <Karte
          titel={`📑 Handelsregister-Dokumente`}
          unterTitel={`openregister.de · ${register.name}`}
          sx={{ border: `1px solid ${FARBE.primaer}4d` }}
          kopfSx={{ background: FARBE.tealHell }}
          aktion={
            <Box
              component="span"
              sx={{
                fontSize: 12,
                fontWeight: 700,
                px: 1,
                py: '2px',
                background: 'var(--ef-ton-gruen)',
                color: FARBE.gruenDunkel,
                border: '1px solid #86efac',
                borderRadius: 5
              }}
            >
              ✓ {zeilen.length} gespeichert
            </Box>
          }
          bodySx={{ p: 0 }}
        >
          {zeilen.map((z, i) => (
            <Grid
              container
              key={i}
              spacing={1}
              alignItems="center"
              sx={{ px: 2, py: 1, borderBottom: `1px solid ${FARBE.rahmen}` }}
            >
              <Grid item xs={12} sm={4}>
                <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{z.name}</Typography>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>{z.art}</Typography>
              </Grid>
              <Grid item xs={3} sm={2}>
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                  {z.datum ? datumDe(z.datum) : '–'}
                </Typography>
              </Grid>
              <Grid item xs={3} sm={2} sx={{ textAlign: 'right' }}>
                {z.aktion ? (
                  <Button
                    size="small"
                    onClick={() => laden(z.aktion)}
                    sx={{ textTransform: 'none' }}
                  >
                    ⬇ {z.aktion === 'json' ? 'JSON' : 'Download'}
                  </Button>
                ) : z.url ? (
                  <Button
                    size="small"
                    href={z.url}
                    target="_blank"
                    rel="noopener"
                    sx={{ textTransform: 'none' }}
                  >
                    ↗ Öffnen
                  </Button>
                ) : (
                  <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                    openregister.de
                  </Typography>
                )}
              </Grid>
            </Grid>
          ))}
        </Karte>
      ) : (
        <Platzhalter
          icon="📑"
          titel="Handelsregister-Dokumente"
          text="Noch keine Firmenabfrage. Nach der Abfrage stehen hier Registerauszug und Druckansicht zum Download bereit."
        />
      )}

      <Karte
        titel="Jahresabschluss"
        unterTitel="Zwei aufeinanderfolgende Jahresabschlüsse von 2024 oder aktueller"
      >
        <Typography sx={{ fontSize: 13.5, color: FARBE.rotDunkel, fontWeight: 600 }}>
          ⚠ {DOK_JAHRESABSCHLUSS_HINWEIS}
        </Typography>
      </Karte>

      <Grid container spacing={1.25}>
        {DOK_SCHNELL_UPLOAD.map((k) => (
          <Grid item xs={12} sm={6} key={k.titel}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                p: 1.5,
                border: `1px solid ${FARBE.rahmen}`,
                borderRadius: 2,
                background: 'var(--ef-karte)'
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{k.titel}</Typography>
                {k.sub ? (
                  <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>{k.sub}</Typography>
                ) : null}
              </Box>
              <Button
                size="small"
                variant="contained"
                onClick={() =>
                  k.aktion === 'bankenspiegel'
                    ? onBankenspiegel?.()
                    : onMeldung?.(
                        'Upload läuft über EasyDocs — Anbindung im EasyBiz-Reiter noch offen.',
                        'warn'
                      )
                }
                sx={{
                  whiteSpace: 'nowrap',
                  textTransform: 'none',
                  background: FARBE.primaer,
                  '&:hover': { background: FARBE.dunkel }
                }}
              >
                {k.aktion === 'bankenspiegel' ? 'Erstellen' : '⬆ Hochladen'}
              </Button>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
