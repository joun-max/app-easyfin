import { Icon } from '@iconify/react';
import { Box, IconButton } from '@mui/material';
import React from 'react';

function VerifyContent({ statusState, section, keyItem, saveStatus }) {
  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
        <IconButton
          size="small"
          className="verified"
          onClick={() => saveStatus(section, keyItem, true)}>
          {console.log()}
          <Icon
            icon="lets-icons:check-fill"
            width={30}
            color={
              statusState?.[section]?.items.find((k) => k.key === keyItem && k.isVerified === true)
                ? '#2fa12f'
                : statusState?.[section]?.['isVerified'] === true &&
                    !statusState?.[section]?.items.find(
                      (k) => k.key === keyItem && k.isVerified === false
                    )
                  ? '#2fa12f'
                  : ''
            }
          />
        </IconButton>
        <IconButton
          size="small"
          className="not_verified"
          onClick={() => saveStatus(section, keyItem, false)}>
          <Icon
            icon="carbon:close-filled"
            width={25}
            color={
              statusState?.[section]?.items.find((k) => k.key === keyItem && k.isVerified === false)
                ? '#f00'
                : ''
            }
          />
        </IconButton>
      </Box>
    </>
  );
}

export default VerifyContent;
