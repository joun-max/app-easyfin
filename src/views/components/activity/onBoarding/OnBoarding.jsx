import Translations from '@/layouts/components/Translations';
import {  Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const OnBoarding = ({ partnerLink, name, createdAt, metaData, toolTipDate }) => {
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
          {metaData?.onBoardingStep === 7 ? (
            <>
              {' '}
              <Translations text="ACTIVITY.HAS_SUCCFULLY" />{' '}
              <span style={{ textDecoration: 'underline', fontWeight: 500 }}>
                <Translations text="ACTIVITY.COMPLETED" />
              </span>{' '}
              partner onboarding.
            </>
          ) : (
            <>
              {' '}
              <Translations text="ACTIVITY.HAS_COMPLETED" />{' '}
              <span style={{ textDecoration: 'underline', fontWeight: 500 }}>
                <Translations text={`${metaData.stepName}`} />
              </span>{' '}
              <Translations text="ACTIVITY.STEP" /> in partner onboarding.
            </>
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

export default OnBoarding;
