import React from 'react';
import { Box, Typography } from '@mui/material';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import Translations from '@/layouts/components/Translations';

const NoTrainingRecords = () => {
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        bgcolor: '#fff',
        borderRadius: 1,
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
        px: 2,
        py: 2,
        mb:5,
        boxSizing: 'border-box'
      }}>
      <SchoolOutlinedIcon
        sx={{
          fontSize: 30,
          color: '#222',
          mb: 0.5
        }}
      />

      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 500,
          color: '#666',
          lineHeight: 1.3
        }}>
        <Translations text="PARTNER.NO_WEITERBILDUNGSFENSTER" />
      </Typography>

      <Typography
        sx={{
          maxWidth: 540,
          fontSize: 14,
          fontWeight: 400,
          color: '#999',
          lineHeight: 1.2,
          mt: 0.25
        }}>
        <Translations text="PARTNER.WEITERBILDUNGSFENSTER_EMPTY_DESCRIPTION" />
      </Typography>
    </Box>
  );
};

export default NoTrainingRecords;
