import React from 'react';
import { Box, Divider, Grid, Stack, Typography, InputAdornment } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import { FormatNumber } from '@/utils/Formator';
import FieldWithTooltip from '../../FieldWithTooltip';

function CostsModernization({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice, importData } = useAuth();
  const thirdParty = importData?.financeRequirement?.finPurpose;
  const switchValueAction = (name, value) => {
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
              name="finPurpose.modernizationCosts.modernizationCostsIncludingOwnServices"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.MORDERNIZATION_COST" />}
              serverData={
                formik.values?.finPurpose?.modernizationCosts
                  ?.modernizationCostsIncludingOwnServices
              }
              thirdPartyData={
                thirdParty?.modernizationCosts?.modernizationCostsIncludingOwnServices
              }>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="finPurpose.modernizationCosts.modernizationCostsIncludingOwnServices"
                  value={
                    formik.values?.finPurpose?.modernizationCosts
                      ?.modernizationCostsIncludingOwnServices
                  }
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
              name="finPurpose.numberPartialPayments"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.NO_OF_PARTIAL_PAYEMNT" />}
              serverData={formik.values?.finPurpose?.numberPartialPayments}
              thirdPartyData={thirdParty?.numberPartialPayments}>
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
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.modernizationCosts.renovationCosts"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE.RENOVATION_COSTS" />}
              serverData={formik.values?.finPurpose?.modernizationCosts?.renovationCosts}
              thirdPartyData={thirdParty?.modernizationCosts?.renovationCosts}>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="finPurpose.modernizationCosts.renovationCosts"
                  value={formik.values?.finPurpose?.modernizationCosts?.renovationCosts}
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
                  type="text"
                  className="w_100 c_input border_0"
                  name="finPurpose.otherCosts.furnitureCosts"
                  value={formik.values?.finPurpose?.otherCosts?.furnitureCosts}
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
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.ENDENERGEI" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="endenergie"
              />
              <span className="input-props">
                kWh/m<sup>2</sup>a
              </span>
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
              {FormatNumber(calculationResults.financialNeeds)} €
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="finPurpose.otherCosts.furnitureCosts"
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

export default CostsModernization;
