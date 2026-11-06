import React from 'react';
import { Box, Button, Collapse, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

/**
 * Ausklappbarer Gesetzestext unter einem Hinweis (Familienverkauf, Mietkauf).
 * `norm` = { kurz, titel, text } aus kaufpreisBesonderheit.NORMEN bzw.
 * mietkauf.MIETKAUF_NORMEN. Rendert nichts, wenn keine Norm hinterlegt ist.
 */
function GesetzesAuszug({ norm }) {
  const [offen, setOffen] = React.useState(false);
  if (!norm) return null;
  return (
    <>
      <Button
        size="small"
        variant="text"
        sx={{ mt: 0.5, px: 0, minWidth: 0, fontSize: '12.5px' }}
        startIcon={<Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={14} />}
        onClick={() => setOffen((v) => !v)}
      >
        Gesetzestext {norm.kurz} {offen ? 'ausblenden' : 'anzeigen'}
      </Button>
      <Collapse in={offen}>
        <Box sx={{ mt: 0.5, p: 1.25, borderRadius: 1, backgroundColor: 'rgba(0,0,0,0.04)' }}>
          <Typography as="p" sx={{ fontSize: '12px', fontWeight: 600, mb: 0.5 }}>
            {norm.kurz} — {norm.titel}
          </Typography>
          <Typography as="p" sx={{ fontSize: '12px', fontStyle: 'italic' }}>
            &bdquo;{norm.text}&ldquo;
          </Typography>
          <Typography as="p" sx={{ fontSize: '11px', mt: 0.75, opacity: 0.75 }}>
            Auszug der amtlichen Fassung, gekürzt. Interne Beraterinformation — keine
            Rechtsberatung, kein freigegebener Kunden- oder Banktext.
          </Typography>
        </Box>
      </Collapse>
    </>
  );
}

export default GesetzesAuszug;
