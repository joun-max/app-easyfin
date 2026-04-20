import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import {
  FormControl,
  FormControlLabel,
  FormGroup,
  Stack,
  TextField,
  Typography,
  Checkbox,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Select,
  MenuItem
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
const CustomerFilters = ({ setFilters, close, filters, setFilterSideBar }) => {
  const filter = {
    type: '',
    city: '',
    zipCode: ''
  };

  const formik = useFormik({
    initialValues: { ...filter },
    onSubmit: (values) => {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== '' && value.length !== 0) // Exclude empty values
      );
      setFilters(filteredValues);
      window.localStorage.setItem('customerListFilters', JSON.stringify(filteredValues));
      close();
    }
  });

  useEffect(() => {
    // if (defaultAdvisor) setFilters((prev) => ({ ...prev, advisor: formik.advisor }));

    if (Object.values(filters)) {
      formik.setFieldValue('city', filters.city || '');
      formik.setFieldValue('type', filters.type || '');
      formik.setFieldValue('zipCode', filters.zipCode || '');
    }
  }, []);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('customerListFilters');
      setFilters({});
      formik.resetForm();
      setFilterSideBar(false);
    }
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <FormControl fullWidth size="small" sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            <Translations text="CUSTOMERS.CUSTOMER_TYPE" />
          </Typography>
          <Select
            size="small"
            name="type"
            value={formik.values.type}
            onChange={formik.handleChange}>
            <MenuItem value="GENERAL">
              <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
            </MenuItem>
            <MenuItem value="BUSINESS">
              <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
            </MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            <Translations text="COMMON.ADDRESS.CITY" />
          </Typography>
          <TextField
            name="city"
            size="small"
            value={formik.values.city}
            onChange={formik.handleChange}
          />
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            <Translations text="COMMON.ADDRESS.ZIP" />
          </Typography>
          <TextField
            name="zipCode"
            size="small"
            value={formik.values.zipCode}
            onChange={formik.handleChange}
          />
        </FormControl>

        <Stack direction="row" justifyContent="space-between" textAlign="right" mt={8}>
          <Button variant="contained" type="submit">
            <Translations text="COMMON.SUBMIT" />
          </Button>
          <Button variant="outlined" onClick={() => clearFilter()}>
            Alle löschen
          </Button>
        </Stack>
      </form>
    </>
  );
};

export default CustomerFilters;
