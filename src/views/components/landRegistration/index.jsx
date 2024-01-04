import React, { useState } from 'react';
import { Stack, Typography, Box, Button } from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import LandRegistration from '../forms/applicantStep2/LandRegistration';

function LandRegister() {
  const [captureLandRegister, setCaptureLandRegister] = useState(false);

  const handlecaptureLandRegister = () => {
    setCaptureLandRegister(true);
  };

  const handleNoLandRegister = () => {
    setCaptureLandRegister(false);
  };

  const initialState = () => {};

  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });

  return (
    <form>
      <Box mt={4}>
        <Typography as="h4" variant="body2" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>Land register details:</span>
        </Typography>
      </Box>
      <Box className="bg_main" mt={2} p={3}>
        {!captureLandRegister && (
          <Button variant="contained" siza="small" onClick={handlecaptureLandRegister}>
            Capture land register
          </Button>
        )}
        {captureLandRegister && (
          <>
            <Stack direction="row" alignItems="center" gap={5} flexWrap="wrap">
              <Box marginLeft="auto">
                <Button variant="outlined" size="small" onClick={handleNoLandRegister}>
                  No land register available
                </Button>
              </Box>
            </Stack>

            <LandRegistration formik={formik} />
          </>
        )}
      </Box>
    </form>
  );
}

export default LandRegister;
