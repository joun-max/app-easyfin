import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';

function VariableIncome({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

  const initialState = {
    totalVariableIncomeMonthly: ''
  };

  const Schema = yup.object({
    totalVariableIncomeMonthly: yup
      .number()
      .required('Field is required')
      .typeError('Only number accepted')
  });

  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.incomes
      ?.totalVariableIncomeMonthly
      ? {
          totalVariableIncomeMonthly:
            applicantData.households?.['0']?.financialSituation?.incomes?.totalVariableIncomeMonthly
        }
      : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setFormDirty(!!formik.dirty);

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            incomes: {
              ...household?.financialSituation?.incomes,
              totalVariableIncomeMonthly: values.totalVariableIncomeMonthly
            }
          }
        }))
      }));
      closeSideBar();
    }
  });

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name="totalVariableIncomeMonthly"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
            serverData={formik.values.totalVariableIncomeMonthly}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.incomes?.totalVariableIncomeMonthly
            }>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="number"
              className="w-100 c_input"
              name="totalVariableIncomeMonthly"
              value={formik.values.totalVariableIncomeMonthly}
              onChange={formik.handleChange}
              error={
                formik.touched.totalVariableIncomeMonthly &&
                Boolean(formik.errors.totalVariableIncomeMonthly)
              }
              helperText={
                formik.touched.totalVariableIncomeMonthly &&
                formik.errors.totalVariableIncomeMonthly
              }
            />
          </WithToolTip>
        </Grid>

        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default VariableIncome;
