import React from 'react';
import Page from '@/views/pages/activity/Page';
import { Paper, Stack, Typography } from '@mui/material';
import ErrorBoundary from '@/services/ErrorBoundary';
import { AclSubjectEnum } from '@/configs/acl';

const Activity = () => {
  return (
    <>
      <Stack direction="row" alignItems="center" mb={5}>
        <Typography as="p" variant="h5">
          Activities
        </Typography>
      </Stack>
      <ErrorBoundary>
        <Paper sx={{ padding: '1.5rem' }}>
          <Page refresh={true} />
        </Paper>
      </ErrorBoundary>
    </>
  );
};

Activity.acl = { action: 'manage', subject: AclSubjectEnum.ACTIVITY };

export default Activity;
