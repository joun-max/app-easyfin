import { Box, Typography } from '@mui/material';
import React from 'react';

function OfferBox() {
  return (
    <Box className="offer_alert">
      <Box>
        <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M13 7h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 2 0v-2h2a3 3 0 0 0 3-3v-1a3 3 0 0 0-3-3m1 4a1 1 0 0 1-1 1h-2V9h2a1 1 0 0 1 1 1Zm-2-9a10 10 0 1 0 10 10A10 10 0 0 0 12 2m0 18a8 8 0 1 1 8-8a8 8 0 0 1-8 8"></path>
        </svg>
      </Box>
      <Box>
        <Typography as="p" variant="subtitle2" mb={1}>
          Sparkasse Vorderpfalz
        </Typography>
        <Typography as="p" variant="subtitle1">
          Forum (WD23KM) · 4,59% / 4,71%
        </Typography>
      </Box>
    </Box>
  );
}

export default OfferBox;
