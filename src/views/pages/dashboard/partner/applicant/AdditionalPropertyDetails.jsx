import React from 'react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Grid, Stack, Typography, Box, Divider, Button } from '@mui/material';
import Basisangaben from '@/views/components/forms/applicantStep2/Basisangaben';
import Nutzung from '@/views/components/forms/applicantStep2/Nutzung';
import Additional from '@/views/components/forms/applicantStep2/Additional';
import ParkingSpaces from '@/views/components/parkingBlock';

function AdditionalPropertyDetails({ editIndex }) {
  return (
    <>
      <Stack direction="row" gap={4}>
        <Box flexBasis={'50%'}>
          <Typography as="p" variant="body1" mb={3}>
            Basisangaben
          </Typography>
          <Grid
            container
            spacing={2}
            marginLeft={0}
            width="100%"
            className="bg_main applicant_form">
            <Basisangaben type="existingProperty" editIndex={editIndex} />
          </Grid>
        </Box>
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
            {/* <Nutzung type="existingProperty" editIndex={editIndex} /> */}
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
            {/* <Additional type="existingProperty" editIndex={editIndex} /> */}
          </Grid>
        </Box>
      </Stack>
      <ParkingSpaces />
      <Stack
        direction="row"
        justifyContent="end"
        gap={5}
        mt={5}
        sx={{ position: 'sticky', bottom: 0, padding: '1rem 0' }}>
        <Button variant="outlined">Cancel</Button>
        <Button variant="contained">Save</Button>
      </Stack>
    </>
  );
}

export default AdditionalPropertyDetails;
