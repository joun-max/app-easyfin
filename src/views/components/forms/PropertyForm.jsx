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
  Typography
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function PropertyForm({ closeSideBar, mode, editIndex }) {
  const { applicantData, setApplicantData } = useAuth();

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

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(formik.values)}
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Street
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
            House no.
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
            Zipcode
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="immobilie.address.plz"
            value={formik.values.immobilie?.address?.plz}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.zipCode && formik.errors.zipCode}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Location
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="text"
            // className="w-100 c_input"
            name="immobilie.address.ort"
            value={formik.values.immobilie?.address?.ort}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.ort && formik.errors.ort}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Market value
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
            Total living space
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
            How is the property used
          </Typography>
          <FormControl>
            <RadioGroup
              row
              name="propertyUses"
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label">
              <FormControlLabel value="selfUsed" control={<Radio />} label="Self-used" />
              <FormControlLabel value="Rented" control={<Radio />} label="Rented" />
              <FormControlLabel value="Both" control={<Radio />} label="Both" />
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              Save
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default PropertyForm;
