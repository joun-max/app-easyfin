import React, { useState, useEffect } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import {
  Typography,
  Box,
  TextField,
  FormControl,
  Button,
  Grid,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  CircularProgress,
  Stack,
  FormLabel
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { saveBasicInfo } from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import { CsTextField } from '@/@core/components/styledComponents';
import IBAN from 'iban';
import { isSteuerIdValid } from 'validate-steuerid';

const SteuerInformation = ({
  profileData,
  user,
  disabled,
  handleBack,
  handleNext,
  activeStep,
  viewMode,
  reload
}) => {
  const [loading, setLoading] = useState(false);
  const schema = yup.object().shape({
    taxId: yup
      .string()
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      .test('is-valid-taxid', 'Invalid Steuer ID', function (value) {
        if (!value) return false;
        return isSteuerIdValid(value);
      }),
    accountHolderName: yup.string(),
    iban: yup
      .string()
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      .test('is-valid-iban', 'Invalid IBAN number', (value) => {
        if (!value) return false;
        return IBAN.isValid(value.replace(/\s+/g, ''));
      })
  });

  const formik = useFormik({
    initialValues: {
      taxId: '',
      taxIdentificationNo: '',
      ustId: '',
      accountHolderName: '',
      iban: '',
      company_form: '',
      referred_from: '',
      holding_over_10p: ''
    },
    validationSchema: schema,
    onSubmit: (values) => {
      saveProfile(values);
    }
  });

  useEffect(() => {
    formik.setFieldValue('taxId', profileData?.taxId);
    formik.setFieldValue('iban', profileData?.iban);
    formik.setFieldValue('ustId', profileData?.ustId);
    formik.setFieldValue('taxIdentificationNo', profileData?.taxIdentificationNo);
    formik.setFieldValue('accountHolderName', profileData?.accountHolderName);
    formik.setFieldValue('company_form', profileData?.company_form);
    formik.setFieldValue('referred_from', profileData?.referred_from);
    formik.setFieldValue('holding_over_10p', profileData?.holding_over_10p);
  }, [profileData]);

  const saveProfile = async (values) => {
    try {
      let sentData = {
        onBoardingStep: handleNext ? activeStep : undefined,
        steuerInfo: {
          taxId: values?.taxId,
          iban: values?.iban,
          taxIdentificationNo: values?.taxIdentificationNo,
          ustId: values?.ustId,
          accountHolderName: values?.accountHolderName,
          company_form: values?.company_form,
          referred_from: values?.referred_from,
          holding_over_10p: values?.holding_over_10p
        }
      };
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            if (handleNext) {
              handleNext();
            }
            if (viewMode) {
              reload();
              viewMode();
            }
            toast.success('Profile updated successfully');
          } else {
            setLoading(false);
            toast.error('Profile updation failed', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          setLoading(false);

          toast.error('Somthing went wrong', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {}
  };
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={12} md={4}>
          <FormLabel className="form-label">
            <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.TAX_ID" />
          </FormLabel>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="taxId"
              value={formik.values.taxId}
              onChange={formik.handleChange}
              error={formik.touched.taxId && Boolean(formik.errors.taxId)}
              helperText={formik.touched.taxId && formik.errors.taxId}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormLabel className="form-label">
            <Translations text="PARTNER.TAX_IDENTIFICATION_NUMBER" />
          </FormLabel>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="taxIdentificationNo"
              value={formik.values.taxIdentificationNo}
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormLabel className="form-label">
            <Translations text="PARTNER.VAT_ID" />
          </FormLabel>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="ustId"
              value={formik.values.ustId}
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={12} md={6}>
          <Typography as="label" display="block">
            IBAN
          </Typography>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="iban"
              value={formik.values.iban}
              onChange={formik.handleChange}
              error={formik.touched.iban && Boolean(formik.errors.iban)}
              helperText={formik.touched.iban && formik.errors.iban}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <Typography as="label" display="block">
            <Translations text="PARTNER.ACCOUNT_HOLDER" />
          </Typography>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="accountHolderName"
              value={formik.values.accountHolderName}
              onChange={formik.handleChange}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <Typography as="label" display="block">
            <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.RECOMMENDED_BY" />
          </Typography>
          <FormControl fullWidth>
            <CsTextField
              disabled={disabled}
              size="small"
              name="referred_from"
              value={formik.values.referred_from}
              onChange={formik.handleChange}
              error={formik.touched.referred_from && Boolean(formik.errors.referred_from)}
              helperText={formik.touched.referred_from && formik.errors.referred_from}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <Typography as="label" display="block">
            <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.COMPANY_TYPE" />
          </Typography>
          <FormControl size="small" fullWidth>
            <Select
              name="company_form"
              onChange={formik.handleChange}
              value={formik.values.company_form}
              size="small">
              <MenuItem value="Einzelunternehmen">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION1" />
              </MenuItem>
              <MenuItem value="Gesellschaft bürgerlichen Rechts (GbR)">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION2" />
              </MenuItem>
              <MenuItem value="Eingetragener Kaufmann (e.K.)">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION3" />
              </MenuItem>
              <MenuItem value="Offene Handelsgesellschaft (OHG)">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION4" />
              </MenuItem>
              <MenuItem value="Kommanditgesellschaft (KG)">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION5" />
              </MenuItem>
              <MenuItem value="GmbH">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION6" />
              </MenuItem>
              <MenuItem value="UG">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION7" />
              </MenuItem>
              <MenuItem value="Aktiengesellschaft (AG)">
                <Translations text="COMPANY_FORM_OPTIONS.OPTION8" />
              </MenuItem>
              <MenuItem value="GmbH & Co KG">
                {' '}
                <Translations text="COMPANY_FORM_OPTIONS.OPTION9" />
              </MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="label" display="block">
            <Translations text="ACTIVELIST.OVERVIEW.COMPANY_INFO.INSURANCE_INVOLVEMENT" />
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              value={formik.values.holding_over_10p}
              name="holding_over_10p"
              onChange={!disabled ? formik.handleChange : () => {}}
              aria-label="simple-radio">
              <FormControlLabel value={true} control={<Radio />} label="Ja" />
              <FormControlLabel value={false} control={<Radio />} label="Nein" />
            </RadioGroup>
          </FormControl>
        </Grid>
        {!disabled && (
          <Grid item xs={12}>
            <Stack direction={'row'} justifyContent={'space-between'}>
              <Box>
                <Button variant="contained" type="submit" disabled={loading}>
                  {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                  <Translations text="COMMON.SUBMIT" />
                </Button>
              </Box>
              <Box>
                {handleBack && (
                  <Button variant="outlined" onClick={handleBack} size="medium">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 16 16"
                      style={{ marginRight: '8px' }}>
                      <path d="M0 0h16v16H0z" fill="none" />
                      <path
                        fill="currentColor"
                        fill-rule="evenodd"
                        d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                      />
                    </svg>
                    <Translations text="COMMON.BACK" />
                  </Button>
                )}
                {viewMode && (
                  <Button variant="outlined" onClick={viewMode} size="medium">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 16 16"
                      style={{ marginRight: '8px' }}>
                      <path d="M0 0h16v16H0z" fill="none" />
                      <path
                        fill="currentColor"
                        fill-rule="evenodd"
                        d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                      />
                    </svg>
                    <Translations text="COMMON.BACK" />
                  </Button>
                )}
              </Box>
            </Stack>
          </Grid>
        )}
      </Grid>
    </form>
  );
};

export default SteuerInformation;
