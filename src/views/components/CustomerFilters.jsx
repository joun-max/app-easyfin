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
  MenuItem,
  Autocomplete,
  CircularProgress
} from '@mui/material';
import React, { useState, useEffect, use, useMemo } from 'react';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import { partnerAllActiveApi } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
const CustomerFilters = ({
  setFilters,
  close,
  filters,
  setFilterSideBar,
  partners,
  setPartners
}) => {
  const [loading, setLoading] = useState(true);

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners || []);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPartners();
  }, []);

  const userOption = {
    id: LocalServices.getServices('user').roleId,
    name: `${LocalServices.getServices('user').name} ${LocalServices.getServices('user')?.roleData?.role === 'OWNER' && '(Owner)'}`
  };

  const allOptions = useMemo(
    () => [{ id: 'All', name: 'All' }, userOption, ...(partners || [])],
    [partners]
  );

  const filter = {
    type: '',
    city: '',
    zipCode: '',
    mediator: []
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

      formik.setFieldValue(
        'mediator',
        Array.isArray(filters.mediator) && filters.mediator.length
          ? [...new Set([...filters.mediator])] // Ensure default is always present
          : []
      );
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
        <FormControl fullWidth size="small" sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            <Translations text="CUSTOMERS.OVERVIEW.BROKER" />
          </Typography>
          <Autocomplete
            size="small"
            multiple
            options={allOptions}
            loading={loading}
            disabled={loading}
            getOptionLabel={(option) => option.name}
            value={formik.values.mediator
              .map((id) => allOptions.find((opt) => opt.id === id))
              .filter(Boolean)}
            onChange={(_, newValue) => {
              const hasAll = newValue.some((item) => item.id === 'All');

              if (hasAll) {
                formik.setFieldValue('mediator', ['All']);
              } else {
                const cleaned = newValue.filter((item) => item.id !== 'All');
                formik.setFieldValue(
                  'mediator',
                  cleaned.map((item) => item.id)
                );
              }
            }}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            clearOnEscape
            loadingText="Loading mediators..."
            noOptionsText={loading ? 'Loading...' : 'No options'}
            renderInput={(params) => (
              <TextField
                {...params}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress color="inherit" size={18} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  )
                }}
              />
            )}
          />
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
