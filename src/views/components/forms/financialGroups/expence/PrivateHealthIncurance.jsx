import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function PrivateHealthIncurance({ closeSideBar }) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    amount: ''
  };
  const Schema = yup.object({
    amount: yup.number().required('Field is required')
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
            Amount
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="amount"
            value={formik.values.amount}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.amount && formik.errors.amount}
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              Save
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default PrivateHealthIncurance;
