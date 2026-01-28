import { countries } from '@/utils/hepler';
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
  FormLabel,
  Select
} from '@mui/material';
import { getIn } from 'formik';

export default function Employment({ formik, fName }) {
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
        Beschäftigung & Einkommen
      </Typography>

      <FormControl fullWidth sx={{ mb: 2 }}>
        <FormLabel className="form-label" sx={{ marginBottom: 0 }}>
          Art der Beschäftigung
        </FormLabel>

        <Select
          native
          size="small"
          fullWidth
          label=""
          name={`${fName}.employment.@type`}
          value={formik.values?.[fName]?.employment?.['@type']}
          onChange={formik.handleChange}
          sx={{ mb: 2 }}>
          <option value="ANGESTELLTER">Angestellter</option>
          <option value="ARBEITER">Arbeiter</option>
          <option value="ARBEITSLOSER">Arbeitsloser</option>
          <option value="BEAMTER">Beamter</option>
          <option value="FREIBERUFLER">Freiberufler</option>
          <option value="HAUSFRAU">Hausfrau/Hausmann</option>
          <option value="RENTNER">Rentner</option>
          <option value="SELBSTSTAENDIGER">Selbstständig</option>
        </Select>
      </FormControl>

      <Grid container spacing={2}>
        <Grid item xs={6}>
          {tf(`${fName}.employment.currentEmployment.jobTitle`, 'Berufsbezeichnung')}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.employment.currentEmployment.netMonthlyIncome`, 'Einkommen Netto')}
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.employment.currentEmployment.employer.name`, 'Name Arbeitgeber')}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">Branche</FormLabel>
            <Select
              native
              size="small"
              fullWidth
              label=""
              name={`${fName}.employment.currentEmployment.employer.industry`}
              value={formik.values?.[fName]?.employment?.currentEmployment?.employer?.industry}
              onChange={formik.handleChange}>
              <option value="">Wähle bitte ...</option>
              <option value=" DIENSTLEISTUNGEN">Dienstleistungen</option>
              <option value=" BAUGEWERBE">Baugewerbe</option>
              <option value=" ENERGIE_WASSERVERSORGUNG_BERGBAU">
                Energie/Wasserversorgung/Bergbau
              </option>
              <option value="ERZIEHUNG_UNTERRICHT">Erziehung- und Unterricht</option>
              <option value="GEBIETSKOERPERSCHAFTEN">Gebietskörperschaften</option>
              <option value="GEMEINNUETZIGE_ORGANISATION">Gemeinnützige Organisation</option>
              <option value="GESUNDHEIT_SOZIALWESEN">Gesundheits- und Sozialwesen</option>
              <option value="HANDEL">Handel</option>
              <option value="HOTEL_GASTRONOMIE">Hotel/Gastronomie</option>
              <option value="INFORMATION_KOMMUNIKATION">Information und Kommunikation</option>
              <option value="KREDITINSTITUTE_VERSICHERUNGEN">Kreditinstitute/Versicherungen</option>
              <option value="KULTUR_SPORT_UNTERHALTUNG">Kultur, Sport und Unterhaltung</option>
              <option value="LANDWIRTSCHAFT_FORSTWIRTSCHAFT_FISCHEREI">
                Landwirtschaft/Forstwirtschaft/Fischerei
              </option>
              <option value="OEFFENTLICHER_DIENST">Öffentlicher Dienst</option>
              <option value="PRIVATE_HAUSHALTE">Private Haushalte</option>
              <option value="VERARBEITENDES_GEWERBE">Verarbeitendes Gewerbe</option>
              <option value="VERKEHR_LOGISTIK">Verkehr und Logistik</option>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={5}>
          {tf(`${fName}.employment.currentEmployment.employer.address.street`, 'Straße')}
        </Grid>
        <Grid item xs={2}>
          {tf(`${fName}.employment.currentEmployment.employer.address.houseNumber`, 'Nr.')}
        </Grid>
        <Grid item xs={2}>
          {tf(`${fName}.employment.currentEmployment.employer.address.plz`, 'PLZ')}
        </Grid>
        <Grid item xs={3}>
          {tf(`${fName}.employment.currentEmployment.employer.address.city`, 'Ort')}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">Land</FormLabel>
            <Select
              size="small"
              fullWidth
              native
              name={`${fName}.employment.currentEmployment.employer.address.land`}
              value={formik.values?.[fName]?.employment?.currentEmployment?.employer?.address?.land}
              onChange={formik.handleChange}>
              {countries.map((country) => {
                return (
                  <option key={country?.code} value={country?.code}>
                    {country?.label}
                  </option>
                );
              })}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={4}>
          {tf(`${fName}.employment.currentEmployment.employedSince`, 'Beschäftigt seit')}
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel control={<Checkbox />} label="Probezeit" />
        </Grid>
      </Grid>

      <Typography sx={{ my: 3 }}>Beschäftigungsstatus</Typography>
      <RadioGroup
        row
        name="employmentStatus"
        value={formik.values?.employmentStatus}
        onChange={formik.handleChange}>
        <FormControlLabel value="UNBEFRISTET" control={<Radio />} label="Unbefristet" />
        <FormControlLabel value="BEFRISTET" control={<Radio />} label="Befristet" />
      </RadioGroup>

      {formik.values?.employmentStatus === 'BEFRISTET' && (
        <FormControl fullWidth sx={{ mt: 2 }}>
          <FormLabel className="form-label" sx={{ marginBottom: 0 }}>
            Befristet bis
          </FormLabel>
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
