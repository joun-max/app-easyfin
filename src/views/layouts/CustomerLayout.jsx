import React from 'react';
import { Box, Grid } from '@mui/material';
import CustomerMenu from '../components/CustomerMenu';
import CustomerNotes from '../pages/customers/CustomerNotes';

function CustomerLayout({ id, children }) {
  return (
    <Grid container spacing={4}>
      <Grid item xs={12} sm={3} Robosave>
        <CustomerMenu id={id} />
        <Box mt={4}>

        <CustomerNotes customerId={id} />
        </Box>
      </Grid>
      <Grid item xs={12} sm={9}>
        {children}
      </Grid>
    </Grid>
  );
}

export default CustomerLayout;
