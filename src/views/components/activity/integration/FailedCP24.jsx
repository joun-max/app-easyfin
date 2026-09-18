import Translations from '@/layouts/components/Translations';
import {  Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const FailedCP24 = ({ partnerLink, name, integrationName, createdAt, toolTipDate }) => {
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
          <Translations text="ACTIVITY.PC24_FAILED" /> {integrationName}{' '}
          <Translations text="ACTIVITY.FAILED" />.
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

export default FailedCP24;
