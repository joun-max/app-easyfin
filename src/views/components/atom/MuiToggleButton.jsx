import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import React from 'react';

function MuiToggleButton({ options = [] }) {
  return (
    <ToggleButtonGroup exclusive color="primary" defaultValue={'1'}>
      {options.map((option) => (
        <ToggleButton
          key={option.value}
          value={option.value}
          sx={{ minWidth: '80px', minHeight: '40px', maxHeight: '40px', textTransform: 'initial' }}>
          <Typography>{option.label}</Typography>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export default MuiToggleButton;
