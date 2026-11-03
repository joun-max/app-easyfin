// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Sub-Reiter „Ertragslage".
//
// AUFTRAG (Martin, wörtlich): „bei selbständigen muss es eine überleitung an
// easybiz geben, bzw. easydocs, sodass von dort die Bilanzanalyse zunächst des
// Unternehmens durchgeführt werden kann um diese dann wieder zurück an
// easyBaufi zu geben."
//
// Der Reiter ist die Erfassungsstelle dieser Überleitung: Gewinn und AfA je Jahr
// (Vorjahr / Vorvorjahr / laufendes Jahr hochgerechnet) mit Quelle und Stichtag.
// Gespeichert wird über den bestehenden Autosave des Vorgangs
// (VorgangDetail → speichereBizDaten → PUT cases/<id>/biz-daten), Ablage unter
// Case.workflowState.easybiz.ertragslage.
//
// Übergabe: window._bilanzErtrag — Muster 1:1 wie Firmenwert.jsx
// (window._beteiligungAsset), also bewusst NUR im selben Browserkontext und ohne
// DB-Weg. Kein Auto-Navigate: der Berater wechselt selbst in den Baufi-Fall, die
// Erfolgsmeldung sagt ihm, wo der Empfänger-Knopf sitzt.
//
// Rechenlogik und Texte stehen in ./ertragslage.js (importfrei, Assertions:
// npm run test:easybizertrag).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Grid, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { Hinweis, Karte, KLEIN, Kleinlabel, Pille } from './bausteine';
import { FARBE } from './konstanten';
import { eur } from './rechnen';
import {
  ERTRAGSLAGE_START,
  ERTRAG_HINWEIS_DOKUMENTE,
  ERTRAG_JAHRE,
  ERTRAG_QUELLEN,
  ERTRAG_ZEILEN,
  UEBERGABE_MELDUNG,
  baueErtragslage,
  fensterUebergabe,
  kennzahlen,
  quelleText,
  uebergabeBereit
} from './ertragslage';

/** Farben des Trend-Chips (grau, solange Vorjahr/Vorvorjahr nicht beide stehen). */
const TREND_FARBE = {
  steigend: { farbe: FARBE.gruenDunkel, hintergrund: FARBE.gruenHell },
  fallend: { farbe: FARBE.rotDunkel, hintergrund: FARBE.rotHell },
  gleich: { farbe: FARBE.gelb, hintergrund: FARBE.gelbHell },
  unbekannt: { farbe: '#64748b', hintergrund: '#f1f5f9' }
};

/**
 * Anzeige eines Betrags: normalisierte Zahlen deutsch formatiert, Rohtext
 * während der Eingabe unverändert. Dadurch bleibt das Feld tippbar („120.0" …)
 * und zeigt nach dem Verlassen den geprüften Wert.
 */
function anzeige(wert) {
  if (typeof wert === 'number') {
    return wert.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  }

  return wert ?? '';
}

