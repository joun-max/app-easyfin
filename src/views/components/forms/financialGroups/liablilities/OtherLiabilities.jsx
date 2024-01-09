import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function OtherLiabilities({ closeSideBar }) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    rateMonthly: '',
    creditor: '',
    residualDebt: '',
    endOfTerm: ''
  };
  const Schema = yup.object({
    rateMonthly: yup.number().required('Field is required'),
    creditor: yup.string().required('Field is required'),
    residualDebt: yup.number().required('Field is required'),
    endOfTerm: yup.string().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.finance?.otherLiablities
      ? applicantData.finance?.otherLiablities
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
              otherLiabilities: values
            }
          }
        }))
      }));
      closeSideBar();
    }
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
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
            error={formik.touched.rateMonthly && Boolean(formik.errors.rateMonthly)}
            helperText={formik.touched.rateMonthly && formik.errors.rateMonthly}
          />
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
            error={formik.touched.creditor && Boolean(formik.errors.creditor)}
            helperText={formik.touched.creditor && formik.errors.creditor}
          />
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
            error={formik.touched.residualDebt && Boolean(formik.errors.residualDebt)}
            helperText={formik.touched.residualDebt && formik.errors.residualDebt}
          />
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            End of term
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="date"
            className="w-100 c_input"
            name="endOfTerm"
            value={formik.values.endOfTerm}
            onChange={formik.handleChange}
            error={formik.touched.endOfTerm && Boolean(formik.errors.endOfTerm)}
            helperText={formik.touched.endOfTerm && formik.errors.endOfTerm}
          />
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

export default OtherLiabilities;
