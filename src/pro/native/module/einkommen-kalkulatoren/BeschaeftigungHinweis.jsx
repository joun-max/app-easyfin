// ─────────────────────────────────────────────────────────────────────────────
// BeschaeftigungHinweis — kontextueller Fachhinweis am Beschäftigungs-Select
// (Nativ-Port von showBeschaeftHinweis). Texte kommen aus BESCHAEFT_INFO.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Typography } from '@mui/material';
import { HinweisBox } from '../../AbschnittKarte';
import { BESCHAEFT_INFO } from './beschaeftigungWissen';
import { beschaeftSchluessel } from './einkommenRechnen';

// EasyFin-Design (Martin 30.09.2026: „kein claude design"): ruhige Hinweisbox
// statt Pastellfläche mit Emoji. Die Stilangaben in BESCHAEFT_INFO (bg/border/
// color/icon) bleiben als Datenbestand stehen; gerendert wird nur der Ton über
// das Tabler-Icon.
const TON_AUS_ZEICHEN = {
  '⚖': { ton: 'warnung', icon: 'tabler:scale' },
  '📊': { ton: 'info', icon: 'tabler:chart-bar' },
  '⛔': { ton: 'fehler', icon: 'tabler:ban' }
};

export default function BeschaeftigungHinweis({ beschaeftEnum }) {
  const h = BESCHAEFT_INFO[beschaeftSchluessel(beschaeftEnum)];
  if (!h) return null;
  const ton = TON_AUS_ZEICHEN[h.icon] ?? { ton: 'info' };

  return (
    <HinweisBox ton={ton.ton} icon={ton.icon} mt={0.75} mb={1.5}>
      <Typography fontSize={15} fontWeight={700} mb={0.5} color="var(--ef-tinte)">
        {h.title}
      </Typography>
      {(h.absaetze ?? []).map((a) => (
        <Typography key={a} fontSize={14} lineHeight={1.6} mb={0.5} color="inherit">
          {a}
        </Typography>
      ))}
      {(h.punkte ?? []).length > 0 && (
        <Box component="ul" sx={{ m: '4px 0 0 18px', p: 0 }}>
          {h.punkte.map((p) => (
            <Typography component="li" key={p} fontSize={14} lineHeight={1.7} color="inherit">
              {p}
            </Typography>
          ))}
        </Box>
      )}
      {h.fazit && (
        <Typography fontSize={14} fontWeight={700} mt={1} color="inherit">
          {h.fazit}
        </Typography>
      )}
    </HinweisBox>
  );
}
