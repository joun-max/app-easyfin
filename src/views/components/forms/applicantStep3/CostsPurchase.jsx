import React from 'react';
import {
  Box,
  Divider,
  Grid,
  Stack,
  Typography,
  InputAdornment,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel,
  Tooltip
} from '@mui/material';
import { CsTextFieldSM, CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import { ModernizationCaptureEnum } from '@/utils/LoanAppEnums ';
import { Icon } from '@iconify/react';
import RateList from '../../RateList';
import { FormatNumber } from '@/utils/Formator';

function CostsPurchase({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice } = useAuth();

  return (
    <>
      {console.log(6666, calculationResults.financialNeeds)}
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />
          </Typography>
        </Box>
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />: €{' '}
            {FormatNumber(calculationResults.cTotal)}
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={4}>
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

          <Grid item xs={12} sm={4}>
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                    : getPrice('realEstateTransferTax_worthEuro', formik)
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                onBlur={() => financialNeedsCalculation(formik)}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                    : getPrice('notaryFee_euro', formik)
                }
                onChange={(e) => {
                  formik.setFieldValue('notary_percentage', undefined);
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
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label4" mb={1}>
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
                    : getPrice('brokerageFee_EURO', formik)
                }
                onChange={(e) => {
                  formik.setFieldValue('brokrage_percentage', undefined);
                  formik.setFieldValue(
                    'finPurpose.incidentalCosts.brokerageFee.worth',
                    e.target.value
                  );
                  formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.SELL_YOUR_PROPERTY_TO_BE_MORDERNIZE" />
            </Typography>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="finPurpose.modernizationCostsCapture[@type]"
                value={formik.values?.finPurpose?.modernizationCostsCapture?.['@type']}
                onChange={formik.handleChange}>
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={ModernizationCaptureEnum.VORHANDENE_MODERNISIERUNG}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={ModernizationCaptureEnum.KEINE_MODERNISIERUNG}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </FormControl>
          </Grid>
          {formik.values?.finPurpose?.modernizationCostsCapture?.['@type'] ===
            ModernizationCaptureEnum.VORHANDENE_MODERNISIERUNG && (
            <>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label4" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.MORDANIZATION_COSTS" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="finPurpose.modernizationCostsCapture.modernizationCostsIncludingOwnServices"
                    value={
                      formik.values?.finPurpose?.modernizationCostsCapture
                        ?.modernizationCostsIncludingOwnServices
                    }
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label4" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.RENOVATION_COSTS" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="finPurpose.modernizationCostsCapture.renovationCosts"
                    value={formik.values?.finPurpose?.modernizationCostsCapture?.renovationCosts}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label4" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.PERSONAL_CONTRIUTION" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="personalContribution"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          kWh/m<sup>2</sup>a
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>
              </Grid>
            </>
          )}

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
