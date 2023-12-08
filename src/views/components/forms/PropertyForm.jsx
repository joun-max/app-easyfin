import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Typography
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function PropertyForm({ closeSideBar, mode, editIndex }) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    street: '',
    no: '',
    zipCode: '',
    marketValue: '',
    livingSpace: '',
    propertyUses: ''
  };
  const Schema = yup.object({
    street: yup.string().required('Field is required'),
    no: yup.string().required('Field is required'),
    zipCode: yup.string().required('Field is required'),
    marketValue: yup.string().required('Field is required')
  });
  const formik = useFormik({
    initialValues: mode === 'edit' ? applicantData.finance?.otherProperty[editIndex] : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setApplicantData({
        ...applicantData,
        finance: {
          ...applicantData.finance,
          ['otherProperty']: applicantData.finance.otherProperty
            ? [...applicantData.finance.otherProperty, { ...values }]
            : [{ ...values }]
        }
      });
      closeSideBar(false);
    }
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mb={1}>
            Street
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="street"
            value={formik.values.street}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.street && formik.errors.street}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            No.
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="no"
            value={formik.values.no}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.no && formik.errors.no}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Zipcode
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="zipCode"
            value={formik.values.zipCode}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.zipCode && formik.errors.zipCode}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Market value
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="marketValue"
            value={formik.values.marketValue}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.marketValue && formik.errors.marketValue}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Total living space
          </Typography>
          <Box position="relative">
            <TextField
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="livingSpace"
              value={formik.values.livingSpace}
              onChange={formik.handleChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    m<sup>2</sup>
                  </InputAdornment>
                )
              }}
            />
          </Box>
        </Grid>
        <Grid item xs={12} sm={12}>
          <Typography as="label" variant="label1" mb={1}>
            How is the property used
          </Typography>
          <FormControl>
            <RadioGroup
              row
              name="propertyUses"
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label">
              <FormControlLabel value="selfUsed" control={<Radio />} label="Self-used" />
              <FormControlLabel value="Rented" control={<Radio />} label="Rented" />
              <FormControlLabel value="Both" control={<Radio />} label="Both" />
            </RadioGroup>
          </FormControl>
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

export default PropertyForm;
