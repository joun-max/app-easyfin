import React, { useEffect, useState } from 'react';
import { Stack, Typography, Box, Button } from '@mui/material';
import { useFormik } from 'formik';

import { useAuth } from '@/hooks/useAuth';

import LandRegistration from '../forms/applicantStep2/LandRegistration';
import { LandRegInfoRecordEnum, RightsDepartment2RecordingEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import {
  externalLoansMerge,
  mergeImmobileObjects,
  mergeImmobileWithDifferences,
  mergeNestedObjects,
  newMerge
} from '@/utils/hepler';
import { useRouter } from 'next/router';

function LandRegister({ type = undefined, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, importData, setFormDirty } = useAuth();
  const [captureLandRegister, setCaptureLandRegister] = useState(true);
  const route = useRouter();
  let { caseid } = route.query;

  const handlecaptureLandRegister = () => {
    setCaptureLandRegister(true);
    formik.setFieldValue('@type', LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE);
  };

  useEffect(() => {
    handlecaptureLandRegister();
  }, []);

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
        ? externalLoansMerge(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          ).find((item) => item?._id === editIndex)?.immobilie?.landRegInfoCapture
          ? caseid
            ? newMerge(
                applicantData.households?.[
                  '0'
                ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                  (item) => item._id === editIndex
                )?.immobilie?.landRegInfoCapture,
                importData.households?.[
                  '0'
                ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                  (item) => item._id === editIndex
                )?.immobilie?.landRegInfoCapture
              )
            : applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.landRegInfoCapture
          : initialState
        : applicantData.financeObject?.immobilie?.landRegInfoCapture ||
            importData.financeObject?.immobilie?.landRegInfoCapture
          ? caseid
            ? mergeNestedObjects(
                applicantData.financeObject?.immobilie?.landRegInfoCapture,
                importData.financeObject?.immobilie?.landRegInfoCapture
              )
            : applicantData.financeObject?.immobilie?.landRegInfoCapture
          : initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      // // debugger;
      if (submitForms) {
        if (type) {
          let property = mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          );
          let index = property.findIndex((item) => item._id === editIndex);
          if (index || index === 0) {
            property[index] = {
              ...property?.[index],
              immobilie: {
                ...property?.[index]?.immobilie,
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
          }
        } else {
          if (values?.['@type'] === 'KEINE_GRUNDBUCHANGABE') {
            setApplicantData((prevState) => ({
              ...prevState,
              financeObject: {
                ...prevState.financeObject,
                immobilie: {
                  ...prevState.financeObject.immobilie,
                  landRegInfoCapture: { '@type': 'KEINE_GRUNDBUCHANGABE' }
                }
              }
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
    }
  });

  useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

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

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form>
      {console.log(
        '987987987987',
        mergeNestedObjects(
          applicantData.financeObject?.immobilie?.landRegInfoCapture,
          importData.financeObject?.immobilie?.landRegInfoCapture
        )
      )}
      <Box mt={4}>
        <Typography as="h4" variant="body2" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.LAND_REGISTER_DETAILS" />:
          </span>
        </Typography>
      </Box>

      <Box className={type ? 'bg_main' : ''} mt={2} p={3}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap={5}
          flexWrap="wrap"
          mb={3}>
          <Box>
            {(!captureLandRegister ||
              formik.values['@type'] === LandRegInfoRecordEnum.KEINE_GRUNDBUCHANGABE) && (
              <Button variant="contained" size="small" onClick={handlecaptureLandRegister}>
                <Translations text="REAL_ESTATE.LAND_REGISTER.CAPTURE_LAND_REGISTER" />
              </Button>
            )}
          </Box>
          <Box>
            {(captureLandRegister ||
              formik.values['@type'] === LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE ||
              formik.values?.['@type']?.thirdParty ===
                LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE) && (
              <Button variant="outlined" size="small" onClick={handleNoLandRegister}>
                <Translations text="REAL_ESTATE.LAND_REGISTER.NO_LAND_REGISTER_AVAILABLE" />
              </Button>
            )}
          </Box>
        </Stack>

        {(captureLandRegister ||
          formik.values['@type'] === LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE ||
          formik.values?.['@type']?.thirdParty ===
            LandRegInfoRecordEnum.VORHANDENE_GRUNDBUCHANGABE) && (
          <>
            <LandRegistration
              formik={formik}
              type="existingProperty"
              editIndex={editIndex}
              submitForms={submitForms}
              switchValueAction={switchValueAction}
            />
          </>
        )}
      </Box>
    </form>
  );
}

export default LandRegister;
