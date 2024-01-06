import React, { useState } from 'react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Grid, Stack, Typography, Box, Divider, Button } from '@mui/material';
import Basisangaben from '@/views/components/forms/applicantStep2/Basisangaben';
import Nutzung from '@/views/components/forms/applicantStep2/Nutzung';
import Additional from '@/views/components/forms/applicantStep2/Additional';
import ParkingSpaces from '@/views/components/parkingBlock';
import LandRegister from '@/views/components/landRegistration';
import LeaseHold from '@/views/components/forms/applicantStep2/LeaseHold';

function AdditionalPropertyDetails({ editIndex }) {
  const [destroyUse, setDestroyUse] = useState(false);

  const handleDestroyUse = (e) => {
    setDestroyUse(e);
  };

  return (
    <>
      <Stack direction="row" gap={4}>
        <Box flexBasis={'50%'}>
          <Typography as="p" variant="body1" mb={3}>
            Basisangaben
          </Typography>
          <Grid
            container
            spacing={4}
            marginLeft={0}
            width="100%"
            className="bg_main applicant_form">
            <Basisangaben
              type="existingProperty"
              editIndex={editIndex}
              handleDestroyUse={handleDestroyUse}
            />
          </Grid>
        </Box>
        {!destroyUse && (
          <>
            <Box flexBasis={'50%'}>
              <Typography as="p" variant="body1" mb={3}>
                Nutzung
              </Typography>
              <Grid
                container
                spacing={2}
                marginLeft={0}
                width="100%"
                className="bg_main applicant_form">
                <Nutzung type="existingProperty" editIndex={editIndex} destroy={destroyUse} />
              </Grid>

              <Typography as="p" variant="body1" mt={3} mb={3}>
                Additional information
              </Typography>
              <Grid
                container
                spacing={2}
                marginLeft={0}
                width="100%"
                className="bg_main applicant_form">
                <Additional type="existingProperty" editIndex={editIndex} destroy={destroyUse} />
                <LeaseHold type="existingProperty" editIndex={editIndex} destroy={destroyUse} />
              </Grid>
            </Box>
          </>
        )}
      </Stack>
      <ParkingSpaces />
      <LandRegister />
    </>
  );
}

export default AdditionalPropertyDetails;
