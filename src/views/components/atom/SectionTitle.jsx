import { Typography } from '@mui/material';
import React from 'react';

function SectionTitle({ title }) {
  return (
    <Typography as="h6" variant="h6">
      {title}
    </Typography>
  );
}

export default SectionTitle;
