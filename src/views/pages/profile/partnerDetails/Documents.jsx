import { Button, Stack, Typography, Box, Grid } from '@mui/material';
import React from 'react';
import { DocumentCard } from './components';
import Translations from '@/layouts/components/Translations';
const Documents = ({ user, loading, editMode }) => {
  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'} mb={5}>
        <Typography as="h4" variant="h4">
          <Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.TITLE" />
        </Typography>
        <Box textAlign={'right'} mt={3}>
          {editMode && (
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
          )}
        </Box>
      </Stack>
      <Grid container rowGap={4}>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.CREDIT_SCORE" />}
            fileName={user?.creditScoreDoc?.name}
            fileSize={user?.creditScoreDoc?.fileSize}
            fileType={user?.creditScoreDoc?.fileType}
            link={user?.creditScoreDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.CRIMINAL_RECORD" />}
            fileName={user?.criminalRecordDoc?.name}
            fileSize={user?.criminalRecordDoc?.fileSize}
            fileType={user?.criminalRecordDoc?.fileType}
            link={user?.criminalRecordDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.TRADE_REGISTER" />}
            fileName={user?.tradeRegisterDoc?.name}
            fileSize={user?.tradeRegisterDoc?.fileSize}
            fileType={user?.tradeRegisterDoc?.fileType}
            link={user?.tradeRegisterDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.PHOTO_ID" />}
            fileName={user?.photoIdDoc?.name}
            fileSize={user?.photoIdDoc?.fileSize}
            fileType={user?.photoIdDoc?.fileType}
            link={user?.photoIdDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.LIABILITY_INSURANCE" />}
            fileName={user?.insuranceDoc?.name}
            fileSize={user?.insuranceDoc?.fileSize}
            fileType={user?.insuranceDoc?.fileType}
            link={user?.insuranceDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.PROOF_34I" />}
            fileName={user?.proof34iDoc?.name}
            fileSize={user?.proof34iDoc?.fileSize}
            fileType={user?.proof34iDoc?.fileType}
            link={user?.proof34iDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.BUSINESS_REGISTRATION" />}
            fileName={user?.businessRegistrationDoc?.name}
            fileSize={user?.businessRegistrationDoc?.fileSize}
            fileType={user?.businessRegistrationDoc?.fileType}
            link={user?.businessRegistrationDoc?.downloadUrl}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default Documents;
