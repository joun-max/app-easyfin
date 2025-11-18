import { Drawer } from '@mui/material';
import React from 'react';

const MuiDrawer = ({ children, open, onClose }) => {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': { width: { xs: '90%', sm: 600 }, padding: '1rem' }
      }}>
      {children}
    </Drawer>
  );
};

export default MuiDrawer;
