import { Fragment, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';

import SteuerInformation from '../profile/SteuerInformation';
// import { setLocale } from 'yup';

const Step3 = ({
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
      <SteuerInformation
        profileData={userData}
        user={user}
        handleBack={handleBack}
        handleNext={handleNext}
        activeStep={activeStep}
      />
    </Fragment>
  );
};

export default Step3;
