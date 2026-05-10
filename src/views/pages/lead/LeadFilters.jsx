import LocalServices from '@/services/LocalServices';
import React, { useState, useEffect, useMemo } from 'react';
import { useFormik } from 'formik';
import { widgetTypeRender } from '@/utils/hepler';
import { partnerAllActiveApi } from '@/services/api/private';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import {
  FormControl,
  Stack,
  TextField,
  Typography,
  Button,
  Select,
  MenuItem,
  Autocomplete,
  CircularProgress
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import { toast } from 'react-toastify';

const LeadFilters = ({
  close,
  setFilters,
  filters,
  customers,
  partners,
  setPartners,
  setFilterSideBar
}) => {
  const [loading, setLoading] = useState(false);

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

  const allOptions = useMemo(() => [userOption, ...(partners || [])], [partners]);

  const filter = {
    type: '',
    partner: []
  };

  const formik = useFormik({
    initialValues: { ...filter, advisor: [] },
    onSubmit: (values) => {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== '' && value.length !== 0) // Exclude empty values
      );
      setFilters(filteredValues);
      window.localStorage.setItem('LeadFilters', JSON.stringify(filteredValues));
      close();
    }
  });

  useEffect(() => {
    if (Object.values(filters)) {
      formik.setFieldValue('type', filters.type || '');
      formik.setFieldValue(
        'partner',
        Array.isArray(filters.partner) && filters.partner.length
          ? [...new Set([...filters.partner])] // Ensure default is always present
          : []
      );
    }
  }, []);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('LeadFilters');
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
            Lead type
          </Typography>

          <Select name="type" value={formik.values.type} onChange={formik.handleChange}>
            {['HAUSKAUF', 'NEUBAU', 'UMSCHULDUNG', 'BAUFISMART', 'PROJECT', 'EASYCREDIT'].map(
              (item) => {
                return <MenuItem value={item}>{widgetTypeRender(item)}</MenuItem>;
              }
            )}
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            Partner
          </Typography>
          <FormControl
            size="small"
            fullWidth
            position="relative"
            error={formik.touched.partner && Boolean(formik.errors.partner)}>
            <Autocomplete
              size="small"
              multiple
              disableCloseOnSelect
              options={allOptions}
              loading={loading}
              disabled={loading}
              getOptionLabel={(option) => option.name}
              value={formik.values.partner
                .map((id) => allOptions.find((opt) => opt.id === id))
                .filter(Boolean)}
              onChange={(_, newValue) => {
                const cleaned = newValue.filter((item) => item.id !== 'All');
                formik.setFieldValue(
                  'partner',
                  cleaned.map((item) => item.id)
                );
              }}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              clearOnEscape
              loadingText="Loading partners..."
              noOptionsText={loading ? 'Loading...' : 'No options'}
              renderOption={(props, option, { selected }) => {
                const { key, ...optionProps } = props;
                const SelectionIcon = selected ? CheckBoxIcon : CheckBoxOutlineBlankIcon;

                return (
                  <li key={key} {...optionProps}>
                    <SelectionIcon
                      fontSize="small"
                      color="primary"
                      style={{ marginRight: 8, padding: 9, boxSizing: 'content-box' }}
                    />
                    {option.name}
                  </li>
                );
              }}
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
export default LeadFilters;
