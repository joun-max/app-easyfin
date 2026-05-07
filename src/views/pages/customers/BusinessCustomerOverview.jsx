import React from 'react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { getCountryName } from '@/utils/hepler';

import { Icon } from '@iconify/react';
import { Stack, Typography, Box, Grid, Chip, Button, LinearProgress } from '@mui/material';
import Translations from '@/layouts/components/Translations';
import moment from '@/utils/momentWithLocale';

function BusinessCustomerOverview({ overview, isMainaddress, handleEditOpen }) {
  return (
    <>
      <ErrorBoundary>
        <Stack direction="row" p={3} sx={{ background: '#f5f5f5' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={32}
              height={32}
              viewBox="0 0 24 24"
              style={{ color: 'rgb(209, 107, 23)' }}>
              <path
                fill="currentColor"
                d="M8 6a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2m1 2a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2m7-3a1 1 0 1 0 0-2a1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2a1 1 0 0 0 0 2m0-3a1 1 0 1 0 0-2a1 1 0 0 0 0 2m-2-1a1 1 0 1 1-2 0a1 1 0 0 1 2 0m2-2a1 1 0 1 0 0-2a1 1 0 0 0 0 2m-2-1a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1-4v-.75A2.25 2.25 0 0 0 11.75 2h-6.5A2.25 2.25 0 0 0 3 4.25v16.5c0 .414.336.75.75.75h16.5a.75.75 0 0 0 .75-.75V7.25A2.25 2.25 0 0 0 18.75 5zm-9.5-.75a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 .75.75V5h-.25A2.25 2.25 0 0 0 10 7.25V20H4.5zM14.5 20v-1.5h2V20zm3.5-2.25a.75.75 0 0 0-.75-.75h-3.5a.75.75 0 0 0-.75.75V20h-1.5V7.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 .75.75V20H18z"></path>
            </svg>
            <Typography variant="h6">
              {overview?.data?.company ? overview?.data?.company : ''}
            </Typography>
          </Box>
          <Box marginLeft="auto">
            <Typography>{overview?.profileId}</Typography>
          </Box>
        </Stack>
      </ErrorBoundary>
      <Grid container padding="18px 25px" spacing={6}>
        <Grid item xs={12} sm={6}>
          <Typography variant="h5">
            <ErrorBoundary>{overview?.data?.company ? overview?.data?.company : ''}</ErrorBoundary>
          </Typography>
          <Typography my={6}>
            <Translations text="COMMON.ADDRESS.ADDRESS" />:
          </Typography>
          <Typography mb={2} variant="label1">
            {!isMainaddress && <Translations text="CUSTOMERS.OVERVIEW.NO_MAIN_RESIDENCE" />}
            {isMainaddress?.street} {isMainaddress?.address1}
          </Typography>
          <Typography mb={2} variant="label1">
            {isMainaddress?.zipCode} {isMainaddress?.city}
          </Typography>
          <Typography mb={8} variant="label1">
            {getCountryName(isMainaddress?.country, 2)}
          </Typography>

          <Stack direction="row" gap={'4rem'} alignItems="center">
            <Box
              sx={{
                display: 'flex',
                border: '1px solid #eee',
                backgroundColor: '#f5f5f5',
                borderRadius: '4px',
                padding: '10px 18px',
                gap: '10px'
              }}>
              <Icon icon="raphael:chat" width={25} />
              <Typography>
                {' '}
                <Translations text="CUSTOMERS.OVERVIEW.PER_YOU" />
              </Typography>
            </Box>
            {overview?.data?.origin && (
              <Box
                sx={{
                  display: 'flex',
                  border: '1px solid #eee',
                  backgroundColor: '#f5f5f5',
                  borderRadius: '4px',
                  padding: '10px 18px',
                  gap: '10px'
                }}>
                <Icon icon="majesticons:cake-line" width={25} />
                <Typography>
                  {/* {overview?.data?.dob
                        ? moment().diff(overview?.data?.dob, 'years', false)
                        : ''} */}
                  {moment(overview?.data?.origin, moment.ISO_8601, true).isValid()
                    ? moment().diff(moment(overview?.data?.origin), 'years')
                    : ''}
                </Typography>
              </Box>
            )}
          </Stack>
          <Typography mt={8}>
            <Translations text="CUSTOMERS.OVERVIEW.CONTRACTS_COUNT" />:
          </Typography>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mt={3}
            sx={{
              border: '1px solid #eee',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              padding: '10px 18px',
              gap: '5rem'
            }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Icon icon="bitcoin-icons:copy-filled" width={30} />
              <Typography>3</Typography>
            </Box>
            <Box sx={{ width: '100%' }}>
              <LinearProgress sx={{ height: '20px' }} variant="determinate" value={80} />
            </Box>
          </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box mb={6}>
            <Typography>
              <Translations text="CUSTOMERS.OVERVIEW.BROKER" />:
            </Typography>
            {overview?.data?.mediator ? (
              <Typography variant="h6">
                {overview?.data?.mediator?.profileId?.profileId}{' '}
                {overview?.data?.mediator?.userId?.firstName
                  ? ' - ' + overview?.data?.mediator?.userId?.firstName
                  : ''}{' '}
                {overview?.data?.mediator?.userId?.lastName
                  ? overview?.data?.mediator?.userId?.lastName
                  : ''}
                <Chip label="Betreuer" color="primary" sx={{ marginLeft: '.85rem' }} />
              </Typography>
            ) : (
              <Translations text="CUSTOMERS.OVERVIEW.NO_BROKER" />
            )}
          </Box>
          <Box mb={6}>
            <Typography>Ursprungsdatum :</Typography>
            {overview?.data?.['@type'] === 'BUSINESS' && (
              <Typography variant="h6">
                {overview?.data?.origin ? (
                  <>
                    {moment(overview?.data?.origin, moment.ISO_8601, true).isValid()
                      ? moment(overview?.data?.origin).format('DD.MM.YYYY')
                      : ''}
                  </>
                ) : (
                  <Translations text="CUSTOMERS.OVERVIEW.NO_DATE_OF_ORIGIN" />
                )}
              </Typography>
            )}
          </Box>
          <Box mb={6}>
            <Typography>
              <Translations text="CUSTOMERS.OVERVIEW.LEGAL_FORM" />:
            </Typography>
            <Typography variant="h6">
              {overview?.data?.legalForm ? overview?.data?.legalForm : '-'}
            </Typography>
          </Box>
          <Box mb={6}>
            <Typography>
              <Translations text="CUSTOMERS.OVERVIEW.NATIONALITY" />:
            </Typography>
            <Typography variant="h6">
              {overview?.data?.nationality && getCountryName(overview?.data?.nationality, 2)}
            </Typography>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'end' }}>
              <Button variant="outlined" onClick={handleEditOpen}>
                <Icon icon="tabler:edit" width={20} style={{ marginRight: '8px' }} />
                <Translations text="CUSTOMERS.OVERVIEW.EDIT" />
              </Button>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </>
  );
}

export default BusinessCustomerOverview;
