import React from 'react';
import { Box, Typography } from '@mui/material';

const PartnerSection = ({ title, children, sx = {} }) => {
  return (
    <Box
      sx={{
        backgroundColor: '#fff',
        borderRadius: 1,
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
        p:3,
        mb: 3,
        ...sx
      }}>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 700,
          color: '#222',
          lineHeight: 1.2,
          mb: 1
        }}>
        {title}
      </Typography>

      {children}
    </Box>
  );
};

export default PartnerSection;
