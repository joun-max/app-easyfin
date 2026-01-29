import React, { useState, useEffect, useMemo } from 'react';
import {
  FormControl,
  Grid,
  MenuItem,
  InputAdornment,
  Autocomplete,
  TextField,
  Box,
  Typography
} from '@mui/material';
import {
  CsFormLabel,
  CsSelect,
  CsTextField,
  CsAutocomplete
} from '../../../@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { FormHelperText } from '@mui/material';

function FinanceTypeForm({ value, foundProperty, landOwned, formik }) {
  // const memoizedZipCity = useMemo(() => zipCity, []);
  const [cities, setCities] = useState([]);
  const [findCity, setFindCity] = useState(false);

  const fetchZipCityData = async (plz, setState) => {
    const response = await fetch('/data/zipCity.json');
    const zipCityR = await response.json();

    const filtered = zipCityR.filter((item) => item.PLZ === plz);

    setState(filtered);
  };

  useEffect(() => {
    const plz = formik.values.zip;
    if (plz && plz.length > 2) fetchZipCityData(plz, setCities);
  }, [formik.values.zip]);

  return (
    <>
      <Grid container spacing={5} mt={2}>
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
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.CURRENT_PROPERTY_VALUE" />
              </CsFormLabel>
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
              <CsFormLabel>
                <Translations text="APPLICANT_FORM.PROPERTY_FOUND" />
              </CsFormLabel>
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
                <CsFormLabel>
                  <Translations text="APPLICANT_FORM.PROPERTY_TYPE" />
                </CsFormLabel>
                <CsSelect
                  defaultValue={'No'}
                  name="propertyType"
                  value={formik.values.propertyType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.propertyType && Boolean(formik.errors.propertyType)}
                  helperText={formik.touched.propertyType && formik.errors.propertyType}>
                  <MenuItem value="DOPPELHAUSHAELFTE">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.SEMI_DETACHED_HOUSE" />
                  </MenuItem>
                  <MenuItem value="EIGENTUMSWOHNUNG">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.CONDOMINIUM" />
                  </MenuItem>
                  <MenuItem value="EINFAMILIENHAUS">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.DETACHED_HOUSE" />
                  </MenuItem>

                  <MenuItem value="MEHRFAMILIENHAUS">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.APARTMENT_BUILDING" />
                  </MenuItem>
                  <MenuItem value="REIHENHAUS">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TOWN_HOUSE" />
                  </MenuItem>
                  <MenuItem value="ZWEIFAMILIENHAUS">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TWO_FAMILY_HOUSE" />
                  </MenuItem>
                  <MenuItem value="BAUGRUNDSTUECK">
                    <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.BUILDING_GROUND" />
                  </MenuItem>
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
                  type="text"
                  name="zip"
                  value={formik.values.zip}
                  onChange={(e) => {
                    formik.handleChange(e);
                    setFindCity(false);
                    formik.setFieldValue('city', '');
                  }}
                  onBlur={(e) => {
                    formik.handleBlur(e);
                    setFindCity((prev) => !prev);
                  }}
                  error={formik.touched.zip && Boolean(formik.errors.zip)}
                  helperText={formik.touched.zip && formik.errors.zip}
                />
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <CsFormLabel className="required">
                <Translations text="APPLICANT_FORM.CITY" />
              </CsFormLabel>
              <FormControl
                size="small"
                fullWidth
                error={formik.touched.city && Boolean(formik.errors.city)}>
                <Autocomplete
                  key={formik.values.zip}
                  freeSolo
                  name="city"
                  onChange={(event, newValue) => {
                    let city = newValue?.Ortstteil
                      ? newValue?.Ort + '(' + newValue?.Ortstteil + ')'
                      : newValue?.Ort;
                    formik.setFieldValue('city', city || '');
                  }}
                  onInputChange={(event, newInputValue) => {
                    formik.setFieldValue('city', newInputValue || '');
                  }}
                  size="small"
                  disablePortal
                  id="city"
                  options={cities}
                  getOptionLabel={(option) => option.Ort || ''}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Typography as="p">
                        {option.Ort}
                        {option.Ortstteil ? `(${option.Ortstteil})` : ''}
                      </Typography>
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="city"
                      error={formik.touched.city && Boolean(formik.errors.city)}
                    />
                  )}
                />
                <FormHelperText className="form_error_absolute">
                  {formik.touched.city && formik.errors.city}
                </FormHelperText>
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
