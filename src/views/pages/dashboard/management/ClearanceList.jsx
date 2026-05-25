import ErrorBoundary from '@/services/ErrorBoundary';
import React from 'react';
import ManagementClearanceList from '../../profile/partnerDetails/ManagementClearanceList';
import { Card } from '@mui/material';

const ClearanceList = () => {
  return (
    <ErrorBoundary>
      <ManagementClearanceList />
    </ErrorBoundary>
  );
};

export default ClearanceList;
