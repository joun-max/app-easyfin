import React from 'react';
import { Box, Divider, Grid, Stack, Typography, InputAdornment } from '@mui/material';
import { CsTextFieldSM, CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import RateList from '../../RateList';
import { Icon } from '@iconify/react';
import { FormatNumber } from '@/utils/Formator';
import FieldWithTooltip from '../../FieldWithTooltip';

function CostsPurchase({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice, importData } = useAuth();
  const thirdParty = importData?.financeRequirement?.finPurpose;

  const switchValueAction = (name, value) => {
    if (name === 'realEstateTransferTax_worthPercentage') {
      formik.setFieldValue('realEstateTransferTax_worthEuro', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'PROZENT');
    } else if (name === 'finPurpose.realEstateTransferTax_worthEuro') {
      formik.setFieldValue('realEstateTransferTax_worthPercentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'EURO');
    } else if (name === 'notaryFee_percentage') {
      formik.setFieldValue('notaryFee_euro', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
    } else if (name === 'notaryFee_euro') {
      formik.setFieldValue('notaryFee_percentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
    } else if (name === 'brokerageFee_percentage') {
      formik.setFieldValue('brokerageFee_EURO', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
    } else if (name === 'brokerageFee_EURO') {
      formik.setFieldValue('brokerageFee_percentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'EURO');
    }
    formik.setFieldValue(name, value);
  };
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
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.purchasePrice"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.PURCHASE_PRICE" />}
              serverData={formik.values?.finPurpose?.purchasePrice}
              thirdPartyData={thirdParty?.purchasePrice}>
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.numberPartialPayments"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.NO_OF_PARTIAL_PAYEMNT" />}
              serverData={formik.values?.finPurpose?.numberPartialPayments}
              thirdPartyData={thirdParty?.numberPartialPayments}>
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
            </FieldWithTooltip>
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
            <FieldWithTooltip
              action={switchValueAction}
              name="realEstateTransferTax_worthPercentage"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.NO_OF_PARTIAL_PAYEMNT" />}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                'PROZENT'
                  ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                  : ''
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.realEstateTransferTax?.unit === 'PROZENT'
                  ? thirdParty?.incidentalCosts?.realEstateTransferTax?.worth
                  : ''
              }>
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
            </FieldWithTooltip>
          </Grid>
          <Grid alignSelf={'end'} item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.realEstateTransferTax_worthEuro"
              label={null}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
                  ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                  : getPrice('realEstateTransferTax_worthEuro', formik)
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
                  ? thirdParty?.incidentalCosts?.realEstateTransferTax?.worth
                  : getPrice('realEstateTransferTax_worthEuro', formik)
              }>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="finPurpose.realEstateTransferTax_worthEuro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'EURO'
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.furnitureCosts"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.FURNITURE_COST" />}
              serverData={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
              thirdPartyData={thirdParty?.otherCosts?.furnitureCosts}>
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="notaryFee_percentage"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.NOTARY_FEE" />}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                  ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                  : ''
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                  ? thirdParty?.incidentalCosts?.notaryFee?.worth
                  : ''
              }>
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
            </FieldWithTooltip>
          </Grid>
          <Grid alignSelf={'end'} item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="notaryFee_euro"
              label={null}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
                  ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                  : getPrice('notaryFee_euro', formik)
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.notaryFee?.unit === 'EURO'
                  ? thirdParty?.incidentalCosts?.notaryFee?.worth
                  : getPrice('notaryFee_euro', formik)
              }>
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.otherCosts.amount"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.OTHER_COSTS" />}
              serverData={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
              thirdPartyData={thirdParty?.otherCosts?.otherCosts?.amount}>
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              &nbsp;
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="brokerageFee_percentage"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.BROKERAGE_FEE" />}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                  ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                  : ''
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                  ? thirdParty?.incidentalCosts?.brokerageFee?.worth
                  : ''
              }>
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
            </FieldWithTooltip>
          </Grid>
          <Grid alignSelf={'end'} item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="brokerageFee_EURO"
              label={null}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                  ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                  : getPrice('brokerageFee_EURO', formik)
              }
              thirdPartyData={
                thirdParty?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                  ? thirdParty?.incidentalCosts?.brokerageFee?.worth
                  : getPrice('brokerageFee_EURO', formik)
              }>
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
            </FieldWithTooltip>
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
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.settledCosts"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.OF_THESE_COSTS_PAID" />}
              serverData={formik.values?.finPurpose?.otherCosts?.settledCosts}
              thirdPartyData={thirdParty?.otherCosts?.settledCosts}>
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
            </FieldWithTooltip>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default CostsPurchase;
