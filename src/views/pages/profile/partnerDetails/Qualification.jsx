import React from 'react';
import { Box, Grid, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { CardTitle, InfoCard } from './components';
import Translations from '@/layouts/components/Translations';
const Qualification = ({ user, loading }) => {
  return (
    <>
      {/* <Typography as="h4" variant="h4" mb={5}>
        Qualifikation
      </Typography> */}
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34D_TITLE" />}
              description={
                <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34D_DESCRIPTION" />
              }
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
                  }
                  value={
                    user?.licenceNo34d || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.ACTIVITY_LICENSE" />}
                  description={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.ACTIVITY_LICENSE_DESCRIPTION" />
                  }
                  value={
                    user?.ihk34d || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34I_TITLE" />}
              description={
                <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34I_DESCRIPTION" />
              }
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
                  }
                  value={
                    user?.licenceNo34i || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
                  }
                  description={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
                  }
                  value={
                    user?.addRegAuth34i || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34F_TITLE" />}
              description={
                <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34F_DESCRIPTION" />
              }
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
                  }
                  value={
                    user?.licenceNo34f || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
                  }
                  description={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
                  }
                  value={
                    user?.addRegAuth34f || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34C_TITLE" />}
              description={
                <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34C_DESCRIPTION" />
              }
            />
            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.AUTHORITY" />}
                  value={
                    user?.approvalAuth34c || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.AUTHORITY_ADDRESS" />
                  }
                  description={
                    <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.AUTHORITY_ADDRESS_DESCRIPTION" />
                  }
                  value={
                    user?.addRegAuth34c || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.TAX_NUMBER" />}
                  value={
                    user?.taxId34c || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={<Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.VAT_ID" />}
                  value={
                    user?.vatId || (
                      <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.NOT_AVAILABLE" />
                    )
                  }
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </>
  );
};

export default Qualification;
