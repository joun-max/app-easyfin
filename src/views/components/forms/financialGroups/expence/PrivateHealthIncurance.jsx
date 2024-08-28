import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';

function PrivateHealthIncurance({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  const initialState = {
    amount: ''
  };
  const Schema = yup.object({
    amount: yup.number().required('Field is required').typeError('Only number accepted')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.expenses
      ?.totalPrivateHealthInsurancesMonthly
      ? {
          amount:
            applicantData.households?.['0']?.financialSituation?.expenses
              ?.totalPrivateHealthInsurancesMonthly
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
            expenses: {
              ...household?.financialSituation?.expenses,
              totalPrivateHealthInsurancesMonthly: values.amount
            }
          }
        }))
      }));
      closeSideBar();
    }
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
          </Typography>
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

export default PrivateHealthIncurance;
