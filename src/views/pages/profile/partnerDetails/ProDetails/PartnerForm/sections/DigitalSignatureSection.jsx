import React from 'react';
import { Box, Button, Typography } from '@mui/material';

import DrawIcon from '@mui/icons-material/Draw';

import FormSection from '../components/FormSection';
import Translations from '@/layouts/components/Translations';

const DigitalSignatureSection = ({ onUploadSignature }) => {
  return (
    <FormSection
      title={<Translations text="PARTNER.DIGITAL_SIGNATURE" />}
      description={<Translations text="PARTNER.SIGNATURE_DESCRIPTION" />}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          mt: 0.5
        }}>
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
          <Typography color="text.secondary">
            <Translations text="PARTNER.NO_SIGNATURE" />
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<DrawIcon />}
          onClick={onUploadSignature}
          sx={{
            textTransform: 'none',
            boxShadow: 'none'
          }}>
          <Translations text="PARTNER.UPLOAD_SIGNATURE" />
        </Button>
      </Box>
    </FormSection>
  );
};

export default DigitalSignatureSection;
