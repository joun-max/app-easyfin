import React from 'react';
import TextField, { TextFieldProps } from '@mui/material/TextField';

/* ---------- Helpers ---------- */
const formatDE = (value) => {
  if (value === '' || value === null || value === undefined) return '';
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value));
};

const parseDE = (value) => {
  if (!value) return '';
  return value.replace(/\./g, '').replace(',', '.');
};

/* ---------- Component ---------- */

const FormatedTextField = ({ name, value, setFieldValue, onBlur, ...props }) => {
  const [focused, setFocused] = React.useState(false);

  return (
    <TextField
      {...props}
      name={name}
      value={
        focused
          ? (value ?? '') // show raw while typing
          : formatDE(value) // show formatted on blur
      }
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const rawValue = parseDE(e.target.value);

        if (rawValue === '' || !isNaN(Number(rawValue))) {
          setFieldValue(name, rawValue);
        }
      }}
      onBlur={(e) => {
        setFocused(false);

        setFieldValue(name, value !== '' && value != null ? Number(value) : '');

        onBlur?.(e);
      }}
      inputProps={{ inputMode: 'decimal' }}
    />
  );
};

export default FormatedTextField;
