import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';

function SpouceSupport({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  const initialState = {
    totalSpousalSupport: ''
  };
  const Schema = yup.object({
    totalSpousalSupport: yup.number().required('Field is required')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.incomes?.totalSpousalSupport
      ? {
          totalSpousalSupport:
            applicantData.households?.['0']?.financialSituation?.incomes?.totalSpousalSupport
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
              totalSpousalSupport: values.totalSpousalSupport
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
            type="numer"
            className="w-100 c_input"
            name="totalSpousalSupport"
            value={formik.values.totalSpousalSupport}
            onChange={formik.handleChange}
            error={formik.touched.totalSpousalSupport && Boolean(formik.errors.totalSpousalSupport)}
            helperText={formik.touched.totalSpousalSupport && formik.errors.totalSpousalSupport}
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

export default SpouceSupport;
