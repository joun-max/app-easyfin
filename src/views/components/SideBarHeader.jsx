import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import React from 'react';

function SideBarHeader({ title, close }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" marginBottom="1rem">
      <Box>
        <Typography as="h6" variant='h6'>
          <Translations text={title} />
        </Typography>
      </Box>
      <Box>
        <IconButton onClick={close}>
          <Icon icon="carbon:close" />
        </IconButton>
      </Box>
    </Stack>
  );
}

export default SideBarHeader;
