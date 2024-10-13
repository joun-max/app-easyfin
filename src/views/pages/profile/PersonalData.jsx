import React, { useEffect, useState } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import Loading from '@/views/layouts/Loading';
import { getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import { CircularProgress, Stack } from '@mui/material';
import Qualification from './Qualification';

function PersonalData() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const { user } = useAuth();
  const getData = async () => {
    try {
      let roleId = user.roleId;

      let res = await getPartnerProfile(roleId);
      if (res && res.success) {
        setUserData(res.data.partner);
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
          {!loading && <ProfileForm profileData={userData} user={user} />}
        </ErrorBoundary>
      </AccordianComp>

      <Qualification profileData={userData} user={user} />
    </>
  );
}

export default PersonalData;
