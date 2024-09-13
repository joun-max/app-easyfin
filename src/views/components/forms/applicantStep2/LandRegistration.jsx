import React, { useEffect, useState } from 'react';
import { Grid, Stack, Typography, Box, IconButton, Button, InputAdornment } from '@mui/material';
import { Icon } from '@iconify/react';
import { CsTextArea, CsTextFieldSM } from '@/@core/components/styledComponents';
import { RightsDepartment2RecordingEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';

function LandRegistration({ formik }) {
  const [rightCapture, setRightCapture] = useState(false);
  useEffect(() => {
    if (
      formik.values.rightsInDivision2Capture?.['@type'] ===
      RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2
    ) {
      setRightCapture(true);
    }
  }, []);

  const addCaptureParcel = () => {
    let index = formik.values.hallways?.length;
    let obj = {
      corridor: '',
      hallway: '',
      share: {
        portion: '',
        total: ''
      },
      size: ''
    };
    formik.setFieldValue(`hallways[${index}]`, obj);
  };

  const removeParcel = (i) => {
    let rmv = formik.values.hallways?.filter((item, index) => index !== i);
    formik.setFieldValue('hallways', rmv);
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.LAND_REGISTER_OF" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            name="ort"
            value={formik.values.ort}
            className="w_100 c_input border_0"
            onChange={formik.handleChange}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.SHEET" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            name="sheet"
            value={formik.values.sheet}
            className="w_100 c_input border_0"
            onChange={formik.handleChange}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.LAND_REGISTER.DISTRICT_COURT" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            name={`districtCourt`}
            value={formik.values.districtCourt}
            className="w_100 c_input border_0"
            onChange={formik.handleChange}
          />
        </Grid>
      </Grid>
      <Box mt={5}>
        <Typography as="h4" variant="body1">
          <span style={{ fontWeight: 600 }}>
            {' '}
            <Translations text="REAL_ESTATE.LAND_REGISTER.PARCEL" />:{' '}
          </span>
          <Translations text="REAL_ESTATE.LAND_REGISTER.WHICH_PARCEL" />
        </Typography>

        <Stack
          direction="row"
          alignItems="center"
          gap={2}
          mt={2}
          sx={{ cursor: 'pointer' }}
          onClick={() => addCaptureParcel()}>
          <Box>
            <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
          </Box>
          <Box>
            <Typography as="p" color="primary.main" variant="body1">
              <Translations text="REAL_ESTATE.LAND_REGISTER.CAPTURE_ANOTHER_PARCEL" />
            </Typography>
          </Box>
        </Stack>
        <Box mt={2}>
          {formik.values?.hallways?.map((hall, i) => {
            return (
              <Stack direction="row" gap={2} alignItems="center" key={i} mt={2}>
                <Box flexBasis={'10%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.LAND_REGISTER.CORRIDOR" />
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`hallways[${i}].corridor`}
                    value={hall?.corridor}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box flexBasis={'10%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.LAND_REGISTER.HALLWAY" />
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`hallways[${i}].hallway`}
                    value={hall?.hallway}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box flexBasis={'15%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`hallways[${i}].share.portion`}
                    value={hall?.share.portion}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    &nbsp;
                  </Typography>
                  <Typography as="label" variant="label1" mb={1} sx={{ fontSize: '1.3rem' }}>
                    /
                  </Typography>
                </Box>
                <Box flexBasis={'10%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.LAND_REGISTER.TOTAL" />
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`hallways[${i}].share.total`}
                    onChange={formik.handleChange}
                    value={hall?.share.total}
                  />
                </Box>
                <Box flexBasis={'15%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />
                  </Typography>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="text"
                      className="w_100 c_input border_0"
                      name={`hallways[${i}].size`}
                      onChange={formik.handleChange}
                      value={hall?.size}
                      InputProps={{
                        endAdornment:<InputAdornment>m<sup>2</sup></InputAdornment>
                      }}
                    />
                  </Box>
                </Box>
                <Box marginLeft="auto">
                  <IconButton sx={{ padding: 0 }} onClick={() => removeParcel(i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            );
          })}
        </Box>
      </Box>

      <Box mt={5}>
        <Typography as="h4" variant="body1">
          <span style={{ fontWeight: 600 }}>
            {' '}
            <Translations text="REAL_ESTATE.LAND_REGISTER.RIGHTS_AVAILABLE_DEPRT_2" />:{' '}
          </span>
        </Typography>
        <Stack direction="row" alignItems="center" mt={1} gap={3}>
          <Box>
            {!rightCapture && (
              <Typography as="p" variant="subtitl1">
                <Translations text="REAL_ESTATE.LAND_REGISTER.NO_RIGHTS_AVAILABLE" />
              </Typography>
            )}
          </Box>
          <Box>
            {!rightCapture && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  formik.setFieldValue(
                    "rightsInDivision2Capture['@type']",
                    RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2
                  );
                  setRightCapture(true);
                }}>
                <Translations text="REAL_ESTATE.LAND_REGISTER.CAPTURE" />
              </Button>
            )}
          </Box>
          <Box marginLeft="auto">
            {rightCapture && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  formik.setFieldValue(
                    "rightsInDivision2Capture['@type']",
                    RightsDepartment2RecordingEnum.KEINE_RECHTE_ABTEILUNG_2
                  );
                  setRightCapture(false);
                }}>
                <Translations text="REAL_ESTATE.LAND_REGISTER.NO_RIGHTS_AVAILABLE" />
              </Button>
            )}
          </Box>
        </Stack>
        {rightCapture && (
          <Grid container columnSpacing={2}>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
              </Typography>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name={`rightsInDivision2Capture.sum`}
                  onChange={formik.handleChange}
                  value={formik.values.rightsInDivision2Capture?.sum}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.LAND_REGISTER.DESCRIPTION" />
              </Typography>

              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name={`rightsInDivision2Capture.description`}
                onChange={formik.handleChange}
                value={formik.values.rightsInDivision2Capture?.description}
              />
            </Grid>
          </Grid>
        )}
        <Grid container columnSpacing={2} mt={4}>
          <Grid item xs={12} sm={9}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.LAND_REGISTER.FURTHER_COMMMENTS_ON_LAND_REGISTER" />
            </Typography>

            <CsTextArea
              rows={2}
              multiline
              className="w_100 c_input border_0"
              name={`notes`}
              onChange={formik.handleChange}
              value={formik.values.notes}
              sx={{ background: '#fff' }}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default LandRegistration;
