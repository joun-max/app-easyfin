import { Grid, Paper, Stack, Typography } from '@mui/material';
import DefaultCompanyLogo from '@/images/default/defaultLogo.svg';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ClearanceList from '@/views/pages/dashboard/management/ClearanceList';

const ManagementDashboard = () => {
  return (
    <>
      {/* <Grid container spacing={2}>
        <Grid item xs={12} sm={4} md={3}>
          <Link href="/clearance/list" prefetch={false} style={{ display: 'block' }}>
            <Paper sx={{ cursor: 'pointer' }}>
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="center"
                minHeight={360}
                gap={8}>
                <Stack
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  sx={{ padding: 2 }}>
                  <Image
                    src={DefaultCompanyLogo}
                    width={150}
                    height={150}
                    alt="Logo"
                    style={{ width: '150px', height: 'auto' }}
                  />
                </Stack>
                <Stack
                  direction="column"
                  justifyContent="center"
                  alignItems="center"
                  sx={{ padding: 2 }}>
                  <Typography as="h5" variant="h5">
                    Company Name
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Link>
        </Grid>
      </Grid> */}
      <ClearanceList />
    </>
  );
};

export default ManagementDashboard;
