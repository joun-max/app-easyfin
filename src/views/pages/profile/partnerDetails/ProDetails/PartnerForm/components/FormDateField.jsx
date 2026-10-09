import React from 'react';
import { TextField } from '@mui/material';
import { useField } from 'formik';

const FormDateField = ({ name, label, helperText, ...props }) => {
  const [field, meta] = useField(name);

  const hasError = meta.touched && Boolean(meta.error);

  return (
    <TextField
      {...field}
      {...props}
      type="date"
      fullWidth
      size="small"
      label={label}
      error={hasError}
      helperText={hasError ? meta.error : helperText}
      InputLabelProps={{
        shrink: true
      }}
    />
  );
};

export default FormDateField;
