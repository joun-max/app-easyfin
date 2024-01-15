import React, { useEffect } from 'react';
import { Grid, Typography, FormControl, MenuItem } from '@mui/material';
import { CsSelectSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { BuildingConditionEnum, BuildingFurnishingEnum } from '@/utils/LoanAppEnums ';

function Additional({ type = undefined, destroy, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData } = useAuth();
  const initialState = {
    condition: '',
    furnishing: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien?.[editIndex]?.immobilie?.typ?.building
          ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[editIndex]?.immobilie?.typ?.building
          : initialState
        : applicantData.financeObject?.immobilie?.typ?.building
          ? applicantData.financeObject?.immobilie?.typ?.building
          : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        console.log('HER', values);
        if (type) {
          let property =
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien;
          property[editIndex] = {
            ...property?.[editIndex],
            immobilie: {
              ...property?.[editIndex]?.immobilie,
              typ: {
                ...property?.[editIndex]?.immobilie?.typ,
                building: {
                  ...property?.[editIndex]?.immobilie?.typ?.building,
                  condition: values.condition,
                  furnishing: values.furnishing
                }
              }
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
        } else {
          console.log('I AM HERE', values);
          setApplicantData((prevState) => ({
            ...prevState,
            financeObject: {
              ...prevState.financeObject,
              immobilie: {
                ...prevState.financeObject?.immobilie,
                typ: {
                  ...prevState.financeObject?.immobilie?.typ,
                  building: {
                    ...prevState.financeObject?.immobilie?.typ?.building,
                    condition: values.condition,
                    furnishing: values.furnishing
                  }
                }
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
      {console.log('lllll', formik.values, applicantData.financeObject?.immobilie?.typ?.building)}
      <Grid
        container
        spacing={2}
        marginLeft={0}
        width="100%"
        className={type ? 'bg_main applicant_form' : ''}>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1">
            Furnishing
          </Typography>
          <FormControl fullWidth>
            <CsSelectSM
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
              name="furnishing"
              value={formik.values.furnishing || ''}>
              <MenuItem value="">--select--</MenuItem>
              <MenuItem value={BuildingFurnishingEnum.STARK_GEHOBEN}>STRONG SUPPORTED</MenuItem>
              <MenuItem value={BuildingFurnishingEnum.GEHOBEN}>RAISED</MenuItem>
              <MenuItem value={BuildingFurnishingEnum.MITTEL}>MEDIUM</MenuItem>
              <MenuItem value={BuildingFurnishingEnum.EINFACH}>SIMPLE</MenuItem>
            </CsSelectSM>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1">
            Condition
          </Typography>
          <FormControl fullWidth>
            <CsSelectSM
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
              name="condition"
              value={formik.values.condition || ''}>
              <MenuItem value="">--select--</MenuItem>
              <MenuItem value={BuildingConditionEnum.SEHR_GUT}>VERY GOOD</MenuItem>
              <MenuItem value={BuildingConditionEnum.GUT}>GOOD</MenuItem>
              <MenuItem value={BuildingConditionEnum.MITTEL}>MEDIUM</MenuItem>
              <MenuItem value={BuildingConditionEnum.MAESSIG}>MODERATE</MenuItem>
              <MenuItem value={BuildingConditionEnum.SCHLECHT}>BAD</MenuItem>
            </CsSelectSM>
          </FormControl>
        </Grid>
      </Grid>
    </form>
  );
}

export default Additional;
