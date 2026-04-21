import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  TextField,
  CircularProgress,
  FormHelperText,
  Typography,
  Box
} from '@mui/material';
import { partnerAllActiveApi } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';

const PartnerListAutocomplete = ({ formik, name = 'advisoryid', label = 'Berater' }) => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const { user } = useAuth();

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const res = await partnerAllActiveApi();

      if (res?.success) {
        const activePartners = res.data?.partners?.filter((p) => p.active) || [];
        if (user?.role === UserRoleEnum.OWNER) {
          activePartners.unshift({ id: user?.roleId, name: user?.name, email: user?.email });
        }
        setPartners(activePartners);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Fehler beim Laden der Partner');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const selectedPartner = partners.find((p) => p.id === formik.values[name]) || null;

  return (
    <>
      <Typography sx={{ mb: 0.5 }}>{label}</Typography>

      <Autocomplete
        size="small"
        options={partners}
        loading={loading}
        inputValue={inputValue}
        onInputChange={(event, newInputValue) => {
          setInputValue(newInputValue);
        }}
        value={selectedPartner}
        onChange={(e, newValue) => {
          formik.setFieldValue(name, newValue?.id || '');
        }}
        getOptionLabel={(option) => option?.name || ''}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        // ✅ Better dropdown UI
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            <Box>
              <Typography variant="body2">{option.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {option.email}
              </Typography>
            </Box>
          </Box>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Wählen Sie"
            error={formik.touched[name] && Boolean(formik.errors[name])}
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {loading && <CircularProgress size={18} />}
                  {params.InputProps.endAdornment}
                </>
              )
            }}
          />
        )}
      />

      {formik.touched[name] && formik.errors[name] && (
        <FormHelperText error>{formik.errors[name]}</FormHelperText>
      )}
    </>
  );
};

export default PartnerListAutocomplete;
