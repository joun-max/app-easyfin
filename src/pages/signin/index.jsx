import BlankLayout from '@/@core/layouts/BlankLayout';
import Login from '@/views/pages/Login';
import React from 'react';

function Signin() {
  return (
    <>
      <Login />
    </>
  );
}

Signin.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;
Signin.guestGuard = true;

export default Signin;
