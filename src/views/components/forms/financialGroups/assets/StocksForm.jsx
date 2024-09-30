import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';

function StocksForm({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

  const initialState = {
    depositValue: ''
  };
  const Schema = yup.object({
    depositValue: yup.number().required('Field is required').typeError('Only numbers are allowed')
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets
      ? applicantData.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets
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
              totalPortfolioAssets: values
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
            name="depositValue"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.MARKET_VALUE" />}
            serverData={formik.values.depositValue}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets
                ?.depositValue
            }>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="number"
              className="w-100 c_input"
              name="depositValue"
              value={formik.values.depositValue}
              onChange={formik.handleChange}
              error={formik.touched.depositValue && Boolean(formik.errors.depositValue)}
              helperText={formik.touched.depositValue && formik.errors.depositValue}
            />
          </WithToolTip>
        </Grid>
        {/* <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Dividends
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="number"
            className="w-100 c_input"
            name="dividends"
            value={formik.values.dividends}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.dividends && formik.errors.dividends}
          </Typography>
        </Grid> */}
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

export default StocksForm;
