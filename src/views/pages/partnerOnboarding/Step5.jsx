import { Fragment, useEffect, useState } from 'react';
import Documents from '../profile/Documents';
import { useAuth } from '@/hooks/useAuth';

const Step5 = ({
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
  const { user } = useAuth();
  const [reload, setReload] = useState(false);
  return (
    <Fragment>
      <Documents
        profileData={userData}
        user={user}
        profileId={profileId}
        setReload={setReload}
        handleBack={handleBack}
        handleNext={handleNext}
        activeStep={activeStep}
      />
    </Fragment>
  );
};

export default Step5;
