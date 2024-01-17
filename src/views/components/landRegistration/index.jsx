import React, { useState } from 'react';
import { Stack, Typography, Box, Button } from '@mui/material';
import { useFormik } from 'formik';

import { useAuth } from '@/hooks/useAuth';

import LandRegistration from '../forms/applicantStep2/LandRegistration';
import { LandRegInfoRecordEnum, RightsDepartment2RecordingEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';

function LandRegister({ type = undefined, editIndex, submitForms, setSubmitForms }) {
  const [captureLandRegister, setCaptureLandRegister] = useState(false);
  const { applicantData, setApplicantData } = useAuth();

  const handlecaptureLandRegister = () => {
    setCaptureLandRegister(true);
    formik.setFieldValue('@type', LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE);
  };

  const handleNoLandRegister = () => {
    setCaptureLandRegister(false);
    formik.setFieldValue('@type', LandRegInfoRecordEnum.KEINE_GRUNDBUCHANGABE);
  };

  const initialState = {
    '@type': LandRegInfoRecordEnum.KEINE_GRUNDBUCHANGABE,
    ort: '',
    sheet: '',
    districtCourt: '',
    hallways: [
      {
        corridor: '',
        hallway: '',
        share: {
          portion: '',
          total: ''
        },
        size: ''
      }
    ],
    rightsInDivision2Capture: {
      '@type': RightsDepartment2RecordingEnum.KEINE_RECHTE_ABTEILUNG_2,
      sum: '',
      description: ''
    },
    notes: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien?.[editIndex]?.immobilie?.landRegInfoCapture
          ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[editIndex]?.immobilie?.landRegInfoCapture
          : initialState
        : applicantData.financeObject?.immobilie?.landRegInfoCapture
          ? { ...initialState, ...applicantData.financeObject?.immobilie?.landRegInfoCapture }
          : initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          let property =
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien;
          property[editIndex] = {
            ...property?.[editIndex],
            immobilie: {
              ...property?.[editIndex]?.immobilie,
              landRegInfoCapture: values
            }
          };

          setApplicantData((prevState) => ({
            ...prevState,
            households: prevState.households.map((household) => ({
              ...household,
              financialSituation: {
                ...household.financialSituation,
                existingImmobilienCapture: {
                  ...household.financialSituation.existingImmobilienCapture,
                  existingImmobilien: property
                }
              }
            }))
          }));
        } else {
          setApplicantData((prevState) => ({
            ...prevState,
            financeObject: {
              ...prevState.financeObject,
              immobilie: {
                ...prevState.financeObject.immobilie,
                landRegInfoCapture: values
              }
            }
          }));
        }
      }
    }
  });

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };

  return (
    <form>
      <Box mt={4}>
        <Typography as="h4" variant="body2" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.LAND_REGISTER_DETAILS" />:
          </span>
        </Typography>
      </Box>
      <Box className={type ? 'bg_main' : ''} mt={2} p={3}>
        {(!captureLandRegister ||
          formik.values['@type'] === LandRegInfoRecordEnum.KEINE_GRUNDBUCHANGABE) && (
          <Button variant="contained" siza="small" onClick={handlecaptureLandRegister}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.CAPTURE_LAND_REGISTER" />:
          </Button>
        )}
        {(captureLandRegister ||
          formik.values['@type'] === LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE) && (
          <>
            <Stack direction="row" alignItems="center" gap={5} flexWrap="wrap">
              <Box marginLeft="auto">
                <Button variant="outlined" size="small" onClick={handleNoLandRegister}>
                  <Translations text="REAL_ESTATE.LAND_REGISTER.NO_LAND_REGISTER_AVAILABLE" />
                </Button>
              </Box>
            </Stack>

            <LandRegistration
              formik={formik}
              type="existingProperty"
              editIndex={editIndex}
              submitForms={submitForms}
            />
          </>
        )}
      </Box>
    </form>
  );
}

export default LandRegister;
