import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { FormatNumber } from '@/utils/Formator';
import { FinancePurposeEnum, PersonalContributionEnum } from '@/utils/LoanAppEnums';
import {
  Stack,
  Box,
  Typography,
  Radio,
  FormControl,
  FormControlLabel,
  RadioGroup,
  InputAdornment
} from '@mui/material';
import React, { useEffect } from 'react';

function PersonContribution({ finPurposeType, formik }) {
  const { applicantData, setApplicantData, personalContricutionCost, calculationResults } =
    useAuth();

  useEffect(() => {
    let purpose = applicantData?.financeRequirement?.finPurpose?.['@type'];
    if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
      if (
        applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture?.[
          '@type'
        ] === PersonalContributionEnum.VORHANDENE_EIGENLEISTUNG
      ) {
        personalContricutionCost(
          applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
            ?.ownContribution
            ? applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
                ?.ownContribution
            : 0
        );
      }
    } else if (purpose === FinancePurposeEnum.KAUF) {
      personalContricutionCost(
        applicantData?.financeRequirement?.finPurpose?.modernizationCostsCapture?.ownWorkCapture
          ?.ownContribution
          ? applicantData?.financeRequirement?.finPurpose?.modernizationCostsCapture?.ownWorkCapture
              ?.ownContribution
          : 0
      );
    } else {
      if (
        applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.['@type'] ===
        PersonalContributionEnum.VORHANDENE_EIGENLEISTUNG
      ) {
        personalContricutionCost(
          applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.ownContribution
            ? applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.ownContribution
            : 0
        );
      }
    }
  }, []);

  const getValues = (name) => {
    let purpose = applicantData?.financeRequirement?.finPurpose?.['@type'];
    if (purpose) {
      if (name === 'type') {
        if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
          return applicantData?.financeRequirement?.finPurpose?.modernizationCosts
            ?.ownWorkCapture?.['@type'];
        } else if (purpose === FinancePurposeEnum.KAUF) {
          return applicantData?.financeRequirement?.finPurpose?.modernizationCostsCapture
            ?.ownWorkCapture?.['@type'];
        } else {
          return applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.['@type'];
        }
      } else {
        if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
          return applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
            ?.ownContribution;
        } else if (purpose === FinancePurposeEnum.KAUF) {
          return applicantData?.financeRequirement?.finPurpose?.modernizationCostsCapture
            ?.ownWorkCapture?.ownContribution;
        } else {
          return applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.ownContribution;
        }
      }
    } else {
      return '';
    }
  };

  const typeChangeHandler = (e) => {
    let val = e.target.value;
    let purpose = applicantData?.financeRequirement?.finPurpose?.['@type'];

    if (val === PersonalContributionEnum.VORHANDENE_EIGENLEISTUNG) {
      if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
        personalContricutionCost(
          applicantData?.financeRequirement?.finPurpose?.modernizationCostsCapture?.ownWorkCapture
            ?.ownContribution
            ? applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
                ?.ownContribution
            : 0
        );
      } else if (purpose === FinancePurposeEnum.KAUF) {
        personalContricutionCost(
          applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
            ?.ownContribution
            ? applicantData?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture
                ?.ownContribution
            : 0
        );
      } else {
        personalContricutionCost(
          applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.ownContribution
            ? applicantData?.financeRequirement?.finPurpose?.ownWorkCapture?.ownContribution
            : 0
        );
      }
    } else {
      personalContricutionCost(0);
    }

    if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
      formik.setFieldValue('finPurpose.modernizationCosts.ownWorkCapture.@type', val);
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            modernizationCosts: {
              ...prev?.financeRequirement?.finPurpose?.modernizationCosts,
              ownWorkCapture: {
                ...prev?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture,
                '@type': val
              }
            }
          }
        }
      }));
    } else if (purpose === FinancePurposeEnum.KAUF) {
      formik.setFieldValue('finPurpose.modernizationCostsCapture.ownWorkCapture.@type', val);
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            modernizationCostsCapture: {
              ...prev?.financeRequirement?.finPurpose?.modernizationCostsCapture,
              ownWorkCapture: {
                ...prev?.financeRequirement?.finPurpose?.modernizationCostsCapture?.ownWorkCapture,
                '@type': val
              }
            }
          }
        }
      }));
    } else {
      formik.setFieldValue('finPurpose.ownWorkCapture.@type', val);
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            ownWorkCapture: {
              ...prev?.financeRequirement?.finPurpose?.ownWorkCapture,
              '@type': val
            }
          }
        }
      }));
    }
  };

  const handleAmount = (e) => {
    let val = e.target.value;

    let purpose = applicantData?.financeRequirement?.finPurpose?.['@type'];
    if (purpose === FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU) {
      formik.setFieldValue('finPurpose.modernizationCosts.ownWorkCapture.ownContribution', val);
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            modernizationCosts: {
              ...prev?.financeRequirement?.finPurpose?.modernizationCosts,
              ownWorkCapture: {
                ...prev?.financeRequirement?.finPurpose?.modernizationCosts?.ownWorkCapture,
                ownContribution: val
              }
            }
          }
        }
      }));
    } else if (purpose === FinancePurposeEnum.KAUF) {
      formik.setFieldValue(
        'finPurpose.modernizationCostsCapture.ownWorkCapture.ownContribution',
        val
      );

      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            modernizationCostsCapture: {
              ...prev?.financeRequirement?.finPurpose?.modernizationCostsCapture,
              ownWorkCapture: {
                ...prev?.financeRequirement?.finPurpose?.modernizationCostsCapture?.ownWorkCapture,
                ownContribution: val
              }
            }
          }
        }
      }));
    } else {
      formik.setFieldValue('finPurpose.ownWorkCapture.ownContribution', val);
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            ownWorkCapture: {
              ...prev?.financeRequirement?.finPurpose?.ownWorkCapture,
              ownContribution: val
            }
          }
        }
      }));
    }

    if (val >= 0) {
      personalContricutionCost(val);
    } else {
      personalContricutionCost(0);
    }
  };

  return (
    <>
     
      <Stack direction="row" justifyContent="space-between">
        <Typography as="p">Eigenleistungen</Typography>
        <Typography as="p">
          Geplante Eigenleistungen: {FormatNumber(calculationResults.personalContribution)} €
        </Typography>
      </Stack>
      <Box sx={{ background: '#fff' }} mt={1} mb={3} p={3}>
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <Typography as="label" variant="label4" mt={1}>
              Wird Arbeit in Eigenleistung erbracht?
            </Typography>
            <FormControl fullWidth>
              <RadioGroup
                row
                name="reside.typeOfUse['@type']"
                value={getValues('type')}
                onChange={typeChangeHandler}
                aria-labelledby="demo-row-radio-buttons-group-label">
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={PersonalContributionEnum.VORHANDENE_EIGENLEISTUNG}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={PersonalContributionEnum.KEINE_EIGENLEISTUNG}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </FormControl>
          </Box>
          {getValues('type') === PersonalContributionEnum.VORHANDENE_EIGENLEISTUNG && (
            <Box>
              <Typography as="label" variant="label4" mt={1}>
                Arbeitsleistung
              </Typography>
              <CsTextFieldSM
                value={getValues('amount')}
                onChange={(e) => handleAmount(e)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          )}
        </Stack>
      </Box>
    </>
  );
}

export default PersonContribution;
