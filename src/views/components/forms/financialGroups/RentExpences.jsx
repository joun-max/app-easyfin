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

function RentExpences({ closeSideBar }) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    amount: '',
    eliminatedWithFinance: false
  };
  const Schema = yup.object({
    amount: yup.number().required('Field is required'),
    eliminatedWithFinance: yup.boolean()
  });
  const formik = useFormik({
    initialValues: applicantData.finance?.rentExpenses
      ? applicantData.finance?.rentExpenses
      : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setApplicantData({
        ...applicantData,
        finance: {
          ...applicantData.finance,
          ['rentExpenses']: { ...values }
        }
      });
      closeSideBar();
    }
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Amount
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            className="w-100 c_input"
            name="amount"
            value={formik.values.amount}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.amount && formik.errors.amount}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <FormGroup>
            {console.log(
              'formik.values.eliminatedWithFinance',
              formik.values.eliminatedWithFinance
            )}
            <FormControlLabel
              control={
                <Checkbox
                  name="eliminatedWithFinance"
                  onChange={formik.handleChange}
                  checked={formik.values.eliminatedWithFinance ? true : false}
                />
              }
              label="Eliminated with financing"
            />
          </FormGroup>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.eliminatedWithFinance && formik.errors.eliminatedWithFinance}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              Save
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default RentExpences;
