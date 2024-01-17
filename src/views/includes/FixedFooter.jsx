import Translations from '@/layouts/components/Translations';
import { Button, Stack } from '@mui/material';
import React from 'react';

function FixedFooter({ cancel, save }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      textAlign="right"
      sx={{
        position: 'sticky',
        width: '100%',
        bottom: 0,
        right: 0,
        padding: '10px',
        zIndex: '999',
        background: '#fff',
        marginTop: '2rem'
      }}>
      <Button variant="outlined" size="small" onClick={cancel} sx={{ marginRight: '1rem' }}>
        <Translations text="COMMON.BACK" />
      </Button>
      <Button variant="contained" size="small" onClick={save}>
        <Translations text="COMMON.SAVE" />
      </Button>
    </Stack>
  );
}

export default FixedFooter;
