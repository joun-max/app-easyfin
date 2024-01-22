import React from 'react';
import { Box, Button, Checkbox, Divider, Grid, Stack, Typography } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';

function CostsNewBuilding({ formik }) {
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
              Property purchase cost
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                size="small"
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.propertyCosts.landPurchasePrice"
                value={formik.values?.finPurpose?.propertyCosts?.landPurchasePrice}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            <label className="f15w400">
              <Checkbox
                checked={formik.values.finPurpose?.propertyCosts?.propertyAlreadyPaid}
                type="checkbox"
                name="alreadyPaid"
                onChange={(e) =>
                  formik.setFieldValue(
                    'finPurpose.propertyCosts.propertyAlreadyPaid',
                    e.target.checked
                  )
                }
              />{' '}
              <Typography as="span" variant="label1" sx={{ display: 'inline' }}>
                Already paid
              </Typography>
            </label>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Development cost
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.propertyCosts.developmentCosts"
                value={formik.values?.finPurpose?.propertyCosts?.developmentCosts}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={{ display: { xs: 'none' } }} sm={3}>
            &nbsp;
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Manufacturing cost
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.productionCostsIncludingOwnServices"
                value={formik.values?.finPurpose?.productionCostsIncludingOwnServices}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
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
                name="partialPaymentsApi"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Furniture Costs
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
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Outdoor facilities
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.outdoorFacilities"
                value={formik.values?.finPurpose?.outdoorFacilities}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Notary fees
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
                name="notaryFees"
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
                value={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Additional construnction costs
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalConstructionCosts"
                value={formik.values?.finPurpose?.incidentalConstructionCosts}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Brokerage cost
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.brokerageFee.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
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
                name="brokerageCostApi"
              />
              <span className="input-props">€</span>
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

export default CostsNewBuilding;
