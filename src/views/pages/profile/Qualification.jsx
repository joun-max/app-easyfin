import React, { useState, useEffect } from 'react';
import AccordianComp from '@/views/components/AccordianComp';

import {
  Typography,
  Box,
  TextField,
  FormControl,
  Button,
  Select,
  FormHelperText,
  MenuItem,
  CircularProgress,
  Stack
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { saveBasicInfo } from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

function Qualification({ profileData, user, disabled, handleBack, handleNext, activeStep }) {
  const [loading, setLoading] = useState(false);

  const yupSchema = yup.object().shape({
    licenceNo34F: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    licenceNo34D: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    licenceNo34I: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    authority34C: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    address34C: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: {
      licenceNo34F: '',
      licenceNo34D: '',
      ihk34d: '',
      licenceNo34I: '',
      authority34C: '',
      taxId34c: '',
      vatId: '',
      address34C: '',
      authority34f: '',
      authority34i: ''
    },
    onSubmit: (values) => {
      saveProfile(values);
    }
  });

  useEffect(() => {
    formik.setFieldValue('licenceNo34F', profileData?.licenceNo34f);
    formik.setFieldValue('licenceNo34D', profileData?.licenceNo34d);
    formik.setFieldValue('ihk34d', profileData?.ihk34d);
    formik.setFieldValue('licenceNo34I', profileData?.licenceNo34i);
    formik.setFieldValue('authority34C', profileData?.approvalAuth34c);
    formik.setFieldValue('address34C', profileData?.addRegAuth34c);
    formik.setFieldValue('taxId34c', profileData?.taxId34c);
    formik.setFieldValue('vatId', profileData?.vatId);
    formik.setFieldValue('authority34f', profileData?.addRegAuth34f);
    formik.setFieldValue('authority34i', profileData?.addRegAuth34i);
  }, [profileData]);

  const saveProfile = async (values) => {
    try {
      let sentData = {
        licence: {
          approvalAuth34c: values?.authority34C,
          addRegAuth34c: values?.address34C,
          taxId34c: values?.taxId34c,
          licenceNo34d: values?.licenceNo34D,
          ihk34d: values?.ihk34d,
          vatId: values?.vatId,
          licenceNo34f: values?.licenceNo34F,
          addRegAuth34f: values?.authority34f,
          licenceNo34i: values?.licenceNo34I,
          addRegAuth34i: values?.authority34i
        },
        onBoardingStep: handleNext ? activeStep : undefined
      };
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            if (handleNext) {
              handleNext();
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
      <Box mb={4}>
        <Typography as="p" variant="h6" fontWeight={600}>
          § 34d Abs. 1 GewO: Makler / Vertreter / § 34d Abs. 2 GewO: Berater:
        </Typography>
        <Typography>
          Bitte bestätige deine Gewerbeerlaubnis nach §34d Gewerbeordnung mit deiner
          Registrierungsnummer
        </Typography>
        <Typography as="label" mt={3} display="block" mb={1}>
          Registrierungsnummer
        </Typography>
        <FormControl>
          <CsTextField
            disabled={disabled}
            size="small"
            name="licenceNo34D"
            value={formik.values.licenceNo34D}
            onChange={formik.handleChange}
            error={formik.touched.licenceNo34D && Boolean(formik.errors.licenceNo34D)}
            helperText={formik.touched.licenceNo34D && formik.errors.licenceNo34D}
          />
        </FormControl>
        <Typography as="label" mt={3} display="block" mb={1}>
          Welche Erlaubnis der Tätigkeit nach §34d GewO haben Sie
        </Typography>
        <FormControl
          fullWidth
          size="small"
          error={formik.touched.ihk34d && Boolean(formik.errors.ihk34d)}>
          <CsSelect
            disabled={disabled}
            name="ihk34d"
            value={formik.values.ihk34d}
            onChange={formik.handleChange}>
            <MenuItem value="Versicherungsvermittler mit Erlaubnis nach § 34d Absatz 1 GewO">
              <Translations text="IHK_34d_option.option2" />
            </MenuItem>
            <MenuItem value="Versicherungsberater nach § 34d Absatz 2 GewO">
              <Translations text="IHK_34d_option.option3" />
            </MenuItem>
            <MenuItem value="Versicherungsvermittler mit Ausnahme von der Erlaubnispflicht nach § 34d Absatz 6 GewO">
              <Translations text="IHK_34d_option.option4" />
            </MenuItem>
            <MenuItem value="Erlaubnispflicht nach § 34d Absatz 6 GewO ">
              <Translations text="IHK_34d_option.option5" />
            </MenuItem>
            <MenuItem value="Gebundene Versicherungsvertreter nach § 34d Absatz 7 Nummer 1 GewO">
              <Translations text="IHK_34d_option.option6" />
            </MenuItem>
            <MenuItem value="Annexvermittler nach § 34d Absatz 8 GewO">
              <Translations text="IHK_34d_option.option7" />
            </MenuItem>
          </CsSelect>
          {formik.touched.ihk34d && formik.errors.ihk34d && (
            <FormHelperText error>{formik.errors.ihk34d}</FormHelperText>
          )}
        </FormControl>
      </Box>
      <Box mb={4}>
        <Typography as="p" variant="h6" fontWeight={600}>
          § 34i GewO: Immobiliardarlehensvermittler
        </Typography>
        <Typography>
          Bitte bestätige deine Gewerbeerlaubnis nach §34i Gewerbeordnung mit deiner
          Registrierungsnummer
        </Typography>
        <Typography as="label" mt={3} display="block" mb={1}>
          Registrierungsnummer
        </Typography>
        <FormControl>
          <CsTextField
            disabled={disabled}
            size="small"
            name="licenceNo34I"
            value={formik.values.licenceNo34I}
            onChange={formik.handleChange}
            error={formik.touched.licenceNo34I && Boolean(formik.errors.licenceNo34I)}
            helperText={formik.touched.licenceNo34I && formik.errors.licenceNo34I}
          />
        </FormControl>
        <Typography as="label" mt={3} display="block" mb={1}>
          34i zuständige Aufsichtsbehörde (IHK)
        </Typography>
        <FormControl fullWidth>
          <CsTextField
            disabled={disabled}
            size="small"
            name="authority34i"
            value={formik.values.authority34i}
            onChange={formik.handleChange}
            error={formik.touched.authority34i && Boolean(formik.errors.authority34i)}
            helperText={formik.touched.authority34i && formik.errors.authority34i}
          />
        </FormControl>
      </Box>
      <Box mb={4}>
        <Typography as="p" variant="h6" fontWeight={600}>
          § 34c GewO: Darlehensvermittler
        </Typography>
        <Typography>
          Bitte bestätige deine Gewerbeerlaubnis nach §34c Gewerbeordnung mit deiner
          Registrierungsnummer
        </Typography>
        <Typography as="label" mt={3} display="block" mb={1}>
          Aufsichtsbehörde
        </Typography>
        <FormControl>
          <CsTextField
            disabled={disabled}
            size="small"
            name="authority34C"
            value={formik.values.authority34C}
            onChange={formik.handleChange}
            error={formik.touched.authority34C && Boolean(formik.errors.authority34C)}
            helperText={formik.touched.authority34C && formik.errors.authority34C}
          />
        </FormControl>
        <Typography mt={3}> Adresse der Zulassungsbehörde für 34c</Typography>
        <FormControl fullWidth>
          <CsTextField
            disabled={disabled}
            size="small"
            name="address34C"
            value={formik.values.address34C}
            onChange={formik.handleChange}
            error={formik.touched.address34C && Boolean(formik.errors.address34C)}
            helperText={formik.touched.address34C && formik.errors.address34C}
          />
        </FormControl>
        <Typography mt={3}> Steuernummer</Typography>
        <FormControl fullWidth>
          <CsTextField
            disabled={disabled}
            size="small"
            name="taxId34c"
            value={formik.values.taxId34c}
            onChange={formik.handleChange}
            error={formik.touched.taxId34c && Boolean(formik.errors.taxId34c)}
            helperText={formik.touched.taxId34c && formik.errors.taxId34c}
          />
        </FormControl>
        <Typography mt={3}> Umsatzsteuer-lD</Typography>
        <FormControl fullWidth>
          <CsTextField
            disabled={disabled}
            size="small"
            name="vatId"
            value={formik.values.vatId}
            onChange={formik.handleChange}
            error={formik.touched.vatId && Boolean(formik.errors.vatId)}
            helperText={formik.touched.vatId && formik.errors.vatId}
          />
        </FormControl>
      </Box>
      <Box mb={4}>
        <Typography as="p" variant="h6" fontWeight={600}>
          § 34f GewO: Finanzanlagenvermittler / § 34h GewO: Honorar-Finanzanlagenberater
        </Typography>
        <Typography>
          Bitte bestätige deine Gewerbeerlaubnis nach §34f Gewerbeordnung mit deiner
          Registrierungsnummer
        </Typography>
        <Typography as="label" mt={3} display="block" mb={1}>
          Registrierungsnummer
        </Typography>
        <FormControl>
          <CsTextField
            disabled={disabled}
            size="small"
            name="licenceNo34F"
            value={formik.values.licenceNo34F}
            onChange={formik.handleChange}
            error={formik.touched.licenceNo34F && Boolean(formik.errors.licenceNo34F)}
            helperText={formik.touched.licenceNo34F && formik.errors.licenceNo34F}
          />
        </FormControl>
        <Typography mt={3}>34f zuständige Aufsichtsbehörde (IHK)</Typography>
        <FormControl fullWidth>
          <CsTextField
            disabled={disabled}
            size="small"
            name="authority34f"
            value={formik.values.authority34f}
            onChange={formik.handleChange}
            error={formik.touched.authority34f && Boolean(formik.errors.authority34f)}
            helperText={formik.touched.authority34f && formik.errors.authority34f}
          />
        </FormControl>
      </Box>
      <Stack direction={'row'} justifyContent={'space-between'}>
        {!disabled && (
          <Box textAlign="right">
            <Button variant="contained" type="submit" disabled={loading}>
              {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
              <Translations text="COMMON.SUBMIT" />
            </Button>
          </Box>
        )}
        {handleBack && (
          <Box mt={5}>
            <Button variant="outlined" onClick={handleBack} size="medium">
              <Translations text="COMMON.BACK" />
            </Button>
          </Box>
        )}
      </Stack>
    </form>
  );
}

export default Qualification;
