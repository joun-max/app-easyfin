import { CsAutoCompleteSM, CsTextFieldSM } from '@/@core/components/styledComponents';

import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { openIbanApi } from '@/services/api/private';
import { Box, Grid, TextField, Typography, Autocomplete } from '@mui/material';
import { useFormik } from 'formik';
import React, { useEffect, useState } from 'react';

function BankDetails({ submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [error, setError] = useState({
    iban: '',
    bic: ''
  });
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
    customerReferIds: [],
    bankName: ''
  };
  const formik = useFormik({
    initialValues:
      applicantData?.bankDetails?.customerReferIds.length > 0
        ? applicantData?.bankDetails
        : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          bankDetails: values
        }));
      }
    }
  });

  const getValidationIban = async () => {
    try {
      if (!formik.values.iban) {
        return;
      }
      const res = await openIbanApi(formik.values.iban);

      if (!res?.valid) {
        setError((prev) => ({ ...prev, iban: 'Invalid IBAN' }));

        // Optional: clear BIC if IBAN becomes invalid
        formik.setFieldValue('bic', '');
        formik.setFieldValue('bankName', '');
      } else {
        setError((prev) => ({ ...prev, iban: '' }));

        // Auto-fill BIC
        formik.setFieldValue('bic', res?.bankData?.bic || '');
        formik.setFieldValue('bankName', res?.bankData?.name || '');
      }
    } catch (error) {
      setError((prev) => ({ ...prev, iban: 'Unable to validate IBAN' }));
    }
  };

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
    let owr;
    if (applicantTwo?.name) {
      owr = [applicantOne, applicantTwo];
    } else {
      owr = [applicantOne, applicantTwo];
    }
    setOwners(owr);
  }, []);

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
  // Helper to map reference IDs to the full owner objects
  const mapReferIdsToOwners = (referIds) => {
    return referIds.map((id) => owners.find((owner) => owner.referenceId === id));
  };
  return (
    <form>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={5}>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="ACCOUNT_OWNER" />
          </Typography>

          <Autocomplete
            key={
              applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
                ?.firstName
            }
            multiple
            size="small"
            sx={{ width: 300 }}
            options={owners}
            autoHighlight
            name="customerReferIds"
            value={mapReferIdsToOwners(formik.values.customerReferIds) || ''}
            // inputValue={mapReferIdsToOwners(formik.values.customerReferIds) || ''}
            onChange={(event, newValue) => {
              formik.setFieldValue(
                'customerReferIds',
                newValue.map((value) => value.referenceId)
              );
            }}
            getOptionLabel={(option) => (option ? option?.name : '')}
            renderOption={(props, option) => {
              const { key, ...optionProps } = props;
              return (
                <Box key={key} component="li" {...optionProps}>
                  {option?.name}
                </Box>
              );
            }}
            renderInput={(params) => (
              <TextField
                size="small"
                {...params}
                name="customerReferIds"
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
            onBlur={() => getValidationIban()}
            error={error?.iban && Boolean(error?.iban)}
            helperText={error?.iban}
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
            onChange={(e) => {
              formik.setFieldValue('bic', e.target.value);
              formik.setFieldValue('bankName', '');
            }}
            // error={
            //   formik.touched.personData?.person?.firstName &&
            //   Boolean(formik.errors.personData?.person?.firstName)
            // }
            helperText={formik.values?.bic ? formik.values?.bankName : ''}
          />
        </Grid>
      </Grid>
    </form>
  );
}

export default BankDetails;
