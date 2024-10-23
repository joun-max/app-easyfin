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
import Translations from '@/layouts/components/Translations';

const DialogAlert = ({ title, subtitle, open, close, primaryBtnText = undefined, action }) => {
  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description">
      <DialogTitle id="alert-dialog-title">
        <Typography variant="h4">{title}</Typography>
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          <Typography> {subtitle}</Typography>
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} variant="outlined" size="small">
          <Translations text="COMMON.CANCEL" />
        </Button>
        {action && (
          <Button onClick={action} autoFocus variant="contained" size="small">
            {primaryBtnText ?? 'Continue'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default DialogAlert;
