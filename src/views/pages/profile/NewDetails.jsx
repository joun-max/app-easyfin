import {
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  FormControl,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import React, { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/router';
import { toast, ToastContainer } from 'react-toastify';

import PersonalInfo from './partnerDetails/PersonalInfo';
import Documents from './partnerDetails/Documents';
import Company from './partnerDetails/Company';
import ClearanceAssign from './partnerDetails/ClearanceAssign';
import ManagementWebhook from './partnerDetails/ManagementWebhook';

import PartnerSettings from './PartnerSettings';
import WidgetSettings from './WidgetSettings';
import Advanced from './Advanced';

import ErrorBoundary from '@/services/ErrorBoundary';
import AlertDialog from '@/views/components/AlertDialog';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import CloseBtn from '@/views/components/atom/CloseBtn';
import Translations from '@/layouts/components/Translations';

import { approveClearance } from '@/services/api/private';
import { clearanceStatusEnum } from '@/utils/LoanAppEnums';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import { useAuth } from '@/hooks/useAuth';
import Activity from './partnerDetails/Activity';
import UserJourney from '@/views/components/UserJourney';
import WeiterbildungTab from '../partnerOnboarding/profile/WeiterbildungTab';

/* -------------------------------------------------------------------------- */
/*                                  CONSTANTS                                 */
/* -------------------------------------------------------------------------- */

const TAB_IDS = {
  OVERVIEW: 'overview',
  DOCUMENT: 'document',
  COMPANY: 'company',
  CLEARANCE: 'clearance',
  PERMISSIONS: 'permissions',
  WIDGET: 'widget',
  ADVANCED: 'advanced',
  WEBHOOK: 'webhook',
  ACTIVITYM: 'activity',
  JOURNEY: 'journey',
  WEITERBILUNG: 'weiterbildung'
};

const TABS = [
  {
    id: TAB_IDS.OVERVIEW,
    label: 'OVERVIEW'
  },
  {
    id: TAB_IDS.DOCUMENT,
    label: 'DOCUMENTS',
    partnerType: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.COMPANY,
    label: 'COMPANY',
    partnerType: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.CLEARANCE,
    label: 'CLEARANCE',
    partnerType: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.WEITERBILUNG,
    label: 'WEITERBILUNG',
    partnerType: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.PERMISSIONS,
    label: 'PERMISSIONS',
    authRoles: [UserRoleEnum.OWNER],
    partnerRole: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.WIDGET,
    label: 'WIDGETS',
    authRoles: [UserRoleEnum.OWNER],
    partnerRole: UserRoleEnum.MAKLER
  },
  {
    id: TAB_IDS.ADVANCED,
    label: 'ADVANCED',
    authRoles: [UserRoleEnum.OWNER]
  },
  {
    id: TAB_IDS.WEBHOOK,
    label: 'Webhook',
    authRoles: [UserRoleEnum.MANAGEMENT],
    plainLabel: true
  },
  {
    id: TAB_IDS.ACTIVITYM,
    label: 'ACTIVITYM'
  },
  {
    id: TAB_IDS.JOURNEY,
    label: 'JOURNEY',
    authRoles: [UserRoleEnum.OWNER]
  }
];

/* -------------------------------------------------------------------------- */
/*                              TAB PERMISSIONS                               */
/* -------------------------------------------------------------------------- */

const canAccessTab = ({ tab, user, role, userAuth, clearance }) => {
  if (!tab || !userAuth) {
    return false;
  }

  /*
   * Clearance tab should not be available
   * while viewing a clearance profile.
   */
  if (clearance && tab.id === TAB_IDS.CLEARANCE) {
    return false;
  }

  /*
   * Company tab:
   * - enabled through partner permissions
   * - OR current authenticated user is OWNER
   */
  if (
    tab.id === TAB_IDS.COMPANY &&
    !role?.permission?.enableCompany &&
    userAuth?.role !== UserRoleEnum.OWNER
  ) {
    return false;
  }

  /*
   * Tabs restricted to authenticated user roles.
   */
  if (tab.authRoles?.length && !tab.authRoles.includes(userAuth?.role)) {
    return false;
  }

  /*
   * Tabs restricted to selected partner role.
   */
  if (tab.partnerRole && role?.role !== tab.partnerRole) {
    return false;
  }

  /*
   * Tabs restricted by partner @type.
   */
  if (tab.partnerType && user?.['@type'] !== tab.partnerType) {
    return false;
  }

  return true;
};

/* -------------------------------------------------------------------------- */
/*                              TAB NAVIGATION                                */
/* -------------------------------------------------------------------------- */

const TabNavigation = ({ tabs, currentTab, onChange }) => {
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none'
      }}>
      {tabs.map((tab) => {
        const active = currentTab === tab.id;

        return (
          <Box
            component="li"
            key={tab.id}
            className={`profile-active-li ${active ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
            sx={{
              cursor: 'pointer'
            }}>
            <Typography component="p" variant="body1">
              {tab.plainLabel ? tab.label : <Translations text={tab.label} />}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

/* -------------------------------------------------------------------------- */
/*                          PARTNER NAVIGATION                                */
/* -------------------------------------------------------------------------- */

const PartnerNavigation = ({ tabs, currentTab, open, onOpen, onClose, onChange }) => {
  return (
    <Box
      sx={{
        flex: {
          xs: '0 0 30px',
          sm: '0 0 150px'
        },
        position: 'sticky',
        top: {
          xs: 0,
          sm: '20px'
        },
        width: {
          xs: '100%',
          sm: 'initial'
        },
        backgroundColor: 'background.paper',
        zIndex: 1
      }}>
      {/* Desktop Navigation */}

      <Box
        sx={{
          display: {
            xs: 'none',
            sm: 'block'
          }
        }}>
        <TabNavigation tabs={tabs} currentTab={currentTab} onChange={onChange} />
      </Box>

      {/* Mobile Navigation */}

      <Box
        sx={{
          display: {
            xs: 'block',
            sm: 'none'
          }
        }}>
        <IconButton onClick={onOpen}>
          <Icon icon="mdi:menu" width={25} height={25} />
        </IconButton>

        <MuiDrawer open={open} onClose={onClose}>
          <Stack direction="row" justifyContent="flex-end">
            <CloseBtn close={onClose} />
          </Stack>

          <Box mt={3}>
            <TabNavigation tabs={tabs} currentTab={currentTab} onChange={onChange} />
          </Box>
        </MuiDrawer>
      </Box>
    </Box>
  );
};

/* -------------------------------------------------------------------------- */
/*                          CLEARANCE ACTION BAR                              */
/* -------------------------------------------------------------------------- */

const ClearanceActionBar = ({ onApprove, onDecline }) => {
  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      width="100%"
      bgcolor="background.paper"
      py={4}
      px={4}
      boxShadow="0 -2px 8px rgba(0,0,0,0.06)"
      zIndex={1000}>
      <Container maxWidth="lg">
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Button variant="contained" onClick={onApprove}>
            Approve
          </Button>

          <Button variant="contained" color="error" onClick={onDecline}>
            Decline
          </Button>
        </Stack>
      </Container>
    </Box>
  );
};

/* -------------------------------------------------------------------------- */
/*                           DECLINE PARTNER DRAWER                           */
/* -------------------------------------------------------------------------- */

const DeclinePartnerDrawer = ({ open, value, loading, onChange, onSubmit, onClose }) => {
  return (
    <MuiDrawer open={open} onClose={onClose}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography component="h4" variant="h4">
          Decline Partner
        </Typography>

        <Icon
          icon="mdi:close"
          width={25}
          height={25}
          style={{
            cursor: 'pointer'
          }}
          onClick={onClose}
        />
      </Stack>

      <Box mt={8}>
        <FormControl fullWidth>
          <Typography component="p" variant="label2" mb={1}>
            Reason
          </Typography>

          <TextField
            fullWidth
            size="small"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            multiline
            rows={4}
          />
        </FormControl>

        <Box>
          <Button
            variant="contained"
            sx={{
              mt: 3
            }}
            onClick={onSubmit}
            disabled={loading || !value?.trim()}>
            <Translations text="COMMON.SUBMIT" />

            {loading && (
              <CircularProgress
                size={18}
                sx={{
                  ml: 1
                }}
              />
            )}
          </Button>
        </Box>
      </Box>
    </MuiDrawer>
  );
};

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const NewDetails = ({
  user,
  slug,
  loading,
  role,
  clearance = false,
  setUserRoleDetails,
  reload
}) => {
  const router = useRouter();

  const { user: userAuth } = useAuth();

  /* ------------------------------------------------------------------------ */
  /*                                  STATE                                   */
  /* ------------------------------------------------------------------------ */

  const [openMenu, setOpenMenu] = useState(false);

  const [confirmationAlert, setConfirmationAlert] = useState(false);

  const [declineState, setDeclineState] = useState(false);

  const [declineNote, setDeclineNote] = useState('');

  const [actionLoading, setActionLoading] = useState(false);

  const [declineLoading, setDeclineLoading] = useState(false);

  /* ------------------------------------------------------------------------ */
  /*                              CURRENT TAB                                 */
  /* ------------------------------------------------------------------------ */

  /*
   * URL is now the source of truth.
   *
   * No need for:
   *
   * useState('overview')
   * useEffect(() => setCurrentTab(slug))
   */

  const currentTab = slug || TAB_IDS.OVERVIEW;

  /* ------------------------------------------------------------------------ */
  /*                              VISIBLE TABS                                */
  /* ------------------------------------------------------------------------ */

  const visibleTabs = useMemo(() => {
    return TABS.filter((tab) =>
      canAccessTab({
        tab,
        user,
        role,
        userAuth,
        clearance
      })
    );
  }, [user, role, userAuth, clearance]);

  /* ------------------------------------------------------------------------ */
  /*                          CLEARANCE ACTION VISIBILITY                     */
  /* ------------------------------------------------------------------------ */

  const showClearanceActions =
    clearance &&
    user?.userClearanceStatus !== clearanceStatusEnum.APPROVED &&
    currentTab !== TAB_IDS.WEBHOOK;

  /* ------------------------------------------------------------------------ */
  /*                              TAB CHANGE                                  */
  /* ------------------------------------------------------------------------ */

  const handleTabChange = (tabId) => {
    setOpenMenu(false);

    const pathname = clearance ? '/clearance/[id]/details/[slug]' : '/partner/[id]/details/[slug]';

    router.push(
      {
        pathname,
        query: {
          id: router.query.id,
          slug: tabId
        }
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  /* ------------------------------------------------------------------------ */
  /*                       CLEARANCE API ACTION                               */
  /* ------------------------------------------------------------------------ */

  const handleClearanceAction = async ({ status, notes }) => {
    const isApprove = status === clearanceStatusEnum.APPROVED;

    if (!user?.clearanceId) {
      toast.error('Clearance ID not found');
      return;
    }

    if (isApprove) {
      setActionLoading(true);
    } else {
      setDeclineLoading(true);
    }

    try {
      const payload = {
        status
      };

      if (notes?.trim()) {
        payload.notes = notes.trim();
      }

      const response = await approveClearance(user.clearanceId, payload);

      if (!response?.success) {
        const message =
          response?.data?.error?.message ||
          `Failed to ${isApprove ? 'approve' : 'decline'} partner`;

        throw new Error(message);
      }

      toast.success(`Partner ${isApprove ? 'approved' : 'declined'} successfully`);

      setConfirmationAlert(false);
      setDeclineState(false);
      setDeclineNote('');

      router.push('/');
    } catch (error) {
      toast.error(error?.message || `Failed to ${isApprove ? 'approve' : 'decline'} partner`);
    } finally {
      if (isApprove) {
        setActionLoading(false);
      } else {
        setDeclineLoading(false);
      }
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                                APPROVE                                   */
  /* ------------------------------------------------------------------------ */

  const handleApprove = () => {
    return handleClearanceAction({
      status: clearanceStatusEnum.APPROVED
    });
  };

  /* ------------------------------------------------------------------------ */
  /*                                DECLINE                                   */
  /* ------------------------------------------------------------------------ */

  const handleDecline = () => {
    if (!declineNote.trim()) {
      toast.error('Please enter a reason');
      return;
    }

    return handleClearanceAction({
      status: clearanceStatusEnum.DECLINED,
      notes: declineNote
    });
  };

  /* ------------------------------------------------------------------------ */
  /*                           TAB CONTENT                                    */
  /* ------------------------------------------------------------------------ */

  const renderTabContent = () => {
    switch (currentTab) {
      /* -------------------------------------------------------------------- */
      /* Overview                                                             */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.OVERVIEW:
        return <PersonalInfo user={user} role={role} loading={loading} />;

      /* -------------------------------------------------------------------- */
      /* Documents                                                            */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.DOCUMENT:
        return <Documents user={user} loading={loading} />;

      /* -------------------------------------------------------------------- */
      /* Company                                                              */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.COMPANY:
        return <Company user={user} loading={loading} />;

      /* -------------------------------------------------------------------- */
      /* Clearance                                                            */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.CLEARANCE:
        return <ClearanceAssign user={user} loading={loading} />;

      /* -------------------------------------------------------------------- */
      /* Continuing education                                                            */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.WEITERBILUNG:
        return (
          <WeiterbildungTab
            roleId={router?.query?.id}
            profileData={user}
            loading={loading}
            disableEdit={true}
          />
        );

      /* -------------------------------------------------------------------- */
      /* Permissions                                                          */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.PERMISSIONS:
        return <PartnerSettings permissions={role?.permission} />;

      /* -------------------------------------------------------------------- */
      /* Widget                                                               */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.WIDGET:
        return (
          <WidgetSettings
            permissions={role?.permission}
            role={role}
            setUserRoleDetails={setUserRoleDetails}
            reload={reload}
          />
        );

      /* -------------------------------------------------------------------- */
      /* Advanced                                                             */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.ADVANCED:
        return <Advanced permissions={role?.permission} role={role} />;

      /* -------------------------------------------------------------------- */
      /* Webhook                                                              */
      /* -------------------------------------------------------------------- */

      case TAB_IDS.WEBHOOK:
        return (
          <ManagementWebhook webhook={user?.webhook} data={user} reload={reload} from="profile" />
        );
      case TAB_IDS.ACTIVITYM:
        return <Activity id={router.query.id} />;
      case TAB_IDS.JOURNEY:
        return <UserJourney id={router.query.id} />;

      default:
        return null;
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                                  JSX                                     */
  /* ------------------------------------------------------------------------ */

  return (
    <>
      <Stack
        gap={3}
        alignItems="start"
        sx={{
          flexDirection: {
            xs: 'column',
            sm: 'row'
          }
        }}>
        {/* --------------------------------------------------------------- */}
        {/* Navigation                                                      */}
        {/* --------------------------------------------------------------- */}

        {loading ? (
          <TabNavigationSkeleton />
        ) : (
          <PartnerNavigation
            tabs={visibleTabs}
            currentTab={currentTab}
            open={openMenu}
            onOpen={() => setOpenMenu(true)}
            onClose={() => setOpenMenu(false)}
            onChange={handleTabChange}
          />
        )}

        {/* --------------------------------------------------------------- */}
        {/* Content                                                         */}
        {/* --------------------------------------------------------------- */}

        <Box
          sx={{
            flex: 1,
            width: {
              xs: '100%',
              sm: 'auto'
            }
          }}>
          <Card
            sx={{
              minHeight: '80vh',
              padding: {
                xs: '12px',
                sm: '28px'
              }
            }}>
            <ErrorBoundary>{renderTabContent()}</ErrorBoundary>

            {/* ----------------------------------------------------------- */}
            {/* Clearance actions                                           */}
            {/* ----------------------------------------------------------- */}

            {showClearanceActions && (
              <ClearanceActionBar
                onApprove={() => setConfirmationAlert(true)}
                onDecline={() => setDeclineState(true)}
              />
            )}
          </Card>
        </Box>
      </Stack>

      {/* ------------------------------------------------------------------ */}
      {/* Approve confirmation                                               */}
      {/* ------------------------------------------------------------------ */}

      <AlertDialog
        loading={actionLoading}
        open={confirmationAlert}
        close={() => setConfirmationAlert(false)}
        save={handleApprove}
        title="Sind Sie sicher, dass Sie diese Aktion ausführen möchten"
        content="Wenn Sie diese Aktion durchführen, bedeutet dies, dass Sie alle Dokumente und Informationen des Partners genehmigen"
      />

      {/* ------------------------------------------------------------------ */}
      {/* Decline drawer                                                     */}
      {/* ------------------------------------------------------------------ */}

      <DeclinePartnerDrawer
        open={declineState}
        value={declineNote}
        loading={declineLoading}
        onChange={setDeclineNote}
        onSubmit={handleDecline}
        onClose={() => {
          setDeclineState(false);
          setDeclineNote('');
        }}
      />

      <ToastContainer position="bottom-left" />
    </>
  );
};

export default NewDetails;
const TabNavigationSkeleton = () => (
  <Stack gap={4} component={Paper} padding={'3px 5px'}>
    {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
      <Skeleton key={item} variant="rounded" width={120} height={40} animation="wave" />
    ))}
  </Stack>
);

const TabContentSkeleton = () => {
  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="center" gap={2} mb={4}>
        <Skeleton variant="circular" width={64} height={64} />

        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="30%" height={32} />
          <Skeleton variant="text" width="20%" height={22} />
        </Box>
      </Stack>

      {/* Section title */}
      <Skeleton variant="text" width="25%" height={30} sx={{ mb: 2 }} />

      {/* Form / content rows */}
      <Stack spacing={3}>
        {[1, 2, 3, 4].map((item) => (
          <Stack
            key={item}
            direction={{
              xs: 'column',
              md: 'row'
            }}
            spacing={3}>
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="30%" height={20} />
              <Skeleton variant="rounded" width="100%" height={42} sx={{ mt: 0.5 }} />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="30%" height={20} />
              <Skeleton variant="rounded" width="100%" height={42} sx={{ mt: 0.5 }} />
            </Box>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
};
