import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import { Height } from '@mui/icons-material';
import ModalHeader from './ModalHeader';

function MuiModal({
  open,
  close,
  title,
  children,
  styleProps = {
    width: '50%',
    height: 'auto'
  }
}) {
  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: '1.5rem',
    borderRadius: '4px',
    ...styleProps
  };
  return (
    <>
      <Modal
        open={open}
        onClose={close}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style}>
          <ModalHeader title={title} close={close} />
          {children}
        </Box>
      </Modal>
    </>
  );
}

export default MuiModal;
