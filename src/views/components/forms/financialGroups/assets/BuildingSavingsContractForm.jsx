import { Box, Button, Grid, TextField, Typography, Stack, IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';

function buildingSavingContractsContractForm({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const initialState = {
    buildingSavingContracts: [
      {
        savedAmount: '',
        contributionMonthly: ''
      }
    ]
  };

  const Schema = yup.object({
    buildingSavingContracts: yup.array().of(
      yup.object().shape({
        savedAmount: yup.number().required('Field is required').typeError('Only number accepted'),
        contributionMonthly: yup
          .number()
          .required('Field is required')
          .typeError('Only number accepted')
      })
    )
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.assets
      ?.buildingSavingContracts
      ? {
          buildingSavingContracts:
            applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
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
            assets: {
              ...household?.financialSituation?.assets,
              buildingSavingContracts: values.buildingSavingContracts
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

    let index = formik.values.buildingSavingContracts.length;

    formik.setFieldValue(`buildingSavingContracts[${index}]`, {
      savedAmount: '',
      contributionMonthly: ''
    });
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.buildingSavingContracts.filter((item, i) => i !== index);

    formik.setFieldValue(`buildingSavingContracts`, rwv);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(formik.values)}
      <Grid container spacing={4}>
        {formik.values.buildingSavingContracts.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="label" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.SAVINGS_CONTRIBUTION" />
                      {index + 1}
                    </Typography>
                    {formik.values.buildingSavingContracts.length > 1 && (
                      <IconButton onClick={() => removeinsurance(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT_SAVED" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    className="w-100 c_input"
                    name={`buildingSavingContracts[${index}].savedAmount`}
                    value={formik.values.buildingSavingContracts[index].savedAmount}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.buildingSavingContracts &&
                      Boolean(formik.errors.buildingSavingContracts?.[index]?.savedAmount)
                    }
                    helperText={
                      formik.touched.buildingSavingContracts &&
                      formik.errors.buildingSavingContracts?.[index]?.savedAmount
                    }
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.SAVINGS_CONTRIBUTION" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    className="w-100 c_input"
                    name={`buildingSavingContracts[${index}].contributionMonthly`}
                    value={formik.values.buildingSavingContracts[index].contributionMonthly}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.buildingSavingContracts &&
                      Boolean(formik.errors.buildingSavingContracts?.[index]?.contributionMonthly)
                    }
                    helperText={
                      formik.touched.buildingSavingContracts &&
                      formik.errors.buildingSavingContracts?.[index]?.contributionMonthly
                    }
                  />
                  <Typography as="p" fontSize="13px" color="error.main">
                    {formik.touched.contributionMonthly && formik.errors.contributionMonthly}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {formik.values.buildingSavingContracts.length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_CONTRACT" />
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

export default buildingSavingContractsContractForm;
