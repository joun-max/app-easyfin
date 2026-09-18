import Translations from '@/layouts/components/Translations';
import {  Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const CreatedEP2 = ({ partnerLink, name, integrationName, createdAt, toolTipDate }) => {
  return (
    <>
      <Typography as="p" variant="body2">
        <Link
          className="activeLink"
          href={partnerLink}
          style={{ marginRight: '8px', textDecoration: 'underline' }}>
          {name}
        </Link>
        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          <Translations text="ACTIVITY.CREATED_EP2" /> {integrationName}.
        </Typography>
      </Typography>
      <Tooltip placement="top" title={toolTipDate}>
        <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
          {createdAt}
        </Typography>
      </Tooltip>
    </>
  );
};

export default CreatedEP2;
