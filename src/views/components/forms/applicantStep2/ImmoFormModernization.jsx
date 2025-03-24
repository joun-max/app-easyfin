import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { BuildingModernizationGradeEnum, ModernizationCaptureEnum } from '@/utils/LoanAppEnums ';
import {
  Box,
  MenuItem,
  Stack,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel
} from '@mui/material';
import React, { useState } from 'react';

function ImmoFormModernization() {
  const { applicantData, setApplicantData } = useAuth();
  const [isMaintain, setIsMaintain] = useState(false);

  const handleInputChange = (e) => {
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState?.financeObject,
        immobilie: {
          ...prevState?.financeObject?.immobilie,
          typ: {
            ...prevState?.financeObject?.immobilie?.typ,
            building: {
              ...prevState?.financeObject?.immobilie?.typ?.building,
              modernizationCapture: {
                ...prevState?.financeObject?.immobilie?.typ?.building?.modernizationCapture,
                year: e.target.value
              }
            }
          }
        }
      }
    }));
  };

  const selectHandler = (a) => {
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState?.financeObject,
        immobilie: {
          ...prevState?.financeObject?.immobilie,
          typ: {
            ...prevState?.financeObject?.immobilie?.typ,
            building: {
              ...prevState?.financeObject?.immobilie?.typ?.building,
              modernizationCapture: {
                ...prevState?.financeObject?.immobilie?.typ?.building?.modernizationCapture,
                grade: a.target.value
              }
            }
          }
        }
      }
    }));
  };

  const typeHandler = (v) => {
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState?.financeObject,
        immobilie: {
          ...prevState?.financeObject?.immobilie,
          typ: {
            ...prevState?.financeObject?.immobilie?.typ,
            building: {
              ...prevState?.financeObject?.immobilie?.typ?.building,
              modernizationCapture: {
                ...prevState?.financeObject?.immobilie?.typ?.building?.modernizationCapture,
                ['@type']: v
              }
            }
          }
        }
      }
    }));
  };

  return (
    <>
      <Box flex={1}>
        <Typography as="label" variant="label4" mb={1}>
          Wurde das Objekt in der <br />
          Vergangenheit modernisiert?
        </Typography>
        <RadioGroup
          size="small"
          row
          name="detach"
          value={
            applicantData?.financeObject?.immobilie?.typ?.building?.modernizationCapture?.['@type']
          }
          onChange={(e) => typeHandler(e.target.value)}>
          <FormControlLabel
            sx={{ fontSize: '14px' }}
            value={ModernizationCaptureEnum.VORHANDENE_MODERNISIERUNG}
            control={<Radio size="small" />}
            label={<Translations text="COMMON.YES" />}
          />
          <FormControlLabel
            sx={{ fontSize: '14px' }}
            value={ModernizationCaptureEnum.KEINE_MODERNISIERUNG}
            control={<Radio size="small" />}
            label={<Translations text="COMMON.NO" />}
          />
        </RadioGroup>
      </Box>
      <Stack direction="row" alignItems="start" gap={4}>
        {applicantData?.financeObject?.immobilie?.typ?.building?.modernizationCapture?.['@type'] ===
          ModernizationCaptureEnum.VORHANDENE_MODERNISIERUNG && (
          <>
            <Box>
              <Typography as="label" variant="label4" mb={1}>
                Modernisierungsjahr
              </Typography>
              <CsTextFieldSM
                value={
                  applicantData?.financeObject?.immobilie?.typ?.building?.modernizationCapture
                    ?.year || ''
                }
                onChange={handleInputChange}
              />
            </Box>
            <Box>
              <Typography as="label" variant="label4" mb={1}>
                Modernisierungsgrad
              </Typography>
              <CsSelectSM
                value={
                  applicantData?.financeObject?.immobilie?.typ?.building?.modernizationCapture
                    ?.grade
                }
                onChange={selectHandler}>
                <MenuItem value="">Wähle bitte ...</MenuItem>
                <MenuItem value={BuildingModernizationGradeEnum.HOCH}>Hoch</MenuItem>
                <MenuItem value={BuildingModernizationGradeEnum.MITTEL}>Mittel</MenuItem>
                <MenuItem value={BuildingModernizationGradeEnum.GERING}>Gering</MenuItem>
              </CsSelectSM>
            </Box>
          </>
        )}
      </Stack>
    </>
  );
}

export default ImmoFormModernization;
