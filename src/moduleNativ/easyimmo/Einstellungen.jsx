// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Einstellungen (view-settings im Original).
// Karte 1: Kalender-Konten (verbundene Konten + Provider-Zeilen + ICS-Export)
// Karte 2: Angebots-Widget für die eigene Website (Einbettungscode)
//
// verbundeneKalender bleibt bewusst Sitzungszustand — im Original gibt es weder
// Persistenz noch OAuth-Credentials (kalVerbinden() simuliert die Freigabe).
//
// Der frühere Block „Alternativ: per Feed abonnieren" ist raus (03.09.2026):
// die angezeigte Feed-URL /api/easyimmo/hypo/immo-objekte/calendar.ics hatte
// weder in easyhypo noch in der Suite eine Route — sie lief auf die [id]-Route
// und antwortete 404. Ein Abo-Feed braucht einen eigenen, tokenbasierten
// Zugang (Kalender-Clients senden keinen Bearer) — offener Ausbauschritt. Der
// ICS-Export als Datei bleibt. Der Einbettungscode zeigt auf
// public/widgets/immo.js, das die native Route
// /api/easyimmo/hypo/immo-objekte/public liest — beides in der Suite vorhanden
// (Assertion T10 in scripts/easyimmoNativAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { CALPROV, FARBE, TEXTE } from './konstanten';
import { Karte, Platzhalter } from './bausteine';
import PortalePanel from './PortalePanel';
import { alleTermine, icsDownload, icsVevent, icsWrap } from './rechnen';

function ProviderZeile({ farbe, kuerzel, titel, unterzeile, aktion }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{ py: 1.25, borderBottom: `1px solid ${FARBE.linie}` }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: 1,
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          fontWeight: 800,
          fontSize: 14,
          bgcolor: farbe
        }}
      >
        {kuerzel}
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography fontSize={13.5} fontWeight={700}>
          {titel}
        </Typography>
        <Typography fontSize={13.5} color={FARBE.soft}>
          {unterzeile}
        </Typography>
      </Box>
      {aktion}
    </Stack>
  );
}

export default function Einstellungen({
  objekte,
  demo,
  partnerId,
  verbundeneKalender,
  aufVerbinden,
  aufTrennen,
  aufMeldung
}) {
  const snippet =
    '<div id="easyimmo-angebote"></div>\n<script src="' +
    (typeof window !== 'undefined' ? window.location.origin : '') +
    '/widgets/immo.js" data-partner="' +
    (partnerId || 'PARTNER-ID') +
    '"></script>';

  const kopieren = (text, meldung) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => aufMeldung?.(meldung));
  };

  const alleExportieren = () => {
    const evs = alleTermine(objekte);
    if (!evs.length) {
      aufMeldung?.('Keine Termine vorhanden');
      return;
    }
    icsDownload(
      'EasyImmo_Besichtigungen.ics',
      icsWrap(evs.map((e) => icsVevent(e.o, e.iso, 30, ' - ' + (e.who || ''))).join('\r\n'))
    );
    aufMeldung?.('Kalender exportiert ✓');
  };

  return (
    <Box>
      <Typography fontSize={22} fontWeight={800} mb={2}>
        Einstellungen
      </Typography>

      <Karte titel="Kalender-Konten" icon="tabler:calendar">
        <Typography fontSize={14} color={FARBE.soft} mb={1}>
          {TEXTE.kalenderKontenHinweis}
        </Typography>

        {verbundeneKalender.length ? (
          verbundeneKalender.map((k, i) => {
            const p = CALPROV[k.provider];
            return (
              <ProviderZeile
                key={`${k.provider}-${i}`}
                farbe={p.c}
                kuerzel={p.i}
                titel={p.n}
                unterzeile={
                  <Box component="span" sx={{ color: FARBE.ok }}>
                    ✓ Freigabe erteilt · {k.name || 'verbunden'} · Abgleich: beidseitig
                  </Box>
                }
                aktion={
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => aufTrennen(i)}
                    sx={{ textTransform: 'none' }}
                  >
                    Trennen
                  </Button>
                }
              />
            );
          })
        ) : (
          <Platzhalter>Noch kein Kalender verbunden.</Platzhalter>
        )}

        <Typography fontSize={14} fontWeight={700} mt={2} mb={0.5}>
          Konto hinzufügen
        </Typography>
        {Object.keys(CALPROV).map((pk) => {
          const p = CALPROV[pk];
          return (
            <ProviderZeile
              key={pk}
              farbe={p.c}
              kuerzel={p.i}
              titel={p.n}
              unterzeile="Konto hinzufügen und Freigabe erteilen"
              aktion={
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => aufVerbinden(pk)}
                  sx={{
                    textTransform: 'none',
                    bgcolor: FARBE.primaer,
                    '&:hover': { bgcolor: FARBE.dunkel }
                  }}
                >
                  Konto hinzufügen
                </Button>
              }
            />
          );
        })}

        <Button
          fullWidth
          variant="contained"
          onClick={alleExportieren}
          sx={{
            mt: 1.5,
            textTransform: 'none',
            bgcolor: FARBE.primaer,
            '&:hover': { bgcolor: FARBE.dunkel }
          }}
        >
          Alle Termine als .ics exportieren
        </Button>
      </Karte>

      <Box mt={2}>
        <Karte titel="Angebots-Widget für Ihre Website" icon="tabler:code">
          <Typography fontSize={14} color={FARBE.soft} mb={1}>
            {TEXTE.widgetHinweis}
          </Typography>
          <Typography fontSize={14} fontWeight={700} mb={0.5}>
            Einbettungscode
          </Typography>
          <Stack
            direction="row"
            alignItems="flex-start"
            spacing={1}
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: FARBE.bg2,
              border: `1px solid ${FARBE.linie}`
            }}
          >
            <Box
              component="pre"
              sx={{
                flex: 1,
                m: 0,
                fontSize: 12.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}
            >
              {snippet}
            </Box>
            <Button
              size="small"
              onClick={() => kopieren(snippet, 'Code kopiert ✓')}
              sx={{ textTransform: 'none' }}
            >
              kopieren
            </Button>
          </Stack>
          <Typography fontSize={13.5} color={FARBE.soft} mt={1}>
            {TEXTE.widgetOptionen}
          </Typography>
          {demo || !partnerId ? (
            <Paper
              variant="outlined"
              sx={{
                mt: 1.5,
                p: 1.25,
                borderRadius: 1.5,
                bgcolor: 'var(--ef-ton-orange)',
                borderColor: '#f0c08a'
              }}
            >
              <Typography fontSize={14} fontWeight={800} color={FARBE.warn}>
                Demo
              </Typography>
              <Typography fontSize={14}>{TEXTE.widgetDemo}</Typography>
            </Paper>
          ) : null}
        </Karte>

        {/* Portal-Pushliste: „Website verbinden" — Makler pflegen ihre
            Portal-Zugänge (OpenImmo/FTP bzw. API) selbst (Martin 31.07.2026). */}
        <PortalePanel demo={demo} aufMeldung={aufMeldung} />
      </Box>
    </Box>
  );
}
