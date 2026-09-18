import {  Tooltip, Typography } from '@mui/material';
import React from 'react';
import Translations from '@/layouts/components/Translations';
import Link from 'next/link';

const FailedEP2 = ({ partnerLink, name, integrationName, createdAt, toolTipDate }) => {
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
          <Translations text="ACTIVITY.FAILED_EP2" /> {integrationName}{' '}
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

export default FailedEP2;
