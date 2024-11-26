import { Box, Button, Grid, Typography, TextField, Stack, IconButton } from '@mui/material';
import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import { mergeArrays } from '@/utils/hepler';
import WithToolTip from '../WithToolTip';

function MaintenanceObligations({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [forceRerender, setForceRender] = React.useState(0);

  const initialState = {
    maintenanceObligationsMonthly: [
      {
        amount: ''
      }
    ]
  };
  const Schema = yup.object({
    maintenanceObligationsMonthly: yup.array().of(
      yup.object().shape({
        amount: yup.number().required('Field is required')
      })
    )
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.expenses
      ?.maintenanceObligationsMonthly
      ? {
          maintenanceObligationsMonthly:
            applicantData.households?.['0']?.financialSituation?.expenses
              ?.maintenanceObligationsMonthly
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
            expenses: {
              ...household?.financialSituation?.expenses,
              maintenanceObligationsMonthly: Object.values(
                values.maintenanceObligationsMonthly
              ).map((item) => Object.values(item)[0])
            }
          }
        }))
      }));
      closeSideBar();
    }
  });

  useEffect(() => {
    if (
      Array.isArray(
        applicantData.households?.['0']?.financialSituation?.expenses?.maintenanceObligationsMonthly
      )
    ) {
      let maintenanceObligationsMonthly = [];
      applicantData.households?.[
        '0'
      ]?.financialSituation?.expenses?.maintenanceObligationsMonthly.map((maintaince) => {
        let mi = {
          amount: maintaince
        };
        maintenanceObligationsMonthly.push(mi);
      });
      formik.setFieldValue('maintenanceObligationsMonthly', maintenanceObligationsMonthly);
    }
  }, []);

  const addAnother = () => {
    formik.setTouched({});
    formik.setErrors({});

    let index = formik.values.maintenanceObligationsMonthly.length;

    formik.setFieldValue(`maintenanceObligationsMonthly[${index}]`, {
      amount: ''
    });
    setForceRender((prev) => prev + 1);
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.maintenanceObligationsMonthly.filter((item, i) => i !== index);

    formik.setFieldValue(`maintenanceObligationsMonthly`, rwv);
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        {mergeArrays(
          formik.values.maintenanceObligationsMonthly,
          importData?.households?.['0']?.financialSituation?.expenses?.maintenanceObligationsMonthly
        )?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.EXPENSE.MAINTENANCE_OBLIGATION" /> {index + 1}
                    </Typography>
                    {mergeArrays(
                      formik.values.maintenanceObligationsMonthly,
                      importData?.households?.['0']?.financialSituation?.expenses
                        ?.maintenanceObligationsMonthly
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
                    name={`maintenanceObligationsMonthly[${index}].amount`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
                    serverData={formik.values?.maintenanceObligationsMonthly?.[index]?.amount}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.expenses
                        ?.maintenanceObligationsMonthly[index]
                    }>
                    <TextField
                      autoFocus
                      fullWidth
                      size="small"
                      type="text"
                      className="w-100 c_input"
                      name={`maintenanceObligationsMonthly[${index}].amount`}
                      value={formik.values?.maintenanceObligationsMonthly?.[index]?.amount}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.maintenanceObligationsMonthly &&
                        Boolean(formik.errors.maintenanceObligationsMonthly?.[index]?.amount)
                      }
                      helperText={
                        formik.touched.maintenanceObligationsMonthly &&
                        formik.errors.maintenanceObligationsMonthly?.[index]?.amount
                      }
                    />
                  </WithToolTip>
                </Grid>
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {formik.values.maintenanceObligationsMonthly.length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_MAINTENANCE" />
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

export default MaintenanceObligations;
