import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { Grid, Box, Stack, InputAdornment, Typography } from '@mui/material';
import React from 'react';

function FollowUpFinance({ formik }) {
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={3}>
        <Typography as="label" variant="label1" mb={1}>Aready paid cost</Typograpgy>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="alreadyPaidCost"
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>
              }}
            />
          </Box>
        </Grid>
        <Grid item xs={12} sm={2}>
          <label className="f15w400 label_block">Modernization cost recording</label>
          <Stack direction="row" gap={5} alignItems="center">
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="yes"
                name="modernizationCost"
                style={{ marginRight: '6px' }}
                onChange={formik.handleChange}
              />
              Yes
            </label>
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="no"
                name="modernizationCost"
                style={{ marginRight: '6px' }}
                onChange={formik.handleChange}
              />
              NO
            </label>
          </Stack>
        </Grid>

        <Grid item xs={12} sm={4}>
          {formik.values.modernizationCost === 'yes' && (
            <>
              <label className="f15w400 label_block">
                Modernization costs including personal contributions
              </label>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="modernizationCosts"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </>
          )}
        </Grid>
        <Grid item xs={12} sm={3}>
          {formik.values.modernizationCost === 'yes' && (
            <>
              <label className="f15w400 label_block">Renovation costs</label>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="renovationCosts"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </>
          )}
        </Grid>

        <Grid item xs={12} sm={3}>
          <label className="f15w400 label_block">Capital to be raised recording</label>
          <Stack direction="row" gap={5} alignItems="center">
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="yes"
                name="capitalRaised"
                onChange={formik.handleChange}
                style={{ marginRight: '6px' }}
              />
              Yes
            </label>
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="no"
                name="capitalRaised"
                onChange={formik.handleChange}
                style={{ marginRight: '6px' }}
              />
              NO
            </label>
          </Stack>
        </Grid>
        {formik.values.capitalRaised === 'yes' && (
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Amount</label>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="capitalRaisedAmount"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
        )}
        <Grid item xs={12} sm={3}>
          <label className="f15w400 label_block">Market value</label>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="marketValueFinancingObject"
              onChange={formik.handleChange}
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>
              }}
            />
          </Box>
        </Grid>
        <Grid item xs={12} sm={3}></Grid>
      </Grid>
    </>
  );
}

export default FollowUpFinance;
