import React, { useMemo } from 'react';
import {
  Box,
  Button,
  Typography,
  Autocomplete,
  TextField,
  FormLabel,
  FormControl,
  CircularProgress,
  ListSubheader,
  MenuItem
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';

import { Formik, Form } from 'formik';
import * as Yup from 'yup';

import FormDateField from './partnerDetails/ProDetails/PartnerForm/components/FormDateField';
import FormTextField from './partnerDetails/ProDetails/PartnerForm/components/FormTextField';
import FormSelect from './partnerDetails/ProDetails/PartnerForm/components/FormSelect';
import Translations from '@/layouts/components/Translations';
import {
  ERLAUBNIS_KATALOG,
  AUFSICHTSBEHOERDEN,
  katalogNachBereich
} from '@/utils/erlaubnisKatalog';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { addPartnerPermit, updatePartnerPermit } from '@/services/api/private/profile';

// import { permissionValidationSchema } from './permissionValidation';

const PermitForm = ({
  profileData,
  onClose,
  user,
  reload,
  editPermit,
  setPermits,
  getProfileData
}) => {
  /**
   * Permission catalog
   */
  // const catalogOptions = useMemo(() => {
  //   return Object.entries(ERLAUBNIS_KATALOG).map(([key, permission]) => ({
  //     value: key,
  //     label: `${permission.kurz} · ${permission.label}`,
  //     paragraph: permission.paragraph
  //   }));
  // }, []);

  // const catalogOptions = useMemo(() => {
  //   return katalogNachBereich().map((bereich) => ({
  //     label: bereich.label,
  //     options: bereich.eintraege.map(([key, permission]) => ({
  //       value: key,
  //       label:
  //         permission.kurz === 'FA' ? permission.label : `${permission.kurz} · ${permission.label}`,
  //       paragraph: permission.paragraph,
  //       bereich: bereich.key
  //     }))
  //   }));
  // }, []);

  /**
   * Supervisory authority catalog
   */
  const authorityOptions = useMemo(() => {
    return AUFSICHTSBEHOERDEN.map((authority) => ({
      value: authority.name,
      label: authority.name,
      land: authority.land
    }));
  }, []);

  /**
   * Find existing permit when editing
   */
  const updatePermit = useMemo(() => {
    if (!editPermit) {
      return null;
    }

    return profileData?.data?.permits?.find((permit) => permit._id === editPermit) || null;
  }, [profileData, editPermit]);

  /**
   * Form initial values
   */
  const defaultValues = useMemo(() => {
    if (editPermit) {
      return {
        permissionType: editPermit.permitKey || '',
        registrationNumber: editPermit.permitNumber || '',
        supervisoryAuthority: editPermit.authority || '',
        issuedAt: editPermit.issuedAt || '',
        scope: editPermit.scope || ''
      };
    }

    return {
      permissionType: '',
      registrationNumber: '',
      supervisoryAuthority: '',
      issuedAt: '',
      scope: ''
    };
  }, [editPermit]);

  const belegt = useMemo(
    () =>
      new Set(
        profileData.permits
          ?.filter((permit) => permit && permit?.active !== false)
          .map((permit) => permit.permitKey)
          .filter(Boolean)
      ),
    [profileData]
  );

  const permissionValidationSchema = Yup.object({
    permissionType: Yup.string().required('Required'),

    registrationNumber: Yup.string(),

    supervisoryAuthority: Yup.string(),

    issuedAt: Yup.date().nullable(),

    scope: Yup.string()
  });

  /**
   * Build backend payload from form values
   */
  const buildPayload = (values) => {
    const permit = ERLAUBNIS_KATALOG[values.permissionType];

    if (!permit) {
      throw new Error('Invalid permit type');
    }

    return {
      permitKey: values.permissionType,

      paragraph: permit.paragraph,

      permitNumber: values.registrationNumber?.trim() || '',

      issuedAt: values.issuedAt || '',

      authority: values.supervisoryAuthority?.trim() || '',

      scope: values.scope?.trim() || '',

      /**
       * Catalog-controlled values
       */
      continuingEducationScope: `${permit.wbUmfang} h / ${
        permit.wbZyklusJahre === 1 ? 'year' : `${permit.wbZyklusJahre} years`
      }`,

      continuingEducationHours: permit.wbUmfang,

      continuingEducationCycle:
        permit.wbZyklusJahre === 1 ? 'yearly' : `${permit.wbZyklusJahre}-year`,

      continuingEducationCycleYears: permit.wbZyklusJahre,

      professionalQualification: permit.sachkunde ? 'required' : '',

      professionalQualificationRequired: !!permit.sachkunde,

      professionalIndemnityInsuranceRequired: !!permit.vshPflicht,

      professionalIndemnityMinPerClaim: permit.vshMinEinzel ?? null,

      professionalIndemnityMinPerYear: permit.vshMinJahr ?? null,

      registerRequired: !!permit.registerPflicht,

      /**
       * Preserve existing active value when editing.
       * New permits are active by default.
       */
      active: editPermit?.active !== undefined ? editPermit.active : true
    };
  };

  /**
   * Submit
   */
  const onSubmit = async (values, actions) => {
    try {
      const payload = buildPayload(values);

      let response;

      if (editPermit) {
        response = await updatePartnerPermit(user.roleId, editPermit?._id, payload);
      } else {
        response = await addPartnerPermit(user.roleId, payload);
      }

      /**
       * Adjust this according to your API response structure.
       */
      if (response && (response.success || response.code === 200 || response.code === 201)) {
        actions.resetForm();
        setPermits((previousPermits) => {
          if (updatePermit) {
            // Update existing permit
            return previousPermits.map((permit) =>
              permit._id === editPermit?._id ? { ...permit, ...payload } : permit
            );
          } else {
            // Add new permit
            return [...previousPermits, response.data];
          }
        });

        if (reload) {
          reload((prev) => !prev);
        }
        if (getProfileData) {
          getProfileData((prev) => !prev);
        }
        onClose();
      }
    } catch (error) {
      console.error('Error saving permit:', error);
    } finally {
      actions.setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={defaultValues}
      validationSchema={permissionValidationSchema}
      enableReinitialize
      onSubmit={onSubmit}>
      {({ values, setFieldValue, isSubmitting }) => (
        <Form
          style={{
            height: '100%'
          }}>
          <Box
            sx={{
              width: '100%',
              backgroundColor: '#fff',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}>
            {/* Header */}
            <ModalHeader
              title={
                <Translations
                  text={
                    editPermit ? 'PARTNER.EDIT_PERMISSION_TITLE' : 'PARTNER.ADD_PERMISSION_TITLE'
                  }
                />
              }
              close={onClose}
            />

            {/* Form content */}
            <Box sx={{ flex: 1 }}>
              {/* Permission type */}
              <Box sx={{ mb: 1.5 }}>
                <FormLabel className="form-label">
                  <Translations text="PARTNER.PERMISSION_TYPE" />
                </FormLabel>

                <TextField
                  select
                  fullWidth
                  size="small"
                  // label="Erlaubnisart (Katalog)"
                  name="permissionType"
                  value={values.permissionType || ''}
                  onChange={(e) => {
                    setFieldValue('permissionType', e.target.value);
                  }}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        sx: {
                          maxHeight: 600
                        }
                      }
                    }
                  }}>
                  {katalogNachBereich().flatMap((bereich) => [
                    <ListSubheader
                      key={`bereich-${bereich.key}`}
                      sx={{
                        fontWeight: 700,
                        fontSize: 14,
                        lineHeight: '40px',
                        color: '#111827',
                        backgroundColor: '#fff',
                        textTransform: 'uppercase'
                      }}>
                      {bereich.label}
                    </ListSubheader>,

                    ...bereich.eintraege.map(([key, permission]) => {
                      const isAlreadyRegistered = belegt.has(key);

                      return (
                        <MenuItem
                          key={key}
                          value={key}
                          disabled={isAlreadyRegistered}
                          sx={{
                            minHeight: 48,
                            px: 2,
                            fontSize: 16,

                            '&.Mui-selected': {
                              backgroundColor: '#eaf4fc',
                              color: '#1976d2'
                            },

                            '&.Mui-selected:hover': {
                              backgroundColor: '#eaf4fc'
                            },

                            '&.Mui-disabled': {
                              opacity: 0.45
                            }
                          }}>
                          {permission.kurz === 'FA'
                            ? permission.label
                            : `${permission.kurz} · ${permission.label}`}

                          {isAlreadyRegistered && ' (bereits erfasst)'}
                        </MenuItem>
                      );
                    })
                  ])}
                </TextField>
              </Box>

              {/* Registration number + authority */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr'
                  },
                  gap: 1.5,
                  mb: 1.5
                }}>
                <FormControl>
                  <FormLabel className="form-label">
                    <Translations text="PARTNER.REGISTRATION_NUMBER" />
                  </FormLabel>

                  <FormTextField
                    name="registrationNumber"
                    placeholder="Registrierungs-/ Zulassungsnummer"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel className="form-label">
                    <Translations text="PARTNER.SUPERVISORY_AUTHORITY" />
                  </FormLabel>

                  <Autocomplete
                    fullWidth
                    size="small"
                    freeSolo
                    options={authorityOptions}
                    value={
                      authorityOptions.find(
                        (option) => option.value === values.supervisoryAuthority
                      ) ||
                      (values.supervisoryAuthority
                        ? {
                            value: values.supervisoryAuthority,
                            label: values.supervisoryAuthority
                          }
                        : null)
                    }
                    onChange={(_, option) => {
                      setFieldValue(
                        'supervisoryAuthority',
                        typeof option === 'string' ? option : option?.value || ''
                      );
                    }}
                    onInputChange={(_, value) => {
                      setFieldValue('supervisoryAuthority', value || '');
                    }}
                    groupBy={(option) => option.land}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') {
                        return option;
                      }

                      return option?.label || '';
                    }}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    renderInput={(params) => <TextField {...params} size="small" />}
                  />
                </FormControl>
              </Box>

              {/* Date */}
              <Box
                sx={{
                  width: '100%',
                  mb: 1.5
                }}>
                <FormControl fullWidth>
                  <FormLabel className="form-label">
                    <Translations text="PARTNER.ISSUED_SINCE" />
                  </FormLabel>

                  <FormDateField name="issuedAt" />
                </FormControl>
              </Box>

              {/* Scope */}
              <Box sx={{ mb: 2.5 }}>
                <FormLabel className="form-label">
                  <Translations text="PARTNER.SCOPE_RESTRICTION" />
                </FormLabel>

                <FormTextField name="scope" />
              </Box>
            </Box>

            {/* Bottom actions */}
            <Box
              className="header-form-action"
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 1.5,
                mt: 'auto'
              }}>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{
                  minWidth: 94,
                  textTransform: 'none',
                  fontWeight: 600,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                }}>
                <Translations text={'COMMON.SUBMIT'} />{' '}
                {isSubmitting && <CircularProgress size={20} sx={{ ml: 1 }} />}
              </Button>

              <Button
                type="button"
                variant="outlined"
                color="error"
                onClick={onClose}
                disabled={isSubmitting}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600
                }}>
                <Translations text="COMMON.CANCEL" />
              </Button>
            </Box>
          </Box>
        </Form>
      )}
    </Formik>
  );
};

export default PermitForm;
