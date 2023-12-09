import {
  Box,
  Button,
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
  Select
} from '@mui/material';
import React from 'react';
import { CsFormLabel } from '../../../@core/components/styledComponents';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { FormInitialstate, BasicInfoSchema } from '@/utils/Schemas';
import FinanceTypeForm from './FinanceTypeForm';
import Translations from '@/layouts/components/Translations';

function LeadForm() {
  const formik = useFormik({
    initialValues: FormInitialstate.basicDetails,
    validationSchema: BasicInfoSchema,
    onSubmit: (values) => {
      console.log(JSON.stringify(values, null, 2));
    }
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.SALUTATION" />
            </CsFormLabel>
            <Select
              defaultValue="Mr."
              name="salutation"
              value={formik.values.salutation}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.salutation && Boolean(formik.errors.salutation)}
              helperText={formik.touched.salutation && formik.errors.salutation}>
              <MenuItem value="Mr.">Mr.</MenuItem>
              <MenuItem value="Mrs.">Mrs.</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}></Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.FIRST_NAME" />
            </CsFormLabel>
            <TextField
              size="small"
              type="text"
              name="firstName"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.firstName && Boolean(formik.errors.firstName)}
              helperText={formik.touched.firstName && formik.errors.firstName}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.LAST_NAME" />
            </CsFormLabel>
            <TextField
              size="small"
              type="text"
              name="lastName"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.lastName && Boolean(formik.errors.lastName)}
              helperText={formik.touched.lastName && formik.errors.lastName}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.EMAIL" />
            </CsFormLabel>
            <TextField
              size="small"
              type="email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.PHONE" />
            </CsFormLabel>
            <TextField
              size="small"
              type="number"
              name="phone"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.phone && Boolean(formik.errors.phone)}
              helperText={formik.touched.phone && formik.errors.phone}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <Typography as="h6" variant="body2" mt={4} mb={2}>
            <Translations text="APPLICANT_FORM.PROFILE" />
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.EMPLOYMENT_STATUS" />
            </CsFormLabel>
            <Select
              defaultValue="Mr."
              name="employmentStatus"
              value={formik.values.employmentStatus}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.employmentStatus && Boolean(formik.errors.employmentStatus)}
              helperText={formik.touched.employmentStatus && formik.errors.employmentStatus}>
              <MenuItem value="working">Working</MenuItem>
              <MenuItem value="non-working">Non-working</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.MONTHLY_INCOME" />
            </CsFormLabel>
            <TextField
              size="small"
              type="number"
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>
              }}
              name="monthlyIncome"
              value={formik.values.monthlyIncome}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.monthlyIncome && Boolean(formik.errors.monthlyIncome)}
              helperText={formik.touched.monthlyIncome && formik.errors.monthlyIncome}
            />
          </FormControl>
        </Grid>

        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.RESIDENCY_STATUS" />
            </CsFormLabel>
            <Select
              defaultValue="national"
              name="residencyStatus"
              value={formik.values.residencyStatus}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.residencyStatus && Boolean(formik.errors.residencyStatus)}
              helperText={formik.touched.residencyStatus && formik.errors.residencyStatus}>
              <MenuItem value="national">National</MenuItem>
              <MenuItem value="non-national">non-natinal</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        {/* <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>Source</CsFormLabel>
            <TextField
            size='small'
              type="text"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Icon icon="tabler:search" />
                  </InputAdornment>
                )
              }}
              name="source"
              value={formik.values.source}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </FormControl>
        </Grid> */}
        <Grid item xs={6}></Grid>
        <Grid item xs={12}>
          <Typography as="h6" variant="body2" mt={5}>
            <Translations text="APPLICANT_FORM.LOAN_APPLICATION_DETAILS" />
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.APPLYING_ALONE" />
            </CsFormLabel>
            <Select
              defaultValue="yes"
              name="applyingAlone"
              value={formik.values.applyingAlone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.applyingAlone && Boolean(formik.errors.applyingAlone)}
              helperText={formik.touched.applyingAlone && formik.errors.applyingAlone}>
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="with-someone">With someone</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.ADVISOR" />
            </CsFormLabel>
            <Select
              defaultValue=""
              name="advisor"
              value={formik.values.advisor}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.advisor && Boolean(formik.errors.advisor)}
              helperText={formik.touched.advisor && formik.errors.advisor}></Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>
              <Translations text="APPLICANT_FORM.EXTERNAL_ID" />
            </CsFormLabel>
            <TextField
              size="small"
              type="text"
              name="externalId"
              value={formik.values.externalId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </FormControl>
        </Grid>
        {/* <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>Note</CsFormLabel>
            <TextField
            size='small'
              type="text"
              name="note"
              value={formik.values.note}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </FormControl>
        </Grid> */}
        <Grid item xs={6}>
          <FormControl size="small" fullWidth>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE" />
            </CsFormLabel>
            <Select
              defaultValue=""
              name="financingType"
              value={formik.values.financingType}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.financingType && Boolean(formik.errors.financingType)}
              helperText={formik.touched.financingType && formik.errors.financingType}>
              <MenuItem value="Buy a new building from developer">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
              </MenuItem>
              <MenuItem value="Buy an existing property">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
              </MenuItem>
              <MenuItem value="Own construction project">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
              </MenuItem>
              <MenuItem value="Modernization">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
              </MenuItem>
              <MenuItem value="Refinance">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
              </MenuItem>
              <MenuItem value="Capital Raising">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
              </MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
      <FinanceTypeForm
        value={formik.values.financingType}
        foundProperty={formik.values.foundProperty}
        landOwned={undefined}
        formik={formik}
      />
      <Box sx={{ marginTop: '18px', textAlign: 'right' }}>
        <Button pt={2} variant="contained" type="submit">
          Submit
        </Button>
      </Box>
    </form>
  );
}

export default LeadForm;
