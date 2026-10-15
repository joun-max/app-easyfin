import Translations from '@/layouts/components/Translations';
import {  Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const Created = ({ partnerLink, customerLink = '#', name, createdAt, metaData, toolTipDate }) => {
  return (
    <>
      <Typography as="p" variant="body2">
        {partnerLink ? (
          <Link
            className="activeLink"
            href={partnerLink}
            style={{ marginRight: '8px', textDecoration: 'underline' }}>
            {name}
          </Link>
        ) : (
          <>{name}</>
        )}

        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          <Translations text="ACTIVITY.NEW_CUSTOMER" />{' '}
          <Link className="activeLink" href={customerLink}>
            {metaData?.name && metaData?.name !== 'undefined undefined' && (
              <span style={{ fontWeight: 500 }}>{metaData?.name}</span>
            )}
          </Link>{' '}
          {metaData?.leadId ? (
            <>
              <Translations text="ACTIVITY.VIA_LEAD" />{' '}
              <Link className="activeLink" href={`/leads/${metaData?._id}`}>
                #{metaData?.leadId}
              </Link>
            </>
          ) : (
            ''
          )}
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

export default Created;
