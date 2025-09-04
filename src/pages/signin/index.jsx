import ErrorBoundary from '@/services/ErrorBoundary';
import BlankLayout from '@/@core/layouts/BlankLayout';
import Login from '@/views/pages/Login';
import React from 'react';
import LoginNew from '@/views/pages/LoginNew';
import { Box } from '@mui/material';

function Signin() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        bgcolor: '#f6f9fb'
      }}>
      <ErrorBoundary>
        {/* <Login /> */}
        <LoginNew />
      </ErrorBoundary>
    </Box>
  );
}

Signin.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;
Signin.guestGuard = true;
Signin.authGuard = false;

export default Signin;
