import {
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  MenuItem,
  Stack,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { countries } from '@/utils/hepler';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import { AddAddress, EditAddress } from '@/services/api/private/Customer';
import { toast } from 'react-toastify';

function AddNewAddress({ id, close, editAddress }) {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    type: '',
    address1: '',
    street: '',
    city: '',
    zipCode: '',
    country: '',
    isMain: false
  };

  useEffect(() => {
    if (editAddress) {
      formik.setFieldValue('type', editAddress.type);
      formik.setFieldValue('address1', editAddress.address1);
      formik.setFieldValue('street', editAddress.street);
      formik.setFieldValue('city', editAddress.city);
      formik.setFieldValue('zipCode', editAddress.zipCode);
      formik.setFieldValue('country', editAddress.country);
    }
  }, [editAddress]);

  const validation = Yup.object({
    type: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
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
      if (editAddress) {
        submitEditAddress(values);
      } else {
        submitAddres(values);
      }
    }
  });

  const submitAddres = async (values) => {
    setLoading(true);
    try {
      let res = await AddAddress(id, values);
      if (res && res.success) {
        toast.success('Successfully added address');
        setLoading(false);

        close();
      } else {
        setLoading(false);

        toast.error('Failed to add address');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };

  const submitEditAddress = async (values) => {
    setLoading(true);

    try {
      let res = await EditAddress(id, editAddress._id, values);
      if (res && res.success) {
        setLoading(false);

        toast.success('Successfully added address');
        close();
      } else {
        setLoading(false);

        toast.error('Failed to add address');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log('editADDRESS', editAddress)}
      <Typography as="label">Art</Typography>
      <FormControl
        fullWidth
        sx={{ marginBottom: '1rem' }}
        error={formik.touched.type && Boolean(formik.errors.type)}>
        <CsSelect
          name="type"
          displayEmpty
          value={formik.values.type}
          onChange={formik.handleChange}>
          <MenuItem value="FERIENHAUS">Ferienhaus</MenuItem>
          <MenuItem value="ZWEITWOHNSITZ">Zweitwohnsitz</MenuItem>
          <MenuItem value="ARBEITGEBER">Arbeitgeber</MenuItem>
          <MenuItem value="FIRMA">Firma</MenuItem>
          <MenuItem value="PRAXISKANZLEI">PraxisKanzlei</MenuItem>
          <MenuItem value="KANZLEI">Kanzlei</MenuItem>
          <MenuItem value="BÜRO">Büro</MenuItem>
          <MenuItem value="LAGER">Lager</MenuItem>
          <MenuItem value="NIEDERLASSUNG">Niederlassung</MenuItem>
          <MenuItem value="GARAGE">Garage</MenuItem>
          <MenuItem value="FILIALE">Filiale</MenuItem>
          <MenuItem value="SONSTIGES">Sonstiges</MenuItem>
        </CsSelect>
        {formik.touched.type && <FormHelperText error>{formik.errors.type}</FormHelperText>}
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">Adresszusatz</Typography>
        <CsTextField
          name="address1"
          onChange={formik.handleChange}
          value={formik.values.address1}
          error={formik.touched.address1 && Boolean(formik.errors.address1)}
          helperText={formik.touched.address1 && formik.errors.address1}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">Straße</Typography>
        <CsTextField
          name="street"
          onChange={formik.handleChange}
          value={formik.values.street}
          error={formik.touched.street && Boolean(formik.errors.street)}
          helperText={formik.touched.street && formik.errors.street}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">Ort</Typography>
        <CsTextField
          name="city"
          onChange={formik.handleChange}
          value={formik.values.city}
          error={formik.touched.city && Boolean(formik.errors.city)}
          helperText={formik.touched.city && formik.errors.city}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">PLZ</Typography>
        <CsTextField
          name="zipCode"
          onChange={formik.handleChange}
          value={formik.values.zipCode}
          error={formik.touched.zipCode && Boolean(formik.errors.zipCode)}
          helperText={formik.touched.zipCode && formik.errors.zipCode}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label">Land</Typography>
        <CsSelect
          displayEmpty
          name="country"
          value={formik.values.country}
          onChange={formik.handleChange}
          error={formik.touched.country && Boolean(formik.errors.country)}>
          {countries.map((country) => {
            return (
              <MenuItem value={country.code} key={country.code}>
                {country.label}
              </MenuItem>
            );
          })}
        </CsSelect>
        {formik.errors.type && <FormHelperText error>{formik.errors.country}</FormHelperText>}
      </FormControl>
      <Stack direction="row" justifyContent="end" gap={4} alignItems="center" mt={6}>
        <Button variant="contained" type="submit" disabled={loading}>
          Speichern{' '}
          {loading && <CircularProgress size={15} sx={{ color: '#fff', marginLeft: '8px' }} />}
        </Button>
      </Stack>
    </form>
  );
}

export default AddNewAddress;
