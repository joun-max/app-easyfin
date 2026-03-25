import { Fragment, useEffect, useState } from 'react';
import Provision from '../profile/Provision';
import { useAuth } from '@/hooks/useAuth';

// import { setLocale } from 'yup';

const Step6 = ({
  steps,
  activeStep,
  handleBack,
  handleNext,
  userId,
  submitForm,
  setSubmitForm,
  userData,
  profileId,
  
}) => {
  const { user } = useAuth();
  return (
    <Fragment>
      <Provision
        profileData={userData}
        user={user}
        profileId={profileId}
        handleBack={handleBack}
        handleNext={handleNext}
        activeStep={activeStep}
      />
    </Fragment>
  );
};

export default Step6;
