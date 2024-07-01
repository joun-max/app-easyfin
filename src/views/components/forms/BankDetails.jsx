import { CsAutoCompleteSM, CsTextFieldSM } from '@/@core/components/styledComponents';

import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { Box, Grid, TextField, Typography, Autocomplete } from '@mui/material';
import { useFormik } from 'formik';
import React, { useEffect, useState } from 'react';

function BankDetails({ submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [owners, setOwners] = useState([
    {
      referenceId: applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId,
      name: applicantData?.households?.['0']?.applicants?.firstApplicant?.personData?.person
        ?.firstName
    },
    {
      referenceId: applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId,
      name: applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
        ?.firstName
    }
  ]);
  const initialState = {
    iban: '',
    bic: '',
    customerReferIds: []
  };
  const formik = useFormik({
    initialValues:
      applicantData?.bankDetails?.customerReferIds.length > 0
        ? applicantData?.bankDetails
        : initialState,
    onSubmit: (values) => {
      console.log('values', values);
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          bankDetails: values
        }));
      }
    }
  });

  useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    let applicantOne = {
      referenceId: applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId,
      name: applicantData?.households?.['0']?.applicants?.firstApplicant?.personData?.person
        ?.firstName
    };
    let applicantTwo = {
      referenceId: applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId,
      name: applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
        ?.firstName
    };
    let owr = [applicantOne, applicantTwo];
    setOwners(owr);
  }, []);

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
  return (
    <form>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={5}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="ACCOUNT_OWNER" />
          </Typography>
          {console.log(formik.values?.customerReferIds[0])}
          <Autocomplete
            multiple
            size="small"
            sx={{ width: 300 }}
            options={owners}
            autoHighlight
            name="customerReferIds"
            value={owners.find((item) => {
              if (item.customerReferIds === formik.values?.customerReferIds[0]) return item.name;
            })}
            inputValue={owners.find((item) => {
              if (item.customerReferIds === formik.values?.customerReferIds[0]) return item.name;
            })}
            onChange={(event, newValue) => {
              formik.setFieldValue(
                'customerReferIds',
                newValue.map((value) => value.referenceId)
              );
            }}
            getOptionLabel={(option) => option?.name}
            renderOption={(props, option) => (
              <Box component="li" {...props}>
                {option?.name}
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                size="small"
                {...params}
                inputProps={{
                  ...params.inputProps,
                  autoComplete: 'terfrtsfvrca4Q#$' // disable autocomplete and autofill
                }}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1" mb={1}>
            IBAN
          </Typography>
          <TextField
            size="small"
            fullWidth
            name={`iban`}
            value={formik.values.iban}
            onChange={formik.handleChange}
            // error={
            //   formik.touched.personData?.person?.firstName &&
            //   Boolean(formik.errors.personData?.person?.firstName)
            // }
            // helperText={
            //   formik.touched.personData?.person?.firstName &&
            //   formik.errors.personData?.person?.firstName
            // }
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <Typography as="label" variant="label1" mb={1}>
            BIC
          </Typography>
          <TextField
            size="small"
            fullWidth
            name={`bic`}
            value={formik.values?.bic}
            onChange={formik.handleChange}
            // error={
            //   formik.touched.personData?.person?.firstName &&
            //   Boolean(formik.errors.personData?.person?.firstName)
            // }
            // helperText={
            //   formik.touched.personData?.person?.firstName &&
            //   formik.errors.personData?.person?.firstName
            // }
          />
        </Grid>
      </Grid>
    </form>
  );
}

export default BankDetails;
