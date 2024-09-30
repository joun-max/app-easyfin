import { Icon } from '@iconify/react';
import { Stack, Box } from '@mui/material';
import React from 'react';

const WithoutToolTip = ({ isDiffrence, label, children, serverData, thirdPartyData }) => {
  const isDifferent = serverData !== thirdPartyData;
  return (
    <Box className={isDifferent && isDiffrence ? 'diffrence' : ''}>
      {console.log('isDiffrence', isDiffrence)}
      <Stack direction="row" alignItems="center" gap={1}>
        {label} {isDifferent && isDiffrence ? <Icon icon="ic:sharp-info" color="#f00" /> : null}
      </Stack>
      <>{children}</>
    </Box>
  );
};

export default WithoutToolTip;
