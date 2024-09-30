import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';

function SavingsPlans({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

  const initialState = {
    currentValue: '',
    amountMonthly: ''
  };
  const Schema = yup.object({
    currentValue: yup.number().required('Field is required'),
    amountMonthly: yup.number().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans
      ? applicantData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans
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
            assets: {
              ...household?.financialSituation?.assets,
              totalSavingsPlans: values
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
            name="currentValue"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_VALUE" />}
            serverData={formik.values.currentValue}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans
                ?.currentValue
            }>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="number"
              className="w-100 c_input"
              name="currentValue"
              value={formik.values.currentValue}
              onChange={formik.handleChange}
              error={formik.touched.currentValue && Boolean(formik.errors.currentValue)}
              helperText={formik.touched.currentValue && formik.errors.currentValue}
            />
          </WithToolTip>
        </Grid>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name="amountMonthly"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.CONTRIBUTION" />}
            serverData={formik.values.amountMonthly}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans
                ?.amountMonthly
            }>
            <TextField
              fullWidth
              size="small"
              type="text"
              className="w-100 c_input"
              name="amountMonthly"
              value={formik.values.amountMonthly}
              onChange={formik.handleChange}
              error={formik.touched.amountMonthly && Boolean(formik.errors.amountMonthly)}
              helperText={formik.touched.amountMonthly && formik.errors.amountMonthly}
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

export default SavingsPlans;
