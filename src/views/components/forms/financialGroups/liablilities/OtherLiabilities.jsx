import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';

function OtherLiabilities({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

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
    initialValues: applicantData.households?.['0']?.financialSituation?.liabilities
      ?.otherLiabilities
      ? applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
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

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name={'rateMonthly'}
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />}
            serverData={formik.values?.rateMonthly}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
                ?.rateMonthly
            }>
            <TextField
              autoFocus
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
          </WithToolTip>
        </Grid>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name={`creditor`}
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />}
            serverData={formik.values?.creditor}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
                ?.creditor
            }>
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
          </WithToolTip>
        </Grid>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name={`residualDebt`}
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />}
            serverData={formik.values?.residualDebt}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
                .residualDebt
            }>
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
          </WithToolTip>
        </Grid>
        <Grid item xs={12}>
          <WithToolTip
            action={switchValueAction}
            name={`endOfTerm`}
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />}
            serverData={formik.values?.endOfTerm}
            thirdPartyData={
              importData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
                .endOfTerm
            }>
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

export default OtherLiabilities;
