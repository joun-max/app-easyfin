import ErrorBoundary from '@/services/ErrorBoundary';
import BlankLayout from '@/@core/layouts/BlankLayout';
import Login from '@/views/pages/Login';
import React from 'react';

function Signin() {
  return (
    <ErrorBoundary>
      <Login />
    </ErrorBoundary>
  );
}

Signin.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;
Signin.guestGuard = true;
Signin.authGuard = false;

export default Signin;
