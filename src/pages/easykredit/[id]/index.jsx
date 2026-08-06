import Translations from '@/layouts/components/Translations';
import { archiveLoanApp, deleteLoanApp, getEasyCreditLoanApi } from '@/services/api/private';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import DialogAlert from '@/views/components/DialogAlert';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';
import MuiModal from '@/views/components/molecules/MuiModal';
import EasyCreditOffers from '@/views/components/templates/EasyCreditOffers';
import ApplicationRoles from '@/views/pages/dashboard/partner/applicant/ApplicationRoles';
import LoanAppMoreInfo from '@/views/pages/dashboard/partner/applicant/LoanAppMoreInfo';
import LoanAppTextInfo from '@/views/pages/dashboard/partner/applicant/LoanAppTextInfo';
import NoRecord from '@/images/NoRecord.jpg';

import PersonalLoan from '@/views/pages/PersonalLoan/PersonalLoan';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Container,
  Drawer,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
  CircularProgress
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import { toast, ToastContainer } from 'react-toastify';
import Image from 'next/image';

function Index() {
  const [loading, setLoading] = React.useState(true);
  const [customer, setCustomer] = React.useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [exportSideBar, setExportSideBar] = React.useState(false);
  const [loanBasicInfo, setLoanBasicInfo] = React.useState({});
  const [notes, setNotes] = React.useState(null);
  const open = Boolean(anchorEl);
  const router = useRouter();
  const { id } = router.query;
  const [reassignAgent, setReassignAgent] = React.useState(false);
  const [stageChange, setStageChange] = React.useState(false);
  const [deleteConfermation, setDeleteConfermation] = React.useState(false);
  const [offerModal, setOfferModal] = React.useState(false);
  const handleOfferModalOpen = () => setOfferModal(true);
  const handleOfferModalClose = () => setOfferModal(false);
  const [reload, setReload] = React.useState(false);
  const [easyCreditData, setEasyCreditData] = React.useState(null);
  const [formData, setFormData] = React.useState(null);
  const [appError, setAppError] = React.useState({});
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const exportToEuropace = () => {
    setExportSideBar(true);
    handleClose();
  };
  const closeExportSideBAr = () => {
    setExportSideBar(false);
  };

  const archiveApp = async (id) => {
    setLoading(true);
    try {
      let res = await archiveLoanApp(id);
      if (res && res.success) {
        setLoading(false);
        router.push('/easykredit');
        toast.success('Successfully archive the loan application');
      } else {
        toast.error('Failed to archive loan application');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const deleteApp = async (id) => {
    setLoading(true);
    try {
      let res = await deleteLoanApp(id);
      if (res && res.success) {
        // debugger;
        setDeleteConfermation(false);
        setLoading(false);
        router.push('/easykredit');
        toast.success('Successfully deleted the loan application');
      } else {
        setLoading(false);

        toast.error('Failed to delete loan application');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error);
    }
  };

  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };

  const getApplicationInfo = async () => {
    try {
      if (id) {
        let res = await getEasyCreditLoanApi(id);
        if (res && res.success) {
          setEasyCreditData(res?.data?.application);
          setCustomer(res?.data?.customer);
          setLoanBasicInfo(res?.data?.basicInfo);
          setFormData(res?.data?.application);
        } else {
          console.log('FAILED TO FETCH APPLICATION DATA', res);
          if (res && !res.success && res?.data?.error?.code) {
            if (res?.data?.error?.code === 'NOT_FOUND') {
              setAppError({ message: 'NOT_FOUND' });
            }
            if (res?.data?.error?.code === 'INVALID_ID') {
              setAppError({ message: 'INVALID_ID' });
            }
            if (res?.data?.error?.code === 'PERMISSION_DENIED') {
              setAppError({ message: 'PERMISSION_DENIED' });
            }
          }
          setLoading(false);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    getApplicationInfo();
  }, [reload]);

  if (loading) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center">
        <CircularProgress />
      </Stack>
    );
  }

  if (!loading && appError?.message) {
    return (
      <>
        <Stack
          direction="column"
          sx={{ height: '80vh' }}
          justifyContent={'center'}
          alignItems="center"
          gap={4}>
          <Box>
            <Image src={NoRecord} alt="no-record" width="200" height="200" />
          </Box>
          <Typography variant="h6" mb={2}>
            <Translations text="APPLICANT_FORM.INVALID_ID_PAGE" />
          </Typography>
          {appError?.message === 'PERMISSION_DENIED' && (
            <Typography variant="h6">
              <Translations text="APPLICANT_FORM.PERMISSION_ERROR" />
            </Typography>
          )}
        </Stack>
        <ToastContainer position="bottom-left" />
      </>
    );
  }

  if (easyCreditData) {
    return (
      <>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={12} md={12} lg={9}>
            <>
              <Stack
                direction={'row'}
                gap={2}
                alignItems={'center'}
                // mb={1}
                sx={{ position: 'sticky', top: 0, zIndex: 1, background: '#fff', py: 1 }}>
                <Typography as="h4" variant="h6">
                  <Translations text="MENU.PERSONAL_LOAN" />
                </Typography>
                <Box ml="auto">
                  <IconButton onClick={handleClick}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={25}
                      height={25}
                      viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M14 18a2 2 0 1 1-4 0a2 2 0 0 1 4 0m0-6a2 2 0 1 1-4 0a2 2 0 0 1 4 0m-2-4a2 2 0 1 0 0-4a2 2 0 0 0 0 4"></path>
                    </svg>
                  </IconButton>
                  <Menu
                    id="basic-menu"
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleClose}
                    slotProps={{
                      list: {
                        'aria-labelledby': 'basic-button'
                      }
                    }}>
                    <MenuItem onClick={exportToEuropace}>
                      {' '}
                      <Translations text="LOAN_APPLICATION.EXPORT_TO_EUROPACE" />
                    </MenuItem>

                    <Link href={`/easybaufi/${id}/export/list`} style={{ display: 'block' }}>
                      <MenuItem
                        sx={{ paddingLeft: '0.6rem' }}
                        onClick={(e) => {
                          handleClose();
                        }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          style={{ marginRight: '8px' }}>
                          <g
                            fill="none"
                            stroke="black"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}>
                            <path strokeDasharray={2} strokeDashoffset={2} d="M4 5h0.01">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                dur="0.1s"
                                values="2;0"></animate>
                            </path>
                            <path strokeDasharray={14} strokeDashoffset={14} d="M8 5h12">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.1s"
                                dur="0.2s"
                                values="14;0"></animate>
                            </path>
                            <path strokeDasharray={2} strokeDashoffset={2} d="M4 10h0.01">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.3s"
                                dur="0.1s"
                                values="2;0"></animate>
                            </path>
                            <path strokeDasharray={14} strokeDashoffset={14} d="M8 10h12">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.4s"
                                dur="0.2s"
                                values="14;0"></animate>
                            </path>
                            <path strokeDasharray={2} strokeDashoffset={2} d="M4 15h0.01">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.6s"
                                dur="0.1s"
                                values="2;0"></animate>
                            </path>
                            <path strokeDasharray={14} strokeDashoffset={14} d="M8 15h12">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.7s"
                                dur="0.2s"
                                values="14;0"></animate>
                            </path>
                            <path strokeDasharray={2} strokeDashoffset={2} d="M4 20h0.01">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="0.9s"
                                dur="0.1s"
                                values="2;0"></animate>
                            </path>
                            <path strokeDasharray={14} strokeDashoffset={14} d="M8 20h12">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                begin="1s"
                                dur="0.2s"
                                values="14;0"></animate>
                            </path>
                          </g>
                        </svg>{' '}
                        <Translations text="EXPORT_LIST" />
                      </MenuItem>
                    </Link>
                    <MenuItem
                      sx={{ color: '#f00', paddingLeft: '0.6rem' }}
                      onClick={(e) => {
                        archiveApp(id);
                        handleClose();
                      }}>
                      <Icon
                        icon="tabler:archive"
                        width="18px"
                        height="18px"
                        style={{ marginRight: '8px' }}
                      />{' '}
                      <Translations text="LOAN_APPLICATION.ARCHIVE" />
                    </MenuItem>
                    <MenuItem
                      sx={{ color: '#f00', paddingLeft: '0.6rem' }}
                      onClick={(e) => {
                        handleOpenDeleteConfirmation(true);
                        handleClose();
                      }}>
                      <Icon
                        icon="tabler:trash"
                        width="18px"
                        height="18px"
                        style={{ marginRight: '8px' }}
                      />{' '}
                      <Translations text="LOAN_APPLICATION.DELETE" />
                    </MenuItem>
                  </Menu>
                </Box>
              </Stack>

              <PersonalLoan
                setCustomer={setCustomer}
                customer={customer}
                setLoanBasicInfo={setLoanBasicInfo}
                reload={reload}
                easyCreditData={easyCreditData}
                formData={formData}
                loading={loading}
              />

              <Box sx={{ textAlign: 'right' }}>
                <Button variant="contained" onClick={handleOfferModalOpen}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    style={{ marginRight: '10px' }}>
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="m15.167 1l.598 1.118c.404.755.606 1.133.472 1.295c-.133.162-.573.031-1.454-.23A9.8 9.8 0 0 0 12 2.78c-5.247 0-9.5 4.128-9.5 9.22a8.97 8.97 0 0 0 1.27 4.61M8.834 23l-.598-1.118c-.404-.756-.606-1.134-.472-1.295c.133-.162.573-.032 1.454.23c.88.261 1.815.402 2.783.402c5.247 0 9.5-4.128 9.5-9.22a8.97 8.97 0 0 0-1.27-4.609"></path>
                  </svg>
                  Aktualisieren
                </Button>
              </Box>
            </>
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={3}>
            <Stack
              direction={'row'}
              gap={2}
              alignItems={'center'}
              // mb={1}
              sx={{ position: 'sticky', top: 0, zIndex: 1, background: '#fff', py: 1 }}>
              <Typography as="h4" variant="h6">
                <Translations text="MORE_INFO" />
              </Typography>
              <Box ml="auto">
                <IconButton sx={{ opacity: 0 }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={25}
                    height={25}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M14 18a2 2 0 1 1-4 0a2 2 0 0 1 4 0m0-6a2 2 0 1 1-4 0a2 2 0 0 1 4 0m-2-4a2 2 0 1 0 0-4a2 2 0 0 0 0 4"></path>
                  </svg>
                </IconButton>
              </Box>
            </Stack>
            <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} />

            <LoanAppTextInfo loanAppId={id} data={loanBasicInfo?.note} setNotes={setNotes} />
          </Grid>
        </Grid>

        <MuiModal
          open={offerModal}
          close={handleOfferModalClose}
          title={'Angebote'}
          styleProps={{ minHeight: '95vh', width: { xs: '100%', sm: '90%' } }}>
          <EasyCreditOffers id={id} />
        </MuiModal>

        <MuiDrawer open={exportSideBar} onClose={closeExportSideBAr} title="Export to Europace">
          <ExportToEuropace
            application={{
              id: id,
              email: customer?.email
                ? customer?.email
                : customer?.contacts && Array.isArray(customer?.contacts)
                  ? customer?.contacts.find((c) => c['@type'] === 'EMAIL')?.value || ''
                  : '',
              firstName: customer?.firstName || '',
              secondName: customer?.lastName || ''
            }}
            seriveType="KREDIT_SMART"
            close={closeExportSideBAr}
          />
        </MuiDrawer>
        <DialogAlert
          title="Sind Sie sicher, dass Sie dies löschen wollen?"
          subtitle={
            'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
          }
          open={deleteConfermation}
          close={() => handleOpenDeleteConfirmation(false)}
          primaryBtnText={'WEITER'}
          action={() => deleteApp(id)}
        />
        <ToastContainer position="bottom-left" />
      </>
    );
  }
}

export default Index;
