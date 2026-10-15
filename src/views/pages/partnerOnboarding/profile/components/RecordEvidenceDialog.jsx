import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  IconButton
} from '@mui/material';

import { UploadFile, Close } from '@mui/icons-material';

const initialRecord = {
  title: '',
  date: '2026-10-09',
  hours: '',
  creditsTo: 'construction-supervisor',
  cycle: '',
  provider: '',
  certificate: null
};

export default function RecordEvidenceDialog({ open, onClose, onCapture }) {
  const [form, setForm] = useState(initialRecord);
  const [errors, setErrors] = useState({});

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        certificate: 'File must be 3 MB or smaller.'
      }));
      event.target.value = '';
      return;
    }

    updateField('certificate', file);
    event.target.value = '';
  };

  const handleSubmit = () => {
    const nextErrors = {};
    const hours = Number(form.hours);

    if (!form.title.trim()) {
      nextErrors.title = 'Title is required.';
    }

    if (!form.date) {
      nextErrors.date = 'Date is required.';
    }

    if (!form.hours || !Number.isFinite(hours) || hours <= 0 || hours > 200) {
      nextErrors.hours = 'Enter a value greater than 0 and at most 200.';
    }

    if (!form.creditsTo) {
      nextErrors.creditsTo = 'Select a credit allocation.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    onCapture({
      ...form,
      title: form.title.trim(),
      hours
    });

    setForm(initialRecord);
    setErrors({});
  };

  const handleClose = () => {
    setForm(initialRecord);
    setErrors({});
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 1,
          m: 2
        }
      }}>
      <DialogTitle
        sx={{
          fontSize: 16,
          fontWeight: 700,
          pb: 1.5,
          pr: 6
        }}>
        Record continuing education certificate
        <IconButton
          onClick={handleClose}
          size="small"
          sx={{ position: 'absolute', right: 12, top: 12 }}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '8px !important' }}>
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}>
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                placeholder="Title of the measure"
                value={form.title}
                error={Boolean(errors.title)}
                helperText={errors.title}
                onChange={(event) => updateField('title', event.target.value)}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Date"
                value={form.date}
                error={Boolean(errors.date)}
                helperText={errors.date || 'Determine the annual rate into which the proof runs.'}
                onChange={(event) => updateField('date', event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="Hours"
                value={form.hours}
                error={Boolean(errors.hours)}
                helperText={errors.hours || 'More than 0 and at most 200'}
                inputProps={{ min: 0.01, max: 200, step: 0.25 }}
                onChange={(event) => updateField('hours', event.target.value)}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                size="small"
                label="credits to"
                value={form.creditsTo}
                error={Boolean(errors.creditsTo)}
                helperText={
                  errors.creditsTo ||
                  'Without allocation, the proof would simultaneously fulfill every permit requirement.'
                }
                onChange={(event) => updateField('creditsTo', event.target.value)}>
                <MenuItem value="construction-supervisor">
                  § 34c No. 3b · Construction supervisor
                </MenuItem>
                <MenuItem value="real-estate-agent">§ 34c · Real estate agent</MenuItem>
                <MenuItem value="all">All applicable requirements</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                placeholder="Cycle (optional)"
                value={form.cycle}
                helperText={'Blank = counts towards the year of the date; "2024-2026" for § 34c'}
                onChange={(event) => updateField('cycle', event.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                placeholder="Provider"
                value={form.provider}
                onChange={(event) => updateField('provider', event.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                component="label"
                variant="outlined"
                size="small"
                startIcon={<UploadFile />}
                sx={{ textTransform: 'none', fontSize: 12 }}>
                Upload certificate
                <input
                  hidden
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                />
              </Button>

              <Typography
                component="div"
                fontSize={12}
                fontWeight={600}
                color="text.secondary"
                sx={{ mt: 0.5 }}>
                {form.certificate
                  ? form.certificate.name
                  : 'Optional — Certificate of the measure (PDF/image, max. 3 MB)'}
              </Typography>

              {errors.certificate && (
                <Typography color="error" fontSize={12}>
                  {errors.certificate}
                </Typography>
              )}
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, pt: 1.5 }}>
        <Button onClick={handleClose} sx={{ textTransform: 'none', fontSize: 12 }}>
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            fontSize: 12,
            px: 2.5,
            py: 1,
            bgcolor: '#1986c9'
          }}>
          Capture
        </Button>
      </DialogActions>
    </Dialog>
  );
}
