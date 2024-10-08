import React, { useEffect, useState } from 'react';
import { Stack, Typography, Box, Button } from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';

import { useAuth } from '@/hooks/useAuth';
import ParkingSpace from '@/views/components/forms/applicantStep2/ParkingSpace';
import {
  ParkingSpaceRecordEnum,
  ParkingSpaceRentalRecordEnum,
  ParkingSpaceTypEnum
} from '@/utils/LoanAppEnums ';
import { concat } from 'lodash';
import Translations from '@/layouts/components/Translations';
import {
  mergeArrayObjects,
  mergeImmobileWithDifferences,
  newMerge,
  parkingObjectMerge
} from '@/utils/hepler';

function ParkingSpaces({ type, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, importData } = useAuth();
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

  useEffect(() => {
    setFieldFirstTime();
  }, []);

  const setFieldFirstTime = () => {
    let space;
    if (type) {
      space = parkingObjectMerge(
        applicantData.households?.[
          '0'
        ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
          (item) => item._id === editIndex
        )?.immobilie?.parkingSpacesCapture,
        importData.households?.[
          '0'
        ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
          (item) => item._id === editIndex
        )?.immobilie?.parkingSpacesCapture
      );
    } else {
      space = parkingObjectMerge(
        applicantData?.financeObject?.immobilie?.parkingSpacesCapture,
        importData?.financeObject?.immobilie?.parkingSpacesCapture
      );
    }
    console.log('SPACE', space);
    if (
      space?.['@type'] === ParkingSpaceRecordEnum.VORHANDENE_STELLPLAETZE ||
      space?.['@type']?.thirdPartyData === ParkingSpaceRecordEnum.VORHANDENE_STELLPLAETZE
    ) {
      setCaptureParking(true);
      let parkingMap = space?.parkingSpaces?.isNew
        ? space?.parkingSpaces?.thirdPartyData
        : space?.parkingSpaces;

      console.log('SPACE', parkingMap);
      parkingMap.map((parking) => {
        if (parking.typ === ParkingSpaceTypEnum.STELLPLATZ) {
          formik.setFieldValue(
            'parkingSpace',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.STELLPLATZ ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.STELLPLATZ
            )
          );
        }
        if (parking.typ === ParkingSpaceTypEnum.CARPORT) {
          formik.setFieldValue(
            'carport',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.CARPORT ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.CARPORT
            )
          );
        }
        if (parking.typ === ParkingSpaceTypEnum.GARAGE) {
          formik.setFieldValue(
            'garage',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.GARAGE ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.GARAGE
            )
          );
        }
        if (parking.typ === ParkingSpaceTypEnum.DOPPEL_GARAGE) {
          formik.setFieldValue(
            'doubleGarage',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.DOPPEL_GARAGE ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.DOPPEL_GARAGE
            )
          );
        }
        if (parking.typ === ParkingSpaceTypEnum.KELLER_GARAGE) {
          formik.setFieldValue(
            'basementGarage',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.KELLER_GARAGE ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.KELLER_GARAGE
            )
          );
        }
        if (parking.typ === ParkingSpaceTypEnum.TIEFGARAGEN_STELLPLATZ) {
          formik.setFieldValue(
            'undergroundParkingSpace',
            parkingMap.filter(
              (item) =>
                item.typ === ParkingSpaceTypEnum.TIEFGARAGEN_STELLPLATZ ||
                item?.thirdPartyData?.typ === ParkingSpaceTypEnum.TIEFGARAGEN_STELLPLATZ
            )
          );
        }
      });
    }
  };

  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          let sentData;
          if (captureParking) {
            let parkingSpaces = concat(
              values.parkingSpace,
              values.basementGarage,
              values.carport,
              values.doubleGarage,
              values.garage,
              values.undergroundParkingSpace
            );
            sentData = {
              '@type': ParkingSpaceRecordEnum.VORHANDENE_STELLPLAETZE,
              parkingSpaces
            };
          } else {
            sentData = {
              '@type': ParkingSpaceRecordEnum.KEINE_STELLPLAETZE
            };
          }
          let property =
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien;
          property[editIndex] = {
            ...property?.[editIndex],
            immobilie: {
              ...property?.[editIndex]?.immobilie,
              parkingSpacesCapture: sentData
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
          let sentData;
          if (captureParking) {
            let parkingSpaces = concat(
              values.parkingSpace,
              values.basementGarage,
              values.carport,
              values.doubleGarage,
              values.garage,
              values.undergroundParkingSpace
            );
            sentData = {
              '@type': ParkingSpaceRecordEnum.VORHANDENE_STELLPLAETZE,
              parkingSpaces
            };
          } else {
            sentData = {
              '@type': ParkingSpaceRecordEnum.KEINE_STELLPLAETZE
            };
          }

          setApplicantData((prevState) => ({
            ...prevState,
            financeObject: {
              ...prevState.financeObject,
              immobilie: {
                ...prevState.financeObject.immobilie,
                parkingSpacesCapture: sentData
              }
            }
          }));
        }
      }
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

  const addToFieldArray = (key, enumType) => {
    let index = formik.values[key].length;

    formik.setFieldValue(`${key}[${index}]`, {
      typ: enumType,
      rentCapture: {
        '@type': ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG,
        rentMonthly: ''
      }
    });
  };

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
            <Translations text="REAL_ESTATE.PARKING.PARKING_SPACES" />:
          </span>
          <Translations text="REAL_ESTATE.PARKING.ARE_THERE_PARKING_SPACES" />
        </Typography>
      </Box>
      <Box className={type ? 'bg_main' : ''} mt={2} p={3}>
        {!captureParking && (
          <Button variant="contained" siza="small" onClick={handleCaptureParking}>
            <Translations text="REAL_ESTATE.PARKING.CAPTURE_PARKING_SPACE" />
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
                  onClick={() => addToFieldArray('parkingSpace', ParkingSpaceTypEnum.STELLPLATZ)}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.PARKING_SPACES" />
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
                  onClick={() => addToFieldArray('carport', ParkingSpaceTypEnum.CARPORT)}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.CARPORT" />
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
                  onClick={() => addToFieldArray('garage', ParkingSpaceTypEnum.GARAGE)}>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.GARAGE" />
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
                  onClick={() =>
                    addToFieldArray('doubleGarage', ParkingSpaceTypEnum.DOPPEL_GARAGE)
                  }>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.DOUBLE_GARAGE" />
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
                  onClick={() =>
                    addToFieldArray('basementGarage', ParkingSpaceTypEnum.KELLER_GARAGE)
                  }>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.BASEMENT_GARAGE" />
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
                  onClick={() =>
                    addToFieldArray(
                      'undergroundParkingSpace',
                      ParkingSpaceTypEnum.TIEFGARAGEN_STELLPLATZ
                    )
                  }>
                  <Box>
                    <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                  </Box>
                  <Box>
                    <Typography as="p" color="primary.main" variant="body1">
                      <Translations text="REAL_ESTATE.PARKING.UNDERGROUND_PARKING_SPACE" />
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box marginLeft="auto">
                <Button variant="outlined" size="small" onClick={resetCaptureParking}>
                  <Translations text="REAL_ESTATE.PARKING.NO_PARKING_AVAILABLE" />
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
