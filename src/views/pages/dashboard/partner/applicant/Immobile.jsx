import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { Grid, Stack, Typography, Box, Divider, Button, InputAdornment } from '@mui/material';
import Basisangaben from '@/views/components/forms/applicantStep2/Basisangaben';
import Nutzung from '@/views/components/forms/applicantStep2/Nutzung';
import Additional from '@/views/components/forms/applicantStep2/Additional';

import Loans from '@/views/components/forms/applicantStep2/Loans';
import LeaseHold from '@/views/components/forms/applicantStep2/LeaseHold';
import LandRegister from '@/views/components/landRegistration';
import ParkingSpaces from '@/views/components/parkingBlock';
import Translations from '@/layouts/components/Translations';
import { FinancePurposeEnum, parsedLenders } from '@/utils/LoanAppEnums';
import ImmoFormModernization from '@/views/components/forms/applicantStep2/ImmoFormModernization';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import ErrorBoundary from '@/services/ErrorBoundary';
import EneryCertificate from '@/views/components/forms/applicantStep2/EneryCertificate';
import CustomModal from '@/views/components/Cards/CustomModal';

function Immobile({ submitForms, setSubmitForms, collectData }) {
  const [openCustomModal, setOpenCustomModal] = useState(false);
  const { applicantData, importData } = useAuth();
  const [destroyUse, setDestroyUse] = React.useState(false);
  const [haveLoans, setHaveLoans] = useState(false);

  useEffect(() => {
    if (
      applicantData.financeObject?.loanListCapture?.loanList ||
      importData?.financeObject?.loanListCapture?.loanList
    ) {
      setHaveLoans(true);
    }
  }, []);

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
    onSubmit: (values) => {}
  });

  const handleCaptureLoan = () => setHaveLoans(true);
  const handleNoLoans = () => setHaveLoans(false);
  const lendersOptions = Object.entries(parsedLenders).map(([key, value]) => ({
    label: value,
    value: key
  }));
  return (
    <>
      <Stack direction="row" gap={4}>
        <Box flexBasis={'50%'}>
          <Typography as="p" variant="body1" mb={3}>
            <Translations text="REAL_ESTATE.BASIC_INFO.BASIC_INFO" />
          </Typography>
          <Grid
            container
            spacing={2}
            marginLeft={0}
            width="100%"
            sx={{ background: '#fff' }}
            className="bg_main applicant_form">
            <ErrorBoundary>
              <Basisangaben
                handleDestroyUse={handleDestroyUse}
                collectData={collectData}
                submitForms={submitForms}
                setSubmitForms={setSubmitForms}
              />
            </ErrorBoundary>
          </Grid>
        </Box>
        {!destroyUse && (
          <Box flexBasis={'50%'}>
            <Typography as="p" variant="body1" mb={3}>
              <Translations text="REAL_ESTATE.USE.USE" />
            </Typography>
            <Grid
              container
              spacing={2}
              marginLeft={0}
              width="100%"
              sx={{ background: '#fff' }}
              className="bg_main applicant_form">
              <Grid item xs={12}>
                <ErrorBoundary>
                  <Nutzung
                    formik={formik}
                    destroy={destroyUse}
                    collectData={collectData}
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                  />
                </ErrorBoundary>
              </Grid>
            </Grid>

            <Typography as="p" variant="body1" mt={3} mb={3}>
              <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_INFORMATION" />
            </Typography>
            <Grid
              container
              spacing={2}
              marginLeft={0}
              width="100%"
              sx={{ background: '#fff' }}
              className="bg_main applicant_form">
              <Grid item xs={12}>
                <ErrorBoundary>
                  <Additional
                    destroy={destroyUse}
                    collectData={collectData}
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                  />
                </ErrorBoundary>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#000', borderWidth: '1px' }} />
              </Grid>
              <Grid item xs={12}>
                <ErrorBoundary>
                  <LeaseHold
                    destroy={destroyUse}
                    collectData={collectData}
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                  />
                </ErrorBoundary>
              </Grid>

              {(applicantData?.financeRequirement?.finPurpose?.['@type'] ===
                FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU ||
                applicantData?.financeRequirement?.finPurpose?.['@type'] ===
                  FinancePurposeEnum.KAUF ||
                applicantData?.financeRequirement?.finPurpose?.['@type'] ===
                  FinancePurposeEnum.ANSCHLUSSFINANZIERUNG ||
                applicantData?.financeRequirement?.finPurpose?.['@type'] ===
                  FinancePurposeEnum.KAPITALBESCHAFFUNG) && (
                <>
                  <Grid item xs={12}>
                    <Divider sx={{ borderColor: '#000', borderWidth: '1px' }} />
                  </Grid>
                  <Grid item xs={12}>
                    <ErrorBoundary>
                      <ImmoFormModernization
                        destroy={destroyUse}
                        collectData={collectData}
                        submitForms={submitForms}
                        setSubmitForms={setSubmitForms}
                      />
                    </ErrorBoundary>
                  </Grid>
                </>
              )}
            </Grid>
          </Box>
        )}
      </Stack>
      <Grid continer spacing={2} mt={3}>
        <Grid item xs={12} sx={{ background: '#fff' }} p={3}>
          <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>
                <Translations text="REAL_ESTATE.VALUE_INDICATION" />
              </span>
            </Typography>
          </Box>
          <Box className="bg_main" mt={2} p={3}>
            {/* <CsTextFieldSM
              sx={{ minWidth: '300px' }}
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>
              }}
            /> */}
            <Button variant="contained" onClick={() => setOpenCustomModal(true)}>
              <Translations text="EASYBAUFI.ORDER_PROPERTY_DOCUMENTS" />{' '}
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box mt={5} mb={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>
                <Translations text="REAL_ESTATE.ENERGY_CERTIFICATE" />
              </span>
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sx={{ background: '#fff' }} p={3}>
          <Box mt={5}>
            <EneryCertificate submitForms={submitForms} setSubmitForms={setSubmitForms} />
          </Box>
        </Grid>

        <Grid item xs={12} mt={5}>
          {/* <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>
                <Translations text="REAL_ESTATE.PARKING.PARKING_SPACES" />:
              </span>{' '}
              <Translations text="REAL_ESTATE.PARKING.ARE_THERE_PARKING_SPACES" />
            </Typography>
          </Box> */}
          <Box className="bg_main" mt={2} p={3} sx={{ background: '#fff' }}>
            <ErrorBoundary>
              <ParkingSpaces
                collectData={collectData}
                submitForms={submitForms}
                setSubmitForms={setSubmitForms}
              />
            </ErrorBoundary>
          </Box>
        </Grid>
        <Grid item xs={12}>
          {/* <Box mt={2}>
            <Typography as="h4" variant="body2" fontSize={'15px'}>
              <span style={{ fontWeight: 600 }}>Land register details:</span>
            </Typography>
          </Box> */}
          <Box className="bg_main applicant_form" mt={2} mb={3} p={3} sx={{ background: '#fff' }}>
            <ErrorBoundary>
              <LandRegister
                collectData={collectData}
                submitForms={submitForms}
                setSubmitForms={setSubmitForms}
              />
            </ErrorBoundary>
          </Box>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" variant="label1" mb={2}>
            <Typography as="span" sx={{ fontWeight: 600 }}>
              <Translations text="REAL_ESTATE.LOANS" />:
            </Typography>{' '}
            <Translations text="REAL_ESTATE.ARE_THERE_ANY_LOANS" />
          </Typography>
          {!haveLoans && (
            <Stack direction="row" gap={4}>
              <Button variant="outlined" sx={{ textTransform: 'initial' }} size="small">
                <Translations text="REAL_ESTATE.NO_LOAN_AVAILABLE" />
              </Button>
              <Button
                variant="outlined"
                sx={{ textTransform: 'initial' }}
                size="small"
                onClick={() => handleCaptureLoan()}>
                <Translations text="REAL_ESTATE.CAPTURE" />
              </Button>
            </Stack>
          )}

          <ErrorBoundary>
            <Loans
              formik={formik}
              haveLoans={haveLoans}
              handleNoLoans={handleNoLoans}
              collectData={collectData}
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
              lendersOptions={lendersOptions}
            />
          </ErrorBoundary>
        </Grid>
      </Grid>
      {/* Example CustomModal */}
      <CustomModal open={openCustomModal} onClose={() => setOpenCustomModal(false)} />
    </>
  );
}

export default Immobile;
