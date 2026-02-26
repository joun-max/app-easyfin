import {
  Button,
  FormControl,
  InputAdornment,
  MenuItem,
  Stack,
  Typography,
  FormHelperText,
  CircularProgress
} from '@mui/material';
import React, { useState } from 'react';
import { countries } from '@/utils/hepler';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { AddProject } from '@/services/api/private/Customer';
import { toast } from 'react-toastify';

function AddNewProject({ id, setReload, close }) {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    '@type': '',
    additionalAddress: '',
    street: '',
    city: '',
    zipCode: '',
    country: '',
    plotSize: ''
  };

  const validation = Yup.object({
    '@type': Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    city: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    zipCode: Yup.number()
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      .typeError('darf nur Zahlen enthalten'),
    country: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: validation,
    onSubmit: (values) => {
      submitProject(values);
    }
  });

  const submitProject = async (values) => {
    setLoading(true);
    try {
      let res = await AddProject(id, values);
      if (res && res.success) {
        toast.success('Successfully added project');
        setLoading(false);
        setReload((prev) => !prev);
        close();
      } else {
        setLoading(false);

        toast.error('Failed to add project');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };
  return (
    <form onSubmit={formik.handleSubmit}>
      <Typography as="label">
        {' '}
        <Translations text="REAL_ESTATES.BASIC_INFO.FORM.PROPERTY_TYPE_LABEL" />
      </Typography>
      <FormControl
        fullWidth
        sx={{ marginBottom: '1rem' }}
        error={formik.touched?.['@type'] && Boolean(formik.errors?.['@type'])}>
        <CsSelect
          displayEmpty
          name="@type"
          value={formik.values?.['@type']}
          onChange={formik.handleChange}>
          <MenuItem value="DOPPELHAUSHAELFTE">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.SEMI_DETACHED_HOUSE" />
          </MenuItem>
          <MenuItem value="EIGENTUMSWOHNUNG">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.CONDOMINIUM" />
          </MenuItem>
          <MenuItem value="EINFAMILIENHAUS">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.DETACHED_HOUSE" />
          </MenuItem>
          <MenuItem value="IMMOBILIE_OHNE_TYP">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.PROPERTY_WITHOUT_TYPE" />
          </MenuItem>
          <MenuItem value="MEHRFAMILIENHAUS">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.APARTMENT_BUILDING" />
          </MenuItem>
          <MenuItem value="REIHENHAUS">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.TOWN_HOUSE" />
          </MenuItem>
          <MenuItem value="ZWEIFAMILIENHAUS">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.TWO_FAMILY_HOUSE" />
          </MenuItem>
          <MenuItem value="BAUGRUNDSTUECK">
            <Translations text="REAL_ESTATES.BASIC_INFO.PROPERTY_TYPE.BUILDING_GROUND" />
          </MenuItem>
        </CsSelect>
        {formik.touched?.['@type'] && (
          <FormHelperText error>{formik.errors?.['@type']}</FormHelperText>
        )}
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.ADDITIONAL_ADDRESS" />
        </Typography>
        <CsTextField
          name="additionalAddress"
          value={formik.values?.additionalAddress}
          onChange={formik.handleChange}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">
          {' '}
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.STREET" />
        </Typography>
        <CsTextField name="street" value={formik.values?.street} onChange={formik.handleChange} />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">
          {' '}
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.CITY" />
        </Typography>
        <CsTextField
          name="city"
          value={formik.values?.city}
          onChange={formik.handleChange}
          error={formik.touched.city && Boolean(formik.errors.city)}
          helperText={formik.touched.city && formik.errors.city}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">
          {' '}
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.ZIP_CODE" />
        </Typography>
        <CsTextField
          name="zipCode"
          value={formik.values?.zipCode}
          onChange={formik.handleChange}
          error={formik.touched.zipCode && Boolean(formik.errors.zipCode)}
          helperText={formik.touched.zipCode && formik.errors.zipCode}
        />
      </FormControl>

      <FormControl
        fullWidth
        sx={{ marginBottom: '1rem' }}
        error={formik.touched.country && Boolean(formik.errors.country)}>
        <Typography as="label">
          {' '}
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.COUNTRY" />
        </Typography>
        <CsSelect
          displayEmpty
          name="country"
          value={formik.values?.country}
          onChange={formik.handleChange}>
          {countries.map((country) => {
            return (
              <MenuItem value={country.code} key={country.code}>
                {country.label}
              </MenuItem>
            );
          })}
        </CsSelect>
        {formik.touched?.country && <FormHelperText error>{formik.errors?.country}</FormHelperText>}
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.PLOT_SIZE" />
        </Typography>
        <CsTextField
          name="plotSize"
          value={formik.values?.plotSize}
          onChange={formik.handleChange}
          InputProps={{
            endAdornment: (
              <InputAdornment position="start">
                m<sup>2</sup>
              </InputAdornment>
            )
          }}
        />
      </FormControl>
      <Stack direction="row" justifyContent="end" gap={4} alignItems="center" mt={6}>
        <Button variant="contained" type="submit" disabled={loading}>
          <Translations text="REAL_ESTATES.BASIC_INFO.FORM.SAVE" />{' '}
          {loading && <CircularProgress size={20} sx={{ marginLeft: '10px' }} />}
        </Button>
      </Stack>
    </form>
  );
}

export default AddNewProject;
