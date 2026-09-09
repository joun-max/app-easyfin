import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Chip, Typography, Stack, Divider, Skeleton } from '@mui/material';

import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';

import {
  PersonAdd,
  MailOutline,
  HowToReg,
  Login,
  PlayCircleOutline,
  CheckCircleOutline,
  DescriptionOutlined,
  VerifiedOutlined,
  BlockOutlined,
  DashboardOutlined,
  WidgetsOutlined,
  SyncAlt,
  AddCircleOutline,
  EditOutlined,
  AccountBalanceOutlined,
  CloudDownloadOutlined,
  CloudUploadOutlined,
  SwapHorizOutlined,
  PersonOutline
} from '@mui/icons-material';
import { getJourneyApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';

const EVENT_CONFIG = {
  PARTNER_INVITED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_INVITED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_INVITED.DESCRIPTION" />,
    icon: <PersonAdd />,
    color: 'primary'
  },

  INVITATION_OPENED: {
    label: <Translations text="PARTNER_JOURNEY.INVITATION_OPENED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.INVITATION_OPENED.DESCRIPTION" />,
    icon: <MailOutline />,
    color: 'info'
  },

  INVITATION_RESENT: {
    label: <Translations text="PARTNER_JOURNEY.INVITATION_RESENT.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.INVITATION_RESENT.DESCRIPTION" />,
    icon: <MailOutline />,
    color: 'info'
  },

  INVITATION_ACCEPTED: {
    label: <Translations text="PARTNER_JOURNEY.INVITATION_ACCEPTED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.INVITATION_ACCEPTED.DESCRIPTION" />,
    icon: <HowToReg />,
    color: 'success'
  },

  EMAIL_VERIFIED: {
    label: <Translations text="PARTNER_JOURNEY.EMAIL_VERIFIED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EMAIL_VERIFIED.DESCRIPTION" />,
    icon: <VerifiedOutlined />,
    color: 'success'
  },

  ACCOUNT_CREATED: {
    label: <Translations text="PARTNER_JOURNEY.ACCOUNT_CREATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.ACCOUNT_CREATED.DESCRIPTION" />,
    icon: <PersonAdd />,
    color: 'success'
  },

  LOGGED_IN: {
    label: <Translations text="PARTNER_JOURNEY.LOGGED_IN.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.LOGGED_IN.DESCRIPTION" />,
    icon: <Login />,
    color: 'info'
  },

  ONBOARDING_DASHBOARD: {
    label: <Translations text="PARTNER_JOURNEY.ONBOARDING_DASHBOARD.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.ONBOARDING_DASHBOARD.DESCRIPTION" />,
    icon: <DashboardOutlined />,
    color: 'info'
  },

  ONBOARDING_STARTED: {
    label: <Translations text="PARTNER_JOURNEY.ONBOARDING_STARTED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.ONBOARDING_STARTED.DESCRIPTION" />,
    icon: <PlayCircleOutline />,
    color: 'primary'
  },

  ONBOARDING_STEP_COMPLETED: {
    label: <Translations text="PARTNER_JOURNEY.ONBOARDING_STEP_COMPLETED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.ONBOARDING_STEP_COMPLETED.DESCRIPTION" />,
    icon: <CheckCircleOutline />,
    color: 'success'
  },

  PARTNER_ONBOARDING: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_ONBOARDING.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_ONBOARDING.DESCRIPTION" />,
    icon: <DescriptionOutlined />,
    color: 'primary'
  },

  PARTNER_ONBOARDING_PENDING_SUBMISSION: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_ONBOARDING_PENDING_SUBMISSION.LABEL" />,
    description: (
      <Translations text="PARTNER_JOURNEY.PARTNER_ONBOARDING_PENDING_SUBMISSION.DESCRIPTION" />
    ),
    icon: <DescriptionOutlined />,
    color: 'warning'
  },

  ONBOARDING_COMPLETED: {
    label: <Translations text="PARTNER_JOURNEY.ONBOARDING_COMPLETED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.ONBOARDING_COMPLETED.DESCRIPTION" />,
    icon: <CheckCircleOutline />,
    color: 'success'
  },

  SUBMITTED_FOR_APPROVAL: {
    label: <Translations text="PARTNER_JOURNEY.SUBMITTED_FOR_APPROVAL.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.SUBMITTED_FOR_APPROVAL.DESCRIPTION" />,
    icon: <DescriptionOutlined />,
    color: 'warning'
  },

  PARTNER_APPROVED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_APPROVED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_APPROVED.DESCRIPTION" />,
    icon: <VerifiedOutlined />,
    color: 'success'
  },

  PARTNER_REJECTED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_REJECTED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_REJECTED.DESCRIPTION" />,
    icon: <BlockOutlined />,
    color: 'error'
  },

  PARTNER_ACTIVATED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_ACTIVATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_ACTIVATED.DESCRIPTION" />,
    icon: <CheckCircleOutline />,
    color: 'success'
  },

  PARTNER_SUSPENDED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_SUSPENDED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_SUSPENDED.DESCRIPTION" />,
    icon: <BlockOutlined />,
    color: 'error'
  },

  PARTNER_DEACTIVATED: {
    label: <Translations text="PARTNER_JOURNEY.PARTNER_DEACTIVATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PARTNER_DEACTIVATED.DESCRIPTION" />,
    icon: <BlockOutlined />,
    color: 'error'
  },

  LANDED_ON_APP_DASHBOARD: {
    label: <Translations text="PARTNER_JOURNEY.LANDED_ON_APP_DASHBOARD.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.LANDED_ON_APP_DASHBOARD.DESCRIPTION" />,
    icon: <DashboardOutlined />,
    color: 'success'
  },

  WIDGET_GENERATED: {
    label: <Translations text="PARTNER_JOURNEY.WIDGET_GENERATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.WIDGET_GENERATED.DESCRIPTION" />,
    icon: <WidgetsOutlined />,
    color: 'info'
  },

  EUROPACE_INTEGRATION: {
    label: <Translations text="PARTNER_JOURNEY.EUROPACE_INTEGRATION.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EUROPACE_INTEGRATION.DESCRIPTION" />,
    icon: <SyncAlt />,
    color: 'primary'
  },

  PROCHECK24_INTEGRATION: {
    label: <Translations text="PARTNER_JOURNEY.PROCHECK24_INTEGRATION.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PROCHECK24_INTEGRATION.DESCRIPTION" />,
    icon: <SyncAlt />,
    color: 'primary'
  },

  LEAD_GENERATED: {
    label: <Translations text="PARTNER_JOURNEY.LEAD_GENERATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.LEAD_GENERATED.DESCRIPTION" />,
    icon: <PersonAdd />,
    color: 'success'
  },

  PROFILE_UPDATE: {
    label: <Translations text="PARTNER_JOURNEY.PROFILE_UPDATE.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.PROFILE_UPDATE.DESCRIPTION" />,
    icon: <EditOutlined />,
    color: 'info'
  },

  EASYBAUFI_CREATED: {
    label: <Translations text="PARTNER_JOURNEY.EASYBAUFI_CREATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EASYBAUFI_CREATED.DESCRIPTION" />,
    icon: <AddCircleOutline />,
    color: 'success'
  },

  EASYCREDIT_CREATED: {
    label: <Translations text="PARTNER_JOURNEY.EASYCREDIT_CREATED.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EASYCREDIT_CREATED.DESCRIPTION" />,
    icon: <AddCircleOutline />,
    color: 'success'
  },

  EP2_DOCUMENT_IMPORT: {
    label: <Translations text="PARTNER_JOURNEY.EP2_DOCUMENT_IMPORT.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EP2_DOCUMENT_IMPORT.DESCRIPTION" />,
    icon: <CloudDownloadOutlined />,
    color: 'info'
  },

  EP2_DOCUMENT_EXPORT: {
    label: <Translations text="PARTNER_JOURNEY.EP2_DOCUMENT_EXPORT.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.EP2_DOCUMENT_EXPORT.DESCRIPTION" />,
    icon: <CloudUploadOutlined />,
    color: 'info'
  },

  CASE_IMPORT: {
    label: <Translations text="PARTNER_JOURNEY.CASE_IMPORT.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.CASE_IMPORT.DESCRIPTION" />,
    icon: <CloudDownloadOutlined />,
    color: 'info'
  },

  CASE_EXPORT: {
    label: <Translations text="PARTNER_JOURNEY.CASE_EXPORT.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.CASE_EXPORT.DESCRIPTION" />,
    icon: <CloudUploadOutlined />,
    color: 'info'
  },

  QUICK_ONBOARDING_PROFILE_BASIC: {
    label: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_BASIC.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_BASIC.DESCRIPTION" />,
    icon: <PersonOutline />,
    color: 'primary'
  },

  QUICK_ONBOARDING_PROFILE_MAKLER: {
    label: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_MAKLER.LABEL" />,
    description: (
      <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_MAKLER.DESCRIPTION" />
    ),
    icon: <PersonOutline />,
    color: 'primary'
  },

  QUICK_ONBOARDING_PROFILE_TAX: {
    label: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_TAX.LABEL" />,
    description: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_TAX.DESCRIPTION" />,
    icon: <DescriptionOutlined />,
    color: 'primary'
  },

  QUICK_ONBOARDING_PROFILE_DOCUMENT: {
    label: <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_DOCUMENT.LABEL" />,
    description: (
      <Translations text="PARTNER_JOURNEY.QUICK_ONBOARDING_PROFILE_DOCUMENT.DESCRIPTION" />
    ),
    icon: <DescriptionOutlined />,
    color: 'primary'
  }
};

