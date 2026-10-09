import React, { useEffect, useState } from 'react';
import { Box, Button, Typography,Stack,CircularProgress } from '@mui/material';
import DrawIcon from '@mui/icons-material/Draw';

import PartnerSection from './PartnerSection';
import Translations from '@/layouts/components/Translations';

const DigitalSignatureSection = ({ user, loading }) => {
  const [signetureLoading, setSignetureLoading] = useState(loading || false);
  const [digitalSigneture, setDigitalSigneture] = useState(user?.digitalSignature?.viewUrl || null);

  useEffect(() => {
    setSignetureLoading(true);
    setDigitalSigneture(user?.digitalSignature?.viewUrl || null);
    setTimeout(() => {
      setSignetureLoading(false);
    }, 3000);
  }, [user?.digitalSignature?.viewUrl]);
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
          {signetureLoading && (
            <Stack direction={'column'} justifyContent={'center'} alignItems={'center'}>
              <CircularProgress />
            </Stack>
          )}
          {!digitalSigneture && !signetureLoading && (
            <Typography color="text.secondary">
              <Translations text="PARTNER.NO_SIGNATURE" />
            </Typography>
          )}
          {digitalSigneture && !signetureLoading && (
            <img
              src={digitalSigneture}
              alt="Digital Signature"
              style={{ maxWidth: '100%', maxHeight: '100%' }}
            />
          )}
          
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
