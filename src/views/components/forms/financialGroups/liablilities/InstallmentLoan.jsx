import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function InstallmentLoan({ closeSideBar }) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    rateMonthly: '',
    creditor: '',
    residualDebt: '',
    endOfTerm: ''
  };
  const Schema = yup.object({
    rateMonthly: yup.number().required('Field is required'),
    creditor: yup.string(),
    residualDebt: yup.number().typeError('Only numbers are allowed'),
    endOfTerm: yup.string()
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.liabilities
      ?.installmentLoans
      ? applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans
      : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              installmentLoans: values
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
            Rate
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="rateMonthly"
            value={formik.values.rateMonthly}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.rateMonthly && formik.errors.rateMonthly}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Creditor
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="creditor"
            value={formik.values.creditor}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.creditor && formik.errors.creditor}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Current remaining debt
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="residualDebt"
            value={formik.values.residualDebt}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.residualDebt && formik.errors.residualDebt}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            End of term
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="endOfTerm"
            value={formik.values.endOfTerm}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.endOfTerm && formik.errors.endOfTerm}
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

export default InstallmentLoan;
