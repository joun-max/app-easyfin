import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Box, Typography } from '@mui/material';
import Image from 'next/image';
import React from 'react';
import Translations from '@/layouts/components/Translations';

function index(props) {
  return (
    <>
      <CustomerLayout id={props.id}>
        <Box position="relative">
          <Typography variant="h2">
            <Translations text="COMMON.COMING_SOON" />
          </Typography>
        </Box>
      </CustomerLayout>
    </>
  );
}

export default index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
