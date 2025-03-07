import ErrorBoundary from '@/services/ErrorBoundary';
import NewCustomer from '@/views/pages/customers/NewCustomer';
import React from 'react';

function index() {
  return (
    <>
      <ErrorBoundary>
        <NewCustomer />
      </ErrorBoundary>
    </>
  );
}

export default index;
