import React from 'react';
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
import { Form, getIn } from 'formik';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { EuroField } from '@/views/components/atom/Fields';
import Translations from '@/layouts/components/Translations';
function Angesteller({ formik, fName }) {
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
    <>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          {tf(
            `${fName}.employment.currentEmployment.jobTitle`,
            <Translations text="EASYCREDIT.JOB_TITLE" />
          )}
        </Grid>
        <Grid item xs={6}>
          {/* {tf(`${fName}.employment.currentEmployment.netMonthlyIncome`, 'Einkommen Netto')} */}
          <FormControl>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.NET_INCOME" />
            </FormLabel>
            <EuroField
              name={`${fName}.employment.currentEmployment.netMonthlyIncome`}
              value={getIn(formik.values, `${fName}.employment.currentEmployment.netMonthlyIncome`)}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          {tf(
            `${fName}.employment.currentEmployment.employer.name`,
            <Translations text="EASYCREDIT.EMPLOYER_NAME" />
          )}
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.INDUSTRY" />
            </FormLabel>
            <Select
              native
              size="small"
              fullWidth
              label=""
              name={`${fName}.employment.currentEmployment.employer.industry`}
              value={formik.values?.[fName]?.employment?.currentEmployment?.employer?.industry}
              onChange={formik.handleChange}>
              <option value="">
                <Translations text="EASYCREDIT.SELECT_OPTION" />
              </option>

              <option value="DIENSTLEISTUNGEN">
                <Translations text="EASYCREDIT.INDUSTRY_SERVICES" />
              </option>

              <option value="BAUGEWERBE">
                <Translations text="EASYCREDIT.INDUSTRY_CONSTRUCTION" />
              </option>

              <option value="ENERGIE_WASSERVERSORGUNG_BERGBAU">
                <Translations text="EASYCREDIT.INDUSTRY_ENERGY_WATER_MINING" />
              </option>

              <option value="ERZIEHUNG_UNTERRICHT">
                <Translations text="EASYCREDIT.INDUSTRY_EDUCATION" />
              </option>

              <option value="GEBIETSKOERPERSCHAFTEN">
                <Translations text="EASYCREDIT.INDUSTRY_PUBLIC_AUTHORITIES" />
              </option>

              <option value="GEMEINNUETZIGE_ORGANISATION">
                <Translations text="EASYCREDIT.INDUSTRY_NON_PROFIT" />
              </option>

              <option value="GESUNDHEIT_SOZIALWESEN">
                <Translations text="EASYCREDIT.INDUSTRY_HEALTH_SOCIAL" />
              </option>

              <option value="HANDEL">
                <Translations text="EASYCREDIT.INDUSTRY_TRADE" />
              </option>

              <option value="HOTEL_GASTRONOMIE">
                <Translations text="EASYCREDIT.INDUSTRY_HOTEL_GASTRONOMY" />
              </option>

              <option value="INFORMATION_KOMMUNIKATION">
                <Translations text="EASYCREDIT.INDUSTRY_IT_COMMUNICATION" />
              </option>

              <option value="KREDITINSTITUTE_VERSICHERUNGEN">
                <Translations text="EASYCREDIT.INDUSTRY_FINANCE_INSURANCE" />
              </option>

              <option value="KULTUR_SPORT_UNTERHALTUNG">
                <Translations text="EASYCREDIT.INDUSTRY_CULTURE_SPORT" />
              </option>

              <option value="LANDWIRTSCHAFT_FORSTWIRTSCHAFT_FISCHEREI">
                <Translations text="EASYCREDIT.INDUSTRY_AGRICULTURE" />
              </option>

              <option value="OEFFENTLICHER_DIENST">
                <Translations text="EASYCREDIT.INDUSTRY_PUBLIC_SERVICE" />
              </option>

              <option value="PRIVATE_HAUSHALTE">
                <Translations text="EASYCREDIT.INDUSTRY_PRIVATE_HOUSEHOLDS" />
              </option>

              <option value="VERARBEITENDES_GEWERBE">
                <Translations text="EASYCREDIT.INDUSTRY_MANUFACTURING" />
              </option>

              <option value="VERKEHR_LOGISTIK">
                <Translations text="EASYCREDIT.INDUSTRY_TRANSPORT_LOGISTICS" />
              </option>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={6} sm={5}>
          {tf(
            `${fName}.employment.currentEmployment.employer.address.street`,
            <Translations text="EASYCREDIT.STREET" />
          )}
        </Grid>
        <Grid item xs={6} sm={2}>
          {tf(
            `${fName}.employment.currentEmployment.employer.address.houseNumber`,
            <Translations text="EASYCREDIT.HOUSE_NUMBER" />
          )}
        </Grid>
        <Grid item xs={6} sm={2}>
          {tf(
            `${fName}.employment.currentEmployment.employer.address.plz`,
            <Translations text="EASYCREDIT.POSTAL_CODE" />
          )}
        </Grid>
        <Grid item xs={6} sm={3}>
          {tf(
            `${fName}.employment.currentEmployment.employer.address.city`,
            <Translations text="EASYCREDIT.CITY" />
          )}
        </Grid>

        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.COUNTRY" />
            </FormLabel>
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

        <Grid item xs={6} sm={4}>
          <FormControl>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.EMPLOYED_SINCE" />
            </FormLabel>
            <DatePickerField
              name={`${fName}.employment.currentEmployment.employedSince`}
              value={getIn(formik.values, `${fName}.employment.currentEmployment.employedSince`)}
              setFieldValue={formik.setFieldValue}
              placeholder="TT.MM.JJJJ"
              formik={formik}
              disableFuture={true}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={getIn(
                  formik.values,
                  `${fName}.employment.currentEmployment.probationPeriod`
                )}
                onChange={(e) =>
                  formik.setFieldValue(
                    `${fName}.employment.currentEmployment.probationPeriod`,
                    e.target.checked
                  )
                }
              />
            }
            label={<Translations text="EASYCREDIT.PROBATION_PERIOD" />}
          />
        </Grid>
      </Grid>

      <Typography sx={{ my: 3 }}>
        <Translations text="EASYCREDIT.EMPLOYMENT_STATUS" />
      </Typography>
      <RadioGroup
        row
        name={`${fName}.employment.currentEmployment.contractType`}
        value={getIn(formik.values, `${fName}.employment.currentEmployment.contractType`)}
        onChange={formik.handleChange}>
        <FormControlLabel
          value="UNBEFRISTET"
          control={<Radio />}
          label={<Translations text="EASYCREDIT.PERMANENT" />}
        />
        <FormControlLabel
          value="BEFRISTET"
          control={<Radio />}
          label={<Translations text="EASYCREDIT.TEMPORARY" />}
        />
      </RadioGroup>

      {getIn(formik.values, `${fName}.employment.currentEmployment.contractType`) ===
        'BEFRISTET' && (
        <FormControl>
          <FormLabel className="form-label">
            {' '}
            <Translations text="EASYCREDIT.VALID_UNTIL" />
          </FormLabel>
          <DatePickerField
            name={`${fName}.employment.currentEmployment.contractValidUntil`}
            value={getIn(formik.values, `${fName}.employment.currentEmployment.contractValidUntil`)}
            setFieldValue={formik.setFieldValue}
            placeholder="TT.MM.JJJJ"
            formik={formik}
          />
        </FormControl>
      )}
    </>
  );
}

export default Angesteller;
