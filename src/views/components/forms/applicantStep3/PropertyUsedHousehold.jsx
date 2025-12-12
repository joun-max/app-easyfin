import {
  Stack,
  Box,
  Typography,
  InputAdornment,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { useFormik } from 'formik';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { ExistingImmobilienUseEnum } from '@/utils/LoanAppEnums';
import { FormatNumber } from '@/utils/Formator';

function PropertyUsedHousehold({ submitForms, setSubmitForms }) {
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    propertyUseCalculation,
    calculationResults
  } = useAuth();

  const initialState = {
    ExistingImmobilien: []
  };
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
      ?.existingImmobilien
      ? {
          ExistingImmobilien:
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
        }
      : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevData) => ({
          ...prevData,
          households: prevData.households.map((household) => ({
            ...household,
            financialSituation: {
              ...household.financialSituation,
              existingImmobilienCapture: {
                ...household.financialSituation.existingImmobilienCapture,
                existingImmobilien: values.ExistingImmobilien
              }
            }
          }))
        }));
      }
    }
  });

  React.useEffect(() => {
    propertyUseCalculation(formik);
  }, [formik.values]);

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    if (Object.keys(formik.errors).length === 0) {
      formik.submitForm();
    }
  };

  const getTotalMortgae = (loans) => {
    if (loans) {
      const totalMortgage = loans.reduce((sum, item) => {
        // Check if rentCapture and rentMonthly exist, if not return sum unchanged
        return sum + (item.mortgage || 0);
      }, 0);

      return totalMortgage ? FormatNumber(totalMortgage) : 0;
    } else {
      return 0;
    }
  };

  return (
    <>
      {formik.values?.ExistingImmobilien?.length > 0 && (
        <>
          <Stack direction="row" alignItems="center" gap={5}>
            <Box>
              <Typography>
                Einzusetzende Immobilien Haushalt 1:
                {
                  applicantData.households?.[0]?.applicants?.firstApplicant?.personData?.person
                    ?.firstName
                }
              </Typography>
            </Box>
            <Box marginLeft="auto">
              Immobilienverkauf: {FormatNumber(calculationResults.propertySell)} €
            </Box>
            <Box>Zusatzsicherheit: {FormatNumber(calculationResults.additional)} €</Box>
          </Stack>
          {formik.values?.ExistingImmobilien?.map((property, indx) => (
            <>
              <Box className="bg_main applicant_form" key={indx} sx={{ background: '#fff' }}>
                <Stack
                  direction="row"
                  alignItems="start"
                  //   justifyContent="space-between"
                  gap={5}>
                  <Box flexBasis={'20%'}>
                    <Typography as="p" mb={1}>
                      {property?.immobilie?.address?.street} {property?.immobilie?.address?.houseNo}
                      , {property?.immobilie?.address?.ort}, {property?.immobilie?.address?.plz}
                    </Typography>
                    <Typography as="p" variant="label1" fontWeight={600}>
                      Grundschuld:{' '}
                      {getTotalMortgae(
                        property?.loanListCapture?.['@type'] === 'VORHANDENE_BESTEHENDE_DARLEHEN'
                          ? property?.loanListCapture?.loanList
                          : []
                      )}{' '}
                      €
                    </Typography>
                  </Box>

                  <Box flexBasis={'10%'}>
                    <Typography as="p" variant="label1" fontWeight={600} mb={1}>
                      Marktwert
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name={`ExistingImmobilien[${indx}].marketValue`}
                        value={property?.marketValue}
                        onChange={formik.handleChange}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                  <Box flexBasis={'30%'}>
                    <Typography as="p" variant="label1" fontWeight={600}>
                      Wie soll die Immobilie eingesetzt werden?
                    </Typography>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="demo-row-radio-buttons-group-label"
                        name={`ExistingImmobilien[${indx}].use`}
                        value={property?.use}
                        onChange={(e) => {
                          formik.handleChange(e);
                          propertyUseCalculation(formik);
                        }}>
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.KEIN_EINSATZ}
                          control={<Radio />}
                          label={'gar nicht'}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.VERKAUFEN}
                          control={<Radio />}
                          label={'verkaufen'}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.ALS_ZUSATZSICHERHEIT}
                          control={<Radio />}
                          label={'als Zusatzsicherheit'}
                        />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                  <Box flexBasis={'15%'}>
                    {property?.use === ExistingImmobilienUseEnum.VERKAUFEN && (
                      <>
                        <Typography as="label" mb={1}>
                          Maximal einzusetzender Betrag
                        </Typography>
                        <CsTextFieldSM
                          fullWidth
                          type="number"
                          className="w_100 c_input border_0"
                          name={`ExistingImmobilien[${indx}].maxAmountToBePaidOnSale`}
                          value={
                            property?.maxAmountToBePaidOnSale
                              ? property?.maxAmountToBePaidOnSale
                              : property?.marketValue -
                                getTotalMortgae(
                                  property?.loanListCapture?.['@type'] ===
                                    'VORHANDENE_BESTEHENDE_DARLEHEN'
                                    ? property?.loanListCapture?.loanList
                                    : []
                                )
                          }
                          onChange={formik.handleChange}
                          onBlur={() => propertyUseCalculation(formik)}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </>
                    )}
                  </Box>
                </Stack>
              </Box>
            </>
          ))}
        </>
      )}
    </>
  );
}

export default PropertyUsedHousehold;
