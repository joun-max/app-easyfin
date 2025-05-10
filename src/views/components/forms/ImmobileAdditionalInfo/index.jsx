import ErrorBoundary from '@/services/ErrorBoundary';
import AdditionalInfoING from '@/views/pages/dashboard/partner/applicant/AdditionalInfoING';
import { Box } from '@mui/material';
import React from 'react';

const ImmobileAdditionalInfo = () => {
  return (
    <Box>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <AdditionalInfoING />
        </Box>
      </ErrorBoundary>
    </Box>
  );
};

export default ImmobileAdditionalInfo;
