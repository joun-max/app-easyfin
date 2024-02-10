import {
  Box,
  Button,
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
  Select,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Autocomplete
} from '@mui/material';
import React from 'react';
import { CsFormLabel } from '@/@core/components/styledComponents';
import { countries } from '@/utils/hepler';
import { useFormik } from 'formik';

import { FormInitialstate, BasicInfoSchema } from '@/utils/Schemas';
import FinanceTypeForm from './FinanceTypeForm';
import Translations from '@/layouts/components/Translations';
import { CreateLoanApplicationApi, InviteCustomerApi } from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import LocalServices from '@/services/LocalServices';
import { CapTobeRaisedRecEnum } from '@/utils/LoanAppEnums ';

function LeadForm({ close, reload }) {
  const { user } = useAuth();
  const formik = useFormik({
    initialValues: FormInitialstate.basicDetails,
    validationSchema: BasicInfoSchema,
    onSubmit: (values) => {
      sendInvite(values);
    }
  });

  const sendInvite = (values) => {
    let sendData = {
      gender: values.salutation,
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phoneNumber: values.phone,
      employmentStatus: values.employmentStatus,
      monthlyIncome: values.monthlyIncome,
      nationality: 'DE',
      residencyStatus: 'NIEDERLASSUNGSERLAUBNIS'
    };

    InviteCustomerApi(sendData)
      .then((res) => {
        if (res && res.success) {
          if (values.doFillLoan) {
            createApplication(values, res.message);
          } else {
            toast.success('Invite sent successfully', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
          setTimeout(() => {
            close();
            reload((prev) => !prev);
          }, 1200);
        } else {
          toast.error('Invite sent failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const createApplication = (values, data) => {
    let sentData = {
      advisorId: user.roleId,
      applyingAlone: values.applyingAlone,
      agentFee: values.reaseEstateAgentFee ?? 0,
      address: {
        plz: values.zip ?? '',
        ort: values.city ?? ''
      },
      propertyType: values.propertyType ?? undefined,
      finPurpose: {
        '@type': values.financingType,
        purchasePrice:
          values.financingType === 'KAUF_NEUBAU_VOM_BAUTRAEGER' || values.financingType === 'KAUF'
            ? values.purchasePrice
            : undefined,
        otherCosts:
          values.financingType !== 'ANSCHLUSSFINANZIERUNG'
            ? {
                settledCosts: values.maxDownPayment
              }
            : undefined,
        incidentalConstructionCosts:
          values.financingType === 'NEUBAU' ? values.purchasePrice : undefined,
        capitalTobeRaisedCapture:
          values.financingType === 'MODERNISIERUNG_UMBAU_ANBAU' ||
          values.financingType === 'ANSCHLUSSFINANZIERUNG'
            ? {
                '@type': CapTobeRaisedRecEnum.VORHANDENES_ZU_BESCHAFFENDES_KAPITAL,
                capitalTobeRaised: {
                  amount:
                    values.financingType === 'MODERNISIERUNG_UMBAU_ANBAU'
                      ? values.modernizationCost
                      : values.refinanceAmount
                }
              }
            : undefined,
        marketValueFinancingObject: values.currentPropertyValue ?? undefined,
        costsAlreadyPaid:
          values.financingType === 'ANSCHLUSSFINANZIERUNG' ? values.maxDownPayment : undefined,
        capitalTobeRaised:
          values.financingType === 'ANSCHLUSSFINANZIERUNG'
            ? {
                amount: values.capitalRaisingPrice
              }
            : undefined
      }
    };
    CreateLoanApplicationApi(data.roleId, sentData)
      .then((res) => {
        if (res && res.success) {
          toast.success('Loan application created successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          toast.error('Loan application creatation failed.', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl size="small" fullWidth>
              <CsFormLabel className="required">
                <Translations text="APPLICANT_FORM.SALUTATION" />
              </CsFormLabel>
              <Select
                name="salutation"
                value={formik.values.salutation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.salutation && Boolean(formik.errors.salutation)}
                helperText={formik.touched.salutation && formik.errors.salutation}>
                <MenuItem value="HERR">
                  <Translations text="COMMON.HERR" />
                </MenuItem>
                <MenuItem value="FRAU">
                  <Translations text="COMMON.FRAU" />
                </MenuItem>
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
                name="employmentStatus"
                value={formik.values.employmentStatus}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.employmentStatus && Boolean(formik.errors.employmentStatus)}
                helperText={formik.touched.employmentStatus && formik.errors.employmentStatus}>
                <MenuItem value="ANGESTELLTER">ANGESTELLTER</MenuItem>
                <MenuItem value="ARBEITSLOSER">ARBEITSLOSER</MenuItem>
                <MenuItem value="HAUSHALTENDE_PERSON">HAUSHALTENDE_PERSON</MenuItem>
                <MenuItem value="ARBEITER">ARBEITER</MenuItem>
                <MenuItem value="BEAMTER">BEAMTER</MenuItem>
                <MenuItem value="SELBSTSTAENDIGER">SELBSTSTAENDIGER</MenuItem>
                <MenuItem value="FREIBERUFLER">FREIBERUFLER</MenuItem>
                <MenuItem value="RENTNER">RENTNER</MenuItem>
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
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.NATIONALITY" />
            </CsFormLabel>
            <FormControl size="small" fullWidth>
              <Autocomplete
                name="nationality"
                onChange={(event, newValue) => {
                  formik.setFieldValue('nationality', newValue.code || '');
                }}
                size="small"
                disablePortal
                id="customers"
                options={countries}
                getOptionLabel={(option) => option.label || ''}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    {option.label}
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    name="nationality"
                    
                    error={formik.touched.nationality && Boolean(formik.errors.nationality)}
                    helperText={formik.touched.nationality && formik.errors.nationality}
                  />
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            {/* <FormControl size="small" fullWidth>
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
                <MenuItem value="VISUM">VISUM</MenuItem>
                <MenuItem value="AUFENTHALTSERLAUBNIS">AUFENTHALTSERLAUBNIS</MenuItem>
                <MenuItem value="NIEDERLASSUNGSERLAUBNIS">NIEDERLASSUNGSERLAUBNIS</MenuItem>
                <MenuItem value="DAUERAUFENTHALT_EU">DAUERAUFENTHALT_EU</MenuItem>
              </Select>
            </FormControl> */}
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
          <Grid item xs={12}>
            <FormGroup>
              <FormControlLabel
                name="doFillLoan"
                control={<Checkbox onChange={formik.handleChange} />}
                label={<Translations text="APPLICANT_FORM.DO_FILL_LOAN_APPLICATION" />}
              />
            </FormGroup>
          </Grid>
          {formik.values.doFillLoan && (
            <>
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
                    <MenuItem value="yes">
                      <Translations text="COMMON.YES" />
                    </MenuItem>
                    <MenuItem value="with-someone">
                      {' '}
                      <Translations text="COMMON.WITH_SOMEONE" />
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl size="small" fullWidth>
                  <CsFormLabel className="required">
                    <Translations text="APPLICANT_FORM.ADVISOR" />
                  </CsFormLabel>
                  <Select
                    defaultValue={LocalServices.getServices('user').name}
                    name="advisor"
                    value={LocalServices.getServices('user').name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.advisor && Boolean(formik.errors.advisor)}>
                    <MenuItem value={LocalServices.getServices('user').name}>
                      {LocalServices.getServices('user').name}
                    </MenuItem>
                  </Select>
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
                    <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
                    </MenuItem>
                    <MenuItem value="KAUF">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
                    </MenuItem>
                    <MenuItem value="NEUBAU">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
                    </MenuItem>
                    <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
                    </MenuItem>
                    <MenuItem value="ANSCHLUSSFINANZIERUNG">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
                    </MenuItem>
                    <MenuItem value="KAPITALBESCHAFFUNG">
                      <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </>
          )}
        </Grid>
        {formik.values.doFillLoan && (
          <FinanceTypeForm
            value={formik.values.financingType}
            foundProperty={formik.values.foundProperty}
            landOwned={undefined}
            formik={formik}
          />
        )}
        <Box sx={{ marginTop: '18px', textAlign: 'right' }}>
          <Button pt={2} variant="contained" type="submit">
            Submit
          </Button>
        </Box>
      </form>
      <ToastContainer />
    </>
  );
}

export default LeadForm;
