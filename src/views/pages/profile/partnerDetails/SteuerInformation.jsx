import React from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { InfoCard } from './components';
import Translations from '@/layouts/components/Translations';

const SteuerInformation = ({ user }) => {
  return (
    <>
      <Typography as="h4" variant="h4" mb={3} mt={2}>
        Steuerinformationen
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <InfoCard title="Steuer ID" value={user?.taxId || 'N/A'} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard title="Unternehmensform" value={user?.company_form || 'N/A'} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard title="IBAN" value={user?.iban || 'N/A'} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard title="Empfehlung von" value={user?.referred_from || 'N/A'} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard
            title="10% an deinem Unternehmen"
            description="Gibt es Beteiligungen von Versicherungen von mehr als 10% an deinem Unternehmen"
            value={
              user?.holding_over_10p ? (
                <Translations text="COMMON.YES" />
              ) : (
                <Translations text="COMMON.NO" />
              )
            }
          />
        </Grid>
      </Grid>
    </>
  );
};

export default SteuerInformation;
