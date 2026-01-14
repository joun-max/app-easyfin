import {
  Box,
  Grid,
  TextField,
  Typography,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormControl,
  FormLabel
} from '@mui/material';

export default function Employment({ formik }) {
  const tf = (name, label) => (
    <>
      <FormControl fullWidth sx={{ mb: 1 }}>
        <FormLabel className="form-label" sx={{ marginBottom: 0 }}>{label}</FormLabel>
        <TextField
          fullWidth
          size="small"
          label={label}
          name={name}
          value={formik.values[name]}
          onChange={formik.handleChange}
        />
      </FormControl>
    </>
  );

  return (
    <Box sx={{ bgcolor: '#f5f5f5', p: 2 }}>
      <Typography fontWeight={600} variant="h6" mb={3}>
        Beschäftigung & Einkommen
      </Typography>

      <FormControl fullWidth sx={{ mb: 2 }}>
        <FormLabel className="form-label" sx={{ marginBottom: 0 }}>Art der Beschäftigung</FormLabel>

        <TextField
          select
          size="small"
          fullWidth
          label=""
          name="employmentType"
          value={formik.values.employmentType}
          onChange={formik.handleChange}
          sx={{ mb: 2 }}>
          <MenuItem value="ANGESTELLTER">Angestellter</MenuItem>
        </TextField>
      </FormControl>

      <Grid container spacing={2}>
        <Grid item xs={6}>
          {tf('jobTitle', 'Berufsbezeichnung')}
        </Grid>
        <Grid item xs={6}>
          {tf('netIncome', 'Einkommen Netto')}
        </Grid>

        <Grid item xs={6}>
          {tf('employerName', 'Name Arbeitgeber')}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">Branche</FormLabel>
            <TextField select size="small" fullWidth label="">
              <MenuItem value="Dienstleistungen">Dienstleistungen</MenuItem>
            </TextField>
          </FormControl>
        </Grid>

        <Grid item xs={5}>
          {tf('empStreet', 'Straße')}
        </Grid>
        <Grid item xs={2}>
          {tf('empHouseNo', 'Nr.')}
        </Grid>
        <Grid item xs={2}>
          {tf('empZip', 'PLZ')}
        </Grid>
        <Grid item xs={3}>
          {tf('empCity', 'Ort')}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">Land</FormLabel>
            <TextField select size="small" fullWidth label="">
              <MenuItem value="">Wähle bitte ...</MenuItem>
            </TextField>
          </FormControl>
        </Grid>

        <Grid item xs={4}>
          {tf('employmentSince', 'Beschäftigt seit')}
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel control={<Checkbox />} label="Probezeit" />
        </Grid>
      </Grid>

      <Typography sx={{ my: 3 }}>Beschäftigungsstatus</Typography>
      <RadioGroup
        row
        name="employmentStatus"
        value={formik.values.employmentStatus}
        onChange={formik.handleChange}>
        <FormControlLabel value="UNBEFRISTET" control={<Radio />} label="Unbefristet" />
        <FormControlLabel value="BEFRISTET" control={<Radio />} label="Befristet" />
      </RadioGroup>

      {formik.values.employmentStatus === 'BEFRISTET' && (
        <FormControl fullWidth sx={{ mt: 2 }}>
          <FormLabel className="form-label" sx={{ marginBottom: 0 }}>Befristet bis</FormLabel>
          <TextField
            size="small"
            fullWidth
            label=""
            name="employmentUntil"
            value={formik.values.employmentUntil}
            onChange={formik.handleChange}
          />
        </FormControl>
      )}
    </Box>
  );
}
