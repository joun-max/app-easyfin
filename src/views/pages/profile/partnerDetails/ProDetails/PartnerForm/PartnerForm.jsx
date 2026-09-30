import React from 'react';
import { Box, Button, Stack } from '@mui/material';

import CheckIcon from '@mui/icons-material/Check';

import { Formik, Form } from 'formik';

import PersonalDataSection from './sections/PersonalDataSection';
import RepresentativesSection from './sections/RepresentativesSection';
import TaxBankSection from './sections/TaxBankSection';
import DigitalSignatureSection from './sections/DigitalSignatureSection';
import SocialMediaSection from './sections/SocialMediaSection';

import { partnerValidationSchema } from './partnerValidation';

import Translations from '@/layouts/components/Translations';

const initialValues = {
  name: 'TEST TEST',
  legalForm: 'UG',

  birthDate: '1994-01-01',
  phone: '82871094001',

  street: '523',
  houseNumber: '445',

  postalCode: '65555',
  city: 'Limburg',
  country: 'Deutschland',

  idType: 'PERSONALAUSWEIS',
  contractType: 'HANDELSMAKLER',

  createdAt: '2026-09-18',

  representatives: [
    {
      name: 'jc',
      position: 'AGENTURMITARBEITER',
      birthDate: '2000-02-02',
      email: '',
      mobile: ''
    },
    {
      name: '',
      position: '',
      birthDate: '',
      email: '',
      mobile: ''
    }
  ],

  taxIdentificationNumber: '',
  taxNumber: '',
  vatId: '',

  iban: '',
  accountHolder: '',

  socialMedia: {
    linkedin: '',
    xing: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    youtube: '',
    twitter: '',
    snapchat: ''
  },

  signature: null
};

const PartnerForm = ({ initialData = initialValues, onSubmit, onCancel, onUploadSignature }) => {
  const handleSubmit = async (values, actions) => {
    try {
      await onSubmit(values);

      actions.setSubmitting(false);
    } catch (error) {
      actions.setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialData}
      validationSchema={partnerValidationSchema}
      onSubmit={handleSubmit}
      enableReinitialize>
      {({ isSubmitting }) => (
        <Form>
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1,
              mb: 1
            }}>
            <Button
              type="button"
              variant="text"
              onClick={onCancel}
              sx={{
                textTransform: 'none'
              }}>
              <Translations text="COMMON.CANCEL" />
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={<CheckIcon />}
              sx={{
                textTransform: 'none',
                boxShadow: 'none'
              }}>
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>

          <PersonalDataSection />

          

          <TaxBankSection />

          <DigitalSignatureSection onUploadSignature={onUploadSignature} />

          <SocialMediaSection />
        </Form>
      )}
    </Formik>
  );
};

export default PartnerForm;
