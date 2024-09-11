import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  Grid,
  Stack,
  Typography,
  InputAdornment
} from '@mui/material';
import { CsTextFieldSM, CustomeToolTip } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import RateList from '../../RateList';
import { Icon } from '@iconify/react';
import { FormatNumber } from '@/utils/Formator';

function CostsNewBuilding({ formik }) {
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
            <Translations text="PLAN_OBJECT_DATA.FINANCE.COST" />: €
            {FormatNumber(calculationResults.cTotal)}
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.PROPERTY_PURCHASE_COST" />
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
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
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
                <Translations text="PLAN_OBJECT_DATA.FINANCE.ALREADY_PAID" />
              </Typography>
            </label>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.DEVELOPMENT_COST" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.propertyCosts.developmentCosts"
                value={formik.values?.finPurpose?.propertyCosts?.developmentCosts}
                onChange={formik.handleChange}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={{ display: { xs: 'none' } }} sm={3}>
            &nbsp;
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.MANUFACTURING_COST" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.productionCostsIncludingOwnServices"
                value={formik.values?.finPurpose?.productionCostsIncludingOwnServices}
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
                type="text"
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
                type="text"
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
          <Grid item xs={12} sm={3}>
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.OUTDOOR_FACILITIES" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="finPurpose.outdoorFacilities"
                value={formik.values?.finPurpose?.outdoorFacilities}
                onChange={formik.handleChange}
                onBlur={() => financialNeedsCalculation(formik)}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.NOTARY_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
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
          <Grid item xs={12} sm={3}>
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.ADDITIONAL_CONSTRUCTION_COST" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="finPurpose.incidentalConstructionCosts"
                value={formik.values?.finPurpose?.incidentalConstructionCosts}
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
              <Translations text="PLAN_OBJECT_DATA.FINANCE.BROKERAGE_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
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
          <Grid item xs={12} sm={3}>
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
              
              {FormatNumber(calculationResults.financialNeeds)}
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

export default CostsNewBuilding;
