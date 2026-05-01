import React from 'react';
import { Box, Typography, LinearProgress, Chip, Stack } from '@mui/material';
import Translations from '@/layouts/components/Translations';
import { useSelector } from 'react-redux';

export default function BankCountDocument() {
  const bankReqiredCount = useSelector((state) => state.document.bankReqiredCount);
  const progress = (bankReqiredCount.confirmed / bankReqiredCount.total) * 100;

  return (
    <Box mt={2}>
      {/* Top Row */}
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography fontWeight={600} fontSize={'12px'}>
          {bankReqiredCount.total}
        </Typography>

        <Typography color="text.secondary" fontSize={'12px'}>
          <Translations text="EASY_DOCS.REQUESTED" />
        </Typography>

        <Chip
          label="INFO"
          size="small"
          sx={{
            height: 18,
            fontSize: 10,
            backgroundColor: '#E0F2FE',
            color: '#0369A1',
            fontWeight: 600
          }}
        />
      </Stack>

      {/* Progress Bar */}
      <Box mt={1}>
        <LinearProgress
          variant="determinate"
          value={progress || 0}
          sx={{
            height: 6,
            borderRadius: 5,
            backgroundColor: '#E5E7EB',
            '& .MuiLinearProgress-bar': {
              backgroundColor: '#0F766E',
              borderRadius: 5
            }
          }}
        />
      </Box>

      <Typography
        as="p"
        sx={{ mt: 0.5, display: 'block', fontSize: '10px', color: 'rgb(189, 189, 189)' }}>
        {bankReqiredCount.confirmed}/{bankReqiredCount.total} bestätigt
      </Typography>
    </Box>
  );
}
