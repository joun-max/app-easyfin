import React, { useEffect, useState } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { useAuth } from '@/hooks/useAuth';
import { toast, ToastContainer } from 'react-toastify';
import Loading from '@/views/layouts/Loading';
import { getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import { CircularProgress, Stack } from '@mui/material';
import Qualification from './Qualification';
import SteuerInformation from './SteuerInformation';
import Documents from './Documents';
import Provision from './Provision';
import Organization from './Organization';

function PersonalData() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const { user } = useAuth();
  const getData = async () => {
    try {
      let roleId = user.roleId;

      let res = await getPartnerProfile(roleId);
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
  }, []);

  return (
    <>
      <AccordianComp id="panel1" header="Personen- und Kontaktdaten">
        <ErrorBoundary>
          {loading && (
            <Stack direction="column" minHeight="250px" justifyContent="center" alignItems="center">
              <CircularProgress />
            </Stack>
          )}
          {!loading && <ProfileForm profileData={userData} user={user} profileId={profileId} />}
        </ErrorBoundary>
      </AccordianComp>

      <Qualification profileData={userData} user={user} />

      <SteuerInformation profileData={userData} user={user} />

      <Documents profileData={userData} user={user} profileId={profileId} />

      <Provision profileData={userData} user={user} profileId={profileId} />
      <Organization profileData={userData} user={user} profileId={profileId} />
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default PersonalData;
