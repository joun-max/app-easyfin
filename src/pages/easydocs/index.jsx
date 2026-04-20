import { Box, Card, Radio, Stack, Typography } from '@mui/material';
import React from 'react';

function Easydocs() {
  return (
    <>
      <Typography as="h2" variant="h4">
        EasyDocs
      </Typography>

      <Typography as="h6" variant="h6" mt={5}>
        Select a service
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
        <Stack direction={'row'}>
          <Box component={Card}>
            <Box>
              <Radio />
            </Box>
            <Box>
              <Typography as="h5" variant="h5">
                EasyBaufi
              </Typography>
            </Box>
          </Box>
          <Box component={Card}>
            <Box>
              <Radio />
            </Box>
            <Box>
              <Typography as="h5" variant="h5">
                EasyKredit
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default Easydocs;
