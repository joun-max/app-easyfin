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
import { ModernizationCaptureEnum, ModernizationCostRecordEnum } from '@/utils/LoanAppEnums ';
import { Icon } from '@iconify/react';
import RateList from '../../RateList';
import { FormatNumber } from '@/utils/Formator';
import FieldWithTooltip from '../../FieldWithTooltip';

function CostsPurchase({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice, importData } = useAuth();
  const thirdParty = importData?.financeRequirement?.finPurpose;
  const switchValueAction = (name, value) => {
    if (name === 'real_estate_tax_percentage') {
      formik.setFieldValue('real_estate_tax_euro', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'PROZENT');
    } else if (name === 'real_estate_tax_euro') {
      formik.setFieldValue('real_estate_tax_percentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'EURO');
    } else if (name === 'notary_percentage') {
      formik.setFieldValue('notary_euro', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
    } else if (name === 'notary_euro') {
      formik.setFieldValue('notary_percentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
    } else if (name === 'brokrage_percentage') {
      formik.setFieldValue('brokrage_euro', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', e.target.value);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
    } else if (name === 'brokrage_euro') {
      formik.setFieldValue('brokrage_percentage', undefined);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', value);
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'EURO');
    }
    if (name === 'alreadyPaid') {
      formik.setFieldValue('finPurpose.propertyCosts.propertyAlreadyPaid', value);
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
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />:{' '}
            {FormatNumber(calculationResults.cTotal)} €
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={4}>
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

          <Grid item xs={12} sm={4}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="PLAN_OBJECT_DATA.FINANCE.REACT_ESTATE_TRANFER_TAX" />
              </Typography>
              <Box sx={{ marginTop: '-5px' }}>
                <CustomeToolTip title={<RateList />} arrow>
                  <Icon icon="mingcute:information-line" width="1rem" height="1rem" />
                </CustomeToolTip>
              </Box>
            </Stack>
            <FieldWithTooltip
              action={switchValueAction}
              name="real_estate_tax_percentage"
              label={'real_estate_tax_percentage_null'}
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="real_estate_tax_euro"
              label={null}
              serverData={
                formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
                  ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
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
                  type="text"
                  className="w_100 c_input border_0"
                  name="real_estate_tax_euro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'EURO'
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.furnitureCosts"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.FURNITURE_COST" />}
              serverData={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
              thirdPartyData={thirdParty?.otherCosts?.furnitureCosts}>
              <Box position="relative">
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="notary_percentage"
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="notary_euro"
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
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
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="brokrage_percentage"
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="brokrage_euro"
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.modernizationCostsCapture[@type]"
              label={
                <Translations text="PLAN_OBJECT_DATA.FINANCE.SELL_YOUR_PROPERTY_TO_BE_MORDERNIZE" />
              }
              serverData={formik.values?.finPurpose?.modernizationCostsCapture?.['@type']}
              thirdPartyData={thirdParty?.modernizationCostsCapture?.['@type']}>
              <FormControl>
                <RadioGroup
                  row
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="finPurpose.modernizationCostsCapture[@type]"
                  value={formik.values?.finPurpose?.modernizationCostsCapture?.['@type']}
                  onChange={formik.handleChange}>
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value={ModernizationCostRecordEnum.VORHANDENE_MODERNISIERUNGSKOSTEN}
                    control={<Radio />}
                    label={<Translations text="COMMON.YES" />}
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value={ModernizationCostRecordEnum.KEINE_MODERNISIERUNGSKOSTEN}
                    control={<Radio />}
                    label={<Translations text="COMMON.NO" />}
                  />
                </RadioGroup>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          {formik.values?.finPurpose?.modernizationCostsCapture?.['@type'] ===
            ModernizationCostRecordEnum.VORHANDENE_MODERNISIERUNGSKOSTEN && (
            <>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="finPurpose.modernizationCostsCapture.modernizationCostsIncludingOwnServices"
                  label={<Translations text="PLAN_OBJECT_DATA.FINANCE.MORDANIZATION_COSTS" />}
                  serverData={
                    formik.values?.finPurpose?.modernizationCostsCapture
                      ?.modernizationCostsIncludingOwnServices
                  }
                  thirdPartyData={
                    thirdParty?.modernizationCostsCapture?.modernizationCostsIncludingOwnServices
                  }>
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
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="finPurpose.modernizationCostsCapture.renovationCosts"
                  label={<Translations text="PLAN_OBJECT_DATA.FINANCE.RENOVATION_COSTS" />}
                  serverData={formik.values?.finPurpose?.modernizationCostsCapture?.renovationCosts}
                  thirdPartyData={thirdParty?.modernizationCostsCapture?.renovationCosts}>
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
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="finPurpose.modernizationCostsCapture.endEneryPlant"
                  label={'Endenergie (geplant)'}
                  serverData={formik.values?.finPurpose?.modernizationCostsCapture?.endEneryPlant}
                  thirdPartyData={thirdParty?.modernizationCostsCapture?.endEneryPlant}>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="text"
                      className="w_100 c_input border_0"
                      name="finPurpose.modernizationCostsCapture.endEneryPlant"
                      value={formik.values?.finPurpose?.modernizationCostsCapture?.endEneryPlant}
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            kWh/m<sup>2</sup>a
                          </InputAdornment>
                        )
                      }}
                    />
                  </Box>
                </FieldWithTooltip>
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
              {FormatNumber(calculationResults.financialNeeds)} €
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
