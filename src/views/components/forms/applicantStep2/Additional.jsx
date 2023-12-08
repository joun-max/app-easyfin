import React from 'react';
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

function Additional({ formik }) {
  return (
    <>
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1">
          Furnishing
        </Typography>
        <FormControl fullWidth>
          <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
            <MenuItem value="">--select--</MenuItem>
            <MenuItem value="STRONG_SUPPORTED">STRONG SUPPORTED</MenuItem>
            <MenuItem value="RAISED">RAISED</MenuItem>
            <MenuItem value="MEDIUM">MEDIUM</MenuItem>
            <MenuItem value="SIMPLY">SIMPLY</MenuItem>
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
            <MenuItem value="VERY GOOD">VERY GOOD</MenuItem>
            <MenuItem value="GOOD">GOOD</MenuItem>
            <MenuItem value="MEDIUM">MEDIUM</MenuItem>
            <MenuItem value="MODERATE">MODERATE</MenuItem>
            <MenuItem value="BAD">BAD</MenuItem>
          </CsSelectSM>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Typography as="label" variant="label1">
          Leasehold building rights available?
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            onChange={formik.handleChange}
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="leaseholdRights">
            <FormControlLabel value="yes" control={<Radio />} label="Yes" />
            <FormControlLabel value="no" control={<Radio />} label="No" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {formik.values.leaseholdRights === 'yes' && (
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
                  name="groundRentAnnually"
                  value={formik.values.groundRentAnnually}
                  onChange={formik.handleChange}
                />
                <span className="input-props">€</span>
              </Box>
            </Box>
            <Box>
              <Typography as="label" variant="label1">
                Property owner
              </Typography>
              <Stack direction="column" gap={'5px'} mt={1}>
                <Box>
                  <label className="f15w400 flex_label">
                    <input
                      type="radio"
                      value="public"
                      name="propertyOwner"
                      onChange={formik.handleChange}
                    />
                    Public
                  </label>
                </Box>
                <Box>
                  <label className="f15w400 flex_label">
                    <input
                      type="radio"
                      value="other"
                      name="propertyOwner"
                      onChange={formik.handleChange}
                    />
                    Other
                  </label>
                </Box>
              </Stack>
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

export default Additional;
