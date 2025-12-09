import { Stack, Typography } from '@mui/material';
import React from 'react';
import CloseBtn from '../atom/CloseBtn';
import SectionTitle from '../atom/SectionTitle';

function ModalHeader({ title, close }) {
  return (
    <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'} gap={2} mb={5}>
      <SectionTitle title={title} />
      <CloseBtn close={close} />
    </Stack>
  );
}

export default ModalHeader;
