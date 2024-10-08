import React, { useEffect, useState } from 'react';
import { Grid, Stack, Typography, Box, IconButton, Button, InputAdornment } from '@mui/material';
import { Icon } from '@iconify/react';
import { CsTextArea, CsTextFieldSM } from '@/@core/components/styledComponents';
import { RightsDepartment2RecordingEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import FieldWithTooltip from '../../FieldWithTooltip';
import { mergeImmobileWithDifferences, newMerge } from '@/utils/hepler';
import { isArray } from 'lodash';
// import { useAuth } from '@/hooks/useAuth';

function LandRegistration({ formik, switchValueAction }) {
  // const { importData } = useAuth();
  const [rightCapture, setRightCapture] = useState(false);
  useEffect(() => {
    if (
      formik.values.rightsInDivision2Capture?.['@type'] ===
        RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2 ||
      formik.values.rightsInDivision2Capture?.value?.['@type'] ===
        RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2 ||
      formik.values.rightsInDivision2Capture?.thirdPartyData?.['@type'] ===
        RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2
    ) {
      formik.setFieldValue(
        "rightsInDivision2Capture['@type']",
        RightsDepartment2RecordingEnum.VORHANDENE_RECHTE_ABTEILUNG_2
      );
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
      {console.log('FORMIL>VALUES', formik.values)}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={(formik.values?.ort?.isDifferent || formik.values?.ort?.isNew) ?? false}
            action={switchValueAction}
            name="ort"
            label={<Translations text="REAL_ESTATE.LAND_REGISTER.LAND_REGISTER_OF" />}
            serverData={formik.values?.ort?.value || formik.values?.ort}
            thirdPartyData={formik.values?.ort?.thirdPartyData || ''}>
            <CsTextFieldSM
              fullWidth
              name="ort"
              value={
                formik.values?.ort?.isNew
                  ? ''
                  : formik.values?.ort?.isDifferent
                    ? formik.values?.ort?.value
                    : formik.values?.ort
              }
              className="w_100 c_input border_0"
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={
              (formik.values?.sheet?.isDifferent || formik.values?.sheet?.isNew) ?? false
            }
            action={switchValueAction}
            name="sheet"
            label={<Translations text="REAL_ESTATE.LAND_REGISTER.SHEET" />}
            serverData={formik.values?.sheet?.value || formik.values?.sheet}
            thirdPartyData={formik.values?.sheet?.thirdPartyData || ''}>
            <CsTextFieldSM
              fullWidth
              name="sheet"
              value={
                formik.values?.sheet?.isNew
                  ? ''
                  : formik.values?.sheet?.isDifferent
                    ? formik.values?.sheet?.value
                    : formik.values?.sheet
              }
              className="w_100 c_input border_0"
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={
              (formik.values?.districtCourt?.isDifferent || formik.values?.districtCourt?.isNew) ??
              false
            }
            action={switchValueAction}
            name="districtCourt"
            label={<Translations text="REAL_ESTATE.LAND_REGISTER.DISTRICT_COURT" />}
            serverData={formik.values?.districtCourt?.value || formik.values?.districtCourt}
            thirdPartyData={formik.values?.districtCourt?.thirdPartyData || ''}>
            <CsTextFieldSM
              fullWidth
              name={`districtCourt`}
              value={
                formik.values?.districtCourt?.isNew
                  ? ''
                  : formik.values?.districtCourt?.isDifferent
                    ? formik.values?.districtCourt?.value
                    : formik.values?.districtCourt
              }
              className="w_100 c_input border_0"
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>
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
          {formik.value?.hallways?.isNew &&
            formik.value?.hallways?.map((hall, i) => {
              return (
                <Stack
                  direction="row"
                  gap={2}
                  alignItems="center"
                  key={i}
                  mt={2}
                  className={'diffrence'}>
                  <Box flexBasis={'10%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].corridor`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.CORRIDOR" />}
                      serverData={hall?.corridor}
                      thirdPartyData={hall?.thirdPartyData?.corridor || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].corridor`}
                        value={hall?.corridor}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'10%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].hallway`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.HALLWAY" />}
                      serverData={hall?.hallway}
                      thirdPartyData={hall?.thirdPartyData?.hallway || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].hallway`}
                        value={hall?.hallway}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'15%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].share.portion`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />}
                      serverData={hall?.share?.portion}
                      thirdPartyData={hall?.thirdPartyData?.share?.portion || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].share.portion`}
                        value={hall?.share.portion}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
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
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].share.total`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.TOTAL" />}
                      serverData={hall?.share?.total}
                      thirdPartyData={hall?.thirdPartyData?.share?.total || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].share.total`}
                        onChange={formik.handleChange}
                        value={hall?.share.total}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'15%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].size`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />}
                      serverData={hall?.size}
                      thirdPartyData={hall?.thirdPartyData?.size || ''}>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidth
                          type="text"
                          className="w_100 c_input border_0"
                          name={`hallways[${i}].size`}
                          onChange={formik.handleChange}
                          value={hall?.size}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment>
                                m<sup>2</sup>
                              </InputAdornment>
                            )
                          }}
                        />
                      </Box>
                    </FieldWithTooltip>
                  </Box>
                  <Box marginLeft="auto">
                    <IconButton sx={{ padding: 0 }} onClick={() => removeParcel(i)}>
                      <Icon icon="carbon:trash-can" width={15} height={15} />
                    </IconButton>
                  </Box>
                </Stack>
              );
            })}
          {isArray(formik.values?.hallways) &&
            formik.values?.hallways?.map((hall, i) => {
              return (
                <Stack
                  direction="row"
                  gap={2}
                  alignItems="center"
                  key={i}
                  mt={2}
                  className={hall?.isNew ? 'diffrence' : ''}>
                  <Box flexBasis={'10%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].corridor`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.CORRIDOR" />}
                      serverData={hall?.corridor}
                      thirdPartyData={hall?.thirdPartyData?.corridor || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].corridor`}
                        value={hall?.corridor}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'10%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].hallway`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.HALLWAY" />}
                      serverData={hall?.hallway}
                      thirdPartyData={hall?.thirdPartyData?.hallway || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].hallway`}
                        value={hall?.hallway}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'15%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].share.portion`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />}
                      serverData={hall?.share?.portion}
                      thirdPartyData={hall?.thirdPartyData?.share?.portion || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].share.portion`}
                        value={hall?.share.portion}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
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
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].share.total`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.TOTAL" />}
                      serverData={hall?.share?.total}
                      thirdPartyData={hall?.thirdPartyData?.share?.total || ''}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`hallways[${i}].share.total`}
                        onChange={formik.handleChange}
                        value={hall?.share.total}
                      />
                    </FieldWithTooltip>
                  </Box>
                  <Box flexBasis={'15%'}>
                    <FieldWithTooltip
                      isDifference={hall.isDifferent ?? false}
                      action={switchValueAction}
                      name={`hallways[${i}].size`}
                      label={<Translations text="REAL_ESTATE.LAND_REGISTER.SHARE_OF_PARCEL" />}
                      serverData={hall?.size}
                      thirdPartyData={hall?.thirdPartyData?.size || ''}>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidth
                          type="text"
                          className="w_100 c_input border_0"
                          name={`hallways[${i}].size`}
                          onChange={formik.handleChange}
                          value={hall?.size}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment>
                                m<sup>2</sup>
                              </InputAdornment>
                            )
                          }}
                        />
                      </Box>
                    </FieldWithTooltip>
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
              <FieldWithTooltip
                isDifference={
                  (formik.values?.rightsInDivision2Capture?.sum?.isDifferent ||
                    formik.values?.rightsInDivision2Capture?.isNew) ??
                  false
                }
                action={switchValueAction}
                name={`rightsInDivision2Capture.sum`}
                label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
                serverData={formik.values?.rightsInDivision2Capture?.sum}
                thirdPartyData={formik.values?.rightsInDivision2Capture?.sum.thirdPartyData || ''}>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`rightsInDivision2Capture.sum`}
                    onChange={formik.handleChange}
                    value={
                      formik.values?.rightsInDivision2Capture.sum?.isNew
                        ? ''
                        : formik.values?.rightsInDivision2Capture.sum?.isDifferent
                          ? formik.values?.rightsInDivision2Capture.sum?.value
                          : formik.values?.rightsInDivision2Capture.sum
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </FieldWithTooltip>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldWithTooltip
                isDifference={
                  (formik.values?.rightsInDivision2Capture?.description?.isDifferent ||
                    formik.values?.rightsInDivision2Capture?.isNew) ??
                  false
                }
                action={switchValueAction}
                name={`rightsInDivision2Capture.description`}
                label={<Translations text="REAL_ESTATE.LAND_REGISTER.DESCRIPTION" />}
                serverData={formik.values?.rightsInDivision2Capture?.description}
                thirdPartyData={
                  formik.values?.rightsInDivision2Capture?.description?.thirdPartyData || ''
                }>
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name={`rightsInDivision2Capture.description`}
                  onChange={formik.handleChange}
                  value={
                    formik.values?.rightsInDivision2Capture?.description?.isNew
                      ? ''
                      : formik.values?.rightsInDivision2Capture?.description?.isDifferent
                        ? formik.values?.rightsInDivision2Capture?.description?.value
                        : formik.values?.rightsInDivision2Capture?.description
                  }
                />
              </FieldWithTooltip>
            </Grid>
          </Grid>
        )}
        <Grid container columnSpacing={2} mt={4}>
          <Grid item xs={12} sm={9}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.notes?.isDifferent || formik.values?.notes?.isNew) ?? false
              }
              action={switchValueAction}
              name="notes"
              label={
                <Translations text="REAL_ESTATE.LAND_REGISTER.FURTHER_COMMMENTS_ON_LAND_REGISTER" />
              }
              serverData={formik.values?.notes?.value || formik.values?.notes}
              thirdPartyData={formik.values?.notes?.thirdPartyData || ''}>
              <CsTextArea
                rows={2}
                multiline
                className="w_100 c_input border_0"
                name={`notes`}
                onChange={formik.handleChange}
                value={
                  (typeof formik.values?.notes === 'object'
                    ? formik.values?.notes?.value
                    : formik.values?.notes) || ''
                }
                sx={{ background: '#fff' }}
              />
            </FieldWithTooltip>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default LandRegistration;
