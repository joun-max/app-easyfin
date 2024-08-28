import { Box, Button, Grid, Typography, TextField, Stack, IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';

function SecondaryEmployment({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  const initialState = {
    incomeFromSidelineActivities: [
      {
        amountMonthly: '',
        startOfActivity: ''
      }
    ]
  };
  const Schema = yup.object({
    incomeFromSidelineActivities: yup.array().of(
      yup.object().shape({
        amountMonthly: yup.number().required('Field is required'),
        startOfActivity: yup.string().required('Field is required')
      })
    )
  });

  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.incomes
      ?.incomeFromSidelineActivities
      ? {
          incomeFromSidelineActivities:
            applicantData.households?.['0']?.financialSituation?.incomes
              ?.incomeFromSidelineActivities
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
              incomeFromSidelineActivities: values.incomeFromSidelineActivities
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

    let index = formik.values.incomeFromSidelineActivities.length;

    formik.setFieldValue(`incomeFromSidelineActivities[${index}]`, {
      amountMonthly: '',
      startOfActivity: ''
    });
  };

  const removeItem = (index) => {
    let rwv = formik.values.incomeFromSidelineActivities.filter((item, i) => i !== index);

    formik.setFieldValue(`incomeFromSidelineActivities`, rwv);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        {formik.values.incomeFromSidelineActivities?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.EMPLOYMENT" />
                      {index + 1}
                    </Typography>
                    {formik.values.incomeFromSidelineActivities.length > 1 && (
                      <IconButton onClick={() => removeItem(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                  </Typography>
                  <TextField
                    autoFocus
                    fullWidth
                    size="small"
                    type="number"
                    className="w-100 c_input"
                    name={`incomeFromSidelineActivities[${index}].amountMonthly`}
                    value={formik.values?.incomeFromSidelineActivities[index]?.amountMonthly}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.incomeFromSidelineActivities &&
                      Boolean(formik.errors.incomeFromSidelineActivities?.[index]?.amountMonthly)
                    }
                    helperText={
                      formik.touched.incomeFromSidelineActivities &&
                      formik.errors.incomeFromSidelineActivities?.[index]?.amountMonthly
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.START_OF_SECONDARY_ACTIVITY" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    className="w-100 c_input"
                    name={`incomeFromSidelineActivities[${index}].startOfActivity`}
                    value={formik.values.incomeFromSidelineActivities[index]?.startOfActivity}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.incomeFromSidelineActivities &&
                      Boolean(formik.errors.incomeFromSidelineActivities?.[index]?.startOfActivity)
                    }
                    helperText={
                      formik.touched.incomeFromSidelineActivities &&
                      formik.errors.incomeFromSidelineActivities?.[index]?.startOfActivity
                    }
                  />
                </Grid>
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {formik.values.incomeFromSidelineActivities.length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_EMPLOYMENT" />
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

export default SecondaryEmployment;
