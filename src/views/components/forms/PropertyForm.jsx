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
  Autocomplete
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { zipCity } from '@/data/zipCity';


function PropertyForm({ closeSideBar, mode, editIndex }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [cities, setCities] = React.useState([]);
  const [findCity, setFindCity] = React.useState(false);
  const initialState = {
    immobilie: {
      address: {
        street: '',
        houseNo: '',
        plz: '',
        ort: ''
      }
    },
    marketValue: ''
  };
  const Schema = yup.object({
    immobilie: yup.object({
      address: yup.object({
        street: yup.string().required('Field is required'),
        houseNo: yup.string().required('Field is required'),
        plz: yup.string().required('Field is required'),
        ort: yup.string().required('Field is required')
      })
    }),
    marketValue: yup.string().required('Field is required')
  });
  const formik = useFormik({
    initialValues:
      mode === 'edit'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien[editIndex]
        : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      console.log('property', editIndex);
      let property =
        applicantData.households?.[0]?.financialSituation?.existingImmobilienCapture
          ?.existingImmobilien;
      if (editIndex || editIndex === 0) {
        property[editIndex] = { ...property?.[editIndex], ...values };
        console.log(property);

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
                    .length > 0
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
    if (formik.values.immobilie?.address?.plz) {
      setCities(zipCity.filter((item) => item.PLZ === formik.values.immobilie?.address?.plz));
    }
  }, [findCity]);
  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="COMMON.ADDRESS.STREET" />
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="immobilie.address.street"
            value={formik.values.immobilie?.address?.street}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.street && formik.errors.street}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="COMMON.ADDRESS.HOUSE_NO" />
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="immobilie.address.houseNo"
            value={formik.values.immobilie?.address?.houseNo}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.no && formik.errors.no}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="COMMON.ADDRESS.ZIP" />
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="immobilie.address.plz"
            value={formik.values.immobilie?.address?.plz}
            onChange={(e) => (e.target.value.length <= 5 ? formik.handleChange(e) : () => {})}
                onBlur={() => setFindCity((prev) => !prev)}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.zipCode && formik.errors.zipCode}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="COMMON.ADDRESS.LOCATION" />
          </Typography>
          <Autocomplete
                freeSolo
                name="immobilie.address.ort"
                onChange={(event, newValue) => {
                  let city = newValue.Ortstteil
                    ? newValue.Ort + '(' + newValue.Ortstteil + ')'
                    : newValue.Ort;
                  formik.setFieldValue('immobilie.address.ort', city || '');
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
                renderInput={(params) => (
                  <TextField {...params} name="immobilie.address.ort" />
                )}
              />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.ort && formik.errors.ort}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="HOUSEHOLD.FORM_FIELDS.MARKET_VALUE" />
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="marketValue"
            value={formik.values.marketValue}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.marketValue && formik.errors.marketValue}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="HOUSEHOLD.FORM_FIELDS.TOTAL_LIVING_SPACE" />
          </Typography>
          <Box position="relative">
            <TextField
              fullWidth
              size="small"
              type="text"
              // className="w-100 c_input"
              name="livingSpace"
              value={formik.values.livingSpace}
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
        </Grid>
        <Grid item xs={12} sm={12}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="HOUSEHOLD.FORM_FIELDS.HOW_IS_THE_PROPERTY_USES" />
          </Typography>
          <FormControl>
            <RadioGroup
              row
              name="propertyUses"
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label">
              <FormControlLabel
                value="selfUsed"
                control={<Radio />}
                label={<Translations text="HOUSEHOLD.FORM_FIELDS.SELF_USED" />}
              />
              <FormControlLabel
                value="Rented"
                control={<Radio />}
                label={<Translations text="HOUSEHOLD.FORM_FIELDS.RENTED" />}
              />
              <FormControlLabel
                value="Both"
                control={<Radio />}
                label={<Translations text="HOUSEHOLD.FORM_FIELDS.BOTH" />}
              />
            </RadioGroup>
          </FormControl>
        </Grid>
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