const formatDate = (date) => {
  if (!date) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
};

const getEventConfig = (event) => {
  return (
    EVENT_CONFIG[event] || {
      label: event?.replaceAll('_', ' '),
      description: '',
      icon: <CheckCircleOutline />,
      color: 'primary'
    }
  );
};

const UserJourney = ({ id }) => {
  const [journey, setJouney] = useState([]);
  const [loading, setLoading] = useState(true);
  const getJourney = async (jid) => {
    try {
      let res = await getJourneyApi(jid);

      if (res && res.success) {
        console.log(res);
        setJouney(res?.data?.data);
      } else {
        toast.error('Failed to get journey');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      getJourney(id);
    }
  }, [id]);

  if (loading) {
    return <PartnerJourneySkeleton />;
  }

  if (!journey.length) {
    return (
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            <Translations text="PARTNER_JOURNEY.NOT_FOUND" />
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ height: '78vh', overflowY: 'auto', overflowX: 'hidden' }}>
          <Timeline
            sx={{
              p: 0,
              m: 0,

              [`& .MuiTimelineItem-root:before`]: {
                flex: 0,
                padding: 0
              }
            }}>
            {journey.map((item, index) => {
              const config = getEventConfig(item.event);

              const step = item?.metadata?.step;
              const stepNumber = item?.metadata?.stepNumber;
              const importFrom = item?.metadata?.import;
              const importType = item?.metadata?.type;

              return (
                <TimelineItem key={item._id || index}>
                  {/* Timeline dot + connector */}
                  <TimelineSeparator>
                    <TimelineDot color={config.color}>{config.icon}</TimelineDot>

                    {index !== journey.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>

                  {/* Everything on the right */}
                  <TimelineContent
                    sx={{
                      py: 1,
                      px: 2,
                      pb: 3
                    }}>
                    <Card
                      variant="outlined"
                      sx={{
                        borderRadius: 2,
                        transition: 'all 0.2s',

                        '&:hover': {
                          boxShadow: 2
                        }
                      }}>
                      <CardContent
                        sx={{
                          '&:last-child': {
                            pb: 2
                          }
                        }}>
                        {/* Title + Step */}
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          spacing={2}>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {config.label}
                          </Typography>

                          {stepNumber && (
                            <Chip
                              size="small"
                              label={`Step ${stepNumber}`}
                              color="primary"
                              variant="outlined"
                            />
                          )}
                        </Stack>

                        {/* Description */}
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mt: 0.5
                          }}>
                          {step ? (
                            <Translations text={`ONBOARDINF_STEP.${step}`} />
                          ) : (
                            <>
                              {console.log('index', index, '---', importFrom, importType)}
                              {config.description}
                              {importFrom === 'EP2' ? ' Ep2 - ' : ''}
                              {importFrom === 'EP2' && importType === 'EASYBAUFI'
                                ? ' Easybaufi '
                                : importFrom === 'EP2' && importType === 'EASYCREDIT' ? ' EasyKredit ':''}
                            </>
                          )}
                        </Typography>

                        {/* Date */}
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: 'block',
                            mt: 1
                          }}>
                          {formatDate(item.createdAt)}
                        </Typography>

                        {/* Performed By */}
                        {item.performedBy && (
                          <>
                            <Divider sx={{ my: 1.5 }} />

                            <Typography variant="caption" color="text.secondary">
                              Performed by: {item.performedBy?.userId?.fullName}
                            </Typography>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </TimelineContent>
                </TimelineItem>
              );
            })}
          </Timeline>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserJourney;

