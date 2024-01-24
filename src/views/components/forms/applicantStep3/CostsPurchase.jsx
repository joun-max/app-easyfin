import React from 'react';
import { Box, Button, Divider, Grid, Stack, Typography, InputAdornment } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function CostsPurchase({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />
          </Typography>
        </Box>
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />: 0 €
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.PURCHASE_PRICE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.purchasePrice"
                value={formik.values?.finPurpose?.purchasePrice}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.REACT_ESTATE_TRANFER_TAX" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="real_estate_tax_percentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                  'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('real_estate_tax_euro', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                    e.target.value
                  );
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                    'PROZENT'
                  );
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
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
                name="real_estate_tax_euro"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
                    ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('real_estate_tax_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                    e.target.value
                  );
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                    'EURO'
                  );
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.FURNITURE_COST" />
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.NOTARY_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="notary_percentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('notary_euro', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.notaryFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
          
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
                name="notary_euro"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
                    ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('notary_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.notaryFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.OTHER_COSTS" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.otherCosts.amount"
                value={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.BROKERAGE_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="brokrage_percentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('brokrage_euro', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.brokerageFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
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
                name="brokrage_euro"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                    ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('brokrage_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.brokerageFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.SELL_YOUR_PROPERTY_TO_BE_MORDERNIZE" />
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
                <Translations text="COMMON.YES" />
              </Typography>
              <Typography as="label" variant="label1" mb={1}>
                <input
                  type="radio"
                  name="toModernize"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                <Translations text="COMMON.NO" />
              </Typography>
            </Stack>
          </Grid>
          {formik.values.toModernize === 'yes' && (
            <>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.MORDANIZATION_COSTS" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="modernizeCost"
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.RENOVATION_COSTS" />
                </Typography>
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
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.PERSONAL_CONTRIUTION" />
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.TOTAL_COSTS" />
            </Typography>

            <Typography as="p" variant="sutitle1">
              €0
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.OF_THESE_COSTS_PAID" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="paidOfTotal"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          {/* <Grid item xs={12} sm={6} alignSelf="center" textAlign="right">
            <Button variant="text" size="small">
              Get an installment loan
            </Button>
          </Grid> */}
        </Grid>
      </Box>
    </>
  );
}

export default CostsPurchase;
