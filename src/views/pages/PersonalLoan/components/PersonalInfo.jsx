import Translations from '@/layouts/components/Translations';
import { countries, euCountry } from '@/utils/hepler';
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
import moment from 'moment';
import { isSteuerIdValid } from 'validate-steuerid';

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
            value={getIn(formik.values, `${fName}.personalData.salutation`)}
            onChange={formik.handleChange}>
            <FormControlLabel
              value="HERR"
              control={
                <Radio
                  checked={getIn(formik.values, `${fName}.personalData.salutation`) === 'HERR'}
                />
              }
              label="Herr"
            />
            <FormControlLabel
              value="FRAU"
              control={
                <Radio
                  checked={getIn(formik.values, `${fName}.personalData.salutation`) === 'FRAU'}
                />
              }
              label="Frau"
            />
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Box>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={formik.values?.[fName]?.personalData?.titles === 'DOKTOR'}
                  onChange={(e) =>
                    formik.setFieldValue(`${fName}.personalData.titles`, e.target.value)
                  }
                />
              }
              value={'DOKTOR'}
              label="Prof."
              name={`${fName}.personalData.titles`}
            />
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={formik.values?.[fName]?.personalData?.titles === 'PROFESSOR'}
                  onChange={(e) =>
                    formik.setFieldValue(`${fName}.personalData.titles`, e.target.value)
                  }
                />
              }
              value={'PROFESSOR'}
              label="Dr."
              name={`${fName}.personalData.titles`}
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

            <Select
              native
              size="small"
              fullWidth
              name={`${fName}.personalData.maritalStatus`}
              value={formik.values?.[fName]?.personalData?.maritalStatus}
              onChange={formik.handleChange}>
              <option value="">
                <Translations text="COMMON.SELECT" />
              </option>
              <option value="LEDIG">ledig</option>
              <option value="VERHEIRATET">verheiratet</option>
              <option value="GESCHIEDEN">geschieden</option>
              <option value="VERWITWET">verwitwet</option>
              <option value="GETRENNT_LEBEND">getrennt lebend</option>
              <option value="EHEAEHNLICHE_LEBENSGEMEINSCHAFT">
                eheähnliche Lebensgemeinschaft
              </option>
              <option value="EINGETRAGENE_LEBENSPARTNERSCHAFT">
                eingetragene Lebenspartnerschaft
              </option>
            </Select>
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
            <Select
              native
              size="small"
              fullWidth
              label=""
              name={`${fName}.personalData.birthCountry`}
              value={formik.values?.[fName]?.personalData?.birthCountry}
              onChange={formik.handleChange}>
              <option value="">
                <Translations text="COMMON.SELECT" />
              </option>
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
      </Grid>

      <Divider sx={{ my: 2 }} />

      <Typography fontWeight={600} mb={3} variant="h6">
        Wohnsituation
      </Typography>
      <Typography variant="body2" mb={2}>
        Aktuelle Anschrift
      </Typography>
      {fName === 'secondApplicant' && (
        <FormControl>
          <Typography sx={{ my: 3 }}>Gemeinsamer Haushalt mit Antragsteller 1?</Typography>
          <RadioGroup
            row
            name={`${fName}.livingSituation.sharedHousehold`}
            value={getIn(formik.values, `${fName}.livingSituation.sharedHousehold`)}
            onChange={(e) =>
              formik.setFieldValue(
                `${fName}.livingSituation.sharedHousehold`,
                e.target.value === 'true'
              )
            }>
            <FormControlLabel
              value={true}
              control={<Radio />}
              label={<Translations text="COMMON.YES" />}
            />
            <FormControlLabel
              value={false}
              control={<Radio />}
              label={<Translations text="COMMON.NO" />}
            />
          </RadioGroup>
        </FormControl>
      )}

      <Grid container spacing={2}>
        {(fName === 'firstApplicant' ||
          (fName === 'secondApplicant' &&
            !getIn(formik.values, `${fName}.livingSituation.sharedHousehold`))) && (
          <>
            <Grid item xs={6} sm={5}>
              {tf(`${fName}.livingSituation.currentAddress.street`, 'Straße')}
            </Grid>
            <Grid item xs={6} sm={2}>
              {tf(`${fName}.livingSituation.currentAddress.houseNumber`, 'Nr.')}
            </Grid>
            <Grid item xs={6} sm={2}>
              {tf(`${fName}.livingSituation.currentAddress.plz`, 'PLZ')}
            </Grid>
            <Grid item xs={6} sm={3}>
              {tf(`${fName}.livingSituation.currentAddress.city`, 'Ort')}
            </Grid>
          </>
        )}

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

        {(fName === 'firstApplicant' ||
          (fName === 'secondApplicant' &&
            !getIn(formik.values, `${fName}.livingSituation.sharedHousehold`))) && (
          <>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <FormLabel>Wohnart</FormLabel>
                <Select
                  native
                  size="small"
                  fullWidth
                  label=""
                  name={`${fName}.livingSituation.housingType`}
                  value={formik.values?.[fName]?.livingSituation?.housingType}
                  onChange={formik.handleChange}>
                  <option value="">
                    <Translations text="COMMON.SELECT" />
                  </option>
                  <option value="EIGENTUM"> Eigentum </option>
                  <option value="ZUR_MIETE"> zur Miete </option>
                  <option value="ZUR_UNTERMIETE"> zur Untermiete </option>
                  <option value="IM_EIGENEN_HAUS"> im eigenen Haus </option>
                  <option value="BEI_DEN_ELTERN"> mietfrei / bei den Eltern </option>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              {tf(`${fName}.livingSituation.numberOfCars`, 'Anzahl PKW')}
            </Grid>
            <Grid item xs={6}>
              {tf(`${fName}.livingSituation.householdSize`, 'Personen im Haushalt')}
            </Grid>
          </>
        )}
      </Grid>

      <Divider sx={{ my: 2 }} />

      {getIn(formik.values, `${fName}.livingSituation.currentAddress.livingSince`) &&
        new Date().getFullYear() -
          moment(
            getIn(formik.values, `${fName}.livingSituation.currentAddress.livingSince`)
          ).format('YYYY') <=
          3 && (
          <>
            <Typography variant="body2" mb={2}>
              Voranschrift
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6} sm={5}>
                {tf(`${fName}.livingSituation.previousAddress.street`, 'Straße')}
              </Grid>
              <Grid item xs={6} sm={2}>
                {tf(`${fName}.livingSituation.previousAddress.houseNumber`, 'Nr.')}
              </Grid>
              <Grid item xs={6} sm={2}>
                {tf(`${fName}.livingSituation.previousAddress.plz`, 'PLZ')}
              </Grid>
              <Grid item xs={6} sm={3}>
                {tf(`${fName}.livingSituation.previousAddress.city`, 'Ort')}
              </Grid>

              <Grid item xs={6}>
                <FormControl>
                  <FormLabel className="form-label">Wohnhaft seit</FormLabel>
                  <DatePickerField
                    name={`${fName}.livingSituation.previousAddress.livingSince`}
                    value={getIn(
                      formik.values,
                      `${fName}.livingSituation.previousAddress.livingSince`
                    )}
                    setFieldValue={formik.setFieldValue}
                    placeholder="TT.MM.JJJJ"
                    formik={formik}
                    disableFuture={true}
                  />
                </FormControl>
              </Grid>
            </Grid>
          </>
        )}

      <Divider sx={{ my: 2 }} />

      <Typography fontWeight={600} variant="h6" mb={3}>
        Herkunft
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">Staatsangehörigkeit</FormLabel>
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
        <Grid item xs={6} sm={3}>
          <FormControl fullWidth sx={{ mb: 1 }}>
            <FormLabel className="form-label" sx={{ marginBottom: 0 }}>
              Steuer-ID
            </FormLabel>

            <TextField
              fullWidth
              size="small"
              name={`${fName}.origin.taxID`}
              value={getIn(formik.values, `${fName}.origin.taxID`) ?? ''}
              onChange={formik.handleChange}
              onBlur={(e) => {
                debugger;
                let val = e.target.value.replace(/\s+/g, '');

                if (!isSteuerIdValid(val)) {
                  formik.setFieldError(`${fName}.origin.taxID`, 'Ungültige Steuer-ID');
                  formik.setFieldTouched(`${fName}.origin.taxID`, true, false);
                }
              }}
              error={Boolean(
                getIn(formik.touched, `${fName}.origin.taxID`) &&
                getIn(formik.errors, `${fName}.origin.taxID`)
              )}
              helperText={
                getIn(formik.touched, `${fName}.origin.taxID`) &&
                getIn(formik.errors, `${fName}.origin.taxID`)
              }
            />
          </FormControl>
        </Grid>
        <Grid item xs={6} sm={3}>
          {formik.values?.[fName]?.origin?.citizenship !== 'DE' && (
            <FormControl>
              <FormLabel className="form-label">In Deutschland seit</FormLabel>
              <DatePickerField
                name={`${fName}.origin.inGermanySince`}
                value={getIn(formik.values, `${fName}.origin.inGermanySince`)}
                setFieldValue={formik.setFieldValue}
                placeholder="TT.MM.JJJJ"
                formik={formik}
              />
            </FormControl>
          )}
        </Grid>
        {!euCountry.includes(formik.values?.[fName]?.origin?.citizenship) && (
          <>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <FormLabel className="form-label">Aufenthaltstitel</FormLabel>
                <Select
                  native
                  size="small"
                  fullWidth
                  name={`${fName}.origin.residencePermit`}
                  value={getIn(formik.values, `${fName}.origin.residencePermit`)}
                  onChange={formik.handleChange}>
                  <option value="">
                    <Translations text="COMMON.SELECT" />
                  </option>
                  <option value="VISUM">Visum</option>
                  <option value="AUFENTHALTSERLAUBNIS">Aufenthaltserlaubnis</option>
                  <option value="NIEDERLASSUNGSERLAUBNIS">Niederlassungserlaubnis</option>
                  <option value="ERLAUBNIS_ZUM_DAUERAUFENTHALT_EU">
                    Erlaubnis zum Daueraufenthalt EU
                  </option>
                </Select>
              </FormControl>
            </Grid>
            {['VISUM', 'AUFENTHALTSERLAUBNIS'].includes(
              getIn(formik.values, `${fName}.origin.residencePermit`)
            ) && (
              <>
                <Grid item xs={12} sm={3}>
                  <FormControl>
                    <FormLabel className="form-label">Befristet bis</FormLabel>
                    <DatePickerField
                      name={`${fName}.origin.residencePermitValidUntil`}
                      value={getIn(formik.values, `${fName}.origin.residencePermitValidUntil`)}
                      setFieldValue={formik.setFieldValue}
                      placeholder="TT.MM.JJJJ"
                      formik={formik}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl>
                    <FormLabel className="form-label">Arbeitserlaubnis</FormLabel>
                    <RadioGroup
                      row
                      name={`${fName}.origin.workPermitAvailable`}
                      value={getIn(formik.values, `${fName}.origin.workPermitAvailable`)}
                      onChange={formik.handleChange}>
                      <FormControlLabel value={false} control={<Radio />} label="Keine" />
                      <FormControlLabel value={true} control={<Radio />} label="Vorhanden" />
                    </RadioGroup>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {getIn(formik.values, `${fName}.origin.workPermitAvailable`) && (
                    <FormControl>
                      <FormLabel className="form-label">Arbeitserlaubnis befristet bis</FormLabel>
                      <DatePickerField
                        name={`${fName}.origin.workPermitValidUntil`}
                        value={getIn(formik.values, `${fName}.origin.workPermitValidUntil`)}
                        setFieldValue={formik.setFieldValue}
                        placeholder="TT.MM.JJJJ"
                        formik={formik}
                      />
                    </FormControl>
                  )}
                </Grid>
              </>
            )}
          </>
        )}
      </Grid>
    </Box>
  );
}
