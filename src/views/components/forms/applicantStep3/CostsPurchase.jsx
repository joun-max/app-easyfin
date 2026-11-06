import React from 'react';
import {
  Box,
  Divider,
  Grid,
  Stack,
  Typography,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel,
  Tooltip
} from '@mui/material';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import { ModernizationCaptureEnum, ModernizationCostRecordEnum } from '@/utils/LoanAppEnums';
import { Icon } from '@iconify/react';
import RateList from '../../RateList';
import { euroDe } from '@/utils/zahlFormat';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import FieldWithTooltip from '../../FieldWithTooltip';
import FamilienverkaufBlock from './FamilienverkaufBlock';

function CostsPurchase({ formik, proAnsicht }) {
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
      formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', value);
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
            {euroDe(calculationResults.cTotal)}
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
                <ZahlFeldSM
                  name="finPurpose.purchasePrice"
                  value={formik.values?.finPurpose?.purchasePrice}
                  onValueChange={(zahl) => formik.setFieldValue('finPurpose.purchasePrice', zahl)}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="real_estate_tax_percentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                      : ''
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('real_estate_tax_euro', undefined);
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
                <ZahlFeldSM
                  name="real_estate_tax_euro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit ===
                    'EURO'
                      ? formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
                      : getPrice('realEstateTransferTax_worthEuro', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('real_estate_tax_percentage', undefined);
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
          {/* Familienverkauf & Kaufpreis-Besonderheiten — schreiben in dieselben
              Felder wie die Handeingabe darüber (Grunderwerbsteuer, Kaufpreis,
              bereits beglichene Kosten). */}
          <Grid item xs={12}>
            <FamilienverkaufBlock
              formik={formik}
              kaufpreisPfad="finPurpose.purchasePrice"
              proAnsicht={proAnsicht}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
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
                <ZahlFeldSM
                  name="notary_percentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                      : ''
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('notary_euro', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="notary_euro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
                      ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
                      : getPrice('notaryFee_euro', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('notary_percentage', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'EURO');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="brokrage_percentage"
                  einheit="%"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'PROZENT'
                      ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                      : ''
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('brokrage_euro', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'PROZENT');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                <ZahlFeldSM
                  name="brokrage_euro"
                  value={
                    formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
                      ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
                      : getPrice('brokerageFee_EURO', formik)
                  }
                  onValueChange={(zahl) => {
                    formik.setFieldValue('brokrage_percentage', undefined);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.worth', zahl);
                    formik.setFieldValue('finPurpose.incidentalCosts.brokerageFee.unit', 'EURO');
                  }}
                  onBlur={() => financialNeedsCalculation(formik)}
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
                    <ZahlFeldSM
                      name="finPurpose.modernizationCostsCapture.modernizationCostsIncludingOwnServices"
                      value={
                        formik.values?.finPurpose?.modernizationCostsCapture
                          ?.modernizationCostsIncludingOwnServices
                      }
                      onValueChange={(zahl) =>
                        formik.setFieldValue(
                          'finPurpose.modernizationCostsCapture.modernizationCostsIncludingOwnServices',
                          zahl
                        )
                      }
                      // Fehlte als einzige Kostenzeile (Martin 17.08.: „die 30.000
                      // modernisierungskosten werden nicht auf den Gesamtkapital-
                      // bedarf gerechnet") — ohne Recalc floss der Betrag erst ein,
                      // wenn irgendein anderes Feld verlassen wurde.
                      onBlur={() => financialNeedsCalculation(formik)}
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
                    <ZahlFeldSM
                      name="finPurpose.modernizationCostsCapture.renovationCosts"
                      value={formik.values?.finPurpose?.modernizationCostsCapture?.renovationCosts}
                      onValueChange={(zahl) =>
                        formik.setFieldValue(
                          'finPurpose.modernizationCostsCapture.renovationCosts',
                          zahl
                        )
                      }
                      onBlur={() => financialNeedsCalculation(formik)}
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
                    <ZahlFeldSM
                      name="finPurpose.modernizationCostsCapture.endEneryPlant"
                      einheit={
                        <>
                          kWh/m<sup>2</sup>a
                        </>
                      }
                      value={formik.values?.finPurpose?.modernizationCostsCapture?.endEneryPlant}
                      onValueChange={(zahl) =>
                        formik.setFieldValue(
                          'finPurpose.modernizationCostsCapture.endEneryPlant',
                          zahl
                        )
                      }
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
