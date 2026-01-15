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
  return (
    <TextField
      {...props}
      name={name}
      value={formatDE(value)}
      onChange={(e) => {
        const rawValue = parseDE(e.target.value);
        if (!isNaN(Number(rawValue))) {
          setFieldValue(name, rawValue);
        }
      }}
      onBlur={(e) => {
        setFieldValue(name, value ? Number(value).toFixed(2) : '');
        onBlur?.(e);
      }}
      inputProps={{
        inputMode: 'decimal'
      }}
    />
  );
};

export default FormatedTextField;
