import React from 'react';
import { Box, Divider, Grid, Stack, Typography } from '@mui/material';
import { CsTextFieldSM, CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import RateList from '../../RateList';
import { Icon } from '@iconify/react';
import { euroDe } from '@/utils/zahlFormat';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import FieldWithTooltip from '../../FieldWithTooltip';
import FamilienverkaufBlock from './FamilienverkaufBlock';

function CostsPurchase({ formik, proAnsicht }) {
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
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />:{' '}
            {euroDe(calculationResults.cTotal)}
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
                <ZahlFeldSM
                  name="finPurpose.purchasePrice"
                  value={formik.values?.finPurpose?.purchasePrice}
                  onValueChange={(zahl) => formik.setFieldValue('finPurpose.purchasePrice', zahl)}
                  onBlur={() => financialNeedsCalculation(formik)}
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
              <Box sx={{ marginTop: '-5px' }}>
                <CustomeToolTip title={<RateList />} arrow>
                  <Icon icon="mingcute:information-line" width="1rem" height="1rem" />
                </CustomeToolTip>
              </Box>
            </Stack>
            <FieldWithTooltip
              action={switchValueAction}
              name="realEstateTransferTax_worthPercentage"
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
                <ZahlFeldSM
                  name="realEstateTransferTax_worthPercentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                      : ''
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('realEstateTransferTax_worthEuro', undefined);
                    formik.setFieldValue(
                      'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                      zahl
                    );
                    formik.setFieldValue(
                      'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                      'PROZENT'
                    );
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="finPurpose.realEstateTransferTax_worthEuro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'EURO'
                      ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                      : getPrice('realEstateTransferTax_worthEuro', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('realEstateTransferTax_worthPercentage', undefined);
                    formik.setFieldValue(
                      'finPurpose.incidentalCosts.realEstateTransferTax.worth',
                      zahl
                    );
                    formik.setFieldValue(
                      'finPurpose.incidentalCosts.realEstateTransferTax.unit',
                      'EURO'
                    );
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
                />
              </Box>
            </FieldWithTooltip>
          </Grid>
          {/* Familienverkauf & Kaufpreis-Besonderheiten (siehe CostsPurchase.jsx) */}
          <Grid item xs={12}>
            <FamilienverkaufBlock
              formik={formik}
              kaufpreisPfad="finPurpose.purchasePrice"
              proAnsicht={proAnsicht}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.furnitureCosts"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.FURNITURE_COST" />}
              serverData={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
              thirdPartyData={thirdParty?.otherCosts?.furnitureCosts}>
              <Box position="relative">
                <ZahlFeldSM
                  name="finPurpose.otherCosts.furnitureCosts"
                  value={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
                  onValueChange={(zahl) =>
                    formik.setFieldValue('finPurpose.otherCosts.furnitureCosts', zahl)
                  }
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
                <ZahlFeldSM
                  name="notaryFee_percentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                      : ''
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('notaryFee_euro', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="notaryFee_euro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
                      ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                      : getPrice('notaryFee_euro', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('notaryFee_percentage', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="finPurpose.otherCosts.otherCosts.amount"
                  value={formik.values?.finPurpose?.otherCosts?.otherCosts?.amount}
                  onValueChange={(zahl) =>
                    formik.setFieldValue('finPurpose.otherCosts.otherCosts.amount', zahl)
                  }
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
                <ZahlFeldSM
                  name="brokerageFee_percentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                      : ''
                  }
                  onBlur={() => financialNeedsCalculation(formik)}
                  onValueChange={(zahl) => {
                    formik.setFieldValue('brokerageFee_EURO', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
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
                <ZahlFeldSM
                  name="brokerageFee_EURO"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                      ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                      : getPrice('brokerageFee_EURO', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('brokerageFee_percentage', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'EURO');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
              {euroDe(calculationResults.financialNeeds)}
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
                <ZahlFeldSM
                  name="finPurpose.otherCosts.settledCosts"
                  value={formik.values?.finPurpose?.otherCosts?.settledCosts}
                  onValueChange={(zahl) =>
                    formik.setFieldValue('finPurpose.otherCosts.settledCosts', zahl)
                  }
                  onBlur={() => financialNeedsCalculation(formik)}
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
