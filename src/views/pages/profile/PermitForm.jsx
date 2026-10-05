import React from 'react';
import { Box, Button, Typography } from '@mui/material';

import AddIcon from '@mui/icons-material/Add';

import { Formik, Form } from 'formik';
import * as Yup from 'yup';

import FormDateField from './partnerDetails/ProDetails/PartnerForm/components/FormDateField';
import FormTextField from './partnerDetails/ProDetails/PartnerForm/components/FormTextField';
import FormSelect from './partnerDetails/ProDetails/PartnerForm/components/FormSelect';
import Translations from '@/layouts/components/Translations';

// import { permissionValidationSchema } from './permissionValidation';

const PermitForm = ({ profileData, onClose, user, reload }) => {
  const defaultValues = {
    permissionType: '',
    registrationNumber: '',
    supervisoryAuthority: '',
    issuedAt: '',
    scope: ''
  };

  const permissionValidationSchema = Yup.object({
    permissionType: Yup.string().required('Required'),

    registrationNumber: Yup.string(),

    supervisoryAuthority: Yup.string(),

    issuedAt: Yup.date().nullable(),

    scope: Yup.string()
  });

  const onSubmit = async (values, actions) => {
    try {
      // Call your API to save the permission data
      // Example: await savePermissionData(user.roleId, values);

      // After successful submission, you can reset the form or close the modal
      actions.resetForm();
      onClose();
    } catch (error) {
      console.error('Error saving permission data:', error);
      // Handle error (e.g., show a notification)
    }
  };

  return (
    <Formik
      initialValues={{
        ...defaultValues
      }}
      validationSchema={permissionValidationSchema}
      enableReinitialize
      onSubmit={onSubmit}>
      {({ isSubmitting }) => (
        <Form>
          <Box
            sx={{
              width: '100%',
              backgroundColor: '#fff',
              p: 1.5
            }}>
            {/* Header */}
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 700,
                color: '#222',
                mb: 3
              }}>
              <Translations text="PARTNER.ADD_PERMISSION_TITLE" />
            </Typography>

            {/* Permission type */}
            <Box sx={{ mb: 1.5 }}>
              <FormSelect
                name="permissionType"
                label={<Translations text="PARTNER.PERMISSION_TYPE" />}
                options={catalogOptions}
              />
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
              <FormTextField
                name="registrationNumber"
                label={<Translations text="PARTNER.REGISTRATION_NUMBER" />}
                placeholder={'Registrierungs-/ Zulassungsnummer'}
              />

              <FormTextField
                name="supervisoryAuthority"
                label={<Translations text="PARTNER.SUPERVISORY_AUTHORITY" />}
              />
            </Box>

            {/* Date */}
            <Box
              sx={{
                width: {
                  xs: '100%',
                  sm: '50%'
                },
                pr: {
                  xs: 0,
                  sm: 0.75
                },
                mb: 1.5
              }}>
              <FormDateField name="issuedAt" label={<Translations text="PARTNER.ISSUED_SINCE" />} />
            </Box>

            {/* Scope */}
            <Box sx={{ mb: 2.5 }}>
              <FormTextField
                name="scope"
                label={<Translations text="PARTNER.SCOPE_RESTRICTION" />}
              />
            </Box>

            {/* Actions */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1
              }}>
              <Button
                type="button"
                variant="text"
                onClick={onCancel}
                disabled={isSubmitting}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600
                }}>
                <Translations text="COMMON.CANCEL" />
              </Button>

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
                <Translations text="COMMON.CREATE" />
              </Button>
            </Box>
          </Box>
        </Form>
      )}
    </Formik>
  );
};

export default PermitForm;
