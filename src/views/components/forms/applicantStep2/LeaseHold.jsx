import React, { useEffect } from 'react';
import {
  Grid,
  Box,
  Typography,
  Stack,
  FormControl,
  RadioGroup,
  Radio,
  InputAdornment,
  FormControlLabel
} from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { LeaseRegiEnum } from '@/utils/LoanAppEnums ';

function LeaseHold({ type, destroy, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData } = useAuth();
  const initialState = {
    '@type': '',
    groundRentAnnual: '',
    propertyOwner: '',
    TermUntil: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien?.[editIndex]?.immobilie?.leaseholdCapture
          ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[editIndex]?.immobilie?.leaseholdCapture
          : initialState
        : applicantData.financeObject.immobilie?.immobilie?.leaseholdCapture
          ? applicantData.financeObject.immobilie?.immobilie?.leaseholdCapture
          : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          let property =
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien;
          property[editIndex] = {
            ...property?.[editIndex],
            immobilie: {
              ...property?.[editIndex]?.immobilie,
              leaseholdCapture: values
            }
          };
          console.log('property', property);

          setApplicantData((prevState) => ({
            ...prevState,
            households: prevState.households.map((household) => ({
              ...household,
              financialSituation: {
                ...household.financialSituation,
                existingImmobilienCapture: {
                  ...household.financialSituation.existingImmobilienCapture,
                  existingImmobilien: property
                }
              }
            }))
          }));
        } else {
          setApplicantData((prevState) => ({
            ...prevState,
            financeObject: {
              ...prevState.financeObject,
              immobilie: {
                ...prevState.financeObject.immobilie,
                leaseholdCapture: values
              }
            }
          }));
        }
      }
    }
  });
  useEffect(() => {
    if (destroy) formik.resetForm();
  }, [destroy]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };

  return (
    <form>
      <Grid
        container
        spacing={2}
        marginLeft={0}
        width="100%"
        className={type ? 'bg_main applicant_form' : ''}>
        <Grid item xs={12} sm={6} mt={4}>
          <Typography as="label" variant="label1">
            Leasehold building rights available?
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              onChange={formik.handleChange}
              name={'@type'}
              value={formik.value?.['@type']}
              aria-labelledby="demo-row-radio-buttons-group-label">
              <FormControlLabel
                value={LeaseRegiEnum.VORHANDENES_ERBBAURECHT}
                control={<Radio />}
                label="Yes"
              />
              <FormControlLabel
                value={LeaseRegiEnum.KEIN_ERBBAURECHT}
                control={<Radio />}
                label="No"
              />
            </RadioGroup>
          </FormControl>
        </Grid>
        {formik.values?.['@type'] === 'VORHANDENES_ERBBAURECHT' && (
          <Grid item xs={12} sm={4}>
            <Stack direction="column" gap={3}>
              <Box>
                <Typography as="label" variant="label1">
                  Ground rent annually
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="groundRentAnnual"
                    value={formik.values.groundRentAnnual}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  Property owner
                </Typography>
                <FormControl>
                  <RadioGroup
                    aria-labelledby="demo-radio-buttons-group-label"
                    defaultValue="female"
                    name="propertyOwner"
                    value={formik.values.propertyOwner}
                    onChange={formik.handleChange}>
                    <FormControlLabel
                      value="OEFFENTLICH_KIRCHLICH"
                      control={<Radio />}
                      label="Public church"
                    />
                    <FormControlLabel value="ANDERE" control={<Radio />} label="Male" />
                  </RadioGroup>
                </FormControl>
              </Box>
              <Typography as="label" variant="label1">
                Duration until
              </Typography>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="TermUntil"
                  value={formik.values.TermUntil}
                  onChange={formik.handleChange}
                />
              </Box>
            </Stack>
          </Grid>
        )}
      </Grid>
    </form>
  );
}

export default LeaseHold;
