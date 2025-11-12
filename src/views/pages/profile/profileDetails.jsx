import React, { useEffect, useState } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { useAuth } from '@/hooks/useAuth';
import { toast, ToastContainer } from 'react-toastify';
import Loading from '@/views/layouts/Loading';
import { getPartnerProfile } from '@/services/api/private/profile';
import ErrorBoundary from '@/services/ErrorBoundary';
import { Box, CircularProgress, Stack } from '@mui/material';
import Qualification from './Qualification';
import SteuerInformation from './SteuerInformation';
import Documents from './Documents';
import Provision from './Provision';
import Organization from './Organization';
import { useRouter } from 'next/router';

function ProfileDetails({
  loading,
  userData,
  profileId,
  disabled = false,
  dref = null,
  expandAll
}) {
  const { user } = useAuth();
  const defaultExpand = ['personen-kontaktdaten'];
  const expandEvery = [
    'personen-kontaktdaten',
    'qualifikation',
    'steuer-informationen',
    'dokumente',
    'provision',
    'unternehmen'
  ];

  const [expanded, setExpanded] = React.useState(defaultExpand);

  const handleChange = (panel) => (event, newExpanded) => {
    // setExpanded(newExpanded ? panel : false);

    setExpanded((prev) => (newExpanded ? [...prev, panel] : prev.filter((p) => p !== panel)));
  };
  useEffect(() => {
    if (expandAll) setExpanded(expandEvery);
  }, [expandAll]);
  return (
    <Box ref={dref}>
      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('personen-kontaktdaten')}
        handleChange={() => handleChange('personen-kontaktdaten')}
        id="personen-kontaktdaten"
        header="Personen- und Kontaktdaten">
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
              disabled={disabled}
            />
          )}
        </ErrorBoundary>
      </AccordianComp>
      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('qualifikation')}
        handleChange={() => handleChange('qualifikation')}
        id="qualifikation"
        header="Qualifikation">
        <Qualification profileData={userData} user={user} disabled={disabled} />
      </AccordianComp>
      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('steuer-informationen')}
        handleChange={() => handleChange('steuer-informationen')}
        id="steuer-informationen"
        header="Steuer Informationen">
        <SteuerInformation profileData={userData} user={user} disabled={disabled} />
      </AccordianComp>

      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('dokumente')}
        handleChange={() => handleChange('dokumente')}
        id="dokumente"
        header="Dokumente">
        <Documents profileData={userData} user={user} profileId={profileId} disabled={disabled} />
      </AccordianComp>
      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('provision')}
        handleChange={() => handleChange('provision')}
        id="provision"
        header="Provision">
        <Provision profileData={userData} user={user} profileId={profileId} disabled={disabled} />
      </AccordianComp>
      <AccordianComp
        by={'boolean'}
        expanded={expanded.includes('unternehmen')}
        handleChange={() => handleChange('unternehmen')}
        id="unternehmen"
        header="Unternehmen">
        <Organization
          profileData={userData}
          user={user}
          profileId={profileId}
          disabled={disabled}
        />
      </AccordianComp>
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
    </Box>
  );
}

export default ProfileDetails;
