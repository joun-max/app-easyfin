import React, { useState, useEffect, useMemo } from 'react';
import { Autocomplete, TextField, CircularProgress, Typography } from '@mui/material';
import debounce from 'lodash.debounce';
import { BdSearchCustomer } from '@/services/api/private/Intigrations';
import { useTranslation } from 'react-i18next';
import Translations from '@/layouts/components/Translations';

export default function CustomerAutoComplete({
  inputValue,
  setInputValue,
  handleSelect,
  customerSearchShow,
  selectedBDCustomer,
  isSubmitted,
  integrationId
}) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Debounced API call
  const fetchResults = useMemo(
    () =>
      debounce(async (value) => {
        if (value.length < 3) {
          setOptions([]);
          setLoading(false);
          return;
        }

        setLoading(true);
        try {
          let res = await BdSearchCustomer(integrationId, value);
          if (res && res.success) {
            if (res?.data?.data && Array.isArray(res?.data?.data)) {
              setOptions(res?.data?.data || []);
            } else {
              setOptions([]);
            }
          } else {
            setOptions([]);
            toast.error('Failed to search customer');
          }
        } catch (err) {
          console.error(err);
        }
        setLoading(false);
      }, 400),
    []
  );

  // Watch input changes
  useEffect(() => {
    fetchResults(inputValue);
  }, [inputValue]);

  return (
    <Autocomplete
      size="small"
      options={options}
      noOptionsText={t('NO_OPTIONS')}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      loading={loading}
      getOptionLabel={(option) => option?.Text?.split(' - ')?.reverse()?.[0] || ''}
      renderOption={(props, option) => (
        <li {...props}>
          <Typography variant="body2">
            {option.Text.split(' - ').reverse()[0]}{' '}
            <Typography as="sub" fontSize={'13px'}>
              ({option.Text.split(' - ').reverse()[1]})
            </Typography>
          </Typography>
        </li>
      )}
      onInputChange={(e, val) => setInputValue(val)}
      onChange={handleSelect}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={t('TYPE_ATLEAT_3_LEATER')}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            )
          }}
          error={isSubmitted && customerSearchShow && !Boolean(selectedBDCustomer)}
          helperText={
            isSubmitted &&
            customerSearchShow &&
            !Boolean(selectedBDCustomer) && <Translations text="ERRORS.FEILD_REQUIRED" />
          }
        />
      )}
    />
  );
}
