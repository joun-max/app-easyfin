import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Box, Typography } from '@mui/material';
import Image from 'next/image';
import React from 'react';

function index(props) {
  return (
    <>
      <CustomerLayout id={props.id}>
        <Box position="relative">
          <Typography variant='h2' >Coming soon</Typography>
        </Box>
      </CustomerLayout>
    </>
  );
}

export default index;

export async function getServerSideProps(context) {
    return { props: { id: context.query.id } };
  }
