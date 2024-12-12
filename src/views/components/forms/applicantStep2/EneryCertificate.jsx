import React, { useEffect } from 'react';
import { Grid, Typography, FormControl, MenuItem, InputAdornment, Box } from '@mui/material';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import {
  EnergyEfficiencyCertificateIdTypeEnum,
  EnergyEfficiencyClassEnum,
  EnergyPrimaerEnergyCarriersEnum
} from '@/utils/LoanAppEnums ';
import { mergeImmobileObjects, mergeImmobileWithDifferences } from '@/utils/hepler';

const EneryCertificate = ({
  type = undefined,
  destroy,
  editIndex,
  submitForms,
  setSubmitForms
}) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const importDataEnery = editIndex
    ? importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien?.immobilie?.typ?.building?.energyEfficiencyCertificate
    : importData?.financeObject?.immobilie?.typ?.building?.energyEfficiencyCertificate;
  const initialState = {
    idType: '',
    primaerEnergyCarriers: '',
    endEnergy: '',
    energyEfficiencyClass: ''
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? editIndex
          ? applicantData.households?.[
              '0'
            ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
              (item) => item._id === editIndex
            )?.immobilie?.typ?.building?.energyEfficiencyCertificate
            ? applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                (item) => item._id === editIndex
              )?.immobilie?.typ?.building?.energyEfficiencyCertificate
            : initialState
          : initialState
        : applicantData.financeObject?.immobilie?.typ?.building?.energyEfficiencyCertificate
          ? applicantData.financeObject?.immobilie?.typ?.building?.energyEfficiencyCertificate
          : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        console.log(753, values);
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
                    energyEfficiencyCertificate: {
                      ...property?.[index]?.immobilie?.typ?.building?.energyEfficiencyCertificate,
                      ...values
                    }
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
                    energyEfficiencyCertificate: {
                      ...prevState.financeObject?.immobilie?.typ?.building
                        ?.energyEfficiencyCertificate,
                      ...values
                    }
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

  const handleEneryClass = (val) => {
    switch (true) {
      case val >= 0 && val < 30:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.A_PLUS);
        break;
      case val >= 30 && val < 50:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.A);
        break;
      case val >= 50 && val < 75:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.B);
        break;
      case val >= 75 && val < 100:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.C);
        break;
      case val >= 100 && val < 130:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.D);
        break;
      case val >= 130 && val < 160:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.E);
        break;
      case val >= 160 && val < 200:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.F);
        break;
      case val >= 200 && val < 250:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.G);
        break;
      case val >= 250:
        formik.setFieldValue('energyEfficiencyClass', EnergyEfficiencyClassEnum.H);
        break;

      default:
        formik.setFieldValue('energyEfficiencyClass', '');
        break;
    }
  };

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={12} md={3}>
          <FieldWithTooltip
            action={switchValueAction}
            name="idType"
            label={<Translations text="REAL_ESTATE.TYPE_OF_CERTIFICATE" />}
            serverData={formik.values?.idType || ''}
            thirdPartyData={importDataEnery?.idType || ''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
                name="idType"
                value={formik.values?.idType || ''}>
                <MenuItem value={EnergyEfficiencyCertificateIdTypeEnum.ENDENERGIEBEDARF}>
                  <Translations text="REAL_ESTATE.ENERGY_CERTIFICATE_OPTIONS.OPTION1" />
                </MenuItem>
                <MenuItem value={EnergyEfficiencyCertificateIdTypeEnum.ENDENERGIEVERBRAUCH}>
                  <Translations text="REAL_ESTATE.ENERGY_CERTIFICATE_OPTIONS.OPTION2" />
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FieldWithTooltip
            action={switchValueAction}
            name="primaerEnergyCarriers"
            label={<Translations text="REAL_ESTATE.ENERY_SOURCE" />}
            serverData={formik.values?.primaerEnergyCarriers}
            thirdPartyData={importDataEnery?.primaerEnergyCarriers || ''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
                name="primaerEnergyCarriers"
                value={formik.values?.primaerEnergyCarriers}>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.OEL_GAS}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION1" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.PHOTOVOLTAIK_WINDKRAFT}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION2" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.WAERME_KAELTE}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION3" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.STEINKOHLE}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION4" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.BRAUNKOHLE}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION5" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.NETZSTROM}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION6" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.VERDRAENGUNGSSTROM}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION7" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.HOLZ}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION8" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.ABFAELLE}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION9" />
                </MenuItem>
                <MenuItem value={EnergyPrimaerEnergyCarriersEnum.SONSTIGES}>
                  <Translations text="REAL_ESTATE.ENERY_TYPE_OPTIONS.OPTION10" />
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FieldWithTooltip
            action={switchValueAction}
            name="endEnergy"
            label={<Translations text="REAL_ESTATE.FINAL_ENERY_REQUIREMENT" />}
            serverData={formik.values?.endEnergy || ''}
            thirdPartyData={importDataEnery?.endEnergy || ''}>
            <FormControl fullWidth>
              <CsTextFieldSM
                className="w_100 border_0 c_input"
                onChange={(e) => {
                  formik.setFieldValue('endEnergy', e.target.value);
                  handleEneryClass(e.target.value);
                }}
                name="endEnergy"
                value={formik.values?.endEnergy || ''}
                InputProps={{
                  endAdornment: <InputAdornment position="end">(kWh/m²•a)</InputAdornment>
                }}
              />
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.ENERY_CLASS" />
          </Typography>
          <Typography as="label" variant="label2" mb={1}>
            {formik.values?.energyEfficiencyClass
              ? formik.values?.energyEfficiencyClass === 'A_PLUS'
                ? 'A+'
                : formik.values?.energyEfficiencyClass
              : ''}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};

export default EneryCertificate;
