import {
  Box,
  Button,
  FormControl,
  Grid,
  MenuItem,
  TextField,
  Typography,
  Select,
  Autocomplete,
  FormHelperText,
  Divider
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { CsFormLabel } from '../../../@core/components/styledComponents';

import { useFormik } from 'formik';

import { FormInitialstate, createLoanSchema } from '@/utils/Schemas';
import FinanceTypeForm from './FinanceTypeForm';
import Translations from '@/layouts/components/Translations';
import { CreateLoanApplicationApi, partnerAllActiveApi } from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import LocalServices from '@/services/LocalServices';
import { CapTobeRaisedRecEnum } from '@/utils/LoanAppEnums ';
import { generateOptions } from '@/utils/hepler';

function CreateLoan({ close, customers, reload, partners, tree }) {
  const { user } = useAuth();

  const formik = useFormik({
    initialValues: FormInitialstate.createLoan,
    validationSchema: createLoanSchema,
    onSubmit: (values) => {
      createApplication(values);
    }
  });

  const createApplication = (values) => {
    let sentData = {
      advisorId: values.advisor,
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

    CreateLoanApplicationApi(values.customer, sentData)
      .then((res) => {
        if (res && res.success) {
          toast.success('Darlehensantrag erfolgreich erstellt', {
            position: toast.POSITION.BOTTOM_LEFT
          });
          setTimeout(() => {
            close();
            reload((prev) => !prev);
          }, 1200);
        } else {
          toast.error('Die Erstellung eines Darlehensantrags ist fehlgeschlagen.', {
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

  const getAdvisorName = () => {
    // debugger;
    let match = partners.find((partner) => partner?.id === formik.values?.advisor);

    if (match) {
      return match?.name;
    }
    if (formik?.values?.advisor === LocalServices.getServices('user').id) {
      return LocalServices.getServices('user').name;
    }
  };

  useEffect(() => {
    if (LocalServices.getServices('user')?.roleId) {
      formik.setFieldValue('advisor', LocalServices.getServices('user')?.roleId);
    }
  }, []);

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            {customers && customers.length > 0 && (
              <>
                <CsFormLabel className="required">
                  <Translations text="APPLICANT_FORM.CUSTOMERS" />
                </CsFormLabel>

                <FormControl
                  size="small"
                  fullWidth
                  error={formik.touched.customer && Boolean(formik.errors.customer)}>
                  <Autocomplete
                    name="customer"
                    onChange={(event, newValue) => {
                      formik.setFieldValue('customer', newValue?.id || '');
                    }}
                    size="small"
                    disablePortal
                    id="customers"
                    options={customers}
                    getOptionLabel={(option) => option.name || ''}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Typography as="p">{option?.name}</Typography>
                        <Typography as="p" fontSize={'13px'} color={'text.secondary'} ml={1}>
                          {option?.email ? `(${option.email})` : ''}
                        </Typography>
                      </Box>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        name="customer"
                        error={formik.touched.customer && Boolean(formik.errors.customer)}
                      />
                    )}
                  />
                  <FormHelperText className="form_error_absolute">
                    {formik.touched.customer && formik.errors.customer}
                  </FormHelperText>
                </FormControl>
              </>
            )}
          </Grid>
          <Grid item xs={12}>
            <Typography as="h6" variant="body2" fontSize={'18px'} mt={5}>
              <Translations text="APPLICANT_FORM.LOAN_APPLICATION_DETAILS" />
            </Typography>
            <Divider sx={{ borderColor: '#222', marginTop: '5px' }} />
          </Grid>
          <Grid item xs={6}>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.APPLYING_ALONE" />
            </CsFormLabel>
            <FormControl
              size="small"
              fullWidth
              position="relative"
              error={formik.touched.applyingAlone && Boolean(formik.errors.applyingAlone)}>
              <Select
                defaultValue="yes"
                name="applyingAlone"
                value={formik.values.applyingAlone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="yes">
                  <Translations text="COMMON.YES" />
                </MenuItem>
                <MenuItem value="with-someone">
                  <Translations text="COMMON.WITH_SOMEONE" />
                </MenuItem>
              </Select>
              <FormHelperText className="form_error_absolute">
                {formik.touched.applyingAlone && formik.errors.applyingAlone}
              </FormHelperText>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.ADVISOR" />
            </CsFormLabel>
            <FormControl
              size="small"
              fullWidth
              position="relative"
              error={formik.touched.advisor && Boolean(formik.errors.advisor)}>
              <Select
                native
                name="advisor"
                value={formik.values.advisor}
                onChange={formik.handleChange}>
                <option value={LocalServices.getServices('user').roleId}>
                  {LocalServices.getServices('user').name}
                </option>
                {generateOptions(tree)}
              </Select>
              <FormHelperText className="form_error_absolute">
                {formik.touched.advisor && formik.errors.advisor}
              </FormHelperText>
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
          <Grid item xs={6}>
            <CsFormLabel className="required">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE" />
            </CsFormLabel>
            <FormControl
              size="small"
              fullWidth
              position="relative"
              error={formik.touched.financingType && Boolean(formik.errors.financingType)}>
              <Select
                defaultValue=""
                name="financingType"
                value={formik.values.financingType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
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

              <FormHelperText className="form_error_absolute">
                {formik.touched.financingType && formik.errors.financingType}
              </FormHelperText>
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
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </>
  );
}

export default CreateLoan;
