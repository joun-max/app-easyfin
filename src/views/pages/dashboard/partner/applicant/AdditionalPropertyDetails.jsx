import React, { useState } from 'react';

import { Stack, Typography, Box, Grid } from '@mui/material';
import Basisangaben from '@/views/components/forms/applicantStep2/Basisangaben';
import Nutzung from '@/views/components/forms/applicantStep2/Nutzung';
import Additional from '@/views/components/forms/applicantStep2/Additional';
import ParkingSpaces from '@/views/components/parkingBlock';
import LandRegister from '@/views/components/landRegistration';
import LeaseHold from '@/views/components/forms/applicantStep2/LeaseHold';
import Translations from '@/layouts/components/Translations';
import EneryCertificate from '@/views/components/forms/applicantStep2/EneryCertificate';

function AdditionalPropertyDetails({ editIndex, collectData, submitForms, setSubmitForms }) {
  const [destroyUse, setDestroyUse] = useState(false);

  const handleDestroyUse = (e) => {
    setDestroyUse(e);
  };

  return (
    <>
      <Stack direction="row" gap={4}>
        <Box flexBasis={'50%'}>
          <Typography as="p" variant="body1" mb={3}>
            <Translations text="REAL_ESTATE.BASIC_INFO.BASIC_INFO" />
          </Typography>

          <Basisangaben
            type="existingProperty"
            editIndex={editIndex}
            submitForms={submitForms}
            collectData={collectData}
            setSubmitForms={setSubmitForms}
            handleDestroyUse={handleDestroyUse}
          />
        </Box>
        {!destroyUse && (
          <>
            <Box flexBasis={'50%'}>
              <Typography as="p" variant="body1" mb={3}>
                <Translations text="REAL_ESTATE.USE.USE" />
              </Typography>

              <Nutzung
                type="existingProperty"
                editIndex={editIndex}
                destroy={destroyUse}
                submitForms={submitForms}
                collectData={collectData}
                setSubmitForms={setSubmitForms}
              />

              <Typography as="p" variant="body1" mt={3} mb={3}>
                <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_INFORMATION" />
              </Typography>

              <Additional
                type="existingProperty"
                editIndex={editIndex}
                destroy={destroyUse}
                submitForms={submitForms}
                collectData={collectData}
                setSubmitForms={setSubmitForms}
              />
              <LeaseHold
                type="existingProperty"
                editIndex={editIndex}
                destroy={destroyUse}
                submitForms={submitForms}
                collectData={collectData}
                setSubmitForms={setSubmitForms}
              />
            </Box>
          </>
        )}
      </Stack>
      <Grid container>
        <Grid item xs={12}>
          <Box mt={5}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>
                <Translations text="REAL_ESTATE.ENERGY_CERTIFICATE" />
              </span>
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sx={{ background: '#fff' }} p={3}>
          <Box mt={5}>
            <EneryCertificate
              type="existingProperty"
              destroy={destroyUse}
              editIndex={editIndex}
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
            />
          </Box>
        </Grid>
      </Grid>
      <ParkingSpaces
        type="existingProperty"
        editIndex={editIndex}
        submitForms={submitForms}
        setSubmitForms={setSubmitForms}
      />
      <LandRegister
        type="existingProperty"
        editIndex={editIndex}
        submitForms={submitForms}
        setSubmitForms={setSubmitForms}
      />
    </>
  );
}

export default AdditionalPropertyDetails;
