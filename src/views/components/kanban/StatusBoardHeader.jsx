import React from 'react';
import { StatusHeader } from '@/@core/components/styledComponents';
import { Box, IconButton, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

function StatusBoardHeader({ item, color, backgoundColor }) {
  return (
    <StatusHeader sx={{ background: backgoundColor }}>
      <Box>
        <Typography
          as="p"
          variant="body2"
          sx={{ textTransform: 'capitalize', color: color, fontSize: '14px' }}>
          {item.split('_').join(' ').toLowerCase()}
        </Typography>
      </Box>
      <Box>
        <IconButton>
          <Icon icon="tabler:dots-vertical" width={12} />
        </IconButton>
      </Box>
    </StatusHeader>
  );
}

export default StatusBoardHeader;
