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
import * as yup from 'yup';
import { FormInitialstate, createLoanSchema } from '@/utils/Schemas';
import FinanceTypeForm from './FinanceTypeForm';
import Translations from '@/layouts/components/Translations';
import {
  CreateEasyCreditLoanApi,
  CreateLoanApplicationApi,
  partnerAllActiveApi
} from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import LocalServices from '@/services/LocalServices';
import { CapTobeRaisedRecEnum } from '@/utils/LoanAppEnums';
import { generateOptions } from '@/utils/hepler';

function CreateEasyCredit({ close, customers, reload, partners, tree }) {
  const { user } = useAuth();

  const validationScema = yup.object({
    customer: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    financePurpose: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    advisor: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    loanAmount: yup.number().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const formik = useFormik({
    initialValues: {
      customer: '',
      advisor: '',
      externalId: '',
      financePurpose: '',
      loanAmount: ''
    },
    validationSchema: validationScema,
    onSubmit: (values) => {
      createApplication(values);
    }
  });

  const createApplication = (values) => {
    // debugger;
    try {
      let sentData = {
        advisorId: values.advisor,
        financePurpose: values?.financePurpose,
        loanAmount: values?.loanAmount,
        customerId: values.customer
      };

      CreateEasyCreditLoanApi(sentData)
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
        .catch((error) => {
          console.log(error);
          toast.error('Etwas ist schiefgelaufen.', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      console.log(error);
    }
  };

  const getAdvisorName = () => {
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
              error={formik.touched.financePurpose && Boolean(formik.errors.financePurpose)}>
              <Select
                defaultValue=""
                name="financePurpose"
                value={formik.values.financePurpose}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="UMSCHULDUNG">Umschuldung</MenuItem>
                <MenuItem value="FAHRZEUGKAUF">
                  Fahrzeugkauf (Beim Umschulden nicht möglich)
                </MenuItem>
                <MenuItem value="MODERNISIEREN">Modernisieren</MenuItem>
                <MenuItem value="FREIE_VERWENDUNG">Freie Verwendung</MenuItem>
              </Select>

              <FormHelperText className="form_error_absolute">
                {formik.touched.financePurpose && formik.errors.financePurpose}
              </FormHelperText>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Kreditbetrag</CsFormLabel>
              <TextField
                size="small"
                type="text"
                name="loanAmount"
                value={formik.values.loanAmount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.loanAmount && Boolean(formik.errors.loanAmount)}
                helperText={formik.touched.loanAmount && formik.errors.loanAmount}
              />
            </FormControl>
          </Grid>
        </Grid>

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

export default CreateEasyCredit;
