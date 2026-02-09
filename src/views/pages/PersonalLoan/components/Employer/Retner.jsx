import { countries } from '@/utils/hepler';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { EuroField } from '@/views/components/atom/Fields';
import {
  Grid,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  MenuItem,
  Select
} from '@mui/material';
import { getIn } from 'formik';

function Retner({ formik, fName }) {
  const tf = (name, label, placeholder) => (
    <FormControl fullWidth sx={{ mb: 1 }}>
      <FormLabel className="form-label" sx={{ mb: 0 }}>
        {label}
      </FormLabel>

      <TextField
        size="small"
        name={name}
        placeholder={placeholder}
        value={getIn(formik.values, name) ?? ''}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={Boolean(getIn(formik.touched, name) && getIn(formik.errors, name))}
        helperText={getIn(formik.touched, name) && getIn(formik.errors, name)}
      />
    </FormControl>
  );
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={5}>
          {tf(`${fName}.employment.pensionProvider.name`, 'Name Rentenversicherung')}
        </Grid>
        <Grid item xs={12} sm={4}>
          <FormControl>
            <FormLabel className="form-label">Staatliche Rente</FormLabel>
            <EuroField
              placeholder="monatlich"
              name={`${fName}.employment.statePensionMonthly`}
              value={getIn(formik.values, `${fName}.employment.statePensionMonthly`)}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl>
            <FormLabel className="form-label">Rentner seit</FormLabel>
            <DatePickerField
              name={`${fName}.employment.retiredSince`}
              value={getIn(formik.values, `${fName}.employment.retiredSince`)}
              setFieldValue={formik.setFieldValue}
              placeholder="TT.MM.JJJJ"
              formik={formik}
              disableFuture={true}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} md={4}>
          {tf(`${fName}.employment.pensionProvider.address.street`, 'Straße')}
        </Grid>
        <Grid item xs={12} md={2}>
          {tf(`${fName}.employment.pensionProvider.address.houseNumber`, 'Nr.')}
        </Grid>
        <Grid item xs={12} md={2}>
          {tf(`${fName}.employment.pensionProvider.address.plz`, 'PLZ')}
        </Grid>
        <Grid item xs={12} md={4}>
          {tf(`${fName}.employment.pensionProvider.address.city`, 'Ort')}
        </Grid>
      </Grid>
    </>
  );
}

export default Retner;
