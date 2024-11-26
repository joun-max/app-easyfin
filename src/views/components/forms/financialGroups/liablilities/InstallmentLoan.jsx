import { Box, Button, Grid, Typography, TextField, Stack, IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import { mergeAndShowDifferences } from '@/utils/hepler';
import WithToolTip from '../WithToolTip';

function InstallmentLoan({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [forceRerender, setForceRender] = React.useState(0);

  const importDataLiability =
    importData?.households?.['0']?.financialSituation?.liabilities?.installmentLoans;

  const initialState = {
    installmentLoans: [
      {
        rateMonthly: '',
        creditor: '',
        residualDebt: '',
        endOfTerm: ''
      }
    ]
  };

  const Schema = yup.object({
    installmentLoans: yup.array().of(
      yup.object().shape({
        rateMonthly: yup.number().required('Field is required'),
        creditor: yup.string().required('Field is required'),
        residualDebt: yup.number().required('Field is required'),
        endOfTerm: yup.string().required('Field is required')
      })
    )
  });

  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.liabilities
      ?.installmentLoans
      ? {
          installmentLoans:
            applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans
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
            liabilities: {
              ...household?.financialSituation?.liabilities,
              installmentLoans: values.installmentLoans.map((installment, index) => ({
                ...installment,
                _id: installment?._id
                  ? installment?._id === importDataLiability?.[index]?._id
                    ? installment?._id
                    : importDataLiability?.[index]?._id
                  : importDataLiability?.[index]?._id
              }))
            }
          }
        }))
      }));
      closeSideBar();
    }
  });

  const addAnother = () => {
    formik.setTouched({});
    formik.setErrors({});

    let index = formik.values.installmentLoans.length;

    formik.setFieldValue(`installmentLoans[${index}]`, {
      repuchaseValue: '',
      premiumMonthly: ''
    });
    setForceRender((prev) => prev + 1);
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.installmentLoans.filter((item, i) => i !== index);

    formik.setFieldValue(`installmentLoans`, rwv);
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(
        'rerender',
       
          formik.values.installmentLoans,
          importData?.households?.['0']?.financialSituation?.liabilities?.installmentLoans
        
      )}
      <Grid container spacing={4}>
        {mergeAndShowDifferences(
          formik.values.installmentLoans,
          importData?.households?.['0']?.financialSituation?.liabilities?.installmentLoans
        )?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.INSURANCE" /> {index + 1}
                    </Typography>
                    {mergeAndShowDifferences(
                      formik.values.installmentLoans,
                      importData?.households?.['0']?.financialSituation?.liabilities
                        ?.installmentLoans
                    ).length > 1 && (
                      <IconButton onClick={() => removeinsurance(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`installmentLoans[${index}].rateMonthly`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />}
                    serverData={formik.values?.installmentLoans?.[index]?.rateMonthly}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities
                        ?.installmentLoans?.[index]?.rateMonthly
                    }>
                    <TextField
                      autoFocus
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`installmentLoans[${index}].rateMonthly`}
                      value={formik.values?.installmentLoans?.[index]?.rateMonthly}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.installmentLoans &&
                        Boolean(formik.errors.installmentLoans?.[index]?.rateMonthly)
                      }
                      helperText={
                        formik.touched.installmentLoans &&
                        formik.errors.installmentLoans?.[index]?.rateMonthly
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`installmentLoans[${index}].creditor`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />}
                    serverData={formik.values?.installmentLoans?.[index]?.creditor}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities
                        ?.installmentLoans?.[index]?.creditor
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`installmentLoans[${index}].creditor`}
                      value={formik.values?.installmentLoans?.[index]?.creditor}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.installmentLoans &&
                        Boolean(formik.errors.installmentLoans?.[index]?.creditor)
                      }
                      helperText={
                        formik.touched.installmentLoans &&
                        formik.errors.installmentLoans?.[index]?.creditor
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`installmentLoans[${index}].residualDebt`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />}
                    serverData={formik.values?.installmentLoans?.[index]?.residualDebt}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities
                        ?.installmentLoans?.[index]?.residualDebt
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`installmentLoans[${index}].residualDebt`}
                      value={formik.values?.installmentLoans?.[index]?.residualDebt}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.installmentLoans &&
                        Boolean(formik.errors.installmentLoans?.[index]?.residualDebt)
                      }
                      helperText={
                        formik.touched.installmentLoans &&
                        formik.errors.installmentLoans?.[index]?.residualDebt
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`installmentLoans[${index}].endOfTerm`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />}
                    serverData={formik.values?.installmentLoans?.[index]?.endOfTerm}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities
                        ?.installmentLoans?.[index]?.endOfTerm
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      className="w-100 c_input"
                      name={`installmentLoans[${index}].endOfTerm`}
                      value={formik.values?.installmentLoans?.[index]?.endOfTerm}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.installmentLoans &&
                        Boolean(formik.errors.installmentLoans?.[index]?.endOfTerm)
                      }
                      helperText={
                        formik.touched.installmentLoans &&
                        formik.errors.installmentLoans?.[index]?.endOfTerm
                      }
                    />
                  </WithToolTip>
                </Grid>
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {formik.values.installmentLoans.length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_LOANS" />
            </Button>
          )}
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

export default InstallmentLoan;
