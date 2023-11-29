import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function SavingBalanceForm({ closeSideBar }) {
  const { applicantData, setApplicantData } = useAuth();
  const initialState = {
    credit: '',
    interestIncome: ''
  };
  const Schema = yup.object({
    credit: yup.number().required('Field is required'),
    interestIncome: yup.number().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.finance?.bankSavingBalance
      ? applicantData.finance?.bankSavingBalance
      : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setApplicantData({
        ...applicantData,
        finance: {
          ...applicantData.finance,
          ['bankSavingBalance']: { ...values }
        }
      });
      closeSideBar();
    }
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Credit
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="credit"
            value={formik.values.credit}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.credit && formik.errors.credit}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Interest income
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="interestIncome"
            value={formik.values.interestIncome}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.interestIncome && formik.errors.interestIncome}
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

export default SavingBalanceForm;
