import Translations from '@/layouts/components/Translations';
import BlauDirectIntigrations from '@/views/components/Intigrations/blau-direct';
import EuropaceIntigrations from '@/views/components/Intigrations/europace';
import FincompareIntigrations from '@/views/components/Intigrations/fincompare';
import ProcheckIntigrations from '@/views/components/Intigrations/procheck';
import TelesonIntigrations from '@/views/components/Intigrations/teleson';
import { Grid, Typography } from '@mui/material';
import React from 'react';

function Intigrations() {
  return (
    <Grid container spacing={5} flexWrap="wrap">
      <Grid item xs={12}>
        <Typography as="p" color="text.primary" fontSize={'1.125rem'}>
          EasyFin <Translations text="INTEGRATIONS"/>
        </Typography>
        <Typography as="p" color="text.secondary" fontSize={'1rem'} mt={7}>
          <Translations text="DESCRIPTION"/>
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <EuropaceIntigrations />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <BlauDirectIntigrations />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <FincompareIntigrations />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <TelesonIntigrations />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <ProcheckIntigrations/>
      </Grid>
    </Grid>
  );
}

export default Intigrations;
