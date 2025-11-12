import Translations from '@/layouts/components/Translations';
import { Link, Tooltip, Typography } from '@mui/material';
import React from 'react';

const AcceptInvite = ({ partnerLink, name, createdAt, invitedBy, toolTipDate }) => {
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
          <Translations text="ACTIVITY.ACCEPTED_INVITE" /> {invitedBy}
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

export default AcceptInvite;
