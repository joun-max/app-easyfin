import React, { useEffect } from 'react';
import { Grid, Typography, FormControl, MenuItem } from '@mui/material';
import { CsSelectSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import FieldWithTooltip from '../../FieldWithTooltip';

const EneryCertificate = ({
  type = undefined,
  destroy,
  editIndex,
  submitForms,
  setSubmitForms
}) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const initialState = {
    idType: '',
    primaerEnergyCarriers: '',
    endEnergy: '',
    energyEfficiencyClass:''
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
              )?.immobilie?.typ?.building?.energyEfficiencyCertificate
            )
          : initialState
        : applicantData.financeObject?.immobilie?.typ?.building ||
            importData.financeObject?.financeObject?.immobilie?.typ?.building
              ?.energyEfficiencyCertificate
          ? mergeImmobileObjects(
              importData.financeObject?.financeObject?.immobilie?.typ?.building
                ?.energyEfficiencyCertificate,
              applicantData.financeObject?.immobilie?.typ?.building?.energyEfficiencyCertificate,
              importData.financeObject?.financeObject?.immobilie?.typ?.building
                ?.energyEfficiencyCertificate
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
                    energyEfficiencyCertificate: {
                      ...property?.[index]?.immobilie?.typ?.building?.energyEfficiencyCertificate,
                      values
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
                      values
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

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={12} md={3}>
          <FieldWithTooltip
            isDifference={false}
            action={switchValueAction}
            name="idType"
            label={<Translations text="REAL_ESTATE.TYPE_OF_CERTIFICATE" />}
            serverData={''}
            thirdPartyData={''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
                name="idType"
                value={
                  formik.values?.idType?.value
                    ? formik.values?.idType?.value
                    : formik.values.idType || ''
                }>
                
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
            <FieldWithTooltip
            isDifference={false}
            action={switchValueAction}
            name="primaerEnergyCarriers"
            label={<Translations text="REAL_ESTATE.TYPE_OF_CERTIFICATE" />}
            serverData={''}
            thirdPartyData={''}>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
                name="primaerEnergyCarriers"
                value={
                  formik.values?.primaerEnergyCarriers?.value
                    ? formik.values?.primaerEnergyCarriers?.value
                    : formik.values.primaerEnergyCarriers || ''
                }>
                
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>
        </Grid>
        <Grid item xs={12} sm={12} md={3}></Grid>
        <Grid item xs={12} sm={12} md={3}></Grid>
      </Grid>
    </>
  );
};

export default EneryCertificate;
