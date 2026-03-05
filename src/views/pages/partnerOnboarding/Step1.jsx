import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import ErrorBoundary from '@/services/ErrorBoundary';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

const Step1 = ({
  steps,
  activeStep,
  handleBack,
  handleNext,
  userId,
  submitForm,
  setSubmitForm,
  userData,
  profileId
}) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  return (
    <ErrorBoundary>
      {loading && (
        <Stack direction="column" minHeight="250px" justifyContent="center" alignItems="center">
          <CircularProgress />
        </Stack>
      )}
      {!loading && (
        <ProfileForm
          profileData={userData}
          user={user}
          profileId={profileId}
          handleBack={handleBack}
          handleNext={handleNext}
          activeStep={activeStep}
        />
      )}
    </ErrorBoundary>
  );
};

export default Step1;
