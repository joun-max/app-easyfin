import React, { useEffect } from 'react';
import { Grid, Typography, FormControl, MenuItem } from '@mui/material';
import { CsSelectSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { BuildingConditionEnum, BuildingFurnishingEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import { mergeImmobileObjects, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '../../FieldWithTooltip';

function Additional({ type = undefined, destroy, editIndex, submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const initialState = {
    condition: '',
    furnishing: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          )?.find((item) => item?._id === editIndex).immobilie?.typ?.building
          ? mergeImmobileObjects(
              applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.typ?.building,
              importData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.typ?.building
            )
          : initialState
        : applicantData.financeObject?.immobilie?.typ?.building ||
            importData.financeObject?.financeObject?.immobilie?.typ?.building
          ? mergeImmobileObjects(
              applicantData.financeObject?.immobilie?.typ?.building,
              importData.financeObject?.financeObject?.immobilie?.typ?.building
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
                    condition: values.condition,
                    furnishing: values.furnishing
                  }
                }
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
                    condition: values.condition,
                    furnishing: values.furnishing
                  }
                }
              }
            }
          }));
        }
      }
    }
  });
  useEffect(() => {
    formik.setFieldValue(
      'furnishing',
      applicantData?.financeObject?.immobilie?.typ?.building?.furnishing
    );
  }, [applicantData?.financeObject?.immobilie?.typ?.building?.furnishing]);
  useEffect(() => {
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
            isDifference={
              (formik.values?.furnishing?.isDifferent || formik.values?.furnishing?.isNew) ?? false
            }
            action={switchValueAction}
            name="furnishing"
            label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.FURNISHING" />}
            serverData={
              formik.values?.furnishing?.value
                ? formik.values?.furnishing?.value
                : formik.values.furnishing || ''
            }
            thirdPartyData={formik.values.furnishing?.thirdParty || ''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={(e) => {
                  formik.handleChange(e);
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
                            furnishing: e.target.value
                          }
                        }
                      }
                    }
                  }));
                }}
                name="furnishing"
                value={
                  formik.values?.furnishing?.value
                    ? formik.values?.furnishing?.value
                    : formik.values.furnishing || ''
                }>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value={BuildingFurnishingEnum.STARK_GEHOBEN}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_OPTIONS.OPTION_1" />
                </MenuItem>
                <MenuItem value={BuildingFurnishingEnum.GEHOBEN}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_OPTIONS.OPTION_2" />
                </MenuItem>
                <MenuItem value={BuildingFurnishingEnum.MITTEL}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_OPTIONS.OPTION_3" />
                </MenuItem>
                <MenuItem value={BuildingFurnishingEnum.EINFACH}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_OPTIONS.OPTION_4" />
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={
              (formik.values?.condition?.isDifferent || formik.values?.condition?.isNew) ?? false
            }
            action={switchValueAction}
            name="condition"
            label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.CONDITION" />}
            serverData={
              formik.values?.condition?.value
                ? formik.values?.condition?.value
                : formik.values.condition || ''
            }
            thirdPartyData={formik.values.condition?.thirdParty || ''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
                name="condition"
                value={
                  formik.values?.condition?.value
                    ? formik.values?.condition?.value
                    : formik.values.condition || ''
                }>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value={BuildingConditionEnum.SEHR_GUT}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.VERY_GOOD" />
                </MenuItem>
                <MenuItem value={BuildingConditionEnum.GUT}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.GOOD" />
                </MenuItem>
                <MenuItem value={BuildingConditionEnum.MITTEL}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.MEDIUM" />
                </MenuItem>
                <MenuItem value={BuildingConditionEnum.MAESSIG}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.MODERATE" />
                </MenuItem>
                <MenuItem value={BuildingConditionEnum.SCHLECHT}>
                  <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.BAD" />
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
      </Grid>
    </form>
  );
}

export default Additional;
