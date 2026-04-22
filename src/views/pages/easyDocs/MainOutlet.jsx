import { Box } from '@mui/material';
import React from 'react';
import OutletHeader from './template/OutletHeader';
import OutletBody from './template/OutletBody';

function MainOutlet() {
  return (
    <>
      <Box className="main_outlet">
        <Box className="outlet_header">
          <OutletHeader />
        </Box>
        <Box className="outlet_body">
          <OutletBody />
        </Box>
      </Box>
    </>
  );
}

export default MainOutlet;
