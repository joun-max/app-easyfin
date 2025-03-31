import { Link, Typography } from '@mui/material';
import React from 'react';

const AcceptInvite = ({ partnerLink, name, createdAt, invitedBy }) => {
  return (
    <>
      <Typography as="p" variant="body2">
        {name}

        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          {' '}
          has accepted the invite sent by {invitedBy}
        </Typography>
      </Typography>
      <Typography as="p" variant="subtitle2" mt={2}>
        {createdAt}
      </Typography>
    </>
  );
};

export default AcceptInvite;
