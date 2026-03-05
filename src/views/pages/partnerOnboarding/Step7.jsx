import { Fragment, useEffect, useState } from 'react';
import Organization from '../profile/Organization';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import { completeOnboarding } from '@/services/api/private';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import { Box, Typography, Button, Stack, CircularProgress } from '@mui/material';
import { set } from 'lodash';

// import { setLocale } from 'yup';

const Step7 = ({
  steps,
  activeStep,
  handleBack,
  handleNext,
  userId,
  submitForm,
  setSubmitForm,
  userData,
  profileId,
  permissions
}) => {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const handleSubmit = async () => {
    setLoading(true);
    try {
      let res = await completeOnboarding();
      if (res && res.success) {
        toast.success('Onboarding completed successfully');
        window.location.href = '/profile'; // Redirect to dashboard after successful onboarding
      } else {
        setLoading(false);
        toast.error('Failed to complete onboarding. Please try again.', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    } catch (error) {
      setLoading(false);

      toast.error('An error occurred while submitting the form. Please try again.', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  return (
    <Fragment>
      {permissions?.enableCompany ? (
        <Organization
          profileData={userData}
          user={user}
          profileId={profileId}
          handleBack={handleBack}
          handleNext={handleNext}
          activeStep={activeStep}
        />
      ) : (
        <Box sx={{ textAlign: 'center', padding: '2rem' }}>
          <Typography variant="h4" mb={2}>
            <Translations text="COMMON.NO_COMPANY_REQUIRED" />
          </Typography>
          <Stack direction="row" justifyContent="center" spacing={2} mt={8}>
            <Button variant="contained" onClick={handleSubmit} disabled={loading}>
              <Translations text="COMMON.SUBMIT" />{' '}
              {loading && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
            </Button>
            {handleBack && (
              <Box mt={5}>
                <Button variant="outlined" onClick={handleBack} size="medium">
                  <Translations text="COMMON.BACK" />
                </Button>
              </Box>
            )}
          </Stack>
        </Box>
      )}
    </Fragment>
  );
};

export default Step7;
