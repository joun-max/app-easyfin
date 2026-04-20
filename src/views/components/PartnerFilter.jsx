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
const PartnerFilter = ({ setFilters, close, filters, setFilterSideBar }) => {
  const filter = {
    status: '',
    company: '',
    role: '',
    zipCode: ''
  };

  const formik = useFormik({
    initialValues: { ...filter },
    onSubmit: (values) => {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== '' && value.length !== 0) // Exclude empty values
      );
      setFilters(filteredValues);
      window.localStorage.setItem('partnerListFilters', JSON.stringify(filteredValues));
      close();
    }
  });

  useEffect(() => {
    // if (defaultAdvisor) setFilters((prev) => ({ ...prev, advisor: formik.advisor }));

    if (Object.values(filters)) {
      formik.setFieldValue('status', filters.status || '');
      formik.setFieldValue('company', filters.company || '');
      formik.setFieldValue('zipCode', filters.zipCode || '');
    }
  }, []);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('partnerListFilters');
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
            Status
          </Typography>
          <ToggleButtonGroup
            size="small"
            value={formik.values.status}
            exclusive
            onChange={(e) => formik.setFieldValue('status', e.target.value)}
            aria-label="text alignment">
            <ToggleButton
              value={'active'}
              aria-label="left aligned"
              sx={
                formik.values.status === 'active'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              Active
            </ToggleButton>
            <ToggleButton
              value={'non-active'}
              aria-label="left aligned"
              sx={
                formik.values.status === 'non-active'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              Non-Active
            </ToggleButton>
          </ToggleButtonGroup>
          {/* <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formik.values.status}
                  onChange={(e) => formik.setFieldValue('status', e.target.checked)}
                />
              }
              label="Status"
            />
          </FormGroup> */}
        </FormControl>
        <FormControl fullWidth size="small" sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            Compnay
          </Typography>
          <ToggleButtonGroup
            size="small"
            value={formik.values.company}
            exclusive
            onChange={(e) => formik.setFieldValue('company', e.target.value)}
            aria-label="text alignment">
            <ToggleButton
              value={'haveCompany'}
              aria-label="left aligned"
              sx={
                formik.values.company === 'haveCompany'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              <Translations text="COMMON.YES" /> <Translations text="HOUSEHOLD.COMPANY" />
            </ToggleButton>
            <ToggleButton
              value={'noCompany'}
              aria-label="left aligned"
              sx={
                formik.values.company === 'noCompany'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              <Translations text="COMMON.NO" /> <Translations text="HOUSEHOLD.COMPANY" />
            </ToggleButton>
          </ToggleButtonGroup>
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            Role
          </Typography>
          <Select
            size="small"
            name="role"
            value={formik.values.role}
            onChange={formik.handleChange}>
            <MenuItem value="MAKLER">Makler</MenuItem>
            <MenuItem value="MANAGEMENT">Management</MenuItem>
            <MenuItem value="TIPGIVER">Tippgeber</MenuItem>
          </Select>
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

export default PartnerFilter;
