import React, { useEffect } from 'react';
import {
  Grid,
  Box,
  Typography,
  Stack,
  Divider,
  FormControl,
  MenuItem,
  RadioGroup,
  Radio,
  FormControlLabel
} from '@mui/material';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';

function Additional({ destroy }) {
  const initialState = {
    condition: '',
    furnishing: ''
  };

  const formik = useFormik({
    initialValues: initialState,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });
  useEffect(() => {
    if (destroy) formik.resetForm();
  }, [destroy]);
  return (
    <>
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1">
          Furnishing
        </Typography>
        <FormControl fullWidth>
          <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
            <MenuItem value="">--select--</MenuItem>
            <MenuItem value="STARK_GEHOBEN">STRONG SUPPORTED</MenuItem>
            <MenuItem value="GEHOBEN">RAISED</MenuItem>
            <MenuItem value="MITTEL">MEDIUM</MenuItem>
            <MenuItem value="EINFACH">SIMPLE</MenuItem>
          </CsSelectSM>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1">
          Condition
        </Typography>
        <FormControl fullWidth>
          <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
            <MenuItem value="">--select--</MenuItem>
            <MenuItem value="SEHR_GUT">VERY GOOD</MenuItem>
            <MenuItem value="GUT">GOOD</MenuItem>
            <MenuItem value="MITTEL">MEDIUM</MenuItem>
            <MenuItem value="MAESSIG">MODERATE</MenuItem>
            <MenuItem value="SCHLECHT">BAD</MenuItem>
          </CsSelectSM>
        </FormControl>
      </Grid>
    </>
  );
}

export default Additional;
