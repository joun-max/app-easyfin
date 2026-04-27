import { Box, Typography, Stack } from '@mui/material';
import React from 'react';
import OfferBox from './OfferBox';

function OutletHeader() {
  return (
    <Box>
      <Box className="header_main-flex">
        <Box className="header_info">
          <Box>
            <Stack direction="row" gap={2} alignItems={'center'}>
              <Typography as="p" variant="label3">
                Fallübersicht
              </Typography>
              <Typography as="p">
                <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m9 18l6-6l-6-6"></path>
                </svg>
              </Typography>
              <Typography as="p" variant="label3">
                Omid Mirani
              </Typography>
            </Stack>
          </Box>
          <Box>
            <OfferBox />
          </Box>
          <Box></Box>
        </Box>
        <Box className="header_actions"></Box>
      </Box>
    </Box>
  );
}

export default OutletHeader;
