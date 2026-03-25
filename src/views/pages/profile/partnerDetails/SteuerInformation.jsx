import React from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { InfoCard } from './components';
import Translations from '@/layouts/components/Translations';

const SteuerInformation = ({ user }) => {
  return (
    <>
      <Typography as="h4" variant="h4" mb={3} mt={2}>
        <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.TITLE" />
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.TAX_ID" />}
            value={user?.taxId || 'N/A'}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.COMPANY_TYPE" />}
            value={user?.company_form || 'N/A'}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.IBAN" />}
            value={user?.iban || 'N/A'}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.RECOMMENDED_BY" />}
            value={user?.referred_from || 'N/A'}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <InfoCard
            title={
              <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.INSURANCE_INVOLVEMENT_SHORT" />
            }
            description={
              <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.INSURANCE_INVOLVEMENT" />
            }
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
