import { useAuth } from '@/hooks/useAuth';
import { Box, Paper, Typography } from '@mui/material';
import React from 'react';

function Roles() {
  const { user } = useAuth();
  return (
    <>
      <Typography as="h4" variant="h4" mb={5}>
        Roles
      </Typography>

      <Box component={Paper} p={4} my={5}>
        <Typography as="p" variant="label4" mb={4}>
          Current role
        </Typography>
        <Typography as="p" variant="label3" mb={4} textTransform={'capitalize'}>
          {user.role.toLowerCase()}
        </Typography>
      </Box>
    </>
  );
}

export default Roles;
