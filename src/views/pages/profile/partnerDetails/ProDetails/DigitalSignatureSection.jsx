import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import DrawIcon from '@mui/icons-material/Draw';

import PartnerSection from './PartnerSection';
import Translations from '@/layouts/components/Translations';

const DigitalSignatureSection = () => {
  return (
    <PartnerSection title={<Translations text="PARTNER.DIGITAL_SIGNATURE" />}>
      <Typography
        sx={{
          fontSize: 16,
          color: '#666',
          lineHeight: 1.05
        }}>
        <Translations text="PARTNER.SIGNATURE_DESCRIPTION" />
      </Typography>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          mt: 0.8
        }}>
        {/* Signature preview */}
        <Box
          sx={{
            width: 320,
            height: 120,
            border: '1px dashed #ff9800',
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

            backgroundImage: `
              linear-gradient(45deg, #f1f1f1 25%, transparent 25%),
              linear-gradient(-45deg, #f1f1f1 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #f1f1f1 75%),
              linear-gradient(-45deg, transparent 75%, #f1f1f1 75%)
            `,
            backgroundSize: '16px 16px',
            backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0'
          }}>
          <Typography
            sx={{
              color: '#777',
              fontSize: 16
            }}>
            <Translations text="PARTNER.NO_SIGNATURE" />
          </Typography>
        </Box>

        {/* <Button
          variant="contained"
          startIcon={<DrawIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            fontSize: 14,
            boxShadow: 'none',
            px: 2
          }}>
          <Translations text="PARTNER.UPLOAD_SIGNATURE" />
        </Button> */}
      </Box>
    </PartnerSection>
  );
};

export default DigitalSignatureSection;
