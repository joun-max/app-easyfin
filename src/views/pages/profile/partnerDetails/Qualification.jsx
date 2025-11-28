import React from 'react';
import { Box, Grid, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { CardTitle, InfoCard } from './components';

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
              title="§ 34d Abs. 1 GewO: Makler / Vertreter / § 34d Abs. 2 GewO: Berater:"
              description="Bitte bestätige deine Gewerbeerlaubnis nach §34d Gewerbeordnung mit deiner
            Registrierungsnummer"
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Registrierungsnummer'}
                  value={user?.licenceNo34d || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Aktivitätserlaubnis'}
                  description="Welche Erlaubnis der Tätigkeit nach §34d GewO haben Sie"
                  value={user?.ihk34d || 'N/A'}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title="§ 34i GewO: Immobiliardarlehensvermittler"
              description="  Bitte bestätige deine Gewerbeerlaubnis nach §34i Gewerbeordnung mit deiner
              Registrierungsnummer"
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Registrierungsnummer'}
                  value={user?.licenceNo34i || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'34i (IHK)'}
                  description="zuständige Aufsichtsbehörde"
                  value={user?.addRegAuth34i || 'N/A'}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title="§ 34f GewO: Finanzanlagenvermittler / § 34h GewO: Honorar-Finanzanlagenberater"
              description=" Bitte bestätige deine Gewerbeerlaubnis nach §34f Gewerbeordnung mit deiner
              Registrierungsnummer"
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Registrierungsnummer'}
                  value={user?.licenceNo34f || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'34f  (IHK)'}
                  description="zuständige Aufsichtsbehörde"
                  value={user?.addRegAuth34f || 'N/A'}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mb={4}>
            <CardTitle
              title="§ 34c GewO: Darlehensvermittler"
              description=" Bitte bestätige deine Gewerbeerlaubnis nach §34c Gewerbeordnung mit deiner
              Registrierungsnummer"
            />

            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Aufsichtsbehörde'}
                  value={user?.approvalAuth34c || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Adresse'}
                  description="Adresse der Zulassungsbehörde für 34c"
                  value={user?.addRegAuth34c || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Steuernummer'}
                  value={user?.taxId34c || 'N/A'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  loading={loading}
                  title={'Umsatzsteuer-lD'}
                  value={user?.vatId || 'N/A'}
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
