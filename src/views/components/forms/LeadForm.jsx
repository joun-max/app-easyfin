import {
  Box,
  Button,
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
} from "@mui/material";
import React from "react";
import {
  CsFormLabel,
  CsSelect,
  CsTextField,
} from "../../../@core/components/styledComponents";
import { Icon } from "@iconify/react";
import { useFormik } from "formik";
import * as yup from "yup";
import { FormInitialstate, BasicInfoSchema } from "@/utils/Schemas";
import FinanceTypeForm from "./FinanceTypeForm";

function LeadForm() {
  const formik = useFormik({
    initialValues: FormInitialstate.basicDetails,
    validationSchema: BasicInfoSchema,
    onSubmit: (values) => {
      console.log(JSON.stringify(values, null, 2));
    },
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Salutation</CsFormLabel>
            <CsSelect
              defaultValue="Mr."
              name="salutation"
              value={formik.values.salutation}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.salutation && Boolean(formik.errors.salutation)
              }
              helperText={formik.touched.salutation && formik.errors.salutation}
            >
              <MenuItem value="Mr.">Mr.</MenuItem>
              <MenuItem value="Mrs.">Mrs.</MenuItem>
            </CsSelect>
          </FormControl>
        </Grid>
        <Grid item xs={6}></Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">First name</CsFormLabel>
            <CsTextField
              type="text"
              name="firstName"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.firstName && Boolean(formik.errors.firstName)
              }
              helperText={formik.touched.firstName && formik.errors.firstName}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Last name</CsFormLabel>
            <CsTextField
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
            <CsFormLabel className="required">Email</CsFormLabel>
            <CsTextField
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
            <CsFormLabel className="required">Phone</CsFormLabel>
            <CsTextField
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

        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Employment status</CsFormLabel>
            <CsSelect
              defaultValue="Mr."
              name="employmentStatus"
              value={formik.values.employmentStatus}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.employmentStatus &&
                Boolean(formik.errors.employmentStatus)
              }
              helperText={
                formik.touched.employmentStatus &&
                formik.errors.employmentStatus
              }
            >
              <MenuItem value="working">Working</MenuItem>
              <MenuItem value="non-working">Non-working</MenuItem>
            </CsSelect>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Monthly income</CsFormLabel>
            <CsTextField
              type="number"
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>,
              }}
              name="monthlyIncome"
              value={formik.values.monthlyIncome}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.monthlyIncome &&
                Boolean(formik.errors.monthlyIncome)
              }
              helperText={
                formik.touched.monthlyIncome && formik.errors.monthlyIncome
              }
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Applying alone</CsFormLabel>
            <CsSelect
              defaultValue="yes"
              name="applyingAlone"
              value={formik.values.applyingAlone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.applyingAlone &&
                Boolean(formik.errors.applyingAlone)
              }
              helperText={
                formik.touched.applyingAlone && formik.errors.applyingAlone
              }
            >
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="with-someone">With someone</MenuItem>
            </CsSelect>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Residency status</CsFormLabel>
            <CsSelect
              defaultValue="national"
              name="residencyStatus"
              value={formik.values.residencyStatus}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.residencyStatus &&
                Boolean(formik.errors.residencyStatus)
              }
              helperText={
                formik.touched.residencyStatus && formik.errors.residencyStatus
              }
            >
              <MenuItem value="national">National</MenuItem>
              <MenuItem value="non-national">non-natinal</MenuItem>
            </CsSelect>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>Source</CsFormLabel>
            <CsTextField
              type="text"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Icon icon="tabler:search" />
                  </InputAdornment>
                ),
              }}
              name="source"
              value={formik.values.source}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Advisor</CsFormLabel>
            <CsSelect
              defaultValue=""
              name="advisor"
              value={formik.values.advisor}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.advisor && Boolean(formik.errors.advisor)}
              helperText={formik.touched.advisor && formik.errors.advisor}
            ></CsSelect>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>External ID</CsFormLabel>
            <CsTextField type="text" 
            name="externalId"
            value={formik.values.externalId}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel>Note</CsFormLabel>
            <CsTextField type="text" name="note"
            value={formik.values.note}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}/>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <CsFormLabel className="required">Financing type</CsFormLabel>
            <CsSelect
              defaultValue=""
              name="financingType"
              value={formik.values.financingType}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.financingType &&
                Boolean(formik.errors.financingType)
              }
              helperText={
                formik.touched.financingType && formik.errors.financingType
              }
            >
              <MenuItem value="Buy a new building from developer">
                Buy a new building from developer
              </MenuItem>
              <MenuItem value="Buy an existing property">
                Buy an existing property
              </MenuItem>
              <MenuItem value="Own construction project">
                Own construction project
              </MenuItem>
              <MenuItem value="Modernization">Modernization</MenuItem>
              <MenuItem value="Refinance">Refinance</MenuItem>
              <MenuItem value="Capital Raising">Capital Raising</MenuItem>
            </CsSelect>
          </FormControl>
        </Grid>
      </Grid>
      <FinanceTypeForm
        value={formik.values.financingType}
        foundProperty={formik.values.foundProperty}
        landOwned={undefined}
        formik={formik}
      />
      <Box sx={{ marginTop: "18px" }}>
        <Button pt={2} variant="contained" size="small" type="submit">
          Submit
        </Button>
      </Box>
    </form>
  );
}

export default LeadForm;
