import ErrorBoundary from '@/services/ErrorBoundary';
import Login from '@/views/pages/Login';
import React from 'react';

function Signin() {
  return (
    <ErrorBoundary>
      <Login />
    </ErrorBoundary>
  );
}

export default Signin;
