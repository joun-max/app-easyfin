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
import { LeaseHoldPropertyOwnerEnum, LeaseRegiEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import FieldWithTooltip from '../../FieldWithTooltip';
import { mergeImmobileObjects, mergeImmobileWithDifferences } from '@/utils/hepler';

function LeaseHold({ type, destroy, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const initialState = {
    '@type': '',
    groundRentAnnual: '',
    propertyOwner: '',
    termUntil: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          ).find((item) => item?._id === editIndex)?.immobilie?.leaseholdCapture
          ? mergeImmobileObjects(
              applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.leaseholdCapture,
              importData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.leaseholdCapture
            )
          : initialState
        : applicantData?.financeObject?.immobilie?.leaseholdCapture ||
            importData.financeObject?.financeObject?.immobilie?.leaseholdCapture
          ? mergeImmobileObjects(
              applicantData.financeObject?.immobilie?.leaseholdCapture,
              importData.financeObject?.financeObject?.immobilie?.leaseholdCapture
            )
          : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          let property = mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          );
          let index = property.findIndex((item) => item._id === editIndex);
          if (index || index === 0) {
            property[index] = {
              ...property?.[index],
              immobilie: {
                ...property?.[index]?.immobilie,
                leaseholdCapture: values
              }
            };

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
          }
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

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);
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

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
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
          <FieldWithTooltip
            isDifference={
              (formik.values?.['@type']?.isDifferent || formik.values?.['@type']?.isNew) ?? false
            }
            action={switchValueAction}
            name={'@type'}
            label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.LEASEHOLD" />}
            serverData={
              formik.values?.['@type']?.value
                ? formik.values?.['@type']?.value
                : formik.values?.['@type']
            }
            thirdPartyData={formik.values?.['@type']?.thirdParty || ''}>
            <FormControl fullWidth>
              <RadioGroup
                row
                onChange={formik.handleChange}
                name={'@type'}
                value={
                  formik.values?.['@type']?.value
                    ? formik.values?.['@type']?.value
                    : formik.values?.['@type']
                }
                aria-labelledby="demo-row-radio-buttons-group-label">
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={LeaseRegiEnum.VORHANDENES_ERBBAURECHT}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={LeaseRegiEnum.KEIN_ERBBAURECHT}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        {(formik.values?.['@type'] === 'VORHANDENES_ERBBAURECHT' ||
          formik.values?.['@type']?.value === 'VORHANDENES_ERBBAURECHT') && (
          <Grid item xs={12} sm={4}>
            <Stack direction="column" gap={3}>
              <Box>
                <FieldWithTooltip
                  isDifference={
                    (formik.values?.groundRentAnnual?.isDifferent ||
                      formik.values?.groundRentAnnual?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="groundRentAnnual"
                  label={
                    <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.GROUND_RENT_ANNULY" />
                  }
                  serverData={
                    formik.values?.groundRentAnnual?.value
                      ? formik.values?.groundRentAnnual?.value
                      : formik.values.groundRentAnnual || ''
                  }
                  thirdPartyData={formik.values.groundRentAnnual?.thirdParty || ''}>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name="groundRentAnnual"
                      value={
                        formik.values?.groundRentAnnual?.value
                          ? formik.values?.groundRentAnnual?.value
                          : formik.values.groundRentAnnual || ''
                      }
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">€</InputAdornment>
                      }}
                    />
                  </Box>
                </FieldWithTooltip>
              </Box>
              <Box>
                <FieldWithTooltip
                  isDifference={
                    (formik.values?.propertyOwner?.isDifferent ||
                      formik.values?.propertyOwner?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="propertyOwner"
                  label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.PROPERTY_OWNER" />}
                  serverData={
                    formik.values?.propertyOwner?.value
                      ? formik.values?.propertyOwner?.value
                      : formik.values.propertyOwner || ''
                  }
                  thirdPartyData={formik.values.propertyOwner?.thirdParty || ''}>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-radio-buttons-group-label"
                      defaultValue="female"
                      name="propertyOwner"
                      value={
                        formik.values?.propertyOwner?.value
                          ? formik.values?.propertyOwner?.value
                          : formik.values.propertyOwner || ''
                      }
                      onChange={formik.handleChange}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={LeaseHoldPropertyOwnerEnum.OEFFENTLICH_KIRCHLICH}
                        control={<Radio />}
                        label={
                          <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.PUBLIC_CHURCH" />
                        }
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={LeaseHoldPropertyOwnerEnum.ANDERE}
                        control={<Radio />}
                        label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.MALE" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </FieldWithTooltip>
              </Box>
              <Typography as="label" variant="label4" mb={1}>
                <FieldWithTooltip
                  isDifference={
                    (formik.values?.termUntil?.isDifferent || formik.values?.termUntil?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="termUntil"
                  label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.DURATION_UNTILL" />}
                  serverData={
                    formik.values?.termUntil?.value
                      ? formik.values?.termUntil?.value
                      : formik.values.termUntil || ''
                  }
                  thirdPartyData={formik.values?.termUntil?.thirdParty || ''}>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name="termUntil"
                      value={
                        formik.values?.termUntil?.value
                          ? formik.values?.termUntil?.value
                          : formik.values.termUntil || ''
                      }
                      onChange={formik.handleChange}
                    />
                  </Box>
                </FieldWithTooltip>
              </Typography>
            </Stack>
          </Grid>
        )}
      </Grid>
    </form>
  );
}

export default LeaseHold;
