import React from 'react';
import { MenuItem, TextField } from '@mui/material';
import { useField } from 'formik';

const FormSelect = ({ name, label, options = [], helperText, ...props }) => {
  const [field, meta] = useField(name);

  const hasError = meta.touched && Boolean(meta.error);

  return (
    <TextField
      {...field}
      {...props}
      select
      fullWidth
      size="small"
      label={label}
      error={hasError}
      helperText={hasError ? meta.error : helperText}
      InputLabelProps={{
        shrink: true
      }}>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default FormSelect;
