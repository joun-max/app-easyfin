import React from 'react';
import { TextField } from '@mui/material';
import { useField } from 'formik';

const FormTextField = ({ name, label, placeholder, helperText, ...props }) => {
  const [field, meta] = useField(name);

  const hasError = meta.touched && Boolean(meta.error);

  return (
    <TextField
      {...field}
      {...props}
      fullWidth
      size="small"
      label={label}
      placeholder={placeholder}
      error={hasError}
      helperText={hasError ? meta.error : helperText}
      InputLabelProps={{
        shrink: true
      }}
    />
  );
};

export default FormTextField;
