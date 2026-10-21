import React, { useState, useEffect } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import AddIcon from '@mui/icons-material/Add';
import SecurityIcon from '@mui/icons-material/Security';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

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
  Stack,
  Chip,
  IconButton
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { deletePartnerPermit, saveBasicInfo } from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import PermitForm from './PermitForm';
import { ERLAUBNIS_KATALOG } from '@/utils/erlaubnisKatalog';
import DialogAlert from '@/views/components/DialogAlert';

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
  const [permits, setPermits] = useState(profileData?.permits || []);
  const [editPermit, setEditPermit] = useState(null);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };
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
    setPermits(profileData?.permits || []);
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

  const hanldeEditPrmit = (permit) => {
    setEditPermit(permit);
    setOpenAddPermits(true);
  };
  const openDeleteConfirmation = (permit) => {
    setEditPermit(permit);
    handleOpenDeleteConfirmation(true);
  };
  const handlePermitDelete = async (permit) => {
    try {
      const profileId = profileData?._id || user?._id;

      const response = await deletePartnerPermit(user.roleId, permit._id);

      if (response?.code === 200 || response?.code === 204 || response?.success === true) {
        setPermits((prevPermits = []) =>
          prevPermits.filter(Boolean).filter((p) => String(p._id) !== String(permit?._id))
        );
        handleOpenDeleteConfirmation(false);
        setEditPermit(null);
        return;
      }

      console.error('Failed to delete permit:', response?.message || response);
    } catch (error) {
      console.error('Error deleting permit:', error);
    }
  };

  const getPermitLabel = (permit) => {
    const category = ERLAUBNIS_KATALOG[permit?.permitKey];

    if (!category) {
      return {
        short: permit?.permitKey || '',
        label: ''
      };
    }

    return {
      short: category.kurz === 'FA' ? '' : category.kurz || permit?.permitKey || '',
      label: category.label || ''
    };
  };
  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'}>
        {handleBack && (
          <Box mt={5} ml={'auto'}>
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
          </Box>
        )}
        {viewMode && (
          <Box mt={5} ml={'auto'}>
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
          </Box>
        )}
      </Stack>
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
      {permits?.length > 0 && (
        <Box mb={4}>
          {permits.map((permit) => {
            const category = getPermitLabel(permit);

            return (
              <PermitRow
                key={permit?._id}
                permit={{
                  ...permit,
                  ...category,
                  continuingEducation: permit?.continuingEducationScope,

                  professionalQualification: permit?.professionalQualificationRequired
                    ? 'Sachkunde'
                    : '',

                  insurance: permit?.professionalIndemnityInsuranceRequired
                    ? `${Number(permit?.professionalIndemnityMinPerClaim || 0).toLocaleString(
                        'de-DE'
                      )} € / ${Number(permit?.professionalIndemnityMinPerYear || 0).toLocaleString(
                        'de-DE'
                      )} €`
                    : 'nicht gesetzlich vorgeschrieben'
                }}
                onEdit={hanldeEditPrmit}
                onDelete={openDeleteConfirmation}
              />
            );
          })}
        </Box>
      )}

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
      <DialogAlert
        title={<Translations text="OFFERS.DELETE_TITLE" />}
        subtitle={<Translations text="OFFERS.DELETE_SUBTITLE" />}
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={<Translations text="OFFERS.CONTINUE" />}
        action={() => handlePermitDelete(editPermit)}
      />
      <MuiDrawer open={openAddPermits} onClose={() => setOpenAddPermits(false)}>
        <PermitForm
          profileData={profileData}
          onClose={() => setOpenAddPermits(false)}
          user={user}
          reload={reload}
          setPermits={setPermits}
          editPermit={editPermit}
        />
      </MuiDrawer>
    </>
  );
}

export default Qualification;

export const PermitRow = ({ permit, onEdit, onDelete }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        width: '100%',
        minHeight: 52,
        px: 0.5,
        py: 0.5,
        borderBottom: '1px solid #eeeeee'
      }}>
      {/* Permit type */}
      <Chip
        label={`§ ${permit.short} · ${permit.label}`}
        size="small"
        variant="outlined"
        sx={{
          flexShrink: 0,
          height: 28,
          borderColor: '#bdbdbd',
          borderRadius: '14px',
          fontSize: 13,
          fontWeight: 600,
          color: '#333',
          backgroundColor: '#fff',

          '& .MuiChip-label': {
            px: 1.25
          }
        }}
      />

      {/* Permit information */}
      <Box
        sx={{
          minWidth: 0,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          lineHeight: 1.2
        }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: 15,
            color: '#666',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
          <Box component="span" sx={{ color: '#666' }}>
            Nr. {permit.permitNumber}
          </Box>

          <Box component="span" sx={{ mx: 0.5 }}>
            ·
          </Box>

          <Box component="span">{permit.authority}</Box>

          <Box component="span" sx={{ mx: 0.5 }}>
            ·
          </Box>

          <Box component="span">seit {permit.issuedAt}</Box>
        </Typography>

        <Typography
          variant="body2"
          sx={{
            fontSize: 14,
            color: '#999',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
          {permit.continuingEducation}

          {permit.professionalQualification && (
            <>
              <Box component="span" sx={{ mx: 0.5 }}>
                ·
              </Box>
              {permit.professionalQualification}
            </>
          )}

          {permit.registerRequired && (
            <>
              <Box component="span" sx={{ mx: 0.5 }}>
                ·
              </Box>
              Registerpflicht
            </>
          )}

          {permit.insurance && (
            <>
              <Box component="span" sx={{ mx: 0.5 }}>
                ·
              </Box>
              VSH {permit.insurance}
            </>
          )}
        </Typography>
      </Box>

      {/* Actions */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
          gap: 0.25
        }}>
        {/* Edit */}
        <IconButton
          size="small"
          onClick={() => onEdit?.(permit)}
          sx={{
            color: '#888',
            p: 0.5
          }}>
          <EditOutlinedIcon sx={{ fontSize: 25 }} />
        </IconButton>

        {/* Delete */}
        <IconButton
          size="small"
          onClick={() => onDelete?.(permit)}
          sx={{
            color: '#888',
            p: 0.5
          }}>
          <DeleteOutlineOutlinedIcon sx={{ fontSize: 25 }} color="error" />
        </IconButton>
      </Box>
    </Box>
  );
};
