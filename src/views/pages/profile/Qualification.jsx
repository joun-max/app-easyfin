import React, { useState, useEffect } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import AddIcon from '@mui/icons-material/Add';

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
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import PermitForm from './PermitForm';

function Qualification({
  profileData,
  user,
  disabled,
  handleBack,
  handleNext,
  activeStep,
  viewMode,
  reload
}) {
  const [loading, setLoading] = useState(false);
  const [openAddPermits, setOpenAddPermits] = useState(false);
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
    <>
      <Box mb={4}>
        <Box
          sx={{
            width: '100%',
            backgroundColor: '#fff',
            borderBottom: '1px solid #eee',
            px: 1,
            py: 3
          }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2
            }}>
            {/* Text */}
            <Box sx={{ flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#222',
                  lineHeight: 1.05
                }}>
                <Translations text="PARTNER.PERMISSIONS_AND_LICENSES" />
              </Typography>

              <Typography
                sx={{
                  fontSize: 15,
                  color: '#555',
                  lineHeight: 1.05,
                  mt: 0.2
                }}>
                <Translations text="PARTNER.PERMISSIONS_DESCRIPTION" />
              </Typography>
            </Box>

            {/* Add button */}
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddPermits(true)}>
              <Translations text="PARTNER.ADD_PERMISSION" />
            </Button>
          </Box>
        </Box>
      </Box>

      <form onSubmit={formik.handleSubmit}>
        <Box mb={4}>
          <Typography as="p" variant="h6" fontWeight={600}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34D_TITLE" />
          </Typography>
          <Typography>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34D_DESCRIPTION" />
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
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
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.ACTIVITY_LICENSE_DESCRIPTION" />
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
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34I_TITLE" />
          </Typography>
          <Typography>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34I_DESCRIPTION" />
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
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
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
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
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34C_TITLE" />
          </Typography>
          <Typography>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34C_DESCRIPTION" />
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.AUTHORITY" />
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
          <Typography mt={3}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.AUTHORITY_ADDRESS_DESCRIPTION" />
          </Typography>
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
          <Typography mt={3}>
            {' '}
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.TAX_NUMBER" />
          </Typography>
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
          <Typography mt={3}>
            {' '}
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.VAT_ID" />
          </Typography>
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
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34F_TITLE" />
          </Typography>
          <Typography>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34F_DESCRIPTION" />
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.REGISTRATION_NUMBER" />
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
          <Typography mt={3}>
            {' '}
            <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SUPERVISORY_AUTHORITY" />
          </Typography>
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
          {viewMode && (
            <Box mt={5}>
              <Button variant="outlined" onClick={viewMode} size="medium">
                <Translations text="COMMON.BACK" />
              </Button>
            </Box>
          )}
        </Stack>
      </form>

      <MuiDrawer open={openAddPermits} onClose={() => setOpenAddPermits(false)}>
        <PermitForm
          profileData={profileData}
          onClose={() => setOpenAddPermits(false)}
          user={user}
          reload={reload}
        />
      </MuiDrawer>
    </>
  );
}

export default Qualification;
