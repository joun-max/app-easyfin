import React from 'react';
import { FormControl, Grid, MenuItem, InputAdornment } from '@mui/material';
import { CsFormLabel, CsSelect, CsTextField } from '../../../@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function FinanceTypeForm({ value, foundProperty, landOwned, formik }) {
  return (
    <>
      <Grid container spacing={4} mt={2}>
        {(value === 'KAUF_NEUBAU_VOM_BAUTRAEGER' || value === 'KAUF') && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.PURCHASE_PRICE" />
              </CsFormLabel>
              <CsTextField
                type="text"
                name="purchasePrice"
                value={formik.values.purchasePrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.purchasePrice && Boolean(formik.errors.purchasePrice)}
                helperText={formik.touched.purchasePrice && formik.errors.purchasePrice}
              />
            </FormControl>
          </Grid>
        )}
        {value === 'KAPITALBESCHAFFUNG' && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.CAPITAL_RAISING_AMOUNT" />
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="capitalRaisingPrice"
                value={formik.values.capitalRaisingPrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.capitalRaisingPrice && Boolean(formik.errors.capitalRaisingPrice)
                }
                helperText={formik.touched.capitalRaisingPrice && formik.errors.capitalRaisingPrice}
              />
            </FormControl>
          </Grid>
        )}
        {value === 'MODERNISIERUNG_UMBAU_ANBAU' && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                {' '}
                <Translations text="APPLICANT_FORM.MODERNIZATION_COST" />
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="modernizationCost"
                value={formik.values.modernizationCost}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.modernizationCost && Boolean(formik.errors.modernizationCost)}
                helperText={formik.touched.modernizationCost && formik.errors.modernizationCost}
              />
            </FormControl>
          </Grid>
        )}
        {value === 'NEUBAU' && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                {' '}
                <Translations text="APPLICANT_FORM.CONSTRUCTION_COST" />
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="constructionCost"
                value={formik.values.constructionCost}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.constructionCost && Boolean(formik.errors.constructionCost)}
                helperText={formik.touched.constructionCost && formik.errors.constructionCost}
              />
            </FormControl>
          </Grid>
        )}
        {value === 'ANSCHLUSSFINANZIERUNG' && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.REFINANCE_AMOUNT_NEEDS" />
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="refinanceAmount"
                value={formik.values.refinanceAmount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.refinanceAmount && Boolean(formik.errors.refinanceAmount)}
                helperText={formik.touched.refinanceAmount && formik.errors.refinanceAmount}
              />
            </FormControl>
          </Grid>
        )}
        {value && value !== 'KAPITALBESCHAFFUNG' && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.MAXDOWN_PAYMENT" />
              </CsFormLabel>
              <CsTextField
                type="text"
                name="maxDownPayment"
                value={formik.values.maxDownPayment}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.maxDownPayment && Boolean(formik.errors.maxDownPayment)}
                helperText={formik.touched.maxDownPayment && formik.errors.maxDownPayment}
              />
            </FormControl>
          </Grid>
        )}
        {(value === 'KAPITALBESCHAFFUNG' ||
          value === 'MODERNISIERUNG_UMBAU_ANBAU' ||
          value === 'ANSCHLUSSFINANZIERUNG') && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Current property value</CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="currentPropertyValue"
                value={formik.values.currentPropertyValue}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.currentPropertyValue && Boolean(formik.errors.currentPropertyValue)
                }
                helperText={
                  formik.touched.currentPropertyValue && formik.errors.currentPropertyValue
                }
              />
            </FormControl>
          </Grid>
        )}
        {(value === 'KAUF_NEUBAU_VOM_BAUTRAEGER' || value === 'KAUF') && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Found property</CsFormLabel>
              <CsSelect
                defaultValue={'No'}
                name="foundProperty"
                value={formik.values.foundProperty}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.foundProperty && Boolean(formik.errors.foundProperty)}
                helperText={formik.touched.foundProperty && formik.errors.foundProperty}>
                <MenuItem value="Yes">
                  <Translations text="COMMON.YES" />
                </MenuItem>
                <MenuItem value="No">
                  <Translations text="COMMON.NO" />
                </MenuItem>
              </CsSelect>
            </FormControl>
          </Grid>
        )}
        {(value === 'KAUF_NEUBAU_VOM_BAUTRAEGER' || value === 'KAUF') &&
          foundProperty === 'Yes' && (
            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel>Property type</CsFormLabel>
                <CsSelect
                  defaultValue={'No'}
                  name="propertyType"
                  value={formik.values.propertyType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.propertyType && Boolean(formik.errors.propertyType)}
                  helperText={formik.touched.propertyType && formik.errors.propertyType}>
                  <MenuItem value="DOPPELHAUSHAELFTE">Semi-detached house</MenuItem>
                  <MenuItem value="EIGENTUMSWOHNUNG">condominium</MenuItem>
                  <MenuItem value="EINFAMILIENHAUS">detached house</MenuItem>
                  <MenuItem value="IMMOBILIE_OHNE_TYP">Property Without Type</MenuItem>
                  <MenuItem value="MEHRFAMILIENHAUS">Apartment building</MenuItem>
                  <MenuItem value="REIHENHAUS">Town house</MenuItem>
                  <MenuItem value="ZWEIFAMILIENHAUS">Two-family house</MenuItem>
                  <MenuItem value="BAUGRUNDSTUECK">Building ground</MenuItem>
                </CsSelect>
              </FormControl>
            </Grid>
          )}

        {value && (
          <>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel className="required">
                  <Translations text="APPLICANT_FORM.ZIP" />
                </CsFormLabel>
                <CsTextField
                  type="number"
                  name="zip"
                  value={formik.values.zip}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.zip && Boolean(formik.errors.zip)}
                  helperText={formik.touched.zip && formik.errors.zip}
                />
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel className="required">
                  <Translations text="APPLICANT_FORM.CITY" />
                </CsFormLabel>
                <CsTextField
                  type="text"
                  name="city"
                  value={formik.values.city}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.city && Boolean(formik.errors.city)}
                  helperText={formik.touched.city && formik.errors.city}
                />
              </FormControl>
            </Grid>
          </>
        )}

        {(value === 'KAUF_NEUBAU_VOM_BAUTRAEGER' || value === 'KAUF' || value === 'NEUBAU') && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.REAL_ESTATE_FEES" />
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
                name="reaseEstateAgentFee"
                value={formik.values.reaseEstateAgentFee}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.reaseEstateAgentFee && Boolean(formik.errors.reaseEstateAgentFee)
                }
                helperText={formik.touched.reaseEstateAgentFee && formik.errors.reaseEstateAgentFee}
              />
            </FormControl>
          </Grid>
        )}
      </Grid>
    </>
  );
}

export default FinanceTypeForm;
