import { CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  Grid,
  Box,
  Typography,
  InputAdornment,
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup
} from '@mui/material';
import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { CommercialRegEnum, TypeOfUseEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import { mergeImmobileObjects, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '../../FieldWithTooltip';

function Nutzung({ type = undefined, editIndex, destroy, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();

  const initialState = {
    reside: {
      totalArea: '',
      typeOfUse: {
        '@type': ''
      }
    },
    businessCapture: {
      '@type': 'KEINE_BESTEHENDEN_IMMOBILIEN'
    }
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          )?.find((item) => item?._id === editIndex)?.immobilie?.typ?.building?.use
          ? mergeImmobileObjects(
              applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.typ?.building?.use,
              importData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.typ?.building?.use
            )
          : initialState
        : applicantData?.financeObject?.immobilie?.typ?.building?.use ||
            importData.financeObject?.financeObject?.immobilie?.typ?.building?.use
          ? mergeImmobileObjects(
              applicantData.financeObject?.immobilie?.typ?.building?.use,
              importData.financeObject?.financeObject?.immobilie?.typ?.building?.use
            )
          : initialState,
    onSubmit: (values) => {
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
                typ: {
                  ...property?.[index]?.immobilie?.typ,
                  building: {
                    ...property?.[index]?.immobilie?.typ?.building,
                    use: values
                  }
                }
              }
            };
          }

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
                ...prevState.financeObject?.immobilie,
                typ: {
                  ...prevState.financeObject?.immobilie?.typ,
                  building: {
                    ...prevState.financeObject?.immobilie?.typ?.building,
                    use: values
                  }
                }
              }
            }
          }));
        }
      }
    }
  });

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  useEffect(() => {
    if (destroy) formik.resetForm();
  }, [destroy]);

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
      <Grid
        container
        spacing={2}
        marginLeft={0}
        width="100%"
        className={type ? 'bg_main applicant_form' : ''}>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={formik.values?.reside?.isDifferent ?? false}
            action={switchValueAction}
            name="reside.totalArea"
            label={<Translations text="REAL_ESTATE.USE.TOTAL_LIVING_SPACE" />}
            serverData={formik.values?.reside?.totalArea}
            thirdPartyData={formik.values?.reside?.thirdParty?.totalArea}>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="reside.totalArea"
                value={formik.values.reside?.totalArea}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      m<sup>2</sup>
                    </InputAdornment>
                  )
                }}
              />
            </Box>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12}>
          <FieldWithTooltip
            isDifference={formik.values?.reside?.isDifferent ?? false}
            action={switchValueAction}
            name="reside.typeOfUse['@type']"
            label={<Translations text="REAL_ESTATE.USE.HOW_LIVING_SPACE_USED" />}
            serverData={formik.values?.reside?.typeOfUse?.['@type']}
            thirdPartyData={formik.values?.reside?.thirdParty?.typeOfUse?.['@type']}>
            <FormControl fullWidth>
              <RadioGroup
                row
                name="reside.typeOfUse['@type']"
                value={formik.values.reside?.typeOfUse?.['@type']}
                onChange={formik.handleChange}
                aria-labelledby="demo-row-radio-buttons-group-label">
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.EIGENGENUTZT}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.SELF_USED" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.VERMIETET}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.RENTED" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={TypeOfUseEnum.TEILVERMIETET}
                  control={<Radio />}
                  label={<Translations text="HOUSEHOLD.FORM_FIELDS.BOTH" />}
                />
              </RadioGroup>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        {[TypeOfUseEnum.VERMIETET, TypeOfUseEnum.TEILVERMIETET].includes(
          formik.values.reside?.typeOfUse?.['@type']
        ) && (
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              isDifference={formik.values?.reside?.isDifferent ?? false}
              action={switchValueAction}
              name="reside.typeOfUse.rentalIncomeNetColdMonthly"
              label={<Translations text="REAL_ESTATE.USE.RENTAL_INCOME" />}
              serverData={formik.values?.reside?.typeOfUse?.rentalIncomeNetColdMonthly}
              thirdPartyData={
                formik.values?.reside?.thirdParty?.typeOfUse?.rentalIncomeNetColdMonthly
              }>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="reside.typeOfUse.rentalIncomeNetColdMonthly"
                  value={formik.values.reside?.typeOfUse?.rentalIncomeNetColdMonthly}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </Box>
            </FieldWithTooltip>
          </Grid>
        )}
        <Grid item xs={12} sm={5}>
          {[TypeOfUseEnum.TEILVERMIETET].includes(formik.values.reside?.typeOfUse?.['@type']) && (
            <>
              <FieldWithTooltip
                isDifference={formik.values?.reside?.isDifferent ?? false}
                action={switchValueAction}
                name="reside.typeOfUse.rentedSpace"
                label={<Translations text="REAL_ESTATE.USE.RENTED_LIVING_AVAILABLE" />}
                serverData={formik.values?.reside?.typeOfUse?.rentedSpace}
                thirdPartyData={formik.values?.reside?.thirdParty?.typeOfUse?.rentedSpace}>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="reside.typeOfUse.rentedSpace"
                    value={formik.values.reside?.typeOfUse?.rentedSpace}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          m<sup>2</sup>
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>
              </FieldWithTooltip>
            </>
          )}
        </Grid>
        <Grid item xs={12}>
          <Divider sx={{ borderColor: '#222', borderWidth: '1px' }} />
        </Grid>
        <Grid item xs={12}>
          <FieldWithTooltip
            isDifference={formik.values?.businessCapture?.isDifferent ?? false}
            action={switchValueAction}
            name="businessCapture['@type']"
            label={<Translations text="REAL_ESTATE.USE.COMMERCIAL_SPACE_AVAILABLE" />}
            serverData={formik.values?.businessCapture?.['@type']}
            thirdPartyData={formik.values?.businessCapture?.thirdParty?.['@type']}>
            <FormControl fullWidth>
              <RadioGroup
                row
                name="businessCapture['@type']"
                value={formik.values.businessCapture?.['@type']}
                onChange={formik.handleChange}
                aria-labelledby="demo-row-radio-buttons-group-label">
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={CommercialRegEnum.VORHANDENES_GEWERBE}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={CommercialRegEnum.KEIN_GEWERBE}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        {formik.values.businessCapture?.['@type'] === CommercialRegEnum.VORHANDENES_GEWERBE && (
          <Grid item xs={12} sm={4}>
            <FieldWithTooltip
              isDifference={formik.values?.businessCapture?.isDifferent ?? false}
              action={switchValueAction}
              name="businessCapture.business.totalArea"
              label={<Translations text="REAL_ESTATE.USE.ENTER_COMMERCIAL_AREA" />}
              serverData={formik.values?.businessCapture?.business?.totalArea}
              thirdPartyData={formik.values?.businessCapture?.thirdParty?.business?.totalArea}>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="businessCapture.business.totalArea"
                  value={formik.values.businessCapture?.business?.totalArea}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>2</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
            </FieldWithTooltip>
          </Grid>
        )}
        {formik.values.businessCapture?.['@type'] === CommercialRegEnum.VORHANDENES_GEWERBE && (
          <Grid item xs={12}>
            <FieldWithTooltip
              isDifference={formik.values?.businessCapture?.isDifferent ?? false}
              action={switchValueAction}
              name="businessCapture.business.typeOfUse['@type']"
              label={<Translations text="REAL_ESTATE.USE.HOW_COMMMERCIAL_AREA_USED" />}
              serverData={formik.values?.businessCapture?.business?.typeOfUse?.['@type']}
              thirdPartyData={
                formik.values?.businessCapture?.thirdParty?.business?.typeOfUse?.['@type']
              }>
              <FormControl fullWidth>
                <RadioGroup
                  row
                  onChange={formik.handleChange}
                  value={formik.values.businessCapture?.business?.typeOfUse?.['@type']}
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="businessCapture.business.typeOfUse['@type']">
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value={TypeOfUseEnum.EIGENGENUTZT}
                    control={<Radio />}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.SELF_USED" />}
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value={TypeOfUseEnum.VERMIETET}
                    control={<Radio />}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.RENTED" />}
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value={TypeOfUseEnum.TEILVERMIETET}
                    control={<Radio />}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.BOTH" />}
                  />
                </RadioGroup>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
        )}
        {[TypeOfUseEnum.VERMIETET, TypeOfUseEnum.TEILVERMIETET].includes(
          formik.values.businessCapture?.business?.typeOfUse?.['@type']
        ) &&
          formik.values.businessCapture?.['@type'] === CommercialRegEnum.VORHANDENES_GEWERBE && (
            <Grid item xs={12} sm={4}>
              <FieldWithTooltip
                isDifference={formik.values?.businessCapture?.isDifferent ?? false}
                action={switchValueAction}
                name="businessCapture.business.typeOfUse.rentedSpace"
                label={<Translations text="REAL_ESTATE.USE.RENTAL_INCOME" />}
                serverData={formik.values?.businessCapture?.business?.typeOfUse?.rentedSpace}
                thirdPartyData={
                  formik.values?.businessCapture?.thirdParty?.business?.typeOfUse?.rentedSpace
                }>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name="businessCapture.business.typeOfUse.rentedSpace"
                    value={formik.values.businessCapture?.business?.typeOfUse?.rentedSpace}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                  <span className="input-props"></span>
                </Box>
              </FieldWithTooltip>
            </Grid>
          )}
        <Grid item xs={12} sm={6}>
          {[TypeOfUseEnum.TEILVERMIETET].includes(
            formik.values.businessCapture?.business?.typeOfUse?.['@type']
          ) &&
            formik.values.businessCapture?.['@type'] === CommercialRegEnum.VORHANDENES_GEWERBE && (
              <>
                <FieldWithTooltip
                  isDifference={formik.values?.businessCapture?.isDifferent ?? false}
                  action={switchValueAction}
                  name="businessCapture.business.typeOfUse.rentalIncomeNetColdMonthly"
                  label={<Translations text="REAL_ESTATE.USE.RENTED_LIVING_AVAILABLE" />}
                  serverData={
                    formik.values?.businessCapture?.business?.typeOfUse?.rentalIncomeNetColdMonthly
                  }
                  thirdPartyData={
                    formik.values?.businessCapture?.thirdParty?.business?.typeOfUse
                      ?.rentalIncomeNetColdMonthly
                  }>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="text"
                      className="w_100 c_input border_0"
                      name="businessCapture.business.typeOfUse.rentalIncomeNetColdMonthly"
                      value={
                        formik.values.businessCapture?.business?.typeOfUse
                          ?.rentalIncomeNetColdMonthly
                      }
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            m<sup>2</sup>
                          </InputAdornment>
                        )
                      }}
                    />
                  </Box>
                </FieldWithTooltip>
              </>
            )}
        </Grid>
      </Grid>
    </form>
  );
}

export default Nutzung;
