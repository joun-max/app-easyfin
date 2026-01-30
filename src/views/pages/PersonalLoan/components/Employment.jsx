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
import Angesteller from './Employer/Angesteller';
import Beamter from './Employer/Beamter';
import Freelancer from './Employer/Freelancer';
import Retner from './Employer/Retner';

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

      {['ANGESTELLTER', 'ARBEITER'].includes(formik.values?.[fName]?.employment?.['@type']) && (
        <Angesteller formik={formik} fName={fName} />
      )}
      {['BEAMTER'].includes(formik.values?.[fName]?.employment?.['@type']) && (
        <Beamter formik={formik} fName={fName} />
      )}
      {['RENTNER'].includes(formik.values?.[fName]?.employment?.['@type']) && (
        <Retner formik={formik} fName={fName} />
      )}
      {['FREIBERUFLER', 'SELBSTSTAENDIGER'].includes(
        formik.values?.[fName]?.employment?.['@type']
      ) && <Freelancer formik={formik} fName={fName} />}

      {['ARBEITSLOSER', 'HAUSFRAU'].includes(formik.values?.[fName]?.employment?.['@type']) && (
        <Grid container spacing={2}>
          <Grid item xs={6}>
            {tf(`${fName}.employment.otherIncomeMonthly`, 'Einkommen Netto')}
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
