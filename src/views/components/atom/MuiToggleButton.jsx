import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import React from 'react';

function MuiToggleButton({ options = [], value, onChange, disabled = false }) {
  const handleChange = (event, newValue) => {
    if (newValue !== null) {
      onChange?.(newValue);
    }
  };

  return (
    <ToggleButtonGroup
      exclusive
      color="primary"
      value={value}
      onChange={handleChange}
      disabled={disabled}>
      {options.map((option) => (
        <ToggleButton
          color="primary"
          key={option.value}
          value={option.value}
          sx={{
            minWidth: '80px',
            minHeight: '32px',
            maxHeight: '32px',
            textTransform: 'initial',
            borderRadius:"5px",
            '&.Mui-selected': {
              backgroundColor: 'primary.main', // dark background
              color: '#fff',
            },

            '&.Mui-selected:hover': {
              backgroundColor: 'primary.light'
            }
          }}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export default MuiToggleButton;
