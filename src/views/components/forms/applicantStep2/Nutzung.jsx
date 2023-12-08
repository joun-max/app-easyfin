import { CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  Grid,
  Box,
  Typography,
  Stack,
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup
} from '@mui/material';
import React from 'react';

function Nutzung({ formik }) {
  return (
    <>
      <Grid item xs={12} sm={3}>
        <Typography as="label" variant="label1">
          Total living space
        </Typography>
        <Box position="relative">
          <CsTextFieldSM
            fullWidth
            type="text"
            className="w_100 c_input border_0"
            name="totalLivingSpace"
            value={formik.values.totalLivingSpace}
            onChange={formik.handleChange}
          />
          <span className="input-props">
            m<sup>2</sup>
          </span>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Typography as="label" variant="label1">
          How is the living space used?
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            onChange={formik.handleChange}
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="livingSpaceUsed">
            <FormControlLabel value="selfUsed" control={<Radio />} label="self used" />
            <FormControlLabel value="rented" control={<Radio />} label="Rented" />
            <FormControlLabel value="both" control={<Radio />} label="Both" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {['rented', 'both'].includes(formik.values.livingSpaceUsed) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1">
            Rental income
          </Typography>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="rentalIncome"
              value={formik.values.rentalIncome}
              onChange={formik.handleChange}
            />
            <span className="input-props">€</span>
          </Box>
        </Grid>
      )}
      <Grid item xs={12} sm={6}>
        {['both'].includes(formik.values.livingSpaceUsed) && (
          <>
            <Typography as="label" variant="label1">
              Rented living space
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="rentedLivingSpace"
                value={formik.values.rentedLivingSpace}
                onChange={formik.handleChange}
              />
              <span className="input-props">
                m<sup>2</sup>
              </span>
            </Box>
          </>
        )}
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
      </Grid>
      <Grid item xs={12}>
        <Typography as="label" variant="label1">
          Commercial space available
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            onChange={formik.handleChange}
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="commerciaSpaceAvailable">
            <FormControlLabel value="yes" control={<Radio />} label="Yes" />
            <FormControlLabel value="no" control={<Radio />} label="No" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {formik.values.commerciaSpaceAvailable === 'yes' && (
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1">
            Enter commercial area
          </Typography>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="commmercialArea"
              value={formik.values.commmercialArea}
              onChange={formik.handleChange}
            />
            <span className="input-props">
              m<sup>2</sup>
            </span>
          </Box>
        </Grid>
      )}
      {formik.values.commerciaSpaceAvailable === 'yes' && (
        <Grid item xs={12}>
          <Typography as="label" variant="label1">
            How is the Commercial area used?
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="commercialSpaceUsed">
              <FormControlLabel value="selfUsed" control={<Radio />} label="self used" />
              <FormControlLabel value="rented" control={<Radio />} label="Rented" />
              <FormControlLabel value="both" control={<Radio />} label="Both" />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}
      {['rented', 'both'].includes(formik.values.commercialSpaceUsed) &&
        formik.values.commerciaSpaceAvailable === 'yes' && (
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1">
              Rental income
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="CommmercialrentalIncome"
                value={formik.values.CommmercialrentalIncome}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
        )}
      <Grid item xs={12} sm={6}>
        {['both'].includes(formik.values.commercialSpaceUsed) &&
          formik.values.commerciaSpaceAvailable === 'yes' && (
            <>
              <Typography as="label" variant="label1">
                Rented living space
              </Typography>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="rentedCommercialSpace"
                  value={formik.values.rentedCommercialSpace}
                  onChange={formik.handleChange}
                />
                <span className="input-props">
                  m<sup>2</sup>
                </span>
              </Box>
            </>
          )}
      </Grid>
    </>
  );
}

export default Nutzung;
