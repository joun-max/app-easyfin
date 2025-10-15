import { Box, Grid, Typography } from '@mui/material';
import React from 'react';

function BrandingSettings() {
  return (
    <Box as="section" >
      <Typography as="h6" mb={5} fontWeight={500}>
        Branding
      </Typography>
      <Box>
        <Grid container>
          <Grid item xs={12} sm={12} md={2}>
            <Typography variant="body1">Logo</Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={4}></Grid>
          <Grid item xs={12} sm={12} md={6}></Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default BrandingSettings;
