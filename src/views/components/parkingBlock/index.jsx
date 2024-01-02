import React, { useState } from 'react';
import { Stack, Typography, Box, Button } from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import ParkingSpace from '@/views/components/forms/applicantStep2/ParkingSpace';

function ParkingSpaces() {
  const { applicantData, setApplicantData } = useAuth();
  const [captureParking, setCaptureParking] = useState(false);
  const handleCaptureParking = () => {
    setCaptureParking(true);
  };

  const initialState = {
    parkingSpace: [],
    carport: [],
    garage: [],
    doubleGarage: [],
    basementGarage: [],
    undergroundParkingSpace: []
  };
  // const Schema = yup.object({
  //   amountSaved: yup.number().required("Field is required"),
  //   savingscontribution: yup.number().required("Field is required"),

  // })
  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });
  const resetCaptureParking = () => {
    setCaptureParking(false);
    formik.setFieldValue('parkingSpace', []);
    formik.setFieldValue('carport', []);
    formik.setFieldValue('garage', []);
    formik.setFieldValue('doubleGarage', []);
    formik.setFieldValue('basementGarage', []);
    formik.setFieldValue('undergroundParkingSpace', []);
  };

  const addToFieldArray = (key) => {
    let index = formik.values[key].length;

    formik.setFieldValue(`${key}[${index}]`, {
      rented: '',
      amount: ''
    });
  };
  return (
    <form>
      <Box mt={4}>
        <Typography as="h4" variant="body2" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>Parking spaces:</span> Are there parking spaces or
          garages available?
        </Typography>
      </Box>
      <Box className="bg_main" mt={2} p={3}>
        {!captureParking && (
          <Button variant="contained" siza="small" onClick={handleCaptureParking}>
            Capture parking spaces
          </Button>
        )}
        {captureParking && (
          <>
            <Stack direction="row" alignItems="center" gap={5} flexWrap="wrap">
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('parkingSpace')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Parking space
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('carport')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Carport
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('garage')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Garage
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('doubleGarage')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Double garage
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('basementGarage')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Basement garage
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => addToFieldArray('undergroundParkingSpace')}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      Underground parking space
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box marginLeft="auto">
                <Button variant="outlined" size="small" onClick={resetCaptureParking}>
                  No parking available
                </Button>
              </Box>
            </Stack>

            <ParkingSpace formik={formik} />
          </>
        )}
      </Box>
    </form>
  );
}

export default ParkingSpaces;
