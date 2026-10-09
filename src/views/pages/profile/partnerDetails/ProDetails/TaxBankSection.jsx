import React from 'react';
import { Box, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import PartnerSection from './PartnerSection';
import PartnerDataRow from './PartnerDataRow';
import Translations from '@/layouts/components/Translations';

const TaxBankSection = () => {
  const notRegistered = <Translations text="PARTNER.NOT_REGISTERED" />;

  return (
    <PartnerSection title={<Translations text="PARTNER.TAX_AND_BANK" />}>
      <Typography
        sx={{
          fontSize: 16,
          color: '#666',
          lineHeight: 1.05,
          mb: 1
        }}>
        <Translations text="PARTNER.COMMISSION_DESCRIPTION" />
      </Typography>

      <PartnerDataRow
        label={<Translations text="PARTNER.TAX_IDENTIFICATION_NUMBER" />}
        value={notRegistered}
        muted
      />

      <PartnerDataRow
        label={<Translations text="PARTNER.TAX_NUMBER" />}
        value={notRegistered}
        muted
      />

      <PartnerDataRow label={<Translations text="PARTNER.VAT_ID" />} value={notRegistered} muted />

      <PartnerDataRow label={<Translations text="PARTNER.IBAN" />} value={notRegistered} muted />

      <PartnerDataRow
        label={<Translations text="PARTNER.ACCOUNT_HOLDER" />}
        value={notRegistered}
        muted
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 0.75,
          mt: 1,
          color: '#999'
        }}>
        <InfoOutlinedIcon
          sx={{
            fontSize: 18,
            mt: 0.1
          }}
        />

        <Typography
          sx={{
            fontSize: 16,
            lineHeight: 1.05
          }}>
          <Translations text="PARTNER.IBAN_INFO" />
        </Typography>
      </Box>
    </PartnerSection>
  );
};

export default TaxBankSection;