export default function TabErtragslage({ stand, onAendern, vorgang, register, onMeldung }) {
  const s = { ...ERTRAGSLAGE_START, ...(stand ?? {}) };
  // Jahresblöcke einzeln mischen — ein flaches Spread würde fehlende Jahre
  // eines älteren Arbeitsstands verschlucken.
  const jahre = {};
  for (const j of ERTRAG_JAHRE) {
    jahre[j.id] = { gewinn: '', afa: '', ...((s.jahre ?? {})[j.id] ?? {}) };
  }
  const aktuell = { ...s, jahre };

  const k = kennzahlen(aktuell);
  const trendFarbe = TREND_FARBE[k.trend] ?? TREND_FARBE.unbekannt;
  const bereit = uebergabeBereit(aktuell);
  const firma = register?.name || vorgang?.name || '';

  const setzeKopf = (feld) => (wert) => onAendern?.({ ...aktuell, [feld]: wert });
  const setzeJahr = (jahrId, zeileId, wert) =>
    onAendern?.({
      ...aktuell,
      jahre: { ...jahre, [jahrId]: { ...jahre[jahrId], [zeileId]: wert } }
    });

  /** Feld verlassen → Ablageform herstellen (Zahlen, getrimmte Texte, Stand). */
  const normalisieren = () => onAendern?.(baueErtragslage(aktuell));

  function uebergeben() {
    if (!bereit.bereit) {
      onMeldung?.(bereit.grund, 'warn');

      return;
    }
    const nutzlast = fensterUebergabe({ ...(vorgang ?? {}), firmaRegister: register }, aktuell);
    if (typeof window !== 'undefined') {
      window._bilanzErtrag = nutzlast;
    }
    onMeldung?.(UEBERGABE_MELDUNG, 'ok');
  }

  const th = {
    fontSize: 12,
    fontWeight: 800,
    color: 'text.secondary',

    letterSpacing: '.04em'
  };

  return (
    <Box>
      <Karte
        titel="📊 Ertragslage des Unternehmens"
        unterTitel="Grundlage der Bilanzanalyse — Jahreswerte in € p. a., Rückgabe an den Baufi-Fall über den Knopf unten"
        kopfSx={{ background: FARBE.tealHell }}
        sx={{ border: `1.5px solid ${FARBE.primaer}40` }}
      >
        <Kleinlabel>Herkunft der Zahlen</Kleinlabel>
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              select
              label="Quelle"
              value={aktuell.quelle ?? ''}
              onChange={(e) => setzeKopf('quelle')(e.target.value)}
              onBlur={normalisieren}
            >
              <MenuItem value="">– wählen –</MenuItem>
              {ERTRAG_QUELLEN.map((q) => (
                <MenuItem key={q} value={q}>
                  {q}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              label="Bezugsjahr / Stichtag"
              placeholder="2025 oder per 06/2026"
              value={aktuell.stichtag ?? ''}
              onChange={(e) => setzeKopf('stichtag')(e.target.value)}
              onBlur={normalisieren}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              label="Notiz"
              placeholder="z. B. Einmaleffekt Anlagenverkauf bereinigt"
              value={aktuell.notiz ?? ''}
              onChange={(e) => setzeKopf('notiz')(e.target.value)}
              onBlur={normalisieren}
            />
          </Grid>
        </Grid>

        <Kleinlabel>
          Erfassung je Jahr
          <Box component="span" sx={{ fontWeight: 400, textTransform: 'none', ml: 1 }}>
            alle Beträge als Jahreswerte in Euro — Verlust mit Minus
          </Box>
        </Kleinlabel>
        <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
          {ERTRAG_JAHRE.map((j) => (
            <Grid item xs={12} md={4} key={j.id}>
              <Box
                sx={{
                  border: `1px solid ${FARBE.rahmen}`,
                  borderRadius: 1.75,
                  p: 1.5,
                  background: FARBE.flaeche
                }}
              >
                <Typography sx={th}>{j.label}</Typography>
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mb: 1.25 }}>
                  {j.sub}
                </Typography>
                {ERTRAG_ZEILEN.map((z) => (
                  <Box key={z.id} sx={{ mb: z.id === 'gewinn' ? 1.25 : 0 }}>
                    <Tooltip title={z.hinweis}>
                      <TextField
                        {...KLEIN}
                        label={`${z.label} (€/Jahr)`}
                        value={anzeige(jahre[j.id][z.id])}
                        onChange={(e) => setzeJahr(j.id, z.id, e.target.value)}
                        onBlur={normalisieren}
                        inputProps={{ inputMode: 'decimal', style: { textAlign: 'right' } }}
                        sx={{ background: 'var(--ef-karte)' }}
                      />
                    </Tooltip>
                  </Box>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* ── Kennzahlzeile ────────────────────────────────────────────────── */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
            p: 1.5,
            mb: 1.5,
            borderRadius: 1.75,
            border: `1px solid ${FARBE.rahmen}`
          }}
        >
          <Box>
            <Typography sx={th}>Ø Gewinn (einfach)</Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800, fontFamily: 'inherit' }}>
              {k.schnittGewinn === null ? '–' : eur(k.schnittGewinn)}
            </Typography>
          </Box>
          <Box>
            <Typography sx={th}>Jahre erfasst</Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800 }}>{k.jahreErfasst} / 3</Typography>
          </Box>
          <Box>
            <Typography sx={{ ...th, mb: 0.5 }}>Trend Vorjahr / Vorvorjahr</Typography>
            <Pille farbe={trendFarbe.farbe} hintergrund={trendFarbe.hintergrund}>
              {k.trendLabel}
            </Pille>
          </Box>
          <Box sx={{ flex: 1 }} />
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', maxWidth: 320 }}>
            Orientierungswert. Der Baufi-Rechner mittelt gewichtet (Vorjahr 3 / Vorvorjahr 2 /
            laufend 1) und kappt bei fallender Ertragslage auf das Vorjahr.
          </Typography>
        </Box>

        <Hinweis>{ERTRAG_HINWEIS_DOKUMENTE}</Hinweis>

        {/* ── Übergabe ─────────────────────────────────────────────────────── */}
        <Box
          sx={{
            mt: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
            justifyContent: 'flex-end'
          }}
        >
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mr: 'auto' }}>
            Übergabe an: <strong>{firma || 'Firma noch nicht erfasst'}</strong>
            {quelleText(aktuell.quelle, aktuell.stichtag)
              ? ` · Quelle: ${quelleText(aktuell.quelle, aktuell.stichtag)}`
              : ' · Quelle noch nicht gewählt'}
          </Typography>
          <Button
            variant="contained"
            onClick={uebergeben}
            startIcon={<Icon icon="tabler:send" width={15} />}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              background: FARBE.primaer,
              '&:hover': { background: FARBE.dunkel }
            }}
          >
            An EasyBaufi übergeben
          </Button>
        </Box>
      </Karte>
    </Box>
  );
}
