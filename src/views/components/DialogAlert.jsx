import React from 'react';
import {
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button
} from '@mui/material';

const DialogAlert = ({ title, subtitle, open, close, primaryBtnText = undefined, action }) => {
  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description">
      <DialogTitle id="alert-dialog-title">
        <Typography>{title}</Typography>
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          <Typography> {subtitle}</Typography>
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Cancle</Button>
        <Button onClick={action} autoFocus>
          {primaryBtnText ?? 'Continue'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAlert;
