import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { getPartnerProfile } from '@/services/api/private/profile';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { Typography, Box, Card, CardHeader, CardContent, Button, Tabs, Tab } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import PreferenceSettings from '../settings/PreferenceSettings';

function ManagementProfile() {
  const [value, setValue] = React.useState(0);
  const tabs = ['personendaten', 'preferences'];

  // const { slug } = router.query;
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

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
        <CardHeader sx={{ paddingBottom: '3rem' }} title="Personen- und Kontaktdaten" />
        <CardContent>
          <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={value}
                onChange={handleChange}
                indicatorColor="primary"
                textColor="inherit"
                variant="scrollable"
                scrollButtons="auto"
                aria-label="scrollable auto tabs example">
                <Tab sx={{ height: '60px' }} label="Personendaten" {...a11yProps(0)} />
                <Tab
                  sx={{ height: '60px' }}
                  label={<Translations text="MENU.PREFERENCES" />}
                  {...a11yProps(1)}
                />
              </Tabs>
            </Box>
            <CustomTabPanel value={value} index={0}>
              <ProfileForm profileData={userData} user={user} profileId={profileId} />
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1}>
              <PreferenceSettings />
            </CustomTabPanel>
          </Box>
        </CardContent>
      </Card>
    </>
  );
}

export default ManagementProfile;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}
