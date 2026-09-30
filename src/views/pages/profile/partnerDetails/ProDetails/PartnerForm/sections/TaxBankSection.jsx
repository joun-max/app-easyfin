import React from 'react';
import { Box, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import FormSection from '../components/FormSection';
import FormTextField from '../components/FormTextField';
import Translations from '@/layouts/components/Translations';

const TaxBankSection = () => {
  return (
    <FormSection
      title={<Translations text="PARTNER.TAX_AND_BANK" />}
      description={<Translations text="PARTNER.COMMISSION_DESCRIPTION" />}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr 1fr'
          },
          gap: 1.5
        }}>
        <FormTextField name="taxIdentificationNumber" placeholder="Steuer-Identifikationsnummer" />

        <FormTextField
          name="taxNumber"
          placeholder="Steuernummer"
          helperText={<Translations text="PARTNER.OPTIONAL" />}
        />

        <FormTextField
          name="vatId"
          placeholder="USt-IdNr."
          helperText={<Translations text="PARTNER.OPTIONAL" />}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1.5fr 1fr'
          },
          gap: 1.5,
          mt: 1.5
        }}>
        <FormTextField
          name="iban"
          placeholder="IBAN"
          helperText={<Translations text="PARTNER.IBAN_FORMAT_HELP" />}
        />

        <FormTextField name="accountHolder" placeholder="Kontoinhaber" />
      </Box>

      <Box
        sx={{
          display: 'flex',
          gap: 0.7,
          mt: 1,
          color: '#999'
        }}>
        <InfoOutlinedIcon sx={{ fontSize: 18 }} />

        <Typography
          sx={{
            fontSize: 16,
            lineHeight: 1.05
          }}>
          <Translations text="PARTNER.IBAN_INFO" />
        </Typography>
      </Box>
    </FormSection>
  );
};

export default TaxBankSection;
