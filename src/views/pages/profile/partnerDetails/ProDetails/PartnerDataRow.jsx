import React from 'react';
import { Box, Typography } from '@mui/material';

const PartnerDataRow = ({ label, value, muted = false, children }) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '228px 1fr',
        minHeight: 31,
        alignItems: 'center',
        borderBottom: '1px solid #e0e0e0'
      }}>
      <Typography
        sx={{
          fontSize: 16,
          color: '#666',
          lineHeight: 1.2
        }}>
        {label}
      </Typography>

      {children || (
        <Typography
          sx={{
            fontSize: 16,
            color: muted ? '#aaa' : '#222',
            lineHeight: 1.2
          }}>
          {value}
        </Typography>
      )}
    </Box>
  );
};

export default PartnerDataRow;
