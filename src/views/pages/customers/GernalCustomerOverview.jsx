import React from 'react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { getCountryName } from '@/utils/hepler';

import { Icon } from '@iconify/react';
import { Stack, Typography, Box, Grid, Chip, Button, LinearProgress } from '@mui/material';
import Translations from '@/layouts/components/Translations';
import moment from '@/utils/momentWithLocale';

function GernalCustomerOverview({ overview, isMainaddress, handleEditOpen }) {
  return (
    <>
      <ErrorBoundary>
        <Stack direction="row" p={3} sx={{ background: '#f5f5f5' }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
            <Icon icon="gg:profile" width={25} style={{ color: '#9ddf81' }} />
            <Typography variant="h6">
              {overview?.data?.['@type'] === 'GENERAL' ? (
                <>
                  {overview?.data?.salutation ? (
                    overview?.data?.salutation === 'FRAU' ? (
                      <>
                        <Translations text="HOUSEHOLD.GENDER.FRAU" />{' '}
                      </>
                    ) : overview?.data?.salutation === 'HERR' ? (
                      <>
                        <Translations text="HOUSEHOLD.GENDER.HERR" />{' '}
                      </>
                    ) : (
                      ''
                    )
                  ) : (
                    ''
                  )}
                  {overview?.data?.firstName ? overview?.data?.firstName : ''}{' '}
                  {overview?.data?.lastName ? overview?.data?.lastName : ''}
                </>
              ) : (
                <>{overview?.data?.company ? overview?.data?.company : ''}</>
              )}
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
            <ErrorBoundary>
              {overview?.data?.['@type'] === 'GENERAL' ? (
                <>
                  {overview?.data?.salutation ? (
                    overview?.data?.salutation === 'FRAU' ? (
                      <>
                        <Translations text="HOUSEHOLD.GENDER.FRAU" />{' '}
                      </>
                    ) : overview?.data?.salutation === 'HERR' ? (
                      <>
                        <Translations text="HOUSEHOLD.GENDER.HERR" />{' '}
                      </>
                    ) : (
                      ''
                    )
                  ) : (
                    ''
                  )}
                  {overview?.data?.firstName ? overview?.data?.firstName : ''}{' '}
                  {overview?.data?.lastName ? overview?.data?.lastName : ''}
                </>
              ) : (
                <>{overview?.data?.company ? overview?.data?.company : ''}</>
              )}
            </ErrorBoundary>
          </Typography>
          <Typography my={6}>
            <Translations text="CUSTOMERS.OVERVIEW.MAIN_RESIDENCE" />:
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
            {overview?.data?.dob && (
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
                  {moment(overview?.data?.dob, moment.ISO_8601, true).isValid()
                    ? moment().diff(moment(overview?.data?.dob), 'years')
                    : moment(overview?.data?.dob, 'DD/MM/YYYY', true).isValid()
                      ? moment().diff(moment(overview?.data?.dob, 'DD/MM/YYYY', true), 'years')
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
              <Typography>0</Typography>
            </Box>
            <Box sx={{ width: '100%' }}>
              <LinearProgress sx={{ height: '20px' }} variant="determinate" value={0} />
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
            <Typography>
              {overview?.data?.['@type'] === 'GENERAL' ? (
                <Translations text="CUSTOMERS.OVERVIEW.DATE_OF_BIRTH" />
              ) : (
                'Ursprungsdatum'
              )}
              :
            </Typography>
            {overview?.data?.['@type'] === 'GENERAL' && (
              <Typography variant="h6">
                {overview?.data?.dob ? (
                  <>
                    {moment(overview?.data?.dob, moment.ISO_8601, true).isValid()
                      ? moment(overview?.data?.dob).format('DD.MM.YYYY')
                      : moment(overview?.data?.dob, 'DD/MM/YYYY', true).isValid()
                        ? moment(overview?.data?.dob, 'DD/MM/YYYY').format('DD.MM.YYYY')
                        : ''}
                  </>
                ) : (
                  <Translations text="CUSTOMERS.OVERVIEW.NO_DATE_OF_BIRTH" />
                )}
              </Typography>
            )}
            {overview?.data?.['@type'] === 'BUSINESS' && (
              <Typography variant="h6">
                {overview?.data?.origin ? (
                  moment(overview?.data?.origin).format('DD.MM.YYYY')
                ) : (
                  <Translations text="CUSTOMERS.OVERVIEW.NO_DATE_OF_BIRTH" />
                )}
              </Typography>
            )}
          </Box>
          <Box mb={6}>
            <Typography>
              <Translations text="CUSTOMERS.OVERVIEW.PROFESSION" />:
            </Typography>
            <Typography variant="h6">
              {overview?.data?.profession ? (
                overview?.data?.profession
              ) : (
                <Translations text="CUSTOMERS.OVERVIEW.NO_PROFESSION" />
              )}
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

export default GernalCustomerOverview;
