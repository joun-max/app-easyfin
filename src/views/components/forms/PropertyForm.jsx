import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  Autocomplete,
  FormHelperText
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';

import { TypeOfUseEnum } from '@/utils/LoanAppEnums ';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { mergeArraysWithDiffrences, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '../FieldWithTooltip';

function PropertyForm({ closeSideBar, mode, editIndex }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const importImobile = importData?.households?.[
    '0'
  ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien.find(
    (item) => item?._id === editIndex
  );
  const [cities, setCities] = React.useState([]);
  const [findCity, setFindCity] = React.useState(false);

  const fetchZipCityData = async (plz, setState) => {
    const response = await fetch('/data/zipCity.json');
    const zipCityR = await response.json();

    const filtered = zipCityR.filter((item) => item.PLZ === plz);

    setState(filtered);
  };



  const initialState = {
    immobilie: {
      address: {
        street: '',
        plz: ''
      },
      immobilie: {
        typ: {
          building: {
            use: {
              reside: {
                totalArea: '',
                typeOfUse: {
                  '@type': ''
                }
              }
            }
          }
        }
      }
    },
    marketValue: ''
  };
  const digitsOnly = (value) => /^\d+$/.test(value);
  const Schema = yup.object({
    immobilie: yup.object({
      address: yup.object({
        street: yup.string().required('Field is required'),
        houseNo: yup.string().required('Field is required'),
        plz: yup
          .string()
          .test('Digits only', 'The field should have digits only', digitsOnly)
          .min(5, ' must be at least 5 characters')
          .max(5, ' must be at least 5 characters')
          .required('Field is required'),
        ort: yup.string().required('Field is required')
      })
    }),
    marketValue: yup.string().required('Field is required')
  });
  const formik = useFormik({
    initialValues:
      mode === 'edit'
        ? (mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          ).find((item) => item._id === editIndex) ??
          applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien[editIndex])
        : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      if (mode !== 'add') {
        let property =
          applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien;
        let index = property.findIndex((item) => item._id === editIndex);
        console.log('index', index);
        if (index >= 0) {
          property[index] = { ...property?.[index], ...values };

          setApplicantData((prevData) => ({
            ...prevData,
            households: prevData.households.map((household) => ({
              ...household,
              financialSituation: {
                ...household.financialSituation,
                existingImmobilienCapture: {
                  '@type': 'VORHANDENE_BESTEHENDE_IMMOBILIEN',
                  existingImmobilien: property
                }
              }
            }))
          }));
        } else {
          property[editIndex] = { ...property?.[editIndex], ...values };

          setApplicantData((prevData) => ({
            ...prevData,
            households: prevData.households.map((household) => ({
              ...household,
              financialSituation: {
                ...household.financialSituation,
                existingImmobilienCapture: {
                  '@type': 'VORHANDENE_BESTEHENDE_IMMOBILIEN',
                  existingImmobilien: property
                }
              }
            }))
          }));
        }
      } else {
        setApplicantData((prevData) => ({
          ...prevData,
          households: prevData.households.map((household) => ({
            ...household,
            financialSituation: {
              ...household.financialSituation,
              existingImmobilienCapture: {
                '@type': 'VORHANDENE_BESTEHENDE_IMMOBILIEN',
                existingImmobilien:
                  household?.financialSituation?.existingImmobilienCapture?.existingImmobilien
                    ?.length > 0
                    ? [
                        ...household.financialSituation.existingImmobilienCapture
                          .existingImmobilien,
                        values
                      ]
                    : [values]
              }
            }
          }))
        }));
      }

      closeSideBar(false);
    }
  });
  React.useEffect(() => {
    const plz = formik.values.immobilie?.address?.plz;
    if (plz && plz.length>2) fetchZipCityData(plz, setCities);
  }, [formik.values.immobilie?.address?.plz]);
  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  const switchHandler = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {/* {console.log(
        'mode',
        mergeImmobileWithDifferences(
          applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien,
          importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien
        ).find((item) => item._id === editIndex) ??
          applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien[editIndex]
      )} */}
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.address.street"
            label={<Translations text="COMMON.ADDRESS.STREET" />}
            serverData={formik.values.immobilie?.address?.street}
            thirdPartyData={importImobile?.immobilie?.address?.street}>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="immobilie.address.street"
              value={formik.values.immobilie?.address?.street}
              onChange={formik.handleChange}
              error={
                formik.touched.immobilie?.address?.street &&
                Boolean(formik.errors?.immobilie?.address?.street)
              }
              helperText={
                formik.touched?.immobilie?.address?.street &&
                formik.errors?.immobilie?.address.street
              }
            />
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.address.houseNo"
            label={<Translations text="COMMON.ADDRESS.HOUSE_NO" />}
            serverData={formik.values.immobilie?.address?.houseNo}
            thirdPartyData={importImobile?.immobilie?.address?.houseNo}>
            <TextField
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="immobilie.address.houseNo"
              value={formik.values.immobilie?.address?.houseNo}
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.no && formik.errors.no}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.address.plz"
            label={<Translations text="COMMON.ADDRESS.ZIP" />}
            serverData={formik.values.immobilie?.address?.plz}
            thirdPartyData={importImobile?.immobilie?.address?.plz}>
            <TextField
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="immobilie.address.plz"
              value={formik.values.immobilie?.address?.plz}
              onChange={(e) => {
                if (e.target.value.length <= 5) {
                  formik.handleChange(e);
                  // setFindCity(false);
                  formik.setFieldValue('immobilie.address.ort', '');
                } else {
                  return () => {};
                }
              }}
              onBlur={() => setFindCity((prev) => !prev)}
              error={
                formik.touched.immobilie?.address?.plz &&
                Boolean(formik.errors?.immobilie?.address?.plz)
              }
              helperText={
                formik.touched?.immobilie?.address?.plz && formik.errors?.immobilie?.address.plz
              }
            />
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.address.ort"
            label={<Translations text="COMMON.ADDRESS.LOCATION" />}
            serverData={formik.values.immobilie?.address?.ort}
            thirdPartyData={importImobile?.immobilie?.address?.ort}>
            <FormControl
              fullWidth
              error={
                formik.touched?.immobilie?.address?.ort &&
                Boolean(formik.errors?.immobilie?.address.ort)
              }>
              <Autocomplete
                key={formik.values.immobilie?.address?.plz}
                freeSolo
                name="immobilie.address.ort"
                onChange={(event, newValue) => {
                  if (newValue) {
                    let city = newValue?.Ortstteil
                      ? newValue?.Ort + '(' + newValue?.Ortstteil + ')'
                      : newValue?.Ort;
                    formik.setFieldValue('immobilie.address.ort', city || '');
                  } else {
                    formik.setFieldValue('immobilie.address.ort', '');
                  }
                }}
                inputValue={formik.values.immobilie?.address?.ort}
                onInputChange={(event, newInputValue) => {
                  formik.setFieldValue('immobilie.address.ort', newInputValue || '');
                }}
                size="small"
                disablePortal
                id="city-old"
                options={cities}
                getOptionLabel={(option) =>
                  option.Ortstteil ? option.Ort + '(' + option.Ortstteil + ')' : option.Ort || ''
                }
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    <Typography as="p">
                      {option.Ort}
                      {option.Ortstteil ? `(${option.Ortstteil})` : ''}
                    </Typography>
                  </Box>
                )}
                renderInput={(params) => <TextField {...params} name="immobilie.address.ort" />}
              />
              {formik.touched?.immobilie?.address?.ort && formik.errors?.immobilie?.address.ort && (
                <FormHelperText error>{formik.errors?.immobilie?.address.ort}</FormHelperText>
              )}
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="marketValue"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.MARKET_VALUE" />}
            serverData={formik.values.marketValue}
            thirdPartyData={importImobile?.marketValue}>
            <TextField
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="marketValue"
              value={formik.values.marketValue}
              onChange={formik.handleChange}
              error={formik.touched.marketValue && Boolean(formik.errors.marketValue)}
              helperText={formik.touched.marketValue && formik.errors.marketValue}
            />
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.typ.building.use.reside.totalArea"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.TOTAL_LIVING_SPACE" />}
            serverData={formik.values.immobilie?.typ?.building?.use?.reside?.totalArea}
            thirdPartyData={importImobile?.immobilie?.typ?.building?.use?.reside?.totalArea}>
            <Box position="relative">
              <TextField
                fullWidth
                size="small"
                type="text"
                // className="w-100 c_input"
                name="immobilie.typ.building.use.reside.totalArea"
                value={formik.values?.immobilie?.typ?.building?.use?.reside?.totalArea}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      m<sup>2</sup>
                    </InputAdornment>
                  )
                }}
              />
            </Box>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12}>
          <FieldWithTooltip
            isDifference={formik.values?.isDifferent ?? false}
            action={switchHandler}
            name="immobilie.typ.building.use.reside.typeOfUse['@type']"
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.HOW_IS_THE_PROPERTY_USES" />}
            serverData={formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']}
            thirdPartyData={
              importImobile?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
            }>
            <FormControl>
              <RadioGroup
                row
                name="immobilie.typ.building.use.reside.typeOfUse['@type']"
                value={formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']}
                onChange={formik.handleChange}
                aria-labelledby="demo-row-radio-buttons-group-label">
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.EIGENGENUTZT}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.SELF_USED" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.VERMIETET}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.RENTED" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.TEILVERMIETET}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.BOTH" />}
                />
              </RadioGroup>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        {[TypeOfUseEnum.VERMIETET, TypeOfUseEnum.TEILVERMIETET].includes(
          formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
        ) && (
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              isDifference={formik.values?.isDifferent ?? false}
              action={switchHandler}
              name="immobilie.typ.building.use.reside.typeOfUse.rentalIncomeNetColdMonthly"
              label={<Translations text="REAL_ESTATE.USE.RENTAL_INCOME" />}
              serverData={
                formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse
                  ?.rentalIncomeNetColdMonthly
              }
              thirdPartyData={
                importImobile?.immobilie?.typ?.building?.use?.reside?.typeOfUse
                  ?.rentalIncomeNetColdMonthly
              }>
              <Box position="relative">
                <TextField
                  size="small"
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.building.use.reside.typeOfUse.rentalIncomeNetColdMonthly"
                  value={
                    formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse
                      ?.rentalIncomeNetColdMonthly
                  }
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </FieldWithTooltip>
          </Grid>
        )}
        {[TypeOfUseEnum.TEILVERMIETET].includes(
          formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
        ) && (
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              isDifference={formik.values?.isDifferent ?? false}
              action={switchHandler}
              name="immobilie.typ.building.use.reside.typeOfUse.rentedSpace"
              label={<Translations text="REAL_ESTATE.USE.RENTED_LIVING_AVAILABLE" />}
              serverData={
                formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.rentedSpace
              }
              thirdPartyData={
                importImobile?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.rentedSpace
              }>
              <Box position="relative">
                <TextField
                  size="small"
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.building.use.reside.typeOfUse.rentedSpace"
                  value={
                    formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.rentedSpace
                  }
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>2</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
            </FieldWithTooltip>
          </Grid>
        )}
        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default PropertyForm;
