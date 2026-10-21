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
import { useRouter } from 'next/router';
import SocialMedia from './SocialMedia';
import Translations from '@/layouts/components/Translations';
import DiginalSignature from './DiginalSignature';
import WeiterbildungTab from '../partnerOnboarding/profile/WeiterbildungTab';



function PersonalData({ role }) {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [permissions, setPermission] = useState({});
  const { user } = useAuth();
  const router = useRouter();
  const { q, slug } = router.query;
  const [reload, setReload] = useState(false);
  const [expanded, setExpanded] = React.useState('panel1');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
    if (slug) {
      router.push({
        pathname: `/profile/${slug}`,
        query: { q: panel }
      });
    } else {
      router.push({
        pathname: '/profile',
        query: { q: panel }
      });
    }
  };

  useEffect(() => {
    if (q) {
      setExpanded(q);
    } else {
      setExpanded('personen-kontaktdaten');
    }
  }, [q]);

  const getData = async () => {
    try {
      let roleId = user.roleId;

      let res = await getPartnerProfile(roleId);
      if (res && res.success) {
        setUserData(res.data.partner);
        setProfileId(res.data.profileId);
        setPermission(res?.data?.permissions);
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
  }, [reload,q]);

  return (
    <>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="personen-kontaktdaten"
        header="Personen- und Kontaktdaten">
        <ErrorBoundary>
          {loading && (
            <Stack direction="column" minHeight="250px" justifyContent="center" alignItems="center">
              <CircularProgress />
            </Stack>
          )}
          {!loading && <ProfileForm profileData={userData} user={user} profileId={profileId} />}
        </ErrorBoundary>
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="socialMedia"
        header={<Translations text="PARTNER.SOCIAL_MEDIA" />}>
        <SocialMedia profileData={userData} user={user} />
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="digitalSinature"
        header={<Translations text="PARTNER.DIGITAL_SIGNATURE" />}>
        <DiginalSignature profileData={userData} user={user} />
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="qualifikation"
        header="Qualifikation">
        <Qualification profileData={userData} user={user} />
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="weiterbildung"
        header="weiterbildung">
        <WeiterbildungTab profileData={userData} roleId={user?.roleId} profileId={profileId} getProfileData={setReload}  />
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="steuer-informationen"
        header="Steuer Informationen & Bank">
        <SteuerInformation profileData={userData} user={user} />
      </AccordianComp>

      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="dokumente"
        header="Dokumente">
        <Documents profileData={userData} user={user} profileId={profileId} setReload={setReload} />
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="provision"

        header="Provision">
        <Provision profileData={userData} user={user} profileId={profileId} />
      </AccordianComp>
      {!loading && permissions?.enableCompany && (
        <AccordianComp
          expanded={expanded}
          handleChange={handleChange}
          id="unternehmen"
          header="Unternehmen">
          <Organization profileData={userData} user={user} profileId={profileId} />
        </AccordianComp>
      )}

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
