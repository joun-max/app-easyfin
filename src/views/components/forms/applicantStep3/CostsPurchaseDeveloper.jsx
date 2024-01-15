import React from 'react';
import { Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';

function CostsPurchase({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Cost</Box>
        <Box>Cost: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Purchase price
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.purchasePrice"
                value={formik.values?.finPurpose?.purchasePrice}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Number of Partial payments
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.numberPartialPayments"
                value={formik.values?.finPurpose?.numberPartialPayments}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Real estate transfer tax
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.realEstateTransferTax.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="realEstateTax.unit"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              furniture costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.furnitureCosts"
                values={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Notary fee
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.notaryFee.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="notaryFee.unit"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Other costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.otherCosts.amount"
                values={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Brokerage fee
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.brokerageFee.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="brokerageFee.unit"
              />
              <span className="input-props">%</span>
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
          <Grid item xs={12} sm={6} alignSelf="center" textAlign="right">
            <Button variant="text" size="small">
              Get an installment loan
            </Button>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default CostsPurchase;
