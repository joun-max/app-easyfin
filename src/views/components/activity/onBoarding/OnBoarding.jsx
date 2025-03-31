import Translations from '@/layouts/components/Translations';
import { Link, Typography } from '@mui/material';
import React from 'react';

const OnBoarding = ({ partnerLink, name, createdAt, metaData }) => {
  return (
    <>
      <Typography as="p" variant="body2">
        {partnerLink ? (
          <Link href={partnerLink} style={{ marginRight: '8px', textDecoration: 'underline' }}>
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
              have successfully{' '}
              <span style={{ textDecoration: 'underline', fontWeight: 500 }}>completed</span>{' '}
              partner onboarding.
            </>
          ) : (
            <>
              {' '}
              have completed{' '}
              <span style={{ textDecoration: 'underline', fontWeight: 500 }}>
                <Translations text={`${metaData.stepName}`} />
              </span>{' '}
              step in partner onboarding.
            </>
          )}
        </Typography>
      </Typography>
      <Typography as="p" variant="subtitle2" mt={2}>
        {createdAt}
      </Typography>
    </>
  );
};

export default OnBoarding;
