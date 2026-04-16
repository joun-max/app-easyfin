import Translations from '@/layouts/components/Translations';
import { Stack, Typography } from '@mui/material';
import React from 'react';

function TipgiverDashboard() {
  return (
    <Stack direction={'column'} justifyContent={'center'} alignItems={'center'} minHeight={'75vh'}>
      <Typography variant="h2" as="h2">
        <Translations text="COMMON.COMING_SOON" />
      </Typography>
    </Stack>
  );
}

export default TipgiverDashboard;
