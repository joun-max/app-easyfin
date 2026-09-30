import React from 'react';
import { Box, Typography } from '@mui/material';

const FormSection = ({ title, description, children }) => {
  return (
    <Box
      sx={{
        backgroundColor: '#fff',
        borderRadius: 1,
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
        p: 3,
        mb: 3
      }}>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 700,
          color: '#222',
          lineHeight: 1.2,
          mb:4
        }}>
        {title}
      </Typography>

      {description && (
        <Typography
          sx={{
            fontSize: 16,
            color: '#555',
            lineHeight: 1.1,
            mt: 0.2,
            mb: 1
          }}>
          {description}
        </Typography>
      )}

      {children}
    </Box>
  );
};

export default FormSection;
