import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { FormControl, Grid, MenuItem, Typography } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { serverDateFormat } from '@/utils/hepler';

const AditionalInfoForm = ({ submitForms, setSubmitForms }) => {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const initalState = {
    idType: '',
    idNumber: '',
    issueDate: '',
    issueAuthority: ''
  };

  const formik = useFormik({
    initialValues: applicantData?.households?.['0']?.applicants.additionalInfo?.identificationData
      ? applicantData?.households?.['0']?.applicants.additionalInfo?.identificationData
      : initalState,
    onSubmit: (values) => {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          applicants: {
            ...household,
            additionalInfo: {
              ...household?.additionalInfo,
              identificationData: values
            }
          }
        }))
      }));
    }
  });

  React.useEffect(() => {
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
    if (Object.keys(formik.errors).length === 0) {
      formik.submitForm();
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(formik.values, applicantData)}
      <Grid container spacing={4}>
        <Grid item xs={12} sm={2}>
          <Typography as="label" variant="label1" mb={1}>
            Ausweisart
          </Typography>
          <FormControl fullWidth>
            <CsSelectSM value={formik.values.idType} name="idType" onChange={formik.handleChange}>
              <MenuItem value="">Wähle bitte ...</MenuItem>
              <MenuItem value="1">Personalausweis</MenuItem>
              <MenuItem value="2">Reisepass</MenuItem>
              <MenuItem value="3">anderer Ausweis</MenuItem>
            </CsSelectSM>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={2}>
          <Typography as="label" variant="label1" mb={1}>
            Ausweisnummer
          </Typography>
          <FormControl>
            <CsTextFieldSM
              value={formik.values.idNumber}
              name="idNumber"
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={2}>
          <Typography as="label" variant="label1" mb={1}>
            Ausstellungsdatum
          </Typography>
          <FormControl>
            <CsTextFieldSM
              type="date"
              value={serverDateFormat(formik.values.issueDate)}
              name="issueDate"
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1" mb={1}>
            Ausstellende Behörde
          </Typography>
          <FormControl>
            <CsTextFieldSM
              value={formik.values.issueAuthority}
              name="issueAuthority"
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>
      </Grid>
    </form>
  );
};

export default AditionalInfoForm;
