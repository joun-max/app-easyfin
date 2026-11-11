import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { getPartnerApprovedProfile, getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import { CircularProgress, Stack, Box, Typography, Button } from '@mui/material';

import { useRouter } from 'next/router';
import ProfileDetails from '@/views/pages/profile/profileDetails';
import { useAuth } from '@/hooks/useAuth';
import { AclSubjectEnum } from '@/configs/acl';
import Translations from '@/layouts/components/Translations';

function ApprovedProfile() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);

  const router = useRouter();
  const id = router.query.id;

  const getData = async () => {
    try {
      let res = await getPartnerApprovedProfile(id);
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

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            Vom Partner genehmigtes Profil
          </Typography>
        </Box>
        <Stack direction="row" justifyContent={'flex-end'}>
          {typeof window !== 'undefined' && window.history.length > 1 && (
            <Button variant="outlined" color="secondary" onClick={() => router.back()}>
              <Translations text="COMMON.BACK" />
            </Button>
          )}
        </Stack>
      </Stack>
      <ErrorBoundary>
        <ProfileDetails
          loading={loading}
          userData={userData}
          profileId={profileId}
          disabled={true}
        />
      </ErrorBoundary>
    </>
  );
}

ApprovedProfile.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_SHOW };

export default ApprovedProfile;
