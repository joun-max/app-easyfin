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
  Divider,
  FormControl,
  FormLabel
} from '@mui/material';

export default function PersonalInfo({ formik }) {
  const tf = (name, label) => (
    <FormControl fullWidth sx={{ mb: 1 }}>
      <FormLabel className="form-label" sx={{ marginBottom: 0 }}>
        {label}
      </FormLabel>
      <TextField
        fullWidth
        size="small"
        name={name}
        value={formik.values[name]}
        onChange={formik.handleChange}
      />
    </FormControl>
  );

  return (
    <Box sx={{ bgcolor: '#f5f5f5', p: 2 }}>
      <Typography fontWeight={600} variant="h6" mb={3}>
        Personendaten
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={6}>
          <RadioGroup row name="gender" value={formik.values.gender} onChange={formik.handleChange}>
            <FormControlLabel value="HERR" control={<Radio />} label="Herr" />
            <FormControlLabel value="FRAU" control={<Radio />} label="Frau" />
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Box>
            <FormControlLabel
              control={<Checkbox size="small" />}
              label="Prof."
              name="titleProf"
              onChange={formik.handleChange}
            />
            <FormControlLabel
              control={<Checkbox size="small" />}
              label="Dr."
              name="titleDr"
              onChange={formik.handleChange}
            />
          </Box>
        </Grid>
        <Grid item xs={6}>
          {tf('firstName', 'Vorname')}
        </Grid>
        <Grid item xs={6}>
          {tf('lastName', 'Nachname')}
        </Grid>

        <Grid item xs={6}>
          {tf('phonePrivate', 'Telefon privat')}
        </Grid>
        <Grid item xs={6}>
          {tf('email', 'E-Mail')}
        </Grid>

        <Grid item xs={6}>
          {tf('phoneBusiness', 'Telefon geschäftlich')}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth sx={{ mb: 1 }}>
            <FormLabel sx={{ marginBottom: 0 }}>Weitere Kontaktmöglichkeiten</FormLabel>
            <TextField fullWidth size="small" label="" multiline rows={2} />
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Familienstand</FormLabel>

            <TextField
              select
              size="small"
              fullWidth
              label="Familienstand"
              name="familyStatus"
              value={formik.values.familyStatus}
              onChange={formik.handleChange}>
              <MenuItem value="GETRENNT">getrennt lebend</MenuItem>
              <MenuItem value="LEDIG">ledig</MenuItem>
            </TextField>
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf('birthDate', 'Geburtsdatum')}
        </Grid>
        <Grid item xs={6}>
          {tf('birthPlace', 'Geburtsort')}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Geburtsland</FormLabel>
            <TextField select size="small" fullWidth label="">
              <MenuItem value="Deutschland">Deutschland</MenuItem>
            </TextField>
          </FormControl>
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      <Typography fontWeight={600} mb={3} variant="h6">
        Wohnsituation
      </Typography>
      <Typography variant="body2" mb={2}>
        Aktuelle Anschrift
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={5}>
          {tf('street', 'Straße')}
        </Grid>
        <Grid item xs={2}>
          {tf('houseNo', 'Nr.')}
        </Grid>
        <Grid item xs={2}>
          {tf('zip', 'PLZ')}
        </Grid>
        <Grid item xs={3}>
          {tf('city', 'Ort')}
        </Grid>

        <Grid item xs={6}>
          {tf('livingSince', 'Wohnhaft seit')}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Wohnart</FormLabel>
            <TextField select size="small" fullWidth label="">
              <MenuItem value="MIETE">zur Untermiete</MenuItem>
            </TextField>
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf('cars', 'Anzahl PKW')}
        </Grid>
        <Grid item xs={6}>
          {tf('householdMembers', 'Personen im Haushalt')}
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      <Typography fontWeight={600} variant="h6" mb={3}>
        Herkunft
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Staatsangehörigkeit</FormLabel>
            <TextField select size="small" fullWidth label="">
              <MenuItem value="Deutschland">Deutschland</MenuItem>
            </TextField>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          {tf('taxId', 'Steuer-ID')}
        </Grid>
      </Grid>
    </Box>
  );
}
