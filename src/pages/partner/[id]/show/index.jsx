import RequestAcceptDetails from '@/views/pages/dashboard/partner/RequestAcceptDetails';
// import Details from '@/views/pages/dashboard/partner/Details';
// import React from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import React, { useEffect, useState, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { getPartnerApprovedProfile, getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import { CircularProgress, Stack, Box, Typography, Button } from '@mui/material';

import { useRouter } from 'next/router';
import ProfileDetails from '@/views/pages/profile/profileDetails';
import { useAuth } from '@/hooks/useAuth';
import { showPartnerApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';

function Index() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [expandAll, setExpandAll] = useState(false);
  const router = useRouter();
  const id = router.query.id;
  const divRef = useRef();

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
        setUserData(res.data.partner);
        setProfileId(res.data.profileId);

        setLoading(false);
      } else {
        toast.error('Failed to fetch profile data');
      }
    } catch (error) {
      toast.error('Somthing went wrong!');
      console.error(error);
    }
  };

  useEffect(() => {
    getData();
  }, [id]);
  // return <RequestAcceptDetails id={id} />;
  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="COMMON.AGENT_INFO" />
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={handleDownloadPdf}>
            <Icon icon="tabler:download" fontSize={18} style={{ marginRight: '5px' }} />
            Exportieren
          </Button>
        </Box>
      </Stack>
      <ErrorBoundary>
        {console.log(expandAll)}
        <ProfileDetails
          loading={loading}
          userData={userData}
          profileId={profileId}
          disabled={true}
          dref={divRef}
          expandAll={expandAll}
        />
      </ErrorBoundary>
    </>
  );
}

export default Index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
