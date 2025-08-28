import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Translations from '@/layouts/components/Translations';
import { CircularProgress } from '@mui/material';

function AlertDialog({ open, close, save, title, content, loading = false }) {
  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description">
      <DialogTitle id="alert-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">{content}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} color="error">
          <Translations text="COMMON.CANCEL" />
        </Button>
        <Button onClick={save} autoFocus disabled={loading}>
          <Translations text="COMMON.SUBMIT" /> {loading && <CircularProgress size={10} />}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AlertDialog;
