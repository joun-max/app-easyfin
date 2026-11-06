import React from 'react';
import {
  Box,
  FormControlLabel,
  Popover,
  Radio,
  RadioGroup,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { RepaymentRequestEnum } from '@/utils/loanAppKataloge';
import ZahlFeldSM from '../../../molecules/ZahlFeldSM';

/**
 * „Tilgungswunsch anpassen" — Popover-Baustein im Finanzierungswunsch
 * (Martin 18.08.2026: der EP2-Baustein fehlte in EasyBaufi; Vorbild ist das
 * Europace-Popover: Anfängliche Tilgung 1/2/3 %/Andere, Alternativ Volltilger/
 * Rate/Ausgesetzt ×2, darunter der Tilgungsbeginn).
 *
 * Schreibt über `aendere(relativerPfad, wert)` GENAU die Pfade, die auch der
 * Stift-Dialog (annuity-loan/index.jsx) setzt — kein zweites Datenmodell:
 *
 *   annuityDetails.repaymentRequest.@type                  Subtyp (Enum)
 *   annuityDetails.repaymentRequest.RepaymentRateInPercent Prozentsatz
 *   annuityDetails.repaymentRequest.rate                   Rate in €
 *   annuityDetails.repaymentRequest.homeSavingsWish        {} = „berechnet"
 *   annuityDetails.repaymentRequest.repaymentStart         Tilgungsbeginn (ISO)
 *
 * „Ausgesetzt (berechnet)" vs. „(eigenes Angebot)" unterscheidet EP2 über das
 * Vorhandensein von homeSavingsWish — exakt wie der Stift-Dialog (suspend1/2).
 */
function TilgungswunschPopover({ modul, aendere }) {
  const [anker, setAnker] = React.useState(null);

  const rr = modul?.annuityDetails?.repaymentRequest ?? {};
  const typ = rr?.['@type'] ?? RepaymentRequestEnum.TILGUNG_IN_PROZENT;
  const satz = rr?.RepaymentRateInPercent;
  const standard = ['1', '2', '3'].includes(String(satz));

  // Auswahlwert des Popovers aus dem EP2-Zustand ableiten.
  const auswahl =
    typ === RepaymentRequestEnum.VOLLTILGER
      ? 'volltilger'
      : typ === RepaymentRequestEnum.RATE
        ? 'rate'
        : typ === RepaymentRequestEnum.TILGUNG_AUSGESETZT
          ? rr?.homeSavingsWish
            ? 'suspend1'
            : 'suspend2'
          : standard
            ? String(satz)
            : 'andere';

  const waehle = (wert) => {
    if (wert === '1' || wert === '2' || wert === '3') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.TILGUNG_IN_PROZENT);
      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', wert);
      aendere('annuityDetails.repaymentRequest.rate', '');
    } else if (wert === 'andere') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.TILGUNG_IN_PROZENT);
      aendere('annuityDetails.repaymentRequest.rate', '');
    } else if (wert === 'volltilger') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.VOLLTILGER);
      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', undefined);
      aendere('annuityDetails.repaymentRequest.rate', '');
    } else if (wert === 'rate') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.RATE);
      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', undefined);
    } else if (wert === 'suspend1') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.TILGUNG_AUSGESETZT);
      aendere('annuityDetails.repaymentRequest.homeSavingsWish', {});
      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', undefined);
      aendere('annuityDetails.repaymentRequest.rate', '');
    } else if (wert === 'suspend2') {
      aendere('annuityDetails.repaymentRequest.@type', RepaymentRequestEnum.TILGUNG_AUSGESETZT);
      aendere('annuityDetails.repaymentRequest.homeSavingsWish', undefined);
      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', undefined);
      aendere('annuityDetails.repaymentRequest.rate', '');
    }
  };

  const ankerText =
    typ === RepaymentRequestEnum.VOLLTILGER
      ? 'Volltilger'
      : typ === RepaymentRequestEnum.RATE
        ? rr?.rate
          ? `Rate ${Number(rr.rate).toLocaleString('de-DE')} €`
          : 'Rate'
        : typ === RepaymentRequestEnum.TILGUNG_AUSGESETZT
          ? rr?.homeSavingsWish
            ? 'Ausgesetzt (berechnet)'
            : 'Ausgesetzt (eigenes Angebot)'
          : `${satz !== undefined && satz !== '' ? Number(satz).toLocaleString('de-DE') : '—'} %`;

  return (
    <Box>
      <Typography as="label" variant="label4" mb={1} display="block">
        Tilgungswunsch
      </Typography>
      <Stack
        direction="row"
        alignItems="center"
        gap={0.5}
        onClick={(e) => setAnker(e.currentTarget)}
        sx={{
          cursor: 'pointer',
          border: '1px solid rgba(34,34,34,.23)',
          borderRadius: '4px',
          px: 1.25,
          py: 0.9,
          minWidth: 150,
          backgroundColor: '#fff'
        }}>
        <Typography as="span" sx={{ fontSize: '14px', flex: 1, textAlign: 'right' }}>
          {ankerText}
        </Typography>
        <Icon icon="uil:angle-down" width={18} />
      </Stack>

      <Popover
        open={Boolean(anker)}
        anchorEl={anker}
        onClose={() => setAnker(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Box sx={{ p: 2, width: 420 }}>
          <Stack direction="row" gap={3}>
            {/* ── Spalte 1: Anfängliche Tilgung ─────────────────────────── */}
            <Box flex={1}>
              <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 1 }}>
                Anfängliche Tilgung
              </Typography>
              <RadioGroup value={auswahl} onChange={(e) => waehle(e.target.value)}>
                {['1', '2', '3'].map((w) => (
                  <FormControlLabel
                    key={w}
                    value={w}
                    control={<Radio size="small" />}
                    label={<Typography sx={{ fontSize: '13px' }}>{w} %</Typography>}
                  />
                ))}
                <Stack direction="row" alignItems="center" gap={1}>
                  <FormControlLabel
                    value="andere"
                    control={<Radio size="small" />}
                    label={<Typography sx={{ fontSize: '13px' }}>Andere:</Typography>}
                    sx={{ mr: 0 }}
                  />
                  <ZahlFeldSM
                    einheit="%"
                    dezimalstellen={2}
                    sx={{ width: 110 }}
                    value={auswahl === 'andere' || standard ? (satz ?? '') : ''}
                    onValueChange={(z) => {
                      waehle('andere');
                      aendere('annuityDetails.repaymentRequest.RepaymentRateInPercent', z);
                    }}
                  />
                </Stack>
              </RadioGroup>
            </Box>

            {/* ── Spalte 2: Alternativ ──────────────────────────────────── */}
            <Box flex={1.2}>
              <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 1 }}>
                Alternativ
              </Typography>
              <RadioGroup value={auswahl} onChange={(e) => waehle(e.target.value)}>
                <FormControlLabel
                  value="volltilger"
                  control={<Radio size="small" />}
                  label={<Typography sx={{ fontSize: '13px' }}>Volltilger</Typography>}
                />
                <Stack direction="row" alignItems="center" gap={1}>
                  <FormControlLabel
                    value="rate"
                    control={<Radio size="small" />}
                    label={<Typography sx={{ fontSize: '13px' }}>Rate:</Typography>}
                    sx={{ mr: 0 }}
                  />
                  <ZahlFeldSM
                    sx={{ width: 120 }}
                    value={auswahl === 'rate' ? (rr?.rate ?? '') : ''}
                    onValueChange={(z) => {
                      waehle('rate');
                      aendere('annuityDetails.repaymentRequest.rate', z);
                    }}
                  />
                </Stack>
                <FormControlLabel
                  value="suspend1"
                  control={<Radio size="small" />}
                  label={<Typography sx={{ fontSize: '13px' }}>Ausgesetzt (berechnet)</Typography>}
                />
                <FormControlLabel
                  value="suspend2"
                  control={<Radio size="small" />}
                  label={
                    <Typography sx={{ fontSize: '13px' }}>Ausgesetzt (eigenes Angebot)</Typography>
                  }
                />
              </RadioGroup>
            </Box>
          </Stack>

          {/* ── Tilgungsbeginn (EP2: repaymentRequest.repaymentStart) ────── */}
          <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5 }}>
              Tilgungsbeginn
            </Typography>
            <CsTextFieldSM
              type="date"
              size="small"
              className="c_input border_0"
              value={String(rr?.repaymentStart ?? '').slice(0, 10)}
              onChange={(e) =>
                aendere(
                  'annuityDetails.repaymentRequest.repaymentStart',
                  e.target.value || undefined
                )
              }
              sx={{ width: 180 }}
            />
          </Box>
        </Box>
      </Popover>
    </Box>
  );
}

export default TilgungswunschPopover;
