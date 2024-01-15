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
          <Grid item xs={12} sm={4}>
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

          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Real estate transfer tax
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.realEstateTransferTax.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              furniture costs
            </Typography>
            <Box position="relative">
              {console.log('future cots', formik.values)}
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.furnitureCosts"
                value={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
                onChange={formik.handleChange}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Notary fee
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalCosts.notaryFee.worth"
                value={formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth}
                onChange={formik.handleChange}
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Sell ​​your property to be modernized
            </Typography>
            <Stack direction="row" alignItems="center" gap={3}>
              <Typography as="label" variant="label1" mb={1}>
                <input
                  type="radio"
                  name="toModernize"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                Yes
              </Typography>
              <Typography as="label" variant="label1" mb={1}>
                <input
                  type="radio"
                  name="toModernize"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                No
              </Typography>
            </Stack>
          </Grid>
          {formik.values.toModernize === 'yes' && (
            <>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  Modernization costs including personal contributions
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="modernizeCost"
                  />
                  <span className="input-props">€</span>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  Renovation costs
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="renovationCosts"
                  />
                  <span className="input-props">€</span>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  Personal contribution
                </Typography>
                <Box position="relative">
                  <input
                    type="text"
                    className="w_100 c_input border_0"
                    name="personalContribution"
                  />
                  <span className="input-props">
                    kWh/m<sup>2</sup>a
                  </span>
                </Box>
              </Grid>
            </>
          )}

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
