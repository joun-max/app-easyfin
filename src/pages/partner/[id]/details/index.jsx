import RequestAcceptDetails from '@/views/pages/dashboard/partner/RequestAcceptDetails';
// import Details from '@/views/pages/dashboard/partner/Details';
// import React from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import React, { useEffect, useState, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { getPartnerApprovedProfile, getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import NotFound from '@/images/NoRecord.jpg';
import {
  CircularProgress,
  Stack,
  Box,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Backdrop
} from '@mui/material';

import { useRouter } from 'next/router';
import ProfileDetails from '@/views/pages/profile/profileDetails';
import { useAuth } from '@/hooks/useAuth';
import { partnerChangeStatusApi, showPartnerApi, switchUser } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import Image from 'next/image';
import NewDetails from '@/views/pages/profile/NewDetails';
import { AclSubjectEnum } from '@/configs/acl';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import { authChannel } from '@/utils/authChannel';

function Index({ role }) {
  const { user, setUser, setImpersonated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [bLoading, setBLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [userRoleDetails, setUserRoleDetails] = useState(null);
  const [expandAll, setExpandAll] = useState(false);
  const router = useRouter();
  const id = router.query.id;
  const divRef = useRef();
  const [anchorEl, setAnchorEl] = React.useState({});
  const [ProfileNotFound, setProfileNotFound] = useState(false);
  const [reload, setReload] = useState(false);
  const [appError, setAppError] = useState({});

  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };
  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };

  const handleDownloadPdf = async () => {
    setExpandAll(true);
    const div = divRef.current;
    setTimeout(async () => {
      const canvas = await html2canvas(div, {
        scrollY: -window.scrollY,
        useCORS: true, // Ensure cross-origin images are allowed
        scale: 2 // Reduce scaling for better quality (1-2 range)
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.6); // Adjust quality to 0.6 (60% quality)

      const pdf = new jsPDF('p', 'mm', 'a4'); // Create a new PDF document in portrait mode
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // Calculate the aspect ratio of the canvas to fit in the PDF
      const ratio = imgWidth / pdfWidth;
      const newHeight = imgHeight / ratio;

      let heightLeft = newHeight;
      let position = 0;

      // Add the first page
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, newHeight, undefined, 'FAST'); // Use JPEG and 'FAST' compression
      heightLeft -= pdfHeight;

      // Loop over to add additional pages if the content height exceeds one page
      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, newHeight, undefined, 'FAST'); // Add the remaining pages
        heightLeft -= pdfHeight;
      }

      pdf.save(`Easyfin-${userData.firstName}-${userData.lastName}.pdf`); // Download the PDF file
    }, 300);
    // Use html2canvas to capture the div content as a canvas with reduced quality
  };

  const getData = async () => {
    try {
      let res = await showPartnerApi(id);
      if (res && res.success) {
        setUserData(res?.data?.partner);
        setProfileId(res?.data?.profileId);
        setUserRoleDetails(res?.data?.userRole);
        setProfileNotFound(false);
        setLoading(false);
      } else {
        if (res && !res.success && res?.error?.code) {
          if (res?.error?.code === 'NOT_FOUND' || res?.error?.code === 'USER_ROLE_NOT_FOUND') {
            setAppError({ message: 'NOT_FOUND' });
          }
          if (res?.error?.code === 'INVALID_ID') {
            setAppError({ message: 'INVALID_ID' });
          }
          if (res?.error?.code === 'PERMISSION_DENIED') {
            setAppError({ message: 'PERMISSION_DENIED' });
          }
          if (res?.error?.code === 'PERMISSION_ERROR') {
            setAppError({ message: 'PERMISSION_DENIED' });
          }
        }
        if (
          res &&
          !res.success &&
          (res?.error?.code === 'NOT_FOUND' || res?.error?.code === 'INVALID_ROLE_ID')
        ) {
          setProfileNotFound(true);
          toast.error('Profile not found');
        } else {
          toast.error('Failed to fetch profile data');
        }
      }
    } catch (error) {
      toast.error('Somthing went wrong!');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [id, reload, router]);

  const switchAccount = async (roleId, userId) => {
    setBLoading(true);
    try {
      let res = await switchUser(roleId, userId);
      if (res && res.success) {
        localStorage.setItem('userData', JSON.stringify(res.data.user));
        localStorage.removeItem('LoanListFilters');
        localStorage.setItem('impersonated', JSON.stringify(true));
        setImpersonated(true);
        setUser({
          ...res.data.user,
          role: res.data.user?.roleData?.role || 'CUSTOMER'
        });
        authChannel.postMessage({
          type: 'AUTH_CHANGED'
        });
        router.push('/dashboard');
      } else {
        setBLoading(false);
        toast.error('Failed to switch account');
      }
    } catch (error) {
      console.log('CATCH_ERROR', error);
      setBLoading(false);

      toast.error('Failed to switch account');
    }
  };

  const changePartnerStatus = async (id, status) => {
    try {
      setBLoading(true);
      let res = await partnerChangeStatusApi(id, { status });
      if (res && res.success) {
        setUserRoleDetails((prev) => ({ ...prev, active: status }));
        toast.success(<Translations text="TOAST_MSG.PARTNER_STATUS_SUCCESS" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        toast.error(<Translations text="TOAST_MSG.PARTNER_STATUS_FAILED" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    } catch (error) {
      console.log('CATCH ERROR CHANGE PARTNER STATUS', error);
    } finally {
      setBLoading(false);
    }
  };

  if (loading) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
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
            <Image src={NotFound} alt="no-record" width="200" height="200" />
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

  // return <RequestAcceptDetails id={id} />;
  if (!ProfileNotFound) {
    return (
      <>
        <Stack direction="row" justifyContent="space-between" mb={5}>
          <Box>
            <Typography as="h3" variant="h5">
              <Translations text="COMMON.AGENT_INFO" />
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 5 }}>
            <IconButton onClick={(e) => handleActionClick(id, e)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={28}
                height={28}
                viewBox="0 0 24 24"
                style={{ transform: 'rotate(90deg)' }}>
                <g fill="currentColor">
                  <path d="M7 14a2 2 0 1 0 0-4a2 2 0 0 0 0 4m7-2a2 2 0 1 1-4 0a2 2 0 0 1 4 0m3 2a2 2 0 1 0 0-4a2 2 0 0 0 0 4"></path>
                  <path
                    fillRule="evenodd"
                    d="M24 12c0 6.627-5.373 12-12 12S0 18.627 0 12S5.373 0 12 0s12 5.373 12 12m-2 0c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10"
                    clipRule="evenodd"></path>
                </g>
              </svg>
            </IconButton>
            <Menu
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              id={`b-${id}`}
              anchorEl={anchorEl[id]}
              open={Boolean(anchorEl[id])}
              onClose={(e) => handleActionClose(id, e)}
              MenuListProps={{
                'aria-labelledby': 'basic-button'
              }}>
              {(user.role === UserRoleEnum.OWNER || user.role.enableImpersonation) && (
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    switchAccount(id, userData?.id);
                    handleActionClose(id, e);
                  }}>
                  <Typography>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={25}
                      height={25}
                      style={{ marginRight: '8px' }}
                      viewBox="0 0 256 256">
                      <path
                        fill="currentColor"
                        d="m252.24 132.24l-24 24a6 6 0 0 1-8.48 0l-24-24a6 6 0 1 1 8.48-8.48L218 137.51V128A90 90 0 0 0 54.87 75.5a6 6 0 1 1-9.74-7A102 102 0 0 1 230 128v9.51l13.76-13.75a6 6 0 1 1 8.48 8.48m-41.39 55.26A102 102 0 0 1 26 128v-9.51l-13.76 13.75a6 6 0 0 1-8.48-8.48l24-24a6 6 0 0 1 8.48 0l24 24a6 6 0 1 1-8.48 8.48L38 118.49V128a89.65 89.65 0 0 0 24.49 61.64a77.53 77.53 0 0 1 40-31.38a46 46 0 1 1 51 0a77.5 77.5 0 0 1 40 31.41a89 89 0 0 0 7.58-9.17a6 6 0 1 1 9.74 7ZM128 154a34 34 0 1 0-34-34a34 34 0 0 0 34 34m0 64a90.24 90.24 0 0 0 56.57-20a66 66 0 0 0-113.13 0A89.58 89.58 0 0 0 128 218"></path>
                    </svg>
                    <Translations text="SWITCH_ACCOUNT" />
                  </Typography>
                </MenuItem>
              )}

              <MenuItem sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}>
                {userRoleDetails?.active ? (
                  <Typography
                    color="error"
                    onClick={(e) => {
                      changePartnerStatus(id, false);
                      handleActionClose(id, e);
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '5px' }}>
                      <path
                        fill="#f00"
                        fillRule="evenodd"
                        d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1S1 5.925 1 12s4.925 11 11 11m-1.414-11l-3.293 3.293l1.414 1.414L12 13.414l3.293 3.293l1.414-1.414L13.414 12l3.293-3.293l-1.414-1.414L12 10.586L8.707 7.293L7.293 8.707z"
                        clipRule="evenodd"></path>
                    </svg>
                    <Translations text="COMMON.DE_ACTIVATE" /> partner
                  </Typography>
                ) : (
                  <Typography
                    onClick={(e) => {
                      changePartnerStatus(id, true);
                      handleActionClose(id, e);
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '5px' }}>
                      <path
                        fill="currentColor"
                        d="M23 12c0 6.075-4.925 11-11 11S1 18.075 1 12S5.925 1 12 1s11 4.925 11 11M9.305 18.11l9.402-9.403l-1.414-1.414l-7.883 7.883l-2.476-3.01l-1.511 1.31l3.882 4.633z"></path>
                    </svg>
                    <Translations text="COMMON.ACTIVATE" /> partner
                  </Typography>
                )}
              </MenuItem>
              <Link
                href={`/settings/activity?partner=${id}`}
                style={{ display: 'block' }}
                prefetch={false}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    handleActionClose(id, e);
                  }}>
                  <Typography>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      style={{ marginRight: '8px' }}
                      viewBox="0 0 24 24">
                      <g
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        color="currentColor">
                        <path d="M4.318 19.682C3 18.364 3 16.242 3 12s0-6.364 1.318-7.682S7.758 3 12 3s6.364 0 7.682 1.318S21 7.758 21 12s0 6.364-1.318 7.682S16.242 21 12 21s-6.364 0-7.682-1.318"></path>
                        <path d="M6 12h2.5l2-4l3 8l2-4H18"></path>
                      </g>
                    </svg>
                    Activity
                  </Typography>
                </MenuItem>
              </Link>
              <Link href={`/partner/${id}/approved`} style={{ display: 'block' }} prefetch={false}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    handleActionClose(id, e);
                  }}>
                  <Typography>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      style={{ marginRight: '8px' }}
                      viewBox="0 0 24 24">
                      <path
                        fill="#28C76F"
                        fillRule="evenodd"
                        d="M10.586 2.1a2 2 0 0 1 2.7-.116l.128.117L15.314 4H18a2 2 0 0 1 1.994 1.85L20 6v2.686l1.9 1.9a2 2 0 0 1 .116 2.701l-.117.127l-1.9 1.9V18a2 2 0 0 1-1.85 1.995L18 20h-2.685l-1.9 1.9a2 2 0 0 1-2.701.116l-.127-.116l-1.9-1.9H6a2 2 0 0 1-1.995-1.85L4 18v-2.686l-1.9-1.9a2 2 0 0 1-.116-2.701l.116-.127l1.9-1.9V6a2 2 0 0 1 1.85-1.994L6 4h2.686z"
                        className="duoicon-secondary-layer"
                        opacity={0.3}></path>
                      <path
                        fill="#3fe35b"
                        fillRule="evenodd"
                        d="m15.079 8.983l-4.244 4.244l-1.768-1.768a1 1 0 1 0-1.414 1.415l2.404 2.404a1.1 1.1 0 0 0 1.556 0l4.88-4.881a1 1 0 0 0-1.414-1.414"
                        className="duoicon-primary-layer"></path>
                    </svg>
                    Approved profile
                  </Typography>
                </MenuItem>
              </Link>
            </Menu>
            {/* <Button variant="contained" onClick={handleDownloadPdf}>
              <Icon icon="tabler:download" fontSize={18} style={{ marginRight: '5px' }} />
              Exportieren
            </Button> */}
          </Box>
        </Stack>

        <ErrorBoundary>
          <NewDetails
            user={userData}
            loading={loading}
            role={userRoleDetails}
            setUserRoleDetails={setUserRoleDetails}
            reload={setReload}
          />
        </ErrorBoundary>
        <Backdrop open={bLoading} sx={{ zIndex: 9999 }}>
          <CircularProgress />
        </Backdrop>
      </>
    );
  } else {
    return (
      <>
        <Stack
          direction="column"
          sx={{ height: '80vh' }}
          justifyContent={'center'}
          alignItems="center"
          gap={4}>
          <Box>
            <Image src={NotFound} alt="no-record" width="200" height="200" />
          </Box>
          <Typography variant="h6">
            <Translations text="APPLICANT_FORM.INVALID_ID_PARTNER" />
          </Typography>
        </Stack>
        <ToastContainer position="bottom-left" />
      </>
    );
  }
}

Index.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_SHOW };

export default Index;

// export async function getServerSideProps(context) {
//   return { props: { id: context.query.id } };
// }
