import { Box, Button, Grid, Typography, TextField, Stack, IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import { mergeAndShowDifferences } from '@/utils/hepler';
import WithToolTip from '../WithToolTip';

function PrivateLoan({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [forceRerender, setForceRender] = React.useState(0);

  const initialState = {
    personalLoan: [
      {
        rateMonthly: '',
        creditor: '',
        residualDebt: '',
        endOfTerm: ''
      }
    ]
  };

  const Schema = yup.object({
    personalLoan: yup.array().of(
      yup.object().shape({
        rateMonthly: yup.number().required('Field is required'),
        creditor: yup.string().required('Field is required'),
        residualDebt: yup.number().required('Field is required'),
        endOfTerm: yup.string().required('Field is required')
      })
    )
  });

  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan
      ? {
          personalLoan:
            applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan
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
              personalLoan: values.personalLoan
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

    let index = formik.values.personalLoan.length;

    formik.setFieldValue(`personalLoan[${index}]`, {
      repuchaseValue: '',
      premiumMonthly: ''
    });
    setForceRender((prev) => prev + 1);
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.personalLoan.filter((item, i) => i !== index);

    formik.setFieldValue(`personalLoan`, rwv);
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        {mergeAndShowDifferences(
          formik.values.personalLoan,
          importData?.households?.['0']?.financialSituation?.liabilities?.personalLoan
        )?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.LIABILITIES.PRIVATE_LOAN" /> {index + 1}
                    </Typography>
                    {mergeAndShowDifferences(
                      formik.values.personalLoan,
                      importData?.households?.['0']?.financialSituation?.liabilities?.personalLoan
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
                    name={`personalLoan[${index}].rateMonthly`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />}
                    serverData={formik.values?.personalLoan?.[index]?.rateMonthly}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities?.personalLoan[
                        index
                      ]?.rateMonthly
                    }>
                    <TextField
                      autoFocus
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`personalLoan[${index}].rateMonthly`}
                      value={formik.values?.personalLoan?.[index]?.rateMonthly}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.personalLoan &&
                        Boolean(formik.errors.personalLoan?.[index]?.rateMonthly)
                      }
                      helperText={
                        formik.touched.personalLoan &&
                        formik.errors.personalLoan?.[index]?.rateMonthly
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`personalLoan[${index}].creditor`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />}
                    serverData={formik.values?.personalLoan?.[index]?.creditor}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities?.personalLoan[
                        index
                      ]?.creditor
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`personalLoan[${index}].creditor`}
                      value={formik.values?.personalLoan?.[index]?.creditor}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.personalLoan &&
                        Boolean(formik.errors.personalLoan?.[index]?.creditor)
                      }
                      helperText={
                        formik.touched.personalLoan && formik.errors.personalLoan?.[index]?.creditor
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`personalLoan[${index}].residualDebt`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />}
                    serverData={formik.values?.personalLoan?.[index]?.residualDebt}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities?.personalLoan[
                        index
                      ]?.residualDebt
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`personalLoan[${index}].residualDebt`}
                      value={formik.values?.personalLoan?.[index]?.residualDebt}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.personalLoan &&
                        Boolean(formik.errors.personalLoan?.[index]?.residualDebt)
                      }
                      helperText={
                        formik.touched.personalLoan &&
                        formik.errors.personalLoan?.[index]?.residualDebt
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`personalLoan[${index}].endOfTerm`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />}
                    serverData={formik.values?.personalLoan?.[index]?.endOfTerm}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.liabilities?.personalLoan[
                        index
                      ]?.endOfTerm
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      className="w-100 c_input"
                      name={`personalLoan[${index}].endOfTerm`}
                      value={formik.values?.personalLoan?.[index]?.endOfTerm}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.personalLoan &&
                        Boolean(formik.errors.personalLoan?.[index]?.endOfTerm)
                      }
                      helperText={
                        formik.touched.personalLoan &&
                        formik.errors.personalLoan?.[index]?.endOfTerm
                      }
                    />
                  </WithToolTip>
                </Grid>
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {mergeAndShowDifferences(
            formik.values.personalLoan,
            importData?.households?.['0']?.financialSituation?.liabilities?.personalLoan
          ).length < 3 && (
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

export default PrivateLoan;
