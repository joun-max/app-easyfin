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
        <Translations text="EASYCREDIT.PERSONAL_DETAILS" />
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
              label={<Translations text="EASYCREDIT.SALUTATION_MR" />}
            />
            <FormControlLabel
              value="FRAU"
              control={
                <Radio
                  checked={getIn(formik.values, `${fName}.personalData.salutation`) === 'FRAU'}
                />
              }
              label={<Translations text="EASYCREDIT.SALUTATION_MS" />}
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
              label={<Translations text="EASYCREDIT.TITLE_DR" />}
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
              label={<Translations text="EASYCREDIT.TITLE_PROF" />}
              name={`${fName}.personalData.titles`}
            />
          </Box>
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.firstName`, <Translations text="EASYCREDIT.FIRST_NAME" />)}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.lastName`, <Translations text="EASYCREDIT.LAST_NAME" />)}
        </Grid>

        <Grid item xs={6}>
          {tf(
            `${fName}.personalData.phonePrivate`,
            <Translations text="EASYCREDIT.PHONE_PRIVATE" />
          )}
        </Grid>
        <Grid item xs={6}>
          {tf(`${fName}.personalData.email`, <Translations text="EASYCREDIT.EMAIL" />)}
        </Grid>

        <Grid item xs={6}>
          {tf(
            `${fName}.personalData.phoneBusiness`,
            <Translations text="EASYCREDIT.PHONE_BUSINESS" />
          )}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth sx={{ mb: 1 }}>
            <FormLabel sx={{ marginBottom: 0 }}>
              {' '}
              <Translations text="EASYCREDIT.ADDITIONAL_CONTACT_OPTIONS" />
            </FormLabel>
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
            <FormLabel>
              {' '}
              <Translations text="EASYCREDIT.MARITAL_STATUS" />
            </FormLabel>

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
              <option value="LEDIG">
                <Translations text="EASYCREDIT.MARITAL_STATUS_SINGLE" />
              </option>
              <option value="VERHEIRATET">
                <Translations text="EASYCREDIT.MARITAL_STATUS_MARRIED" />
              </option>
              <option value="GESCHIEDEN">
                <Translations text="EASYCREDIT.MARITAL_STATUS_DIVORCED" />
              </option>
              <option value="VERWITWET">
                <Translations text="EASYCREDIT.MARITAL_STATUS_WIDOWED" />
              </option>
              <option value="GETRENNT_LEBEND">
                {' '}
                <Translations text="EASYCREDIT.MARITAL_STATUS_SEPARATED" />
              </option>
              <option value="EHEAEHNLICHE_LEBENSGEMEINSCHAFT">
                <Translations text="EASYCREDIT.MARITAL_STATUS_PARTNERSHIP" />
              </option>
              <option value="EINGETRAGENE_LEBENSPARTNERSCHAFT">
                <Translations text="EASYCREDIT.MARITAL_STATUS_REGISTERED_PARTNERSHIP" />
              </option>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf(`${fName}.personalData.birthName`, <Translations text="EASYCREDIT.BIRTH_NAME" />)}
        </Grid>
        <Grid item xs={6}>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.DATE_OF_BIRTH" />
            </FormLabel>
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
          {tf(
            `${fName}.personalData.birthPlace`,
            <Translations text="EASYCREDIT.PLACE_OF_BIRTH" />
          )}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>
              <Translations text="EASYCREDIT.COUNTRY_OF_BIRTH" />
            </FormLabel>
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
        <Translations text="EASYCREDIT.LIVING_SITUATION" />
      </Typography>
      <Typography variant="body2" mb={2}>
        <Translations text="EASYCREDIT.CURRENT_ADDRESS" />
      </Typography>
      {fName === 'secondApplicant' && (
        <FormControl>
          <Typography sx={{ my: 3 }}>
            <Translations text="EASYCREDIT.SHARED_HOUSEHOLD_WITH_APPLICANT_1" />
          </Typography>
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
              {tf(
                `${fName}.livingSituation.currentAddress.street`,
                <Translations text="EASYCREDIT.STREET" />
              )}
            </Grid>
            <Grid item xs={6} sm={2}>
              {tf(
                `${fName}.livingSituation.currentAddress.houseNumber`,
                <Translations text="EASYCREDIT.HOUSE_NUMBER" />
              )}
            </Grid>
            <Grid item xs={6} sm={2}>
              {tf(
                `${fName}.livingSituation.currentAddress.plz`,
                <Translations text="EASYCREDIT.POSTAL_CODE" />
              )}
            </Grid>
            <Grid item xs={6} sm={3}>
              {tf(
                `${fName}.livingSituation.currentAddress.city`,
                <Translations text="EASYCREDIT.CITY" />
              )}
            </Grid>
          </>
        )}

        <Grid item xs={6}>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.RESIDING_SINCE" />
            </FormLabel>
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
                <FormLabel>
                  <Translations text="EASYCREDIT.HOUSING_TYPE" />
                </FormLabel>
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
                  <option value="EIGENTUM">
                    <Translations text="EASYCREDIT.HOUSING_TYPE_OWNER" />
                  </option>
                  <option value="ZUR_MIETE">
                    <Translations text="EASYCREDIT.HOUSING_TYPE_RENT" />
                  </option>
                  <option value="ZUR_UNTERMIETE">
                    <Translations text="EASYCREDIT.HOUSING_TYPE_SUBRENT" />
                  </option>
                  <option value="IM_EIGENEN_HAUS">
                    <Translations text="EASYCREDIT.HOUSING_TYPE_OWN_HOUSE" />
                  </option>
                  <option value="BEI_DEN_ELTERN">
                    <Translations text="EASYCREDIT.HOUSING_TYPE_PARENTS" />
                  </option>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              {tf(
                `${fName}.livingSituation.numberOfCars`,
                <Translations text="EASYCREDIT.NUMBER_OF_CARS" />
              )}
            </Grid>
            <Grid item xs={6}>
              {tf(
                `${fName}.livingSituation.householdSize`,
                <Translations text="EASYCREDIT.HOUSEHOLD_SIZE" />
              )}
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
              <Translations text="EASYCREDIT.PREVIOUS_ADDRESS" />
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6} sm={5}>
                {tf(
                  `${fName}.livingSituation.previousAddress.street`,
                  <Translations text="EASYCREDIT.STREET" />
                )}
              </Grid>
              <Grid item xs={6} sm={2}>
                {tf(
                  `${fName}.livingSituation.previousAddress.houseNumber`,
                  <Translations text="EASYCREDIT.HOUSE_NUMBER" />
                )}
              </Grid>
              <Grid item xs={6} sm={2}>
                {tf(
                  `${fName}.livingSituation.previousAddress.plz`,
                  <Translations text="EASYCREDIT.POSTAL_CODE" />
                )}
              </Grid>
              <Grid item xs={6} sm={3}>
                {tf(
                  `${fName}.livingSituation.previousAddress.city`,
                  <Translations text="EASYCREDIT.CITY" />
                )}
              </Grid>

              <Grid item xs={6}>
                <FormControl>
                  <FormLabel className="form-label">
                    <Translations text="EASYCREDIT.RESIDING_SINCE" />
                  </FormLabel>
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
        <Translations text="EASYCREDIT.ORIGIN" />
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.CITIZENSHIP" />
            </FormLabel>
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
              <Translations text="EASYCREDIT.TAX_ID" />
            </FormLabel>

            <TextField
              fullWidth
              size="small"
              name={`${fName}.origin.taxID`}
              value={getIn(formik.values, `${fName}.origin.taxID`) ?? ''}
              onChange={formik.handleChange}
              onBlur={(e) => {
                // debugger;
                let val = e.target.value.replace(/\s+/g, '');

                if (!isSteuerIdValid(val)) {
                  formik.setFieldError(
                    `${fName}.origin.taxID`,
                    <Translations text="EASYCREDIT.INVALID_TAX_ID" />
                  );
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
              <FormLabel className="form-label">
                {' '}
                <Translations text="EASYCREDIT.IN_GERMANY_SINCE" />
              </FormLabel>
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
                <FormLabel className="form-label">
                  {' '}
                  <Translations text="EASYCREDIT.RESIDENCE_PERMIT" />
                </FormLabel>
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
                  <option value="VISUM">
                    {' '}
                    <Translations text="EASYCREDIT.RESIDENCE_PERMIT_VISA" />
                  </option>
                  <option value="AUFENTHALTSERLAUBNIS">
                    <Translations text="EASYCREDIT.RESIDENCE_PERMIT_RESIDENCE_PERMIT" />
                  </option>
                  <option value="NIEDERLASSUNGSERLAUBNIS">
                    <Translations text="EASYCREDIT.RESIDENCE_PERMIT_SETTLEMENT_PERMIT" />
                  </option>
                  <option value="ERLAUBNIS_ZUM_DAUERAUFENTHALT_EU">
                    <Translations text="EASYCREDIT.RESIDENCE_PERMIT_EU" />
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
                    <FormLabel className="form-label">
                      {' '}
                      <Translations text="EASYCREDIT.VALID_UNTIL" />
                    </FormLabel>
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
                    <FormLabel className="form-label">
                      {' '}
                      <Translations text="EASYCREDIT.WORK_PERMIT" />
                    </FormLabel>
                    <RadioGroup
                      row
                      name={`${fName}.origin.workPermitAvailable`}
                      value={getIn(formik.values, `${fName}.origin.workPermitAvailable`)}
                      onChange={formik.handleChange}>
                      <FormControlLabel
                        value={false}
                        control={<Radio />}
                        label={<Translations text="EASYCREDIT.WORK_PERMIT_NONE" />}
                      />
                      <FormControlLabel
                        value={true}
                        control={<Radio />}
                        label={<Translations text="EASYCREDIT.WORK_PERMIT_AVAILABLE" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {getIn(formik.values, `${fName}.origin.workPermitAvailable`) && (
                    <FormControl>
                      <FormLabel className="form-label">
                        {' '}
                        <Translations text="EASYCREDIT.WORK_PERMIT_VALID_UNTIL" />
                      </FormLabel>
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
