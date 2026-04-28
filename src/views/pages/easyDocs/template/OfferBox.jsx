import { FormatNumber } from '@/utils/Formator';
import { Box, Typography } from '@mui/material';
import Image from 'next/image';
import React from 'react';

function OfferBox({ activeOffer, offers }) {
  return (
    <Box className="offer_alert">
      {console.log('ACTIVEOFFER', activeOffer)}
      <Box>
        <Image
          src={activeOffer?.produktAnbieter?._links?.logo?.href}
          width={20}
          height={20}
          //   sx={{ width: '100%', height: 'auto' }}
          alt={`${activeOffer?.produktAnbieter?.produktAnbieterId}`}
        />
      </Box>
      <Box>
        <Typography as="p" variant="subtitle2" mb={1}>
          {activeOffer?.produktAnbieter?.name}
        </Typography>
        <Typography as="p" variant="subtitle1">
          {activeOffer?.pool?.label} ({activeOffer?.pool?.caseId}) ·{' '}
          {FormatNumber(activeOffer?.sollZins)} % / {FormatNumber(activeOffer?.effektivZins)} %%
        </Typography>
      </Box>
    </Box>
  );
}

export default OfferBox;
