import React from 'react';
import { Box } from '@mui/material';

import FormSection from '../components/FormSection';
import FormTextField from '../components/FormTextField';
import FormSelect from '../components/FormSelect';
import FormDateField from '../components/FormDateField';
import Translations from '@/layouts/components/Translations';
import RepresentativesSection from './RepresentativesSection';

const PersonalDataSection = () => {
  const legalForms = [
    {
      value: 'UG',
      label: <Translations text="PARTNER.LEGAL_FORM_UG" />
    },
    {
      value: 'GMBH',
      label: <Translations text="PARTNER.LEGAL_FORM_GMBH" />
    }
  ];

  const idTypes = [
    {
      value: 'PERSONALAUSWEIS',
      label: <Translations text="PARTNER.PERSONAL_ID" />
    },
    {
      value: 'REISEPASS',
      label: <Translations text="PARTNER.PASSPORT" />
    }
  ];

  const contractTypes = [
    {
      value: 'HANDELSMAKLER',
      label: <Translations text="PARTNER.COMMERCIAL_BROKER_CONTRACT" />
    }
  ];

  return (
    <FormSection title={<Translations text="PARTNER.PERSONAL_DATA_AND_CONTACT" />}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr'
          },
          gap: 3
        }}>
        <FormTextField
          name="name"
          label={<Translations text="PARTNER.NAME_COMPANY" />}
          helperText={<Translations text="PARTNER.NAME_COMPANY_HELP" />}
        />

        <FormSelect
          name="legalForm"
          label={<Translations text="PARTNER.LEGAL_FORM" />}
          options={legalForms}
        />

        <FormDateField name="birthDate" label={<Translations text="PARTNER.BIRTH_DATE" />} />

        <FormTextField name="phone" label={<Translations text="PARTNER.PHONE" />} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 0.5fr',
            gap: 3
          }}>
          <FormTextField name="street" label={<Translations text="PARTNER.STREET" />} />

          <FormTextField name="houseNumber" label={<Translations text="PARTNER.HOUSE_NUMBER" />} />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 3
          }}>
          <FormTextField name="postalCode" label={<Translations text="PARTNER.POSTAL_CODE" />} />

          <FormTextField name="city" label={<Translations text="PARTNER.CITY" />} />

          <FormTextField name="country" label={<Translations text="PARTNER.COUNTRY" />} />
        </Box>

        <FormSelect
          name="idType"
          label={<Translations text="PARTNER.ID_TYPE" />}
          options={idTypes}
          helperText={<Translations text="PARTNER.PASSPORT_HELP" />}
        />

        <FormSelect
          name="contractType"
          label={<Translations text="PARTNER.CONTRACT_TYPE" />}
          options={contractTypes}
        />

        <FormDateField name="createdAt" label={<Translations text="PARTNER.CREATED_AT" />} />
      </Box>

      <RepresentativesSection />
    </FormSection>
  );
};

export default PersonalDataSection;
