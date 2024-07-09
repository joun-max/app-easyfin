import React from 'react';
import { Box, Divider, Grid, Stack, Typography, InputAdornment } from '@mui/material';
import { CsTextFieldSM, CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import RateList from '../../RateList';
import { Icon } from '@iconify/react';
import { FormatNumber } from '@/utils/Formator';

function CostsPurchase({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice } = useAuth();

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
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" /> : €{' '}
            {FormatNumber(calculationResults.cTotal)}
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.NO_OF_PARTIAL_PAYEMNT" />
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
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="PLAN_OBJECT_DATA.FINANCE.REACT_ESTATE_TRANFER_TAX" />
              </Typography>
              <Box>
                <CustomeToolTip title={<RateList />} arrow>
                  <Icon icon="mingcute:information-line" width="1.2rem" height="1.2rem" />
                </CustomeToolTip>
              </Box>
            </Stack>

            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="realEstateTransferTax_worthPercentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                  'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('realEstateTransferTax_worthEuro', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                    e.target.value
                  );
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                    'PROZENT'
                  );
                }}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  min: 0,
                  max: 100,
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.realEstateTransferTax_worthEuro"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
                    ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                    : getPrice('realEstateTransferTax_worthEuro', formik)
                }
                onChange={(e) => {
                  formik.setFieldValue('realEstateTransferTax_worthPercentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                    e.target.value
                  );
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                    'EURO'
                  );
                }}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.FURNITURE_COST" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.furnitureCosts"
                value={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
                onChange={formik.handleChange}
                onBlur={() => financialNeedsCalculation(formik)}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.NOTARY_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="notaryFee_percentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                    : ''
                }
                onChange={(e) => {
                  formik.setFieldValue('notaryFee_euro', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.notaryFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
                }}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  min: '0',
                  max: '100',
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="notaryFee_euro"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
                    ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                    : getPrice('notaryFee_euro', formik)
                }
                onChange={(e) => {
                  formik.setFieldValue('notaryFee_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.notaryFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
                }}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.BROKERAGE_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="brokerageFee_percentage"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                    ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                    : ''
                }
                onBlur={() => financialNeedsCalculation(formik)}
                onChange={(e) => {
                  formik.setFieldValue('brokerageFee_EURO', undefined);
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
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="brokerageFee_EURO"
                value={
                  formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                    ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                    : getPrice('brokerageFee_EURO', formik)
                }
                onChange={(e) => {
                  formik.setFieldValue('brokerageFee_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.brokerageFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'EURO');
                }}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#000' }} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.TOTAL_COSTS" />
            </Typography>

            <Typography as="p" variant="sutitle1">
              € {FormatNumber(calculationResults.financialNeeds)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.OF_THESE_COSTS_PAID" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.otherCosts.settledCosts"
                value={formik.values?.finPurpose?.otherCosts?.settledCosts}
                onChange={formik.handleChange}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default CostsPurchase;
