import React from 'react';
import { Box } from '@mui/material';

import FormSection from '../components/FormSection';
import FormTextField from '../components/FormTextField';
import Translations from '@/layouts/components/Translations';

const SocialMediaSection = () => {
  const fields = [
    ['linkedin', 'LINKEDIN'],
    ['xing', 'XING'],
    ['instagram', 'INSTAGRAM'],
    ['facebook', 'FACEBOOK'],
    ['tiktok', 'TIKTOK'],
    ['youtube', 'YOUTUBE'],
    ['twitter', 'TWITTER'],
    ['snapchat', 'SNAPCHAT']
  ];

  return (
    <FormSection
      title={<Translations text="PARTNER.SOCIAL_MEDIA" />}
      description={<Translations text="PARTNER.SOCIAL_MEDIA_DESCRIPTION" />}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: '1fr 1fr 1fr'
          },
          gap: 1.25
        }}>
        {fields.map(([name, label]) => (
          <FormTextField
            key={name}
            name={`socialMedia.${name}`}
            label={<Translations text={`PARTNER.SOCIAL_${label}`} />}
            placeholder={`https://www.${name}.com/...`}
          />
        ))}
      </Box>
    </FormSection>
  );
};

export default SocialMediaSection;
