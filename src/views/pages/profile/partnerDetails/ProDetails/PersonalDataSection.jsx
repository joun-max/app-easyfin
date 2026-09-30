import React from 'react';
import PartnerSection from './PartnerSection';
import PartnerDataRow from './PartnerDataRow';
import Translations from '@/layouts/components/Translations';
import { Box, Typography } from '@mui/material';

const PersonalDataSection = () => {
  return (
    <PartnerSection title={<Translations text="PARTNER.PERSONAL_DATA_AND_CONTACT" />}>
      <PartnerDataRow
        label={<Translations text="PARTNER.LEGAL_FORM" />}
        value={<Translations text="PARTNER.LEGAL_FORM_UG" />}
      />

      <PartnerDataRow
        label={<Translations text="PARTNER.ID_TYPE" />}
        value={<Translations text="PARTNER.PERSONAL_ID" />}
      />

      <PartnerDataRow
        label={<Translations text="PARTNER.CONTRACT_TYPE" />}
        value={<Translations text="PARTNER.COMMERCIAL_BROKER_CONTRACT" />}
      />

      <Box
        sx={{
          mt: 1.5,
          mb: 0.5
        }}>
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 700
          }}>
          <Translations text="PARTNER.MANAGING_DIRECTOR" />
        </Typography>
      </Box>

      <PartnerDataRow label={<Translations text="PARTNER.TRAINEE_PRACTICANT" />} value="jc" />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '228px 1fr',
          minHeight: 25
        }}>
        <Box />

        <Typography
          sx={{
            fontSize: 16,
            color: '#999'
          }}>
          <Translations text="PARTNER.BORN" /> 02.02.2000
        </Typography>
      </Box>
    </PartnerSection>
  );
};

export default PersonalDataSection;
