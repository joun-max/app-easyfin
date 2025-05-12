import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { FormControl, Grid, InputAdornment, MenuItem, Typography } from '@mui/material';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import { BuildingFurnishingEnum, IdCardTypeEnum, industriesMHBEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';

const LoanValueInfo = ({ submitForms, setSubmitForms }) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    applicantData?.financeObject?.immobilie?.additionalInformation?.mortgageLendingValueInformation;
  const initalState = {
    landValue: '',
    noBuildingLandArea: '',
    cubature: '',
    marketPurchasePricePerSquareM: '',
    comparativeRentForCommercialSpacePerSquareM: '',
    comparativeRentForLivingSpacePerSquareM: '',
    residentialLocation: ''
  };

  const formik = useFormik({
    initialValues: AddInfo ? AddInfo : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = (values) => {
    
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState.financeObject,
        immobilie: {
          ...prevState.financeObject?.immobilie,
          additionalInformation: {
            ...prevState?.immobilie?.additionalInformation,
            mortgageLendingValueInformation: {
              ...prevState?.immobilie?.additionalInformation?.mortgageLendingValueInformation,
              ...values
            }
          }
        }
      }
    }));
  };

//   useEffect(() => {
//     setFormDirty(!!formik.dirty);
//   }, [formik.dirty]);

//   React.useEffect(() => {
//     if (submitForms) {
//       submit();
//     }
//     if (Object.keys(formik.errors).length > 0) {
//       return setSubmitForms(false);
//     }
//   }, [submitForms]);

