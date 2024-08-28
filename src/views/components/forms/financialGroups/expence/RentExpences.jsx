import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid,
  TextField,
  Typography
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';

function RentExpences({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  const initialState = {
    amountMonthly: '',
    withFinancing: false
  };
  const Schema = yup.object({
    amountMonthly: yup.number().required('Field is required').typeError('Only number accepted'),
    withFinancing: yup.boolean()
  });
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.expenses
      ?.totalRentalExpenses
      ? applicantData.households?.['0']?.financialSituation?.expenses?.totalRentalExpenses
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
              totalRentalExpenses: values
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
            type="number"
            className="w-100 c_input"
            name="amountMonthly"
            value={formik.values.amountMonthly}
            onChange={formik.handleChange}
            error={formik.touched.amountMonthly && Boolean(formik.errors.amountMonthly)}
            helperText={formik.touched.amountMonthly && formik.errors.amountMonthly}
          />
        </Grid>
        <Grid item xs={12}>
          <FormGroup>
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              control={
                <Checkbox
                  name="withFinancing"
                  onChange={formik.handleChange}
                  checked={formik.values.withFinancing ? true : false}
                />
              }
              label={<Translations text="HOUSEHOLD.FORM_FIELDS.ELIMINATED_WITH_FINANCING" />}
            />
          </FormGroup>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.withFinancing && formik.errors.withFinancing}
          </Typography>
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

export default RentExpences;
