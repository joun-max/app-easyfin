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
import { BuildingFurnishingEnum, IdCardTypeEnum, industriesMHBEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const DslBank = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    applicantData?.financeObject?.immobilie?.additionalInformation?.mortgageLendingValueInformation;
  const AddInfoProvider =
    applicantData?.financeObject?.immobilie?.additionalInformation
      ?.additionalInformationProProductProvider &&
    applicantData?.financeObject?.immobilie?.additionalInformation?.additionalInformationProProductProvider.find(
      (item) => item['@type'] === 'ZUSATZANGABEN_IMMOBILIE_DSL'
    );
  const initalState = {
    landValue: {
      cubature: '',
      comparativeRentForLivingSpacePerSquareM: '',
      comparativeRentForCommercialSpacePerSquareM: '',
      residentialLocation: ''
    },
    provider: {
      '@type': 'ZUSATZANGABEN_IMMOBILIE_DSL',
      managementCostAnnually: ''
    }
  };

  const formik = useFormik({
    initialValues:
      AddInfo || AddInfoProvider
        ? {
            landValue: AddInfo,
            provider: AddInfoProvider
          }
        : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });
  useEffect(() => {
    console.log('applicantData on load', applicantData);
  }, []);
  const handleSubmit = (values) => {
    console.log('Before updating:', applicantData);
    setApplicantData((prevState) => {
      console.log('OPRVSTE0', prevState);
      const existingProviders =
        prevState.financeObject?.immobilie?.additionalInformation
          ?.additionalInformationProProductProvider || [];

      return {
        ...prevState,
        financeObject: {
          ...prevState.financeObject,
          immobilie: {
            ...prevState.financeObject?.immobilie,
            additionalInformation: {
              ...prevState.financeObject?.immobilie?.additionalInformation,

              additionalInformationProProductProvider: [
                ...existingProviders,
                { '@type': 'ZUSATZANGABEN_IMMOBILIE_DSL', ...values.provider }
              ]
            }
          }
        }
      };
    });
  };

  useEffect(() => {
    const AddInfoProvider =
      applicantData?.financeObject?.immobilie?.additionalInformation
        ?.mortgageLendingValueInformation;

    if (AddInfoProvider) {
      formik.setFieldValue('landValue.cubature', AddInfoProvider?.cubature);
      formik.setFieldValue('landValue.residentialLocation', AddInfoProvider?.residentialLocation);
      formik.setFieldValue(
        'landValue.comparativeRentForLivingSpacePerSquareM',
        AddInfoProvider?.comparativeRentForLivingSpacePerSquareM
      );
      formik.setFieldValue(
        'landValue.comparativeRentForCommercialSpacePerSquareM',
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
            <Image src={Bank3} width={20} height={20} alt="bank_dsl" />
            {/* <Image src={Bank2} width={20} height={20} alt="bank_two" /> */}
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <Typography as="p" variant="label3" mb={4}>
            Immobilie
          </Typography>
          <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
            <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
              <Grid item xs={12} sm={3}>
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
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  isDifference={
                    (formik.values?.landValue?.residentialLocation?.isDifferent ||
                      formik.values?.landValue?.residentialLocation?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="residentialLocation"
                  label={'Wohnlage'}
                  serverData={
                    formik.values?.landValue?.residentialLocation?.value
                      ? formik.values?.landValue?.residentialLocation?.value
                      : formik.values.landValue?.residentialLocation || ''
                  }
                  thirdPartyData={formik.values.landValue?.residentialLocation?.thirdParty || ''}>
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
                      name="landValue.residentialLocation"
                      value={
                        formik.values?.landValue?.residentialLocation?.value
                          ? formik.values?.landValue?.residentialLocation?.value
                          : formik.values.landValue?.residentialLocation || ''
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
                    (formik.values?.landValue?.cubature?.isDifferent ||
                      formik.values?.landValue?.cubature?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="landValue.cubature"
                  label={'Kubatur'}
                  serverData={
                    formik.values?.landValue?.cubature?.value
                      ? formik.values?.landValue?.cubature?.value
                      : formik.values.landValue?.cubature || ''
                  }
                  thirdPartyData={formik.values.landValue?.cubature?.thirdParty || ''}>
                  <FormControl fullWidth>
                    <CsTextFieldSM
                      type="number"
                      name="landValue.cubature"
                      value={formik.values?.landValue?.cubature}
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
                    (formik.values?.landValue?.comparativeRentForLivingSpacePerSquareM
                      ?.isDifferent ||
                      formik.values?.landValue?.comparativeRentForLivingSpacePerSquareM?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="landValue.comparativeRentForLivingSpacePerSquareM"
                  label={'Vergleichsmiete je m²-Wohnfläche'}
                  serverData={
                    formik.values?.landValue?.comparativeRentForLivingSpacePerSquareM?.value
                      ? formik.values?.landValue?.comparativeRentForLivingSpacePerSquareM?.value
                      : formik.values.comparativeRentForLivingSpacePerSquareM || ''
                  }
                  thirdPartyData={
                    formik.values.landValue?.comparativeRentForLivingSpacePerSquareM?.thirdParty ||
                    ''
                  }>
                  <FormControl fullWidth>
                    <CsTextFieldSM
                      type="number"
                      name="landValue.comparativeRentForLivingSpacePerSquareM"
                      value={formik.values?.landValue?.comparativeRentForLivingSpacePerSquareM}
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
                    (formik.values?.landValue?.comparativeRentForCommercialSpacePerSquareM
                      ?.isDifferent ||
                      formik.values?.landValue?.comparativeRentForCommercialSpacePerSquareM
                        ?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="landValue.comparativeRentForCommercialSpacePerSquareM"
                  label={'Vergleichsmiete je m²-Wohnfläche'}
                  serverData={
                    formik.values?.landValue?.comparativeRentForCommercialSpacePerSquareM?.value
                      ? formik.values?.landValue?.comparativeRentForCommercialSpacePerSquareM?.value
                      : formik.values.comparativeRentForCommercialSpacePerSquareM || ''
                  }
                  thirdPartyData={
                    formik.values.landValue?.comparativeRentForCommercialSpacePerSquareM
                      ?.thirdParty || ''
                  }>
                  <FormControl fullWidth>
                    <CsTextFieldSM
                      type="number"
                      name="landValue.comparativeRentForCommercialSpacePerSquareM"
                      value={formik.values?.landValue?.comparativeRentForCommercialSpacePerSquareM}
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
                    (formik.values?.provider?.managementCostAnnually?.isDifferent ||
                      formik.values?.provider?.managementCostAnnually?.isNew) ??
                    false
                  }
                  action={switchValueAction}
                  name="managementCostAnnually"
                  label={'Bewirtschaftungskosten'}
                  serverData={
                    formik.values?.provider?.managementCostAnnually?.value
                      ? formik.values?.provider?.managementCostAnnually?.value
                      : formik.values.managementCostAnnually || ''
                  }
                  thirdPartyData={formik.values.provider?.managementCostAnnually?.thirdParty || ''}>
                  <FormControl fullWidth>
                    <CsTextFieldSM
                      type="number"
                      name="provider.managementCostAnnually"
                      value={formik.values?.provider?.managementCostAnnually}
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

export default DslBank;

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
