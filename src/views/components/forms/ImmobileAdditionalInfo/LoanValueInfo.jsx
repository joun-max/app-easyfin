import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { styled } from '@mui/material/styles';
import { FormControl, Grid, InputAdornment, MenuItem, Typography, Box } from '@mui/material';
import React, { useState, useEffect } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import { BuildingFurnishingEnum, IdCardTypeEnum, industriesMHBEnum } from '@/utils/LoanAppEnums';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Bank8 from '@/images/providers/bank8.svg';
import Bank9 from '@/images/providers/bank9.svg';
import Bank10 from '@/images/providers/bank10.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const LoanValueInfo = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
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

  useEffect(() => {
    const AddInfoProvider =
      applicantData?.financeObject?.immobilie?.additionalInformation
        ?.mortgageLendingValueInformation;

    if (AddInfoProvider) {
      formik.setFieldValue('cubature', AddInfoProvider?.cubature);
      formik.setFieldValue('residentialLocation', AddInfoProvider?.residentialLocation);
      formik.setFieldValue(
        'comparativeRentForLivingSpacePerSquareM',
        AddInfoProvider?.comparativeRentForLivingSpacePerSquareM
      );
      formik.setFieldValue(
        'comparativeRentForCommercialSpacePerSquareM',
        AddInfoProvider?.comparativeRentForCommercialSpacePerSquareM
      );
    }
  }, [
    applicantData?.financeObject?.immobilie?.additionalInformation?.mortgageLendingValueInformation
  ]);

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
    <>
      <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')}>
        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
          <Box
            sx={{
              marginLeft: '8px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 2
            }}>
            <Image src={Bank1} width={20} height={20} alt="bank_one" />
            <Image src={Bank2} width={20} height={20} alt="bank_two" />
            <Image src={Bank3} width={20} height={20} alt="bank_two" />
            <Image src={Bank4} width={20} height={20} alt="bank_two" />
            <Image src={Bank8} width={20} height={20} alt="bank_two" />
            <Image src={Bank9} width={20} height={20} alt="bank_two" />
            <Image src={Bank10} width={20} height={20} alt="bank_two" />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <Typography as="p" variant="label3" mb={4}>
            Immobilie und Grundstück
          </Typography>
          <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
            <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
              <Grid item xs={12} sm={2}>
                <FieldWithTooltip
                  isDifference={
                    (applicantData.financeObject?.immobilie?.typ?.building?.furnishing
                      ?.isDifferent ||
                      applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="furnishing"
                  label={<Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.FURNISHING" />}
                  serverData={
                    applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                      ? applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.value
                      : applicantData.financeObject?.immobilie?.typ?.building?.furnishing || ''
                  }
                  thirdPartyData={
                    applicantData.financeObject?.immobilie?.typ?.building?.furnishing?.thirdParty ||
                    ''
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
                          : applicantData.financeObject?.immobilie?.typ?.building?.furnishing || ''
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
              <Grid item xs={12} sm={2}>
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
                      onChange={(e) => {
                        formik.handleChange(e);
                        setApplicantData((prevState) => {
                          return {
                            ...prevState,
                            financeObject: {
                              ...prevState.financeObject,
                              immobilie: {
                                ...prevState.financeObject?.immobilie,
                                additionalInformation: {
                                  ...prevState.financeObject?.immobilie?.additionalInformation,
                                  mortgageLendingValueInformation: {
                                    ...prevState?.financeObject?.immobilie?.additionalInformation
                                      ?.mortgageLendingValueInformation,
                                    residentialLocation: e.target.value
                                  }
                                }
                              }
                            }
                          };
                        });
                      }}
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
              <Grid item xs={12} sm={2}>
                <FieldWithTooltip
                  isDifference={
                    (formik.values?.cubature?.isDifferent || formik.values?.cubature?.isNew) ??
                    false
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
                      type="number"
                      name="cubature"
                      value={formik.values?.cubature}
                      onChange={(e) => {
                        formik.handleChange(e);
                        setApplicantData((prevState) => {
                          return {
                            ...prevState,
                            financeObject: {
                              ...prevState.financeObject,
                              immobilie: {
                                ...prevState.financeObject?.immobilie,
                                additionalInformation: {
                                  ...prevState.financeObject?.immobilie?.additionalInformation,
                                  mortgageLendingValueInformation: {
                                    ...prevState?.financeObject?.immobilie?.additionalInformation
                                      ?.mortgageLendingValueInformation,
                                    cubature: e.target.value
                                  }
                                }
                              }
                            }
                          };
                        });
                      }}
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
                      type="number"
                      name="comparativeRentForLivingSpacePerSquareM"
                      value={formik.values?.comparativeRentForLivingSpacePerSquareM}
                      onChange={(e) => {
                        formik.handleChange(e);
                        setApplicantData((prevState) => {
                          return {
                            ...prevState,
                            financeObject: {
                              ...prevState.financeObject,
                              immobilie: {
                                ...prevState.financeObject?.immobilie,
                                additionalInformation: {
                                  ...prevState.financeObject?.immobilie?.additionalInformation,
                                  mortgageLendingValueInformation: {
                                    ...prevState?.financeObject?.immobilie?.additionalInformation
                                      ?.mortgageLendingValueInformation,
                                    comparativeRentForLivingSpacePerSquareM: e.target.value
                                  }
                                }
                              }
                            }
                          };
                        });
                      }}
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
                    (formik.values?.comparativeRentForCommercialSpacePerSquareM?.isDifferent ||
                      formik.values?.comparativeRentForCommercialSpacePerSquareM?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="comparativeRentForCommercialSpacePerSquareM"
                  label={'Vergleichsmiete je m²-Gewerbefläche'}
                  serverData={
                    formik.values?.comparativeRentForCommercialSpacePerSquareM?.value
                      ? formik.values?.comparativeRentForCommercialSpacePerSquareM?.value
                      : formik.values.comparativeRentForCommercialSpacePerSquareM || ''
                  }
                  thirdPartyData={
                    formik.values.comparativeRentForCommercialSpacePerSquareM?.thirdParty || ''
                  }>
                  <FormControl fullWidth>
                    <CsTextFieldSM
                      type="number"
                      name="comparativeRentForCommercialSpacePerSquareM"
                      value={formik.values?.comparativeRentForCommercialSpacePerSquareM}
                      onChange={(e) => {
                        formik.handleChange(e);
                        setApplicantData((prevState) => {
                          return {
                            ...prevState,
                            financeObject: {
                              ...prevState.financeObject,
                              immobilie: {
                                ...prevState.financeObject?.immobilie,
                                additionalInformation: {
                                  ...prevState.financeObject?.immobilie?.additionalInformation,
                                  mortgageLendingValueInformation: {
                                    ...prevState?.financeObject?.immobilie?.additionalInformation
                                      ?.mortgageLendingValueInformation,
                                    comparativeRentForCommercialSpacePerSquareM: e.target.value
                                  }
                                }
                              }
                            }
                          };
                        });
                      }}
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
                      type="number"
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
                      type="number"
                      value={applicantData.financeObject?.immobilie?.typ?.plotSize}
                      onChange={(e) => {
                        setApplicantData((prevState) => ({
                          ...prevState,
                          financeObject: {
                            ...prevState?.financeObject,
                            immobilie: {
                              ...prevState?.financeObject?.immobilie,
                              typ: {
                                ...prevState?.financeObject?.immobilie?.typ,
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
                      type="number"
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
                    (formik.values?.landValue?.isDifferent || formik.values?.landValue?.isNew) ??
                    false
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
                      type="number"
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
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default LoanValueInfo;

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&::before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<Icon icon="ph:plus-bold" width="1.2em" height="1.2em" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : 'rgba(0, 0, 0, .03)',
  flexDirection: 'row-reverse',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)'
}));
