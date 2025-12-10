import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { Box, Button, Stack, Typography } from '@mui/material';
import React from 'react';
import List from './List';
import { ToastContainer } from 'react-toastify';

const NewLeads = () => {
  return (
    <>
      <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.LEADS" />
          </Typography>
        </Box>

        <Box ml="auto">
          {/* <Button variant="contained" sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button> */}
        </Box>
      </Stack>

      <List />

      <ToastContainer position="bottom-left" />
    </>
  );
};

export default NewLeads;
