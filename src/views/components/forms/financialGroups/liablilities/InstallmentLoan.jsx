import { Box, Button, Grid, Typography, TextField, Stack, IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';

function InstallmentLoan({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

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
              installmentLoans: values.installmentLoans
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
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.installmentLoans.filter((item, i) => i !== index);

    formik.setFieldValue(`installmentLoans`, rwv);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(formik.errors)}
      <Grid container spacing={4}>
        {formik.values.installmentLoans?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.INSURANCE" /> {index + 1}
                    </Typography>
                    {formik.values.installmentLoans.length > 1 && (
                      <IconButton onClick={() => removeinsurance(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                  </Typography>
                  <TextField
                    autoFocus
                    fullWidth
                    size="small"
                    type="text"
                    className="w-100 c_input"
                    name={`installmentLoans[${index}].rateMonthly`}
                    value={formik.values.installmentLoans[index].rateMonthly}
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
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="text"
                    className="w-100 c_input"
                    name={`installmentLoans[${index}].creditor`}
                    value={formik.values.installmentLoans[index].creditor}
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
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="text"
                    className="w-100 c_input"
                    name={`installmentLoans[${index}].residualDebt`}
                    value={formik.values.installmentLoans[index].residualDebt}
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
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    className="w-100 c_input"
                    name={`installmentLoans[${index}].endOfTerm`}
                    value={formik.values.installmentLoans[index].endOfTerm}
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
