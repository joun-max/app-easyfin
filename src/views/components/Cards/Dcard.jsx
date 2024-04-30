import { Icon } from '@iconify/react';
import { IconButton, Popover, Stack, Box, Typography } from '@mui/material';
import React from 'react';

function Dcard({ icon, text, children }) {
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;
  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ border: '1px solid #bbb', borderRadius: '4px' }}>
        <Box sx={{ padding: '8px 1.5rem' }} color="primary.main">
          {icon && <Icon icon={icon} width={35} />}
          {text && <Typography>{text}</Typography>}
        </Box>
        {children && (
          <Box p={2} sx={{ borderLeft: '1px solid #bbb' }}>
            <IconButton
              size="small"
              aria-describedby={id}
              variant="contained"
              onClick={handleClick}>
              <Icon icon="uis:angle-down" width={25} />
            </IconButton>
          </Box>
        )}
      </Stack>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        >
        {children}
      </Popover>
    </>
  );
}

export default Dcard;