const PartnerJourneySkeleton = () => {
  return (
    <Card>
      <CardContent>
        {/* Header */}
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          <Skeleton variant="text" width={180} height={32} />
          <Skeleton variant="text" width={280} height={22} />
        </Stack>

        <Box
          sx={{
            height: '85vh',
            overflowY: 'auto',
            overflowX: 'hidden'
          }}>
          <Timeline
            sx={{
              p: 0,
              m: 0,

              [`& .MuiTimelineItem-root:before`]: {
                flex: 0,
                padding: 0
              }
            }}>
            {[1, 2, 3, 4, 5].map((item, index) => (
              <TimelineItem key={item}>
                {/* Dot + Connector */}
                <TimelineSeparator>
                  <TimelineDot
                    sx={{
                      p: 0,
                      boxShadow: 'none',
                      backgroundColor: 'transparent'
                    }}>
                    <Skeleton variant="circular" width={40} height={40} />
                  </TimelineDot>

                  {index !== 4 && (
                    <TimelineConnector
                      sx={{
                        backgroundColor: 'rgba(0, 0, 0, 0.08)'
                      }}
                    />
                  )}
                </TimelineSeparator>

                {/* Right Side Content */}
                <TimelineContent
                  sx={{
                    py: 1,
                    px: 2,
                    pb: 3
                  }}>
                  <Card
                    variant="outlined"
                    sx={{
                      borderRadius: 2
                    }}>
                    <CardContent
                      sx={{
                        '&:last-child': {
                          pb: 2
                        }
                      }}>
                      {/* Date */}
                      <Skeleton variant="text" width={130} height={20} sx={{ mb: 0.5 }} />

                      {/* Title + Step */}
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={2}>
                        <Skeleton variant="text" width={200} height={28} />

                        <Skeleton variant="rounded" width={70} height={24} />
                      </Stack>

                      {/* Description */}
                      <Skeleton variant="text" width="80%" height={22} sx={{ mt: 0.5 }} />

                      <Skeleton variant="text" width="55%" height={22} />

                      {/* Performed By */}
                      <Divider sx={{ my: 1.5 }} />

                      <Skeleton variant="text" width={160} height={18} />
                    </CardContent>
                  </Card>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        </Box>
      </CardContent>
    </Card>
  );
};
