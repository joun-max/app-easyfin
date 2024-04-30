import React from 'react'
import { Grid } from '@mui/material';
import CustomerMenu from '../components/CustomerMenu';

function CustomerLayout({id,children}) {
  return (
    <Grid container spacing={4} >
      <Grid item xs={12} sm={3}Robosave>
        <CustomerMenu id={id}/>
      </Grid>
      <Grid item xs={12} sm={9}>
        {children}
      </Grid>
    </Grid>
  )
}

export default CustomerLayout