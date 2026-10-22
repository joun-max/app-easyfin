// ─────────────────────────────────────────────────────────────────────────────
// Voranschrift-Logik einer Antragstellerspalte.
// Original: easybaufi-workflow.html
//   • checkVoranschrift() ................. Z. 10290–10311 (Block-HTML 3373–3390)
//   • addVoranschrift()/removeVoranschrift() Z. 10315–10333
// FORMEL EXAKT: monate = round((heute − wohnhaftSeit) / (30,44·24·3600·1000));
// bei monate < 24 ist die Voranschrift EP2-Pflicht.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Chip, Grid, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import FeldKatalog from '../../FeldKatalog';
import { liesPfad } from '../../feldWerkzeuge';
import { monateSeit } from './aufenthaltDaten';
import { ANSCHRIFT_FELDER, VORANSCHRIFT_FELDER } from './felderBasis';

export const VORANSCHRIFT_GRENZE_MONATE = 24;

export default function VoranschriftBlock({ basis, proPfad, daten, aendere }) {
  const [optionalOffen, setOptionalOffen] = React.useState(false);

  const wohnhaftSeit = String(
    liesPfad(daten, `${basis}.livingSituation.residenseSince`) ?? ''
  ).slice(0, 10);
  const monate = monateSeit(wohnhaftSeit);
  const pflicht = monate != null && monate < VORANSCHRIFT_GRENZE_MONATE;
  const zeigeBlock = pflicht || optionalOffen;

  return (
    <Box mb={3}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={6}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Wohnhaft seit"
            InputLabelProps={{ shrink: true }}
            value={wohnhaftSeit}
            onChange={(e) =>
              aendere(`${basis}.livingSituation.residenseSince`, e.target.value || undefined)
            }
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          {pflicht ? (
            <Chip
              size="small"
              label={`⚠ Voranschrift erforderlich (${monate} Monate)`}
              sx={{
                background: 'var(--ef-ton-gelb)',
                color: 'var(--ef-ton-text-gelb)',
                border: '1px solid #fde68a',
                fontWeight: 700,
                fontSize: 11
              }}
            />
          ) : monate != null && monate > 0 ? (
            <Typography fontSize={12.5} color="text.secondary">
              {monate} Monate
            </Typography>
          ) : null}
        </Grid>
      </Grid>

      {!pflicht && !optionalOffen ? (
        <Button
          size="small"
          sx={{ mt: 1, textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={() => setOptionalOffen(true)}
        >
          Voranschrift optional erfassen
        </Button>
      ) : null}

      {zeigeBlock ? (
        <Box
          mt={1.5}
          px={1.75}
          py={1.75}
          border={1}
          borderColor="#fde68a"
          sx={{ background: 'var(--ef-ton-gelb)', borderRadius: '6px' }}
        >
          <Stack direction="row" alignItems="center" gap={1} mb={1.5}>
            <Icon icon="tabler:alert-triangle" width={16} color="var(--ef-ton-text-gelb)" />
            <Typography fontSize={12.5} fontWeight={700} color="var(--ef-ton-text-gelb)">
              {pflicht
                ? 'Voranschrift erforderlich — weniger als 24 Monate an der aktuellen Adresse (EP2-Pflichtangabe)'
                : 'Voranschrift (optional)'}
            </Typography>
          </Stack>
          <FeldKatalog
            felder={VORANSCHRIFT_FELDER.map((f) => ({
              ...f,
              pfad: `${proPfad}.voranschrift.${f.pfad}`
            }))}
            daten={daten}
            onAenderung={aendere}
            spalten={{ xs: 12, sm: 6, md: 3 }}
          />
          {/* addVoranschrift(): beliebig viele weitere Voranschriften bei
              mehrfachem Umzug — je Karte Anschrift + Zeitraum von/bis. */}
          <PositionsListe
            titel="Weitere Voranschriften"
            pfad={`${proPfad}.voranschriftenWeitere`}
            felder={ANSCHRIFT_FELDER}
            daten={daten}
            onAenderung={aendere}
            leerText="Bei mehrfachem Umzug in den letzten 24 Monaten hier weitere Anschriften erfassen."
            zeilenTitel={(_e, i) => `Weitere Voranschrift ${i + 1}`}
            spalten={{ xs: 12, sm: 6, md: 3 }}
          />
        </Box>
      ) : null}
    </Box>
  );
}
