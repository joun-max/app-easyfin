import ErrorBoundary from '@/services/ErrorBoundary';
import AdditionalInfoING from '@/views/pages/dashboard/partner/applicant/AdditionalInfoING';
import { Box } from '@mui/material';
import React from 'react';
import LoanValueInfo from './LoanValueInfo';

const ImmobileAdditionalInfo = ({ submitForms, setSubmitForms }) => {
  return (
    <Box>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <LoanValueInfo submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
    </Box>
  );
};

export default ImmobileAdditionalInfo;
