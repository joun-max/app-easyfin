import React from 'react';
import { Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';

function CostsModernization({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Cost</Box>
        <Box>Cost: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Modernization costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.modernizationCosts.modernizationCostsIncludingOwnServices"
                value={
                  formik.values?.finPurpose?.modernizationCosts
                    ?.modernizationCostsIncludingOwnServices
                }
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Number of partial payments
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.numberPartialPayments"
                value={formik.values?.finPurpose?.numberPartialPayments}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Renovation costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.modernizationCosts.renovationCosts"
                value={formik.values?.finPurpose?.modernizationCosts?.renovationCosts}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              other costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.otherCosts.amount"
                value={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              furniture costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.furnitureCosts"
                value={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Endenergie(geplant)
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="endenergie"
              />
              <span className="input-props">
                kWh/m<sup>2</sup>a
              </span>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#000' }} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              total cost
            </Typography>

            <Typography as="p" variant="sutitle1">
              €0
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Of these, costs already paid
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="paidOfTotal"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default CostsModernization;
