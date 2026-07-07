import Translations from '@/layouts/components/Translations';
import BlauDirectIntigrations from '@/views/components/Intigrations/blau-direct';
import EuropaceIntigrations from '@/views/components/Intigrations/europace';
import FincompareIntigrations from '@/views/components/Intigrations/fincompare';
import ProcheckIntigrations from '@/views/components/Intigrations/procheck';
import ProHypIntigrations from '@/views/components/Intigrations/prohyp';
import TelesonIntigrations from '@/views/components/Intigrations/teleson';
import { Grid, Typography } from '@mui/material';
import React from 'react';

function Intigrations({ loading, integrations }) {
  return (
    <Grid container spacing={5} flexWrap="wrap" mb={5}>
      <Grid item xs={12}>
        <Typography as="p" color="text.primary" fontSize={'1.125rem'}>
          EasyFin <Translations text="INTEGRATIONS" />
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <EuropaceIntigrations loading={loading?.europace} integrations={integrations} />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <BlauDirectIntigrations loading={loading?.blauDirekt} integrations={integrations} />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <ProcheckIntigrations loading={loading?.pc24} integrations={integrations} />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <ProHypIntigrations loading={loading?.prohyp} integrations={integrations} />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <FincompareIntigrations />
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={4}>
        <TelesonIntigrations />
      </Grid>
    </Grid>
  );
}

export default Intigrations;
