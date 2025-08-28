import ErrorBoundary from '@/services/ErrorBoundary';
import React from 'react';
import ManagementClearanceList from '../../profile/partnerDetails/ManagementClearanceList';
import { Card } from '@mui/material';

const ClearanceList = () => {
  return (
    <Card>
      <ErrorBoundary>
        <ManagementClearanceList />
      </ErrorBoundary>
    </Card>
  );
};

export default ClearanceList;
