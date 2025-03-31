import { Link, Typography } from '@mui/material';
import React from 'react';

const Login = ({ partnerLink, name, createdAt }) => {
  return (
    <>
      <Typography as="p" variant="body2">
        <Link href={partnerLink} style={{ marginRight: '8px', textDecoration: 'underline' }}>
          {name}
        </Link>
        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          logged into the easfin.
        </Typography>
      </Typography>
      <Typography as="p" variant="subtitle2" mt={2}>
        {createdAt}
      </Typography>
    </>
  );
};

export default Login;
