import { countries } from '@/utils/hepler';
import DatePickerField from '@/views/components/atom/DatePickerField';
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
  FormLabel,
  Select
} from '@mui/material';
import { getIn } from 'formik';

export default function PersonalInfo({ formik, fName }) {
  const tf = (name, label) => (
    <FormControl fullWidth sx={{ mb: 1 }}>
      <FormLabel className="form-label" sx={{ marginBottom: 0 }}>
        {label}
      </FormLabel>

      <TextField
        fullWidth
        size="small"
        name={name}
        value={getIn(formik.values, name) ?? ''}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={Boolean(getIn(formik.touched, name) && getIn(formik.errors, name))}
        helperText={getIn(formik.touched, name) && getIn(formik.errors, name)}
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
          <RadioGroup
            row
            name={`${fName}.personalData.salutation`}
            value={formik.values?.[fName]?.personalData?.salutation}
            onChange={formik.handleChange}>
            <FormControlLabel value="HERR" control={<Radio />} label="Herr" />
            <FormControlLabel value="FRAU" control={<Radio />} label="Frau" />
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Box>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={formik.values?.[fName]?.personalData?.titles === 'DOKTOR'}
                />
              }
              value={'DOKTOR'}
              label="Prof."
              name={`${fName}.personalData.titles`}
              onChange={formik.handleChange}
            />
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={formik.values?.[fName]?.personalData?.titles === 'PROFESSOR'}
                />
              }
              value={'PROFESSOR'}
              label="Dr."
              name={`${fName}.personalData.titles`}
              onChange={formik.handleChange}
            />
          </Box>
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.firstName`, 'Vorname')}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.lastName`, 'Nachname')}
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.personalData.phonePrivate`, 'Telefon privat')}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.email`, 'E-Mail')}
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.personalData.phoneBusiness`, 'Telefon geschäftlich')}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth sx={{ mb: 1 }}>
            <FormLabel sx={{ marginBottom: 0 }}>Weitere Kontaktmöglichkeiten</FormLabel>
            <TextField
              fullWidth
              size="small"
              label=""
              multiline
              rows={2}
              // name={`${fName}.personalData.firstName`}
            />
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
              name={`${fName}.personalData.maritalStatus`}
              value={formik.values?.[fName]?.personalData?.maritalStatus}
              onChange={formik.handleChange}>
              <MenuItem value="LEDIG">ledig</MenuItem>
              <MenuItem value="VERHEIRATET">verheiratet</MenuItem>
              <MenuItem value="GESCHIEDEN">geschieden</MenuItem>
              <MenuItem value="VERWITWET">verwitwet</MenuItem>
              <MenuItem value="GETRENNT_LEBEND">getrennt lebend</MenuItem>
              <MenuItem value="EHEAEHNLICHE_LEBENSGEMEINSCHAFT">
                eheähnliche Lebensgemeinschaft
              </MenuItem>
              <MenuItem value="EINGETRAGENE_LEBENSPARTNERSCHAFT">
                eingetragene Lebenspartnerschaft
              </MenuItem>
            </TextField>
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.personalData.birthName`, 'Geburtsname, wenn abweichend')}
        </Grid>
        <Grid item xs={6}>
          <FormControl>
            <FormLabel className="form-label">Geburtsdatum</FormLabel>
            <DatePickerField
              name={`${fName}.personalData.birthDate`}
              value={getIn(formik.values, `${fName}.personalData.birthDate`)}
              setFieldValue={formik.setFieldValue}
              placeholder="TT.MM.JJJJ"
              formik={formik}
              disableFuture={true}
              isDob={true}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.birthPlace`, 'Geburtsort')}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Geburtsland</FormLabel>
            <TextField
              select
              size="small"
              fullWidth
              label=""
              name={`${fName}.personalData.birthCountry`}
              value={formik.values?.[fName]?.personalData?.birthCountry}
              onChange={formik.handleChange}>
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
          {tf(`${fName}.livingSituation.currentAddress.street`, 'Straße')}
        </Grid>
        <Grid item xs={2}>
          {tf(`${fName}.livingSituation.currentAddress.houseNumber`, 'Nr.')}
        </Grid>
        <Grid item xs={2}>
          {tf(`${fName}.livingSituation.currentAddress.plz`, 'PLZ')}
        </Grid>
        <Grid item xs={3}>
          {tf(`${fName}.livingSituation.currentAddress.city`, 'Ort')}
        </Grid>

        <Grid item xs={6}>
          <FormControl>
            <FormLabel className="form-label">Wohnhaft seit</FormLabel>
            <DatePickerField
              name={`${fName}.livingSituation.currentAddress.livingSince`}
              value={getIn(formik.values, `${fName}.livingSituation.currentAddress.livingSince`)}
              setFieldValue={formik.setFieldValue}
              placeholder="TT.MM.JJJJ"
              formik={formik}
              disableFuture={true}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Wohnart</FormLabel>
            <Select
              size="small"
              fullWidth
              label=""
              name={`${fName}.livingSituation.housingType`}
              value={formik.values?.[fName]?.livingSituation?.housingType}
              onChange={formik.handleChange}>
              <MenuItem value="ZUR_MIETE"> zur Miete </MenuItem>
              <MenuItem value="ZUR_UNTERMIETE"> zur Untermiete </MenuItem>
              <MenuItem value="IM_EIGENEN_HAUS"> im eigenen Haus </MenuItem>
              <MenuItem value="BEI_DEN_ELTERN"> mietfrei / bei den Eltern </MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.livingSituation.numberOfCars`, 'Anzahl PKW')}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.livingSituation.householdSize`, 'Personen im Haushalt')}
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
            <Select
              native
              size="small"
              fullWidth
              name={`${fName}.origin.citizenship`}
              value={formik.values?.[fName]?.origin?.citizenship}
              onChange={formik.handleChange}>
              {countries.map((country) => {
                return <option value={country.code}>{country.label}</option>;
              })}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.origin.taxID`, 'Steuer-ID')}
        </Grid>
      </Grid>
    </Box>
  );
}