//   const submit = () => {
//     formik.submitForm();
//   };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <>
      <Typography as="p" variant="label3" mb={4}>
        Immobilie und Grundstück
      </Typography>
      <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
        <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (applicantData.financeObject?.immobilie?.typ?.building.furnishing?.isDifferent ||
                  applicantData.financeObject?.immobilie?.typ?.building.furnishing?.isNew) ??
                false
              }
              action={switchValueAction}
              name="furnishing"
              label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.FURNISHING" />}
              serverData={
                applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                  ? applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                  : applicantData.financeObject?.immobilie?.typ?.building.furnishing || ''
              }
              thirdPartyData={
                applicantData.financeObject?.immobilie?.typ?.building.furnishing?.thirdParty || ''
              }>
              <FormControl fullWidth>
                <CsSelectSM
                  className="w_100 border_0 c_input"
                  onChange={(e) => {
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
                    applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                      ? applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                      : applicantData.financeObject?.immobilie?.typ?.building.furnishing || ''
                  }>
                  {/* <MenuItem value="">
                    <Translations text="COMMON.SELECT" />
                  </MenuItem> */}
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
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.residentialLocation?.isDifferent ||
                  formik.values?.residentialLocation?.isNew) ??
                false
              }
              action={switchValueAction}
              name="residentialLocation"
              label={'Wohnlage'}
              serverData={
                formik.values?.residentialLocation?.value
                  ? formik.values?.residentialLocation?.value
                  : formik.values.residentialLocation || ''
              }
              thirdPartyData={formik.values.residentialLocation?.thirdParty || ''}>
              <FormControl fullWidth>
                <CsSelectSM
                  className="w_100 border_0 c_input"
                  onChange={formik.handleChange}
                  name="residentialLocation"
                  value={
                    formik.values?.residentialLocation?.value
                      ? formik.values?.residentialLocation?.value
                      : formik.values.residentialLocation || ''
                  }>
                  {/* <MenuItem value="">
                    <Translations text="COMMON.SELECT" />
                  </MenuItem> */}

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
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.cubature?.isDifferent || formik.values?.cubature?.isNew) ?? false
              }
              action={switchValueAction}
              name="cubature"
              label={'Kubatur'}
              serverData={
                formik.values?.cubature?.value
                  ? formik.values?.cubature?.value
                  : formik.values.cubature || ''
              }
              thirdPartyData={formik.values.cubature?.thirdParty || ''}>
              <FormControl fullWidth>
                <CsTextFieldSM
                  name="cubature"
                  value={formik.values?.cubature}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>3</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.comparativeRentForLivingSpacePerSquareM?.isDifferent ||
                  formik.values?.comparativeRentForLivingSpacePerSquareM?.isNew) ??
                false
              }
              action={switchValueAction}
              name="comparativeRentForLivingSpacePerSquareM"
              label={'Vergleichsmiete je m²-Wohnfläche'}
              serverData={
                formik.values?.comparativeRentForLivingSpacePerSquareM?.value
                  ? formik.values?.comparativeRentForLivingSpacePerSquareM?.value
                  : formik.values.comparativeRentForLivingSpacePerSquareM || ''
              }
              thirdPartyData={
                formik.values.comparativeRentForLivingSpacePerSquareM?.thirdParty || ''
              }>
              <FormControl fullWidth>
                <CsTextFieldSM
                  name="comparativeRentForLivingSpacePerSquareM"
                  value={formik.values?.comparativeRentForLivingSpacePerSquareM}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.marketPurchasePricePerSquareM?.isDifferent ||
                  formik.values?.marketPurchasePricePerSquareM?.isNew) ??
                false
              }
              action={switchValueAction}
              name="marketPurchasePricePerSquareM"
              label={'Marktüblicher m²-Kaufpreis'}
              serverData={
                formik.values?.marketPurchasePricePerSquareM?.value
                  ? formik.values?.marketPurchasePricePerSquareM?.value
                  : formik.values.marketPurchasePricePerSquareM || ''
              }
              thirdPartyData={formik.values.marketPurchasePricePerSquareM?.thirdParty || ''}>
              <FormControl fullWidth>
                <CsTextFieldSM
                  name="marketPurchasePricePerSquareM"
                  value={formik.values?.marketPurchasePricePerSquareM}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (applicantData.financeObject?.immobilie?.typ?.plotSize?.isDifferent ||
                  applicantData.financeObject?.immobilie?.typ?.plotSize?.isNew) ??
                false
              }
              action={switchValueAction}
              name="immobilie?.typ?.plotSize"
              label={'Grundstücksgröße'}
              serverData={
                applicantData.financeObject?.immobilie?.typ?.plotSize?.value
                  ? applicantData.financeObject?.immobilie?.typ?.plotSize?.value
                  : applicantData.financeObject?.immobilie?.typ?.plotSize || ''
              }
              thirdPartyData={
                applicantData.financeObject?.immobilie?.typ?.plotSize?.thirdParty || ''
              }>
              <FormControl fullWidth>
                <CsTextFieldSM
                  value={applicantData.financeObject?.immobilie?.typ?.plotSize}
                  onChange={(e) => {
                    setApplicantData((prevState) => ({
                      ...prevState,
                      financeObject: {
                        ...prevState.financeObject,
                        immobilie: {
                          ...prevState.financeObject.immobilie,
                          typ: {
                            ...prevState.financeObject.immobilie.typ,
                            plotSize: e.target.value
                          }
                        }
                      }
                    }));
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>2</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.noBuildingLandArea?.isDifferent ||
                  formik.values?.noBuildingLandArea?.isNew) ??
                false
              }
              action={switchValueAction}
              name="noBuildingLandArea"
              label={'Davon kein Bauland'}
              serverData={
                formik.values?.noBuildingLandArea?.value
                  ? formik.values?.noBuildingLandArea?.value
                  : formik.values.noBuildingLandArea || ''
              }
              thirdPartyData={formik.values.noBuildingLandArea?.thirdParty || ''}>
              <FormControl fullWidth>
                <CsTextFieldSM
                  name={'noBuildingLandArea'}
                  value={formik.values?.noBuildingLandArea}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>2</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={
                (formik.values?.landValue?.isDifferent || formik.values?.landValue?.isNew) ?? false
              }
              action={switchValueAction}
              name="landValue"
              label={'Bodenrichtwert'}
              serverData={
                formik.values?.landValue?.value
                  ? formik.values?.landValue?.value
                  : formik.values.landValue || ''
              }
              thirdPartyData={formik.values.landValue?.thirdParty || ''}>
              <FormControl fullWidth>
                <CsTextFieldSM
                  name="landValue"
                  value={formik.values?.landValue}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
        </Grid>
       
      </form>
    </>
  );
};

export default LoanValueInfo;
