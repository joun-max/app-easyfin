import { Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const ActivityTemplate = ({ eventType, modelType, metaData }) => {
  if (modelType === 'Loan application') {
    return <></>;
  }
  if (modelType === 'User') {
    return <></>;
  }

  if (modelType === 'UserProfile') {
    return <></>;
  }

  return (
    <>
      <Typography as="p" variant="body2">
        <Link
          href="/partner/chw7itgfw746w764rywu/show"
          style={{ marginRight: '8px', textDecoration: 'underline' }}>
          {metaData?.user?.name ?? 'John doe'}
        </Link>
        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          Performed ${eventType} on ${modelType} with metadata ${JSON.stringify(metaData)}
        </Typography>
      </Typography>
      <Typography as="p" variant="subtitle2" mt={2}>
        9:00 AM
      </Typography>
    </>
  );
};

export default ActivityTemplate;
