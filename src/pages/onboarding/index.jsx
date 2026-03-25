import { useAuth } from '@/hooks/useAuth';
import PartnerOnboarding from '@/views/pages/partnerOnboarding';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
// import { ApiOnboarding } from '@/services/api/ApiOnboarding';
import { Backdrop, Box, CircularProgress, Container, Skeleton, Stack } from '@mui/material';
import configs from '@/configs/config';
import { toast, ToastContainer } from 'react-toastify';
import { getPartnerProfile } from '@/services/api/private/profile';

const Details = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [permissions, setPermission] = useState({});
  const { user } = useAuth();
  const { q, slug } = router.query;
  const [step, setStep] = useState('intro');

  const getData = async () => {
    try {
      let roleId = user.roleId;

      let res = await getPartnerProfile(roleId);
      if (res && res.success) {
        setUserData(res.data.partner);
        setProfileId(res.data.profileId);
        setPermission(res?.data?.permissions);

        if (res?.data?.onBoardingStep) {
          //   setStep(res?.data?.onBoardingStep);
          setStep(onboardingStepMaping(res?.data?.onBoardingStep));
        }
        setLoading(false);
      } else {
        toast.error('Failed to fetch profile data');
      }
    } catch (error) {
      toast.error('Somthing went wrong!');
      console.error(error);
    }
  };
  const onboardingStepMaping = (step) => {
    switch (step) {
      case 0:
        return 'intro';

      case 1:
        return 'makler-information';

      case 2:
        return 'steuerinformation';

      case 3:
        return 'document';

      case 4:
        return 'provision';

      case 5:
        return 'company';

      case 6:
        return 'company';

      default:
        return 'intro';
    }
  };

  useEffect(() => {
    getData();
  }, [router]);

  return (
    <>
      {!loading && (
        <PartnerOnboarding
          activestep={step}
          userId={user.id}
          userData={userData}
          profileId={profileId}
          permissions={permissions}
        />
      )}
      {loading && (
        <Container maxWidth="lg">
          <Stack
            direction="column"
            sx={{
              minHeight: '90dvh',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
            <Box>
              <CircularProgress />
            </Box>
          </Stack>
        </Container>
      )}
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default Details;
