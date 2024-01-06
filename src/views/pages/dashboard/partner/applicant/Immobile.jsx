import React from 'react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Grid, Stack, Typography, Box, Divider, FormControl, MenuItem } from '@mui/material';
import Basisangaben from '@/views/components/forms/applicantStep2/Basisangaben';
import Nutzung from '@/views/components/forms/applicantStep2/Nutzung';
import Additional from '@/views/components/forms/applicantStep2/Additional';
import ParkingSpace from '@/views/components/forms/applicantStep2/ParkingSpace';
import LandRegistration from '@/views/components/forms/applicantStep2/LandRegistration';
import Loans from '@/views/components/forms/applicantStep2/Loans';
import { Icon } from '@iconify/react';
import FixedFooter from '@/views/includes/FixedFooter';
import LeaseHold from '@/views/components/forms/applicantStep2/LeaseHold';
import { CsSelectSM } from '@/@core/components/styledComponents';

function Immobile() {
  const { applicantData, setApplicantData } = useAuth();
  const [destroyUse, setDestroyUse] = React.useState(false);

  const handleDestroyUse = (e) => {
    setDestroyUse(e);
  };
  const initialState = {
    parkingSpace: [],
    carport: [],
    garage: [],
    doubleGarage: [],
    basementGarage: [],
    undergroundParkingSpace: [],
    landRegistration: {
      landRegister: '',
      sheet: '',
      districtCourt: '',
      parcel: [
        {
          hallway: '',
          parcel: '',
          porportion: '',
          totally: '',
          sizeOfParcel: ''
        }
      ],
      rightsDepartment2Entry: {
        amount: '',
        description: '',
        comment: ''
      }
    }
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

  const addToFieldArray = (key) => {
    let index = formik.values[key].length;

    formik.setFieldValue(`${key}[${index}]`, {
      rented: '',
      amount: ''
    });
  };

  const cancel = () => console.log('cancel');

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
            <Basisangaben formik={formik} handleDestroyUse={handleDestroyUse} />
          </Grid>
        </Box>
        {!destroyUse && (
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
              <Nutzung formik={formik} destroy={destroyUse} />
            </Grid>

            <Typography as="p" variant="body1" mt={3}>
              Additional information
            </Typography>
            <Grid
              container
              spacing={2}
              marginLeft={0}
              width="100%"
              className="bg_main applicant_form">
              <Additional destroy={destroyUse} />

              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
              </Grid>

              <LeaseHold destroy={destroyUse} />
            </Grid>
          </Box>
        )}
      </Stack>
      <Grid continer spacing={2} mt={3}>
        <Grid item xs={12}>
          <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>Value indication</span>
            </Typography>
          </Box>
          <Box className="bg_main" mt={2} p={3}>
            <Typography as="p" variant="subtitle1">
              Determine value indication
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12}></Grid>
        <Grid item xs={12}>
          <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>Parking spaces:</span> Are there parking spaces or
              garages available?
            </Typography>
          </Box>
          <Box className="bg_main" mt={2} p={3}>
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
            </Stack>

            {/* Values components */}
            <ParkingSpace formik={formik} />
          </Box>
        </Grid>
        <Grid item xs={12}>
          <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>Land register details:</span>
            </Typography>
          </Box>
          <Box className="bg_main applicant_form" mt={2} p={3}>
            <LandRegistration />
          </Box>
        </Grid>
        <Grid item xs={12}>
          <Loans formik={formik} />
        </Grid>
      </Grid>
    </>
  );
}

export default Immobile;
