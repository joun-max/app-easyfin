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

export default function Freelancer({ formik, fName }) {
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

  const select = (name, label) => (
    <FormControl fullWidth sx={{ mb: 1 }}>
      <FormLabel className="form-label" sx={{ mb: 0 }}>
        {label}
      </FormLabel>

      <TextField
        select
        size="small"
        name={name}
        value={getIn(formik.values, name) ?? ''}
        onChange={formik.handleChange}>
        <MenuItem value="">Wähle bitte ...</MenuItem>
        <MenuItem value="it">IT</MenuItem>
        <MenuItem value="handel">Handel</MenuItem>
        <MenuItem value="dienstleistung">Dienstleistung</MenuItem>
      </TextField>
    </FormControl>
  );

  const rows = [
    { key: 'currentYear', label: 'Laufendes Jahr' },
    { key: 'lastYear', label: 'Letztes Jahr' },
    { key: 'twoYearsAgo', label: 'Vor 2 Jahren' },
    { key: 'threeYearsAgo', label: 'Vor 3 Jahren' }
  ];

  return (
    <Grid container spacing={2}>
      {/* Row 1 */}
      <Grid item xs={12} md={4}>
        {tf(`${fName}.employment.jobTitle`, 'Berufsbezeichnung')}
      </Grid>
      <Grid item xs={12} md={4}>
        {tf(`${fName}.employment.netAnnualIncome`, 'Ø - Nettoeinkommen', 'jährlich €')}
      </Grid>
      <Grid item xs={12} md={4}>
        <FormControl>
          <FormLabel className="form-label">Selbstständig seit</FormLabel>
          <DatePickerField
            name={`${fName}.employment.selfEmployedSince`}
            value={getIn(formik.values, `${fName}.employment.employed_since`)}
            setFieldValue={formik.setFieldValue}
            placeholder="TT.MM.JJJJ"
            formik={formik}
            disableFuture={true}
          />
        </FormControl>
      </Grid>
      {/* Bilanzierend */}
      <Grid item xs={12}>
        <FormControl>
          <FormLabel className="form-label">Bilanzierend?</FormLabel>
          <RadioGroup
            row
            name={`${fName}.selfEmployment.bilanzierend`}
            value={getIn(formik.values, `${fName}.selfEmployment.bilanzierend`) ?? 'nein'}
            onChange={formik.handleChange}>
            <FormControlLabel value="ja" control={<Radio size="small" />} label="ja" />
            <FormControlLabel value="nein" control={<Radio size="small" />} label="nein" />
          </RadioGroup>
        </FormControl>
      </Grid>

      {/* Income table */}
      <Grid container spacing={2} p={2}>
        {/* Header */}
        <Grid item xs={12} sm={3}>
          <FormLabel sx={{ opacity: 0 }}>Zu versteuerndes Einkommen</FormLabel>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormLabel>Zu versteuerndes Einkommen</FormLabel>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormLabel>Einkommenssteuer</FormLabel>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormLabel>Abschreibungen</FormLabel>
        </Grid>

        {/* Rows */}
        {/* CURRENT YEAR */}
        <Grid container item spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormLabel>Laufendes Jahr</FormLabel>
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.grossIncomeCurrentYear`}
              value={getIn(formik.values, `${fName}.employment.grossIncomeCurrentYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.taxableIncome`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.incomeTaxCurrentYear`}
              value={getIn(formik.values, `${fName}.employment.incomeTaxCurrentYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.incomeTax`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.depreciationCurrentYear`}
              value={getIn(formik.values, `${fName}.employment.depreciationCurrentYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.depreciation`)} */}
          </Grid>
        </Grid>
        {/* LAST YEAR */}
        <Grid container item spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormLabel>Letztes Jahr</FormLabel>
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.grossIncomeLastYear`}
              value={getIn(formik.values, `${fName}.employment.grossIncomeLastYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.taxableIncome`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.incomeTaxLastYear`}
              value={getIn(formik.values, `${fName}.employment.incomeTaxLastYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.incomeTax`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.depreciationLastYear`}
              value={getIn(formik.values, `${fName}.employment.depreciationLastYear`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.depreciation`)} */}
          </Grid>
        </Grid>
        {/* 2 YEAR AGO */}
        <Grid container item spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormLabel>Vor 2 Jahren</FormLabel>
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.grossIncomeTwoYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.grossIncomeTwoYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.taxableIncome`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.incomeTaxTwoYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.incomeTaxTwoYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.incomeTax`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.depreciationTwoYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.depreciationTwoYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.depreciation`)} */}
          </Grid>
        </Grid>
        {/* 3 YEAR AGO */}
        <Grid container item spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormLabel>Vor 3 Jahren</FormLabel>
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.grossIncomeThreeYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.grossIncomeThreeYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.taxableIncome`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.incomeTaxThreeYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.incomeTaxThreeYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.incomeTax`)} */}
          </Grid>

          <Grid item xs={12} sm={3}>
            <EuroField
              placeholder="jährlich"
              name={`${fName}.employment.depreciationThreeYearsAgo`}
              value={getIn(formik.values, `${fName}.employment.depreciationThreeYearsAgo`)}
              setFieldValue={formik.setFieldValue}
            />
            {/* {tf(`${fName}.${row.key}.depreciation`)} */}
          </Grid>
        </Grid>
      </Grid>
      {/* Company */}
      <Grid item xs={12} md={6}>
        {tf(`${fName}.employment.employer.name`, 'Firmenbezeichnung')}
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl>
          <FormLabel className="form-label">Branche</FormLabel>
          <Select
            native
            size="small"
            fullWidth
            name={`${fName}.employment.employer.industry`}
            value={getIn(formik.values, `${fName}.employment.employer.industry`)}
            onChange={formik.handleChange}>
            <option value="">Wähle bitte ...</option>
            <option value="DIENSTLEISTUNGEN">Dienstleistungen</option>
            <option value="BAUGEWERBE">Baugewerbe</option>
            <option value="ENERGIE_WASSERVERSORGUNG_BERGBAU">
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
      {/* Address */}
      <Grid item xs={12} md={4}>
        {tf(`${fName}.employment.employer.address.street`, 'Straße')}
      </Grid>
      <Grid item xs={12} md={2}>
        {tf(`${fName}.employment.employer.address.houseNumber`, 'Nr.')}
      </Grid>
      <Grid item xs={12} md={2}>
        {tf(`${fName}.employment.employer.address.plz`, 'PLZ')}
      </Grid>
      <Grid item xs={12} md={4}>
        {tf(`${fName}.employment.employer.address.city`, 'Ort')}
      </Grid>
      <Grid item xs={12} md={4}>
        <FormControl>
          <FormLabel className="form-label">Branche</FormLabel>
          <Select
            native
            size="small"
            fullWidth
            name={`${fName}.employment.employer.address.land`}
            value={getIn(formik.values, `${fName}.employment.employer.address.land`)}
            onChange={formik.handleChange}>
            {countries.map((country) => {
              return (
                <option key={country.code} value={country?.code}>
                  {country?.label}
                </option>
              );
            })}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );
}
