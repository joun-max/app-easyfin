import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { getPartnerProfile } from '@/services/api/private/profile';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { Typography, Box, Card, CardHeader, CardContent, Button } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

function CompanyUserProfile() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const { user } = useAuth();
  const router = useRouter();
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);
  return (
    <>
      <Card>
        <CardHeader
          sx={{ paddingBottom: '3rem' }}
          title="Personen- und Kontaktdaten"
          action={
            <Link href={'/profile/compnay-details'}>
              <Button variant="outlined">
                <Translations text="COMPANY_DETAILS" />
              </Button>
            </Link>
          }
        />
        <CardContent>
          <Box>
            <ProfileForm profileData={userData} user={user} profileId={profileId} />
          </Box>
        </CardContent>
      </Card>
    </>
  );
}

export default CompanyUserProfile;
