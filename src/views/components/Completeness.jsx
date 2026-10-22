// ─────────────────────────────────────────────────────────────────────────────
// Vollständigkeits-Kachel für die KLASSIK-Fallansicht (rechte Spalte).
// Martins Auftrag 18.08.2026: „Haushaltsvollständigkeit in klassik und pro
// erweitern" — Pro hat die Analyse im SeitenPanel; Klassik bekommt hier die
// kompakte Fassung aus DERSELBEN Rechenquelle (vollstaendigkeitRechnen.js):
// je Haushalt ein Sammelwert mit Antragsteller-Balken, dazu die Fallbereiche.
// Reine Anzeige — keine Schreibwege.
//
// Martin 30.08.2026: „die vervollständigungsanalyse muss anhand der
// Angebotsmerkung funktionieren und dem Bibi annahmescoring". Werden die
// gemerkten Angebote übergeben, kommt der Bereich „Bankanforderungen" hinzu —
// über denselben Hook wie im Pro-SeitenPanel, damit beide Ansichten denselben
// Prozentwert zeigen. Ohne die Prop bleibt die Kachel exakt wie bisher.
// ─────────────────────────────────────────────────────────────────────────────
// Design 01.10.2026: EasyFin-Karte (seitenleiste/SeitenKarte), Ampeltöne aus
// den --ef-ton-Tokens statt MUI-Standardfarben.
import React from 'react';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { fallVollstaendigkeit } from '@/utils/CompletenessCalculation';
import useAngebotsScoring from '@/utils/useAngebotsScoring';
import { SeitenKarte } from '@/views/components/seitenleiste/SeitenKarte';

// Gleiche Schwellen wie bisher: ab 80 grün, ab 40 gelb, darunter rot.
function ampel(prozent) {
  if (prozent >= 80)
    return { balken: '#22c55e', text: '#166534', ton: '#F0FDF4' };
  if (prozent >= 40)
    return { balken: '#f59e0b', text: '#92400e', ton: '#FEFCE8' };
  return { balken: '#ef4444', text: '#991b1b', ton: '#FEF2F2' };
}

function Balken({ name, prozent, fehlt, fett = false, klein = false }) {
  const f = ampel(prozent);
  return (
    <Box mb={klein ? 0.75 : 1.25} title={fehlt?.length ? `Fehlt: ${fehlt.join(', ')}` : ''}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1} mb={0.4}>
        <Typography
          fontSize={klein ? 11.5 : 12.5}
          fontWeight={fett ? 700 : klein ? 500 : 600}
          color={klein ? '#5A6A7A' : '#1A2430'}
          noWrap>
          {name}
        </Typography>
        <Typography
          fontSize={klein ? 11 : 12}
          fontWeight={700}
          color={f.text}
          sx={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
          {prozent} %
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={prozent}
        sx={{
          height: klein ? 4 : 6,
          borderRadius: 99,
          bgcolor: '#EEF2F7',
          '& .MuiLinearProgress-bar': { borderRadius: 99, bgcolor: f.balken }
        }}
      />
    </Box>
  );
}

function Completeness({ gemerkteAngebote }) {
  const { applicantData } = useAuth();
  // Hooks müssen VOR jedem frühen Return stehen (Regeln der Hooks) — der Hook
  // liefert bei leerer Merkliste ohnehin null zurück.
  const { scoring: bankScoring } = useAngebotsScoring(applicantData, gemerkteAngebote);
  if (!applicantData || !Object.keys(applicantData).length) return null;

  const vollst = fallVollstaendigkeit(applicantData, { bankScoring });
  const gesamt = ampel(vollst.gesamt);

  return (
    <SeitenKarte
      titel="Vollständigkeit"
      icon="tabler:list-check"
      rechts={
        <Box
          component="span"
          sx={{
            px: 1,
            py: 0.25,
            borderRadius: '99px',
            bgcolor:"#fff",
            color: gesamt.text,
            fontSize: 12,
            fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0
          }}>
          {vollst.gesamt} %
        </Box>
      }>
      {vollst.haushalte.map((h) => (
        <Box key={h.name} mb={1.5}>
          <Balken
            name={h.personen ? `${h.name} · ${h.personen}` : h.name}
            prozent={h.prozent}
            fett
          />
          <Box pl={1.25} borderLeft="2px solid #E2E6EC">
            {h.antragsteller.map((a) => (
              <Balken
                key={`${h.name}-${a.name}`}
                name={a.name}
                prozent={a.status.prozent}
                fehlt={a.status.fehlt}
                klein
              />
            ))}
          </Box>
        </Box>
      ))}
      {vollst.fallBereiche.length > 0 && (
        <Box pt={1.25} borderTop="1px dashed #E2E6EC">
          {vollst.fallBereiche.map((b) => (
            <Balken key={b.name} name={b.name} prozent={b.status.prozent} fehlt={b.status.fehlt} />
          ))}
        </Box>
      )}
    </SeitenKarte>
  );
}

export default Completeness;
