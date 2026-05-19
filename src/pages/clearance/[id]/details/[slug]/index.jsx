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
import { AclSubjectEnum } from '@/configs/acl';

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

function Index() {
  const { setUser, setImpersonated, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [bLoading, setBLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [userClearanceId, setUserClearanceId] = useState(null);
  const [userClearanceStatus, setUserClearanceStatus] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [userRoleDetails, setUserRoleDetails] = useState(null);
  const [expandAll, setExpandAll] = useState(false);
  const router = useRouter();
  const id = router.query.id;
  const slug = router.query.slug;
  const divRef = useRef();
  const [anchorEl, setAnchorEl] = React.useState({});
  const [ProfileNotFound, setProfileNotFound] = useState(false);
  const [reload, setReload] = useState(false);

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
        setUserClearanceId(res?.data?.clearanceId);
        setUserClearanceStatus(res?.data?.clearanceStatus);
        setUserRoleDetails(res?.data?.userRole);
        setProfileNotFound(false);
        setLoading(false);
      } else {
        if (res && !res.success && res?.error?.code === 'NOT_FOUND') {
          setProfileNotFound(true);
          toast.error('Profile not found');
        } else {
          toast.error('Failed to fetch profile data');
        }
      }
    } catch (error) {
      toast.error('Somthing went wrong!');
      console.error(error);
    }
  };

  useEffect(() => {
    getData();
  }, [id, reload]);

  const switchAccount = async (roleId, userId) => {
    setBLoading(true);
    try {
      let res = await switchUser(roleId, userId);
      if (res && res.success) {
        let ownerData = localStorage.getItem('userData');
        let ownerToken = localStorage.getItem('accessToken');
        localStorage.setItem('userParentData', ownerData);
        localStorage.setItem('userParentToken', ownerToken);
        localStorage.setItem('userData', JSON.stringify(res.data.user));

        localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));
        setImpersonated(true);
        setUser({
          ...res.data.user,
          accessToken: res.data.accessToken,
          role: res?.data?.user?.roleData?.role || 'CUSTOMER'
        });

        window.location.replace('/');
      } else {
        setBLoading(false);
        toast.error('Failed to switch account');
      }
    } catch (error) {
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
          <Box ml="auto">
            <Button variant="outlined" color="secondary" onClick={() => router.back()}>
              <Icon
                icon="si:arrow-left-duotone"
                width="25"
                height="25"
                style={{ marginRight: '10px' }}
              />
              <Translations text="COMMON.BACK" />
            </Button>
          </Box>
        </Stack>

        <ErrorBoundary>
          <NewDetails
            user={{
              ...userData,
              clearanceId: userClearanceId,
              userClearanceStatus: userClearanceStatus,
              webhook: userRoleDetails?.webhook
            }}
            slug={slug}
            loading={loading}
            clearance={true}
            reload={setReload}
          />
        </ErrorBoundary>
        <Backdrop open={bLoading} sx={{ zIndex: 9999 }}>
          <CircularProgress />
        </Backdrop>
        <ToastContainer position="bottom-left" />
      </>
    );
  } else {
    return (
      <Stack direction={'column'} justifyContent={'center'} alignItems={'center'} gap={'1.5rem'}>
        <Box>
          <Image src={NotFound} width={200} height={200} alt="Not-Found" />
        </Box>
        <Box>
          <Typography as="p" variant="label1">
            Not found
          </Typography>
        </Box>
      </Stack>
    );
  }
}

Index.acl = { action: 'manage', subject: AclSubjectEnum.CLEARANCE };

export default Index;

// export async function getServerSideProps(context) {
//   return { props: { id: context.query.id } };
// }
