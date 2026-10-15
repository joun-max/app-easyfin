import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  Button,
  Stack
} from '@mui/material';

import { SaveOutlined, UploadFile } from '@mui/icons-material';

export default function AmlTrainingForm({ form, updateField, onSave, saved }) {
  const handleCertificateUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert('Certificate must be 3 MB or smaller.');
      event.target.value = '';
      return;
    }

    updateField('certificate', file);
    event.target.value = '';
  };

  return (
    <Paper elevation={1} sx={{ p: 1.5, borderRadius: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
        <Typography fontSize={14} fontWeight={700}>
          AML training per calendar year
        </Typography>

        <Button
          variant="outlined"
          startIcon={<SaveOutlined />}
          onClick={onSave}
          sx={{
            textTransform: 'none',
            fontSize: 12,
            minWidth: 80
          }}>
          Save
        </Button>
      </Stack>

      <Typography fontSize={14} color="text.secondary" lineHeight={1.2} sx={{ mb: 1 }}>
        Section 6, paragraph 2, number 6 of the Money Laundering Act (GwG) requires at least one
        training session per calendar year. This is conducted separately from continuing education
        hours because it does not count towards the mandatory hours required under Section 34.
      </Typography>

      <Grid container spacing={1.25} alignItems="center">
        <Grid item xs={12} md={3}>
          <TextField
            select
            fullWidth
            size="small"
            label="Year"
            value={form.year}
            onChange={(event) => updateField('year', event.target.value)}>
            {Array.from({ length: 10 }, (_, index) => {
              const year = String(2026 - index);

              return (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              );
            })}
          </TextField>
        </Grid>

        <Grid item xs={12} md={3}>
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={form.carriedOut}
                onChange={(event) => updateField('carriedOut', event.target.checked)}
              />
            }
            label={<Typography fontSize={14}>carried out</Typography>}
            sx={{ ml: 0, mr: 0 }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Date"
            value={form.date}
            onChange={(event) => updateField('date', event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            size="small"
            placeholder="Provider"
            value={form.provider}
            onChange={(event) => updateField('provider', event.target.value)}
          />
        </Grid>

        <Grid item xs={12}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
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
                onChange={handleCertificateUpload}
              />
            </Button>

            <Typography fontSize={13} color="text.disabled">
              {form.certificate ? form.certificate.name : 'No certificate on file'}
            </Typography>

            {saved && (
              <Typography fontSize={12} color="success.main">
                Saved
              </Typography>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  );
}
