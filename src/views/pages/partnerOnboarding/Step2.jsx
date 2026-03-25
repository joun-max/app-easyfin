import { Fragment, useEffect, useState } from 'react';

import Qualification from '../profile/Qualification';
import { useAuth } from '@/hooks/useAuth';

// import { setLocale } from 'yup';

const Step2 = ({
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
  return (
    <Fragment>
      <Qualification
        profileData={userData}
        user={user}
        handleBack={handleBack}
        handleNext={handleNext}
        activeStep={activeStep}
      />
    </Fragment>
  );
};

export default Step2;
