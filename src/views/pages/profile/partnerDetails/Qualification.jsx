import React from 'react';
import { Box, Grid, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { CardTitle, InfoCard } from './components';
import Translations from '@/layouts/components/Translations';
import { ERLAUBNIS_KATALOG } from '@/utils/erlaubnisKatalog';
import moment from '@/utils/momentWithLocale';
const Qualification = ({ user, loading }) => {
  return (
    <>
      <Typography as="h4" variant="h6" mb={2}>
        Erlaubnisse & Registrierungsnummern
      </Typography>
      <Typography as="h4" variant="body2" mb={5} color={'text.secondary'}>
        Gepflegt wird im Reiter „Erlaubnisse“ — dort steht auch, welche Pflichtstunden,
        Deckungssummen und Registerpflichten je Erlaubnisart gelten.
      </Typography>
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

      <PermitDetails permits={user?.permits} />
    </>
  );
};

export default Qualification;

const PermitDetails = ({ permits = [] }) => {
  if (!permits?.length) {
    return null;
  }

  const getPermitTitle = (permit) => {
    const catalog = ERLAUBNIS_KATALOG[permit?.permitKey];

    if (!catalog) {
      return permit?.permitKey || 'Erlaubnis';
    }

    return `${catalog.kurz} · ${catalog.label}`;
  };
  return (
    <Box mt={3}>
      {permits
        .filter((permit) => permit && permit.active !== false)
        .map((permit, inkedex) => (
          <Box key={permit?._id || inkedex} mb={3}>
            {/* Permit title */}
            <Stack direction="row" alignItems="center" spacing={0.75} mb={1}>
              <Typography
                variant="h6"
                sx={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#111827'
                }}>
                {getPermitTitle(permit)}
              </Typography>

              {/* <Tooltip title="Weitere Informationen">
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    border: '1.5px solid #333',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'help'
                  }}>
                  i
                </Box>
              </Tooltip> */}
            </Stack>

            {/* Permit details */}
            <Grid container spacing={1.5}>
              <Grid item xs={12} md={6}>
                <PermitInfoCard label="Registrierungsnummer" value={permit?.permitNumber} />
              </Grid>

              <Grid item xs={12} md={6}>
                <PermitInfoCard label="Zuständige Aufsichtsbehörde" value={permit?.authority} />
              </Grid>

              {permit?.issuedAt && (
                <Grid item xs={12} md={6}>
                  <PermitInfoCard
                    label="Erteilt am"
                    value={moment(permit?.issuedAt).format('DD.MM.YYYY')}
                  />
                </Grid>
              )}

              {permit?.scope && (
                <Grid item xs={12} md={6}>
                  <PermitInfoCard label="Umfang" value={permit?.scope} />
                </Grid>
              )}
            </Grid>
          </Box>
        ))}
    </Box>
  );
};

const PermitInfoCard = ({ label, value }) => {
  return (
    <Box
      sx={{
        border: '1px solid #d0d5d9',
        borderRadius: '8px',
        minHeight: 80,
        px: 2,
        py: 1.5,
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#fff'
      }}>
      <Stack direction="row" alignItems="center" spacing={2} width="100%">
        {/* Status icon */}
        {value !== 'N/A' ? (
          <div className="PP-icon-wrapper">
            <Icon
              icon="emojione-monotone:smiling-face"
              width="40"
              height="40"
              style={{ color: '#65d054' }}
            />
          </div>
        ) : (
          <div className="PP-icon-wrapper">
            <Icon
              icon="emojione-monotone:frowning-face"
              width="40"
              height="40"
              style={{ color: '#d06f54' }}
            />
          </div>
        )}

        {/* Content */}
        <Box minWidth={0}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 600,
              lineHeight: 1.4,
              color: '#111827'
            }}>
            {label}
          </Typography>

          <Typography
            sx={{
              fontSize: 14,
              color: '#111827',
              mt: 0.5,
              wordBreak: 'break-word'
            }}>
            {value || '—'}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
};
