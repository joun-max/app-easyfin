import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';

function PermanentPension({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

  const initialState = {
    amount: ''
  };
  const Schema = yup.object({
    amount: yup.number().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.incomes
      ?.totalUnlimitedSupplementaryPensionsMonthly
      ? applicantData.households?.['0']?.financialSituation?.incomes
          ?.totalUnlimitedSupplementaryPensionsMonthly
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
              totalUnlimitedSupplementaryPensionsMonthly: values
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
            name="amount"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
            serverData={formik.values.amount}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.incomes
                ?.totalUnlimitedSupplementaryPensionsMonthly?.amount
            }>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="number"
              className="w-100 c_input"
              name="amount"
              value={formik.values.amount}
              onChange={formik.handleChange}
              error={formik.touched.amount && Boolean(formik.errors.amount)}
              helperText={formik.touched.amount && formik.errors.amount}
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

export default PermanentPension;
