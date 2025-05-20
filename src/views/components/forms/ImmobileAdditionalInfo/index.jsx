import ErrorBoundary from '@/services/ErrorBoundary';
import AdditionalInfoING from '@/views/pages/dashboard/partner/applicant/AdditionalInfoING';
import { Box } from '@mui/material';
import React from 'react';
import LoanValueInfo from './LoanValueInfo';
import EffectiveIncreasingCost from './EffectiveIncreasingCost';
import Modernization from './Modernization';
import DslBank from './DslBank';
import IngBank from './IngBank';
import Genopace from './Genopace';

const ImmobileAdditionalInfo = ({ submitForms, setSubmitForms }) => {
  return (
    <Box>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <LoanValueInfo submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <IngBank submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <EffectiveIncreasingCost submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <Modernization submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <Genopace submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
      <ErrorBoundary>
        <Box bgcolor={'#fff'} mb={3}>
          <DslBank submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </ErrorBoundary>
    </Box>
  );
};

export default ImmobileAdditionalInfo;
