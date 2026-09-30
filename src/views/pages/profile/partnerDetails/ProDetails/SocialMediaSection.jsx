import React from 'react';
import { Typography } from '@mui/material';

import PartnerSection from './PartnerSection';
import Translations from '@/layouts/components/Translations';

const SocialMediaSection = () => {
  return (
    <PartnerSection title={<Translations text="PARTNER.SOCIAL_MEDIA" />}>
      <Typography
        sx={{
          fontSize: 16,
          color: '#666',
          lineHeight: 1.05
        }}>
        <Translations text="PARTNER.SOCIAL_MEDIA_DESCRIPTION" />
      </Typography>

      <Typography
        sx={{
          fontSize: 16,
          color: '#999',
          mt: 0.5
        }}>
        <Translations text="PARTNER.NO_SOCIAL_MEDIA" />
      </Typography>
    </PartnerSection>
  );
};

export default SocialMediaSection;
