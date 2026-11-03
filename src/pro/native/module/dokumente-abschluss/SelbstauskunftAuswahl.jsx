// ─────────────────────────────────────────────────────────────────────────────
// Vorschaltdialog „Selbstauskunft drucken" — Nativ-Port von
// openSelbstauskunftAuswahl (easybaufi-workflow.html 11672–11692).
// Reiner Auswahldialog: Klick auf eine Kachel schließt und ruft direkt den
// Generator (im Klick-Kontext, damit das Druckfenster nicht geblockt wird).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Dialog, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { SELBSTAUSKUNFT_VARIANTEN } from './texte';
import { generiereSelbstauskunftPDF } from './selbstauskunftPdf';
import { druckeSelbstauskunft } from './selbstauskunftDrucken';

export default function SelbstauskunftAuswahl({
  offen,
  onSchliessen,
  daten,
  caseId,
  ep2Nr,
  loanBasicInfo = null
}) {
  const waehle = (modus) => {
    // Erst Generator (User-Geste!), dann schließen.
    if (modus === 'kompakt') {
      generiereSelbstauskunftPDF(daten, modus, { caseId, ep2Nr });
    } else {
      // Vollständige Selbstauskunft — dieselbe Erzeugung wie alle
      // Klassik-Einstiege (selbstauskunftVoll.js, Martin 01.10.2026).
      const fenster = window.open('', '_blank', 'width=1000,height=1100');
      druckeSelbstauskunft({ daten, caseId, ep2Nr, loanBasicInfo, fenster });
    }
    onSchliessen?.();
  };

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <Stack
        direction="row"
        alignItems="center"
        p={2}
        sx={{ background: '#0177b3' }}
      >
        <Box>
          <Typography color="#fff" fontSize={15} fontWeight={800}>
            Selbstauskunft drucken
          </Typography>
          <Typography fontSize={12.5} color="rgba(255,255,255,.75)">
            Variante wählen — beide öffnen als druckbares PDF-Fenster
          </Typography>
        </Box>
        <IconButton onClick={onSchliessen} sx={{ ml: 'auto', color: '#fff' }} size="small">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </Stack>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, pt: 2 }}>
        {SELBSTAUSKUNFT_VARIANTEN.map((v) => (
          <Stack
            key={v.modus}
            direction="row"
            gap={1.5}
            alignItems="flex-start"
            onClick={() => waehle(v.modus)}
            sx={{
              cursor: 'pointer',
              p: '14px',
              border: '1.5px solid',
              borderColor: 'divider',
              borderRadius: '8px',
              bgcolor: 'var(--ef-karte)',
              '&:hover': { borderColor: '#0177b3' }
            }}
          >
            <Typography fontSize={22}>{v.icon}</Typography>
            <Box>
              <Typography fontSize={13.5} fontWeight={800} color="var(--ef-tinte)">
                {v.titel}
              </Typography>
              <Typography fontSize={12.5} color="text.secondary" lineHeight={1.5}>
                {v.text}
              </Typography>
            </Box>
          </Stack>
        ))}
      </DialogContent>
    </Dialog>
  );
}
