import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';
import WithToolTip from '../WithToolTip';

function SavingBalanceForm({ closeSideBar, importData }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const initialState = {
    creditBalance: '',
    intIncomeYearly: ''
  };
  const Schema = yup.object({
    creditBalance: yup.number().required('Field is required'),
    // intIncomeYearly: yup.number().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.assets
      ?.totalBankAndSavingsBalance
      ? applicantData.households?.['0']?.financialSituation?.assets?.totalBankAndSavingsBalance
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
              totalBankAndSavingsBalance: values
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
            name="creditBalance"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.CREDIT" />}
            serverData={formik.values.creditBalance}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.assets?.totalBankAndSavingsBalance
                ?.creditBalance
            }>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="text"
              className="w-100 c_input"
              name="creditBalance"
              value={formik.values.creditBalance}
              onChange={formik.handleChange}
              error={formik.touched.creditBalance && Boolean(formik.errors.creditBalance)}
              helperText={formik.touched.creditBalance && formik.errors.creditBalance}
            />
          </WithToolTip>
        </Grid>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name="intIncomeYearly"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.INTEREST_INCOME" />}
            serverData={formik.values.intIncomeYearly}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.assets?.totalBankAndSavingsBalance
                ?.intIncomeYearly
            }>
            <TextField
              fullWidth
              size="small"
              type="text"
              className="w-100 c_input"
              name="intIncomeYearly"
              value={formik.values.intIncomeYearly}
              onChange={formik.handleChange}
              error={formik.touched.intIncomeYearly && Boolean(formik.errors.intIncomeYearly)}
              helperText={formik.touched.intIncomeYearly && formik.errors.intIncomeYearly}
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

export default SavingBalanceForm;
