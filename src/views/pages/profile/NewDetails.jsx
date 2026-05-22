import {
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import React, { useEffect, useState } from 'react';

import { Icon } from '@iconify/react';
import { formatAddress } from '@/utils/hepler';
import PersonalInfo from './partnerDetails/PersonalInfo';
import ErrorBoundary from '@/services/ErrorBoundary';

import Documents from './partnerDetails/Documents';
import Company from './partnerDetails/Company';
import { useRouter } from 'next/router';
import ClearanceAssign from './partnerDetails/ClearanceAssign';
import AlertDialog from '@/views/components/AlertDialog';
import { approveClearance } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import Translations from '@/layouts/components/Translations';
import { clearanceStatusEnum } from '@/utils/LoanAppEnums';
import { useAuth } from '@/hooks/useAuth';
import PartnerSettings from './PartnerSettings';
import Roles from './partnerDetails/Roles';

import WidgetSettings from './WidgetSettings';
import Advanced from './Advanced';
import CloseBtn from '@/views/components/atom/CloseBtn';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import ManagementWebhook from './partnerDetails/ManagementWebhook';

const NewDetails = ({
  user,
  slug,
  loading,
  role,
  clearance = false,
  setUserRoleDetails,
  reload
}) => {
  const [declineNote, setDecLineNote] = React.useState('');
  const [actionLoading, setActionLoading] = React.useState(false);
  const [dactionLoading, setDActionLoading] = React.useState(false);
  const [currentTab, setCurrentTab] = React.useState('overview');
  const [confiremationAlert, setConfirmationAlert] = React.useState(false);
  const [declineState, setDeclineState] = React.useState(false);
  const router = useRouter();
  const { user: userAuth } = useAuth();
  const [openMenu, setOpenMenu] = useState(false);
  const tabs = [
    { id: 'overview', label: <Translations text="OVERVIEW" />, permission: 'ALL' },
    { id: 'document', label: <Translations text="DOCUMENTS" />, permission: 'MAKLER' },
    { id: 'company', label: <Translations text="COMPANY" />, permission: 'MAKLER' },
    { id: 'clearance', label: <Translations text="CLEARANCE" />, permission: 'MAKLER' },
    { id: 'permissions', label: <Translations text="PERMISSIONS" />, permission: 'ALL' },
    { id: 'widget', label: <Translations text="WIDGETS" />, permission: 'ALL' },
    { id: 'advanced', label: <Translations text="ADVANCED" />, permission: 'MAKLER' },
    { id: 'webhook', label: 'Webhook', permission: 'MANAGEMENT' }
    // { id: 'role', label: 'Roles', permission: 'ALL' }
  ];

  const handleConfirmationOpen = () => {
    setConfirmationAlert(true);
  };

  const handleConfirmationClose = () => {
    setConfirmationAlert(false);
  };

  const handleTabChange = (tabId) => {
    handleCloseMenu();
    setCurrentTab(tabId);
    if (clearance) {
      router.push(
        {
          pathname: '/clearance/[id]/details/[slug]',
          query: { id: router?.query?.id, slug: tabId }
        },
        undefined,
        { shallow: true }
      );
    } else {
      router.push(
        {
          pathname: '/partner/[id]/details/[slug]',
          query: { id: router?.query?.id, slug: tabId }
        },
        undefined,
        { shallow: true }
      );
    }
    // reload((prev) => !prev);
  };

  useEffect(() => {
    if (slug) setCurrentTab(slug);
  }, [slug]);

  async function partnerApproved() {
    setActionLoading(true);
    try {
      let clearanceId = user?.clearanceId;
      let res = await approveClearance(clearanceId, { status: clearanceStatusEnum.APPROVED });
      if (res && res.success) {
        toast.success('Partner approved successfully');
        setConfirmationAlert(false);
        router.push('/');
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to approve partner');
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to approve partner');
    } finally {
      setActionLoading(false);

      setConfirmationAlert(false);
    }
  }

  async function handleDecline() {
    setDActionLoading(true);
    try {
      let clearanceId = user?.clearanceId;
      let res = await approveClearance(clearanceId, {
        status: clearanceStatusEnum.DECLINED,
        notes: declineNote
      });
      if (res && res.success) {
        toast.success('Partner Declined successfully');
        setConfirmationAlert(false);
        router.push('/');
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to Decline partner');
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to decline partner');
    } finally {
      setDActionLoading(false);
    }
  }

  const handleCloseMenu = () => {
    setOpenMenu(false);
  };

  return (
    <>
      <Stack gap={3} alignItems={'start'} sx={{ flexDirection: { xs: 'column', sm: 'row' } }}>
        <Box
          sx={{
            flex: { xs: '0 0 30px', sm: '0 0 150px' },
            position: 'sticky',
            top: { xs: '0', sm: '20px' },
            width: { xs: '100%', sm: 'initial' },
            background: '#fff',
            zIndex: 1
          }}>
          <Box as="ul" m={0} p={0} sx={{ display: { xs: 'none', sm: 'block' } }}>
            {tabs.map((tab) => {
              if (
                tab.id === 'company' &&
                !role?.permission?.enableCompany &&
                userAuth.role !== UserRoleEnum.OWNER
              )
                return null;
              if (
                (tab.id === 'permissions' || tab.id === 'widget') &&
                userAuth?.role !== UserRoleEnum.OWNER
              )
                return null;
              if (tab.id === 'advanced' && userAuth?.role !== UserRoleEnum.OWNER) return null;
              if (tab.id === 'webhook' && userAuth?.role !== UserRoleEnum.MANAGEMENT) return null;

              if (
                (tab.id === 'permissions' || tab.id === 'widget') &&
                role?.role !== UserRoleEnum.MAKLER
              ) {
                return null;
              }
              if (clearance && tab.id === 'clearance') return null;
              if (
                tab?.permission === user?.['@type'] ||
                tab?.permission === 'ALL' ||
                tab?.permission === userAuth.roleData?.role
              ) {
                return (
                  <Box
                    as="li"
                    key={tab.id}
                    className={`profile-active-li ${currentTab === tab.id ? 'active' : ''}`}
                    onClick={() => handleTabChange(tab.id)}>
                    <Typography as="p" variant="body1">
                      {tab.label}
                    </Typography>
                  </Box>
                );
              }
            })}
          </Box>
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
            <IconButton onClick={() => setOpenMenu(true)}>
              <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M4 18q-.425 0-.712-.288T3 17t.288-.712T4 16h16q.425 0 .713.288T21 17t-.288.713T20 18zm0-5q-.425 0-.712-.288T3 12t.288-.712T4 11h16q.425 0 .713.288T21 12t-.288.713T20 13zm0-5q-.425 0-.712-.288T3 7t.288-.712T4 6h16q.425 0 .713.288T21 7t-.288.713T20 8z"></path>
              </svg>
            </IconButton>
            <MuiDrawer open={openMenu} onClose={() => setOpenMenu(false)}>
              <Stack direction={'row'} justifyContent={'flex-end'}>
                <Box>
                  <CloseBtn close={handleCloseMenu} />
                </Box>
              </Stack>
              <Box mt={3}>
                {tabs.map((tab) => {
                  if (
                    tab.id === 'company' &&
                    !role?.permission?.enableCompany &&
                    userAuth.role !== UserRoleEnum.OWNER
                  )
                    return null;
                  if (
                    (tab.id === 'permissions' || tab.id === 'widget') &&
                    userAuth?.role !== UserRoleEnum.OWNER
                  )
                    return null;
                  if (
                    (tab.id === 'permissions' || tab.id === 'widget') &&
                    role?.role !== UserRoleEnum.MAKLER
                  ) {
                    return null;
                  }
                  if (clearance && tab.id === 'clearance') return null;
                  if (tab.id === 'advanced' && userAuth?.role !== UserRoleEnum.OWNER) return null;
                  if (tab.id === 'webhook' && userAuth?.role !== UserRoleEnum.MANAGEMENT)
                    return null;

                  if (
                    tab?.permission === user?.['@type'] ||
                    tab?.permission === 'ALL' ||
                    tab?.permission === userAuth?.role
                  ) {
                    return (
                      <Box
                        as="li"
                        key={tab.id}
                        className={`profile-active-li ${currentTab === tab.id ? 'active' : ''}`}
                        onClick={() => handleTabChange(tab.id)}>
                        <Typography as="p" variant="body1">
                          {tab.label}
                        </Typography>
                      </Box>
                    );
                  }
                })}
              </Box>
            </MuiDrawer>
          </Box>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Card
            sx={{
              minHeight: '80vh',
              padding: { xs: '12px', sm: '28px' }
            }}>
            {currentTab === 'overview' && (
              <ErrorBoundary>
                <PersonalInfo user={user} role={role} loading={loading} />
              </ErrorBoundary>
            )}

            {currentTab === 'document' && user?.['@type'] === 'MAKLER' && (
              <ErrorBoundary>
                <Documents user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'company' &&
              (role?.permission?.enableCompany || userAuth.role === 'OWNER') && (
                <ErrorBoundary>
                  <Company user={user} loading={loading} />
                </ErrorBoundary>
              )}
            {currentTab === 'clearance' && user?.['@type'] === 'MAKLER' && (
              <ErrorBoundary>
                <ClearanceAssign user={user} loading={loading} />
              </ErrorBoundary>
            )}

            {currentTab === 'permissions' && userAuth?.role === 'OWNER' && (
              <ErrorBoundary>
                <PartnerSettings permissions={role?.permission} />
              </ErrorBoundary>
            )}
            {currentTab === 'widget' && userAuth?.role === 'OWNER' && (
              <ErrorBoundary>
                <WidgetSettings
                  permissions={role?.permission}
                  role={role}
                  setUserRoleDetails={setUserRoleDetails}
                  reload={reload}
                />
              </ErrorBoundary>
            )}
            {currentTab === 'advanced' && userAuth?.role === 'OWNER' && (
              <ErrorBoundary>
                <Advanced permissions={role?.permission} role={role} />
              </ErrorBoundary>
            )}
            {currentTab === 'webhook' && userAuth?.role === UserRoleEnum.MANAGEMENT && (
              <ErrorBoundary>
                <ManagementWebhook
                  webhook={user?.webhook}
                  data={user}
                  reload={reload}
                  from={'profile'}
                />
              </ErrorBoundary>
            )}

            {currentTab === 'role' && (
              <ErrorBoundary>
                <Roles permissions={role?.permission} />
              </ErrorBoundary>
            )}
            {console.log(router.query.slug)}
            {clearance &&
              user?.userClearanceStatus !== 'APPROVED' &&
              router.query.slug !== 'webhook' && (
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
                    <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                      <Box>
                        <Button variant="contained" onClick={handleConfirmationOpen}>
                          Approve
                        </Button>
                      </Box>
                      <Box>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => setDeclineState(true)}>
                          Decline
                        </Button>
                      </Box>
                    </Stack>
                  </Container>
                </Box>
              )}
          </Card>
        </Box>
        <AlertDialog
          loading={actionLoading}
          open={confiremationAlert}
          close={handleConfirmationClose}
          save={partnerApproved}
          title="Sind Sie sicher, dass Sie diese Aktion ausführen möchten"
          content="Wenn Sie diese Aktion durchführen, bedeutet dies, dass Sie alle Dokumente und Informationen des Partners genehmigen"
        />
      </Stack>
      <MuiDrawer open={declineState} onClose={() => setDeclineState(false)}>
        <Stack direction="row" justifyContent={'space-between'} alignItems={'center'}>
          <Typography as="h4" variant="h4">
            Decline Partner
          </Typography>
          <Icon
            icon="mdi:close"
            width="25"
            height="25"
            style={{ cursor: 'pointer' }}
            onClick={() => setDeclineState(false)}
          />
        </Stack>

        <Box mt={8}>
          <FormControl fullWidth>
            <Typography as="p" variant="label2" mb={1}>
              Reason
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={declineNote}
              onChange={(e) => setDecLineNote(e.target.value)}
              multiline
              rows={4}
              draggable
            />
          </FormControl>
          <Box>
            <Button
              variant="contained"
              sx={{ marginTop: '1.5rem' }}
              onClick={handleDecline}
              disabled={dactionLoading}>
              <Translations text="COMMON.SUBMIT" />{' '}
              {dactionLoading && <CircularProgress size={18} sx={{ marginLeft: '10px' }} />}
            </Button>
          </Box>
        </Box>
      </MuiDrawer>
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default NewDetails;

const InfoCard = ({ label, subtitle, value }) => {};
