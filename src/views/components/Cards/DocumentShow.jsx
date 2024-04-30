import { Icon } from '@iconify/react';
import { Stack, Box, Typography } from '@mui/material';
import React from 'react';
import Dcard from './Dcard';

function DocumentShow() {
  return (
    <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }} p={4} mt={6}>
      <Stack direction="row"  gap={8} alignSelf="start">
        <Box>
          <Icon icon="fa:file-pdf-o" width={65} />
        </Box>
        <Box>
          <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Icon icon="material-symbols-light:circle" style={{ color: '#28b625' }} width={25} />
            <Typography variant="h5">Beitragsrückstand -Zahlungserinnerung</Typography>
          </Box>
          <Typography
            sx={(theme) => ({
              background: theme.palette.primary.main,
              color: '#fff',
              borderRadius: '4px'
            })}
            mt={2}
            p={'2px'}>
            {' '}
            RS - 3317217200 - KS-Mitgliedschaft, Spezial Strafrechtsschutz
          </Typography>

          <Box mt={4} sx={{ display: 'flex', justifyContent: 'start' }}>
            <Dcard text="Dokument öffnen"></Dcard>
          </Box>
        </Box>
        <Box marginLeft="auto">
            <Typography as="p" >22.04.2024, 22:00 Uhr</Typography>
        </Box>
      </Stack>
    </Box>
  );
}

export default DocumentShow;
