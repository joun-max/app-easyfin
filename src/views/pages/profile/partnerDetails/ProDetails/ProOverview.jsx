import React, { useState } from 'react';
import ComplitionOverview from './ComplitionOverview';
import { Box, Button, Stack } from '@mui/material';
import PersonalDataSection from './PersonalDataSection';
import TaxBankSection from './TaxBankSection';
import DigitalSignatureSection from './DigitalSignatureSection';
import SocialMediaSection from './SocialMediaSection';
import Translations from '@/layouts/components/Translations';
import PartnerForm from './PartnerForm/PartnerForm';

function ProOverview({user,loading}) {
  const [editMode, setEditMode] = useState(false);

  const handleEdit = (v) => setEditMode(v);

  return (
    <Box my={4}>
      {/* <ComplitionOverview /> */}
      <Box my={5}>
        {/* {!editMode && (
          <Stack direction={'row'} alignItems={'flex-end'}>
            <Button variant="contained" onClick={() => handleEdit(true)} sx={{ ml: 'auto' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                style={{ marginRight: '8px' }}>
                <path d="M0 0h24v24H0z" fill="none" />
                <g
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2">
                  <path d="m16.475 5.408l2.117 2.117m-.756-3.982L12.109 9.27a2.1 2.1 0 0 0-.58 1.082L11 13l2.648-.53c.41-.082.786-.283 1.082-.579l5.727-5.727a1.853 1.853 0 1 0-2.621-2.621" />
                  <path d="M19 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3" />
                </g>
              </svg>
              <Translations text="INVITES.EDIT" />
            </Button>
          </Stack>
        )} */}

        {!editMode && (
          <>
            {/* <PersonalDataSection />
            <TaxBankSection /> */}
            <DigitalSignatureSection user={user} loading={loading} />
            <SocialMediaSection user={user} loading={loading} />
          </>
        )}

        {editMode && <PartnerForm />}
      </Box>
    </Box>
  );
}

export default ProOverview;
