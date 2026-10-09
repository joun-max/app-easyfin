import React from 'react';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import { InfoCard } from './components';
import Translations from '@/layouts/components/Translations';

const SteuerInformation = ({ user, editMode }) => {
  return (
    <>
      <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'} mb={3}>
        <Typography as="h4" variant="h4" mb={3} mt={2}>
          <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.TITLE" />
        </Typography>
        {editMode && (
          <Box>
            <Button variant="outlined" onClick={editMode} size="small">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                style={{ marginRight: '8px' }}>
                <path d="M0 0h24v24H0z" fill="none" />
                <g
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2">
                  <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                  <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                </g>
              </svg>

              <Translations text="INVITES.EDIT" />
            </Button>
          </Box>
        )}
      </Stack>

      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.TAX_ID" />}
            value={user?.taxId || 'N/A'}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard
            title={<Translations text="PARTNER.TAX_IDENTIFICATION_NUMBER" />}
            value={user?.taxIdentificationNo || 'N/A'}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InfoCard title={<Translations text="PARTNER.VAT_ID" />} value={user?.ustId || 'N/A'} />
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
            title={<Translations text="PARTNER.ACCOUNT_HOLDER" />}
            value={user?.accountHolderName || 'N/A'}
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
