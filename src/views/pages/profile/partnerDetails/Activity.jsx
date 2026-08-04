import React from 'react';
import Page from '../../activity/Page';
import { Typography } from '@mui/material';
import Translations from '@/layouts/components/Translations';

function Activity({ id }) {
  return (
    <>
      <Typography as="h4" variant="h4" mb={5}>
        <Translations text="COMMON.ACTIVITY" />
      </Typography>
      <Page partnerId={id} />;
    </>
  );
}

export default Activity;
