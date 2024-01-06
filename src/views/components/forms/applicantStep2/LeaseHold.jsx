import React, { useEffect, useState } from 'react';
import {
  Grid,
  Box,
  Typography,
  Stack,
  FormControl,
  RadioGroup,
  Radio,
  InputAdornment,
  FormControlLabel
} from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';

function LeaseHold({ destroy }) {
  const [haveLease, setHaveLease] = useState(false);
  const initialState = {
    groundRentAnnual: '',
    propertyOwner: '',
    TermUntil: ''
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
      <Grid item xs={12} sm={6} mt={4}>
        <Typography as="label" variant="label1">
          Leasehold building rights available?
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            onChange={(e) => setHaveLease(e.target.value)}
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="leaseholdRights">
            <FormControlLabel value="yes" control={<Radio />} label="Yes" />
            <FormControlLabel value="no" control={<Radio />} label="No" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {haveLease === 'yes' && (
        <Grid item xs={12} sm={4}>
          <Stack direction="column" gap={3}>
            <Box>
              <Typography as="label" variant="label1">
                Ground rent annually
              </Typography>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="groundRentAnnual"
                  value={formik.values.groundRentAnnual}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </Box>
            <Box>
              <Typography as="label" variant="label1">
                Property owner
              </Typography>
              <FormControl>
                <RadioGroup
                  aria-labelledby="demo-radio-buttons-group-label"
                  defaultValue="female"
                  name="propertyOwner"
                  value={formik.values.propertyOwner}
                  onChange={formik.handleChange}>
                  <FormControlLabel
                    value="OEFFENTLICH_KIRCHLICH"
                    control={<Radio />}
                    label="Public church"
                  />
                  <FormControlLabel value="ANDERE" control={<Radio />} label="Male" />
                </RadioGroup>
              </FormControl>
            </Box>
            <Typography as="label" variant="label1">
              Duration until
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="groundRentAnnually"
                value={formik.values.groundRentAnnually}
                onChange={formik.handleChange}
              />
            </Box>
          </Stack>
        </Grid>
      )}
    </>
  );
}

export default LeaseHold;
