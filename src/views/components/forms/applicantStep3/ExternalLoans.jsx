import { Button, Stack, Box, Divider, Typography, IconButton, InputAdornment } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function ExternalLoans({ submitForms, setSubmitForms }) {
  const [showCapture, setShowCapture] = useState(false);
  const [loansBtnShow, setLoansBtnShow] = useState({
    ARBEITGEBERDARLEHEN: true,
    OEFFENTLICHES_DARLEHEN: true,
    RATENKREDIT: true,
    BAUSPARDARLEHEN: true
  });
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    unSecuredLoanCalculation,
    calculationResults,
    setCaculationResults
  } = useAuth();
  const initialState = {
    unsecuredExternalLoans: []
  };

  const formik = useFormik({
    initialValues:
      applicantData?.financeRequirement?.unsecuredExternalLoans?.length > 0
        ? { unsecuredExternalLoans: applicantData?.financeRequirement?.unsecuredExternalLoans }
        : initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            unsecuredExternalLoans: values.unsecuredExternalLoans
          }
        }));
      }
    }
  });

  useEffect(() => {
    if (applicantData?.financeRequirement?.unsecuredExternalLoans?.length > 0) {
      setShowCapture(true);
      applicantData?.financeRequirement?.unsecuredExternalLoans.map((item) => {
        if (item.typ === 'ARBEITGEBERDARLEHEN') {
          setLoansBtnShow((prevState) => ({ ...prevState, ARBEITGEBERDARLEHEN: false }));
        }
        if (item.typ === 'BAUSPARDARLEHEN') {
          setLoansBtnShow((prevState) => ({ ...prevState, BAUSPARDARLEHEN: false }));
        }
        if (item.typ === 'OEFFENTLICHES_DARLEHEN') {
          setLoansBtnShow((prevState) => ({ ...prevState, OEFFENTLICHES_DARLEHEN: false }));
        }
        if (item.typ === 'RATENKREDIT') {
          setLoansBtnShow((prevState) => ({ ...prevState, RATENKREDIT: false }));
        }
      });
    }
  }, []);

  const addToFieldArray = (typ) => {
    let index = formik.values.unsecuredExternalLoans.length;

    formik.setFieldValue(`unsecuredExternalLoans[${index}]`, {
      typ: typ,
      lender: '',
      amount: '',
      rateMonthly: '',
      endOfFixedIntPeriod: '',
      endOfTerm: '',
      comment: ''
    });
  };

  const removeExternalLoans = (typ, index) => {
    let rwv = formik.values.unsecuredExternalLoans.filter((item, i) => i !== index);
    formik.setFieldValue(`unsecuredExternalLoans`, rwv);
    setLoansBtnShow((prevState) => ({ ...prevState, [typ]: true }));
  };

  const resetUnsecuredLoans = () => {
    // alert('ohh')
    setShowCapture(false);
    formik.resetForm();
    setCaculationResults((prev) => ({ ...prev, externalLoanTotal: 0 }));
    setLoansBtnShow({
      ARBEITGEBERDARLEHEN: true,
      OEFFENTLICHES_DARLEHEN: true,
      RATENKREDIT: true,
      BAUSPARDARLEHEN: true
    });
    setApplicantData((prevState) => ({
      ...prevState,
      financeRequirement: {
        ...prevState.financeRequirement,
        unsecuredExternalLoans: []
      }
    }));
  };

  React.useEffect(() => {
    unSecuredLoanCalculation(formik);
  }, [formik.values]);

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    if (Object.keys(formik.errors).length === 0) {
      formik.submitForm();
    }
  };

  return (
    <form>
      <Stack direction="row" alignItems="center" gap={5}>
        <Box>
          <Translations text="PLAN_OBJECT_DATA.UNSECURED_TITILE" />
        </Box>
        <Box marginLeft="auto">
          <Translations text="PLAN_OBJECT_DATA.EXTERNAL_LOAN" />:{' '}
          {calculationResults?.externalLoanTotal} €
        </Box>
      </Stack>
      <Box className="bg_main applicant_form" sx={{ background: '#fff' }}>
        <Stack direction="row" justifyContent="space-between">
          <Box>
            {!showCapture && (
              <Button
                sx={{ textTransform: 'initial' }}
                variant="outlined"
                size="small"
                onClick={() => setShowCapture(true)}>
                <Translations text="PLAN_OBJECT_DATA.CAPTURE_EXTERNAL_LOAN" />
              </Button>
            )}
          </Box>
        </Stack>
        {showCapture && (
          <Stack direction="row" gap={3} alignItems="center">
            {loansBtnShow.ARBEITGEBERDARLEHEN && (
              <Stack
                direction="row"
                alignItems="center"
                gap={2}
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  addToFieldArray('ARBEITGEBERDARLEHEN');
                  setLoansBtnShow((prevState) => ({ ...prevState, ARBEITGEBERDARLEHEN: false }));
                }}>
                <Box>
                  <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                </Box>
                <Box>
                  <Typography as="p" color="primary.main" variant="label2">
                    <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.ARBEITGEBERDARLEHEN`} />
                  </Typography>
                </Box>
              </Stack>
            )}
            {loansBtnShow.OEFFENTLICHES_DARLEHEN && (
              <Stack
                direction="row"
                alignItems="center"
                gap={2}
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  addToFieldArray('OEFFENTLICHES_DARLEHEN');
                  setLoansBtnShow((prevState) => ({ ...prevState, OEFFENTLICHES_DARLEHEN: false }));
                }}>
                <Box>
                  <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                </Box>
                <Box>
                  <Typography as="p" color="primary.main" variant="label2">
                    <Translations
                      text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.OEFFENTLICHES_DARLEHEN`}
                    />
                  </Typography>
                </Box>
              </Stack>
            )}
            {loansBtnShow.RATENKREDIT && (
              <Stack
                direction="row"
                alignItems="center"
                gap={2}
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  addToFieldArray('RATENKREDIT');
                  setLoansBtnShow((prevState) => ({ ...prevState, RATENKREDIT: false }));
                }}>
                <Box>
                  <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                </Box>
                <Box>
                  <Typography as="p" color="primary.main" variant="label2">
                    <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.RATENKREDIT`} />
                  </Typography>
                </Box>
              </Stack>
            )}
            {loansBtnShow.BAUSPARDARLEHEN && (
              <Stack
                direction="row"
                alignItems="center"
                gap={2}
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  addToFieldArray('BAUSPARDARLEHEN');
                  setLoansBtnShow((prevState) => ({ ...prevState, BAUSPARDARLEHEN: false }));
                }}>
                <Box>
                  <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
                </Box>
                <Box>
                  <Typography as="p" color="primary.main" variant="label2">
                    <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.BAUSPARDARLEHEN`} />
                  </Typography>
                </Box>
              </Stack>
            )}

            <Box marginLeft="auto">
              {showCapture && (
                <Button
                  sx={{ textTransform: 'initial' }}
                  variant="outlined"
                  size="small"
                  onClick={() => resetUnsecuredLoans()}>
                  <Translations text="PLAN_OBJECT_DATA.NO_EXTERNAL_LOAN" />
                </Button>
              )}
            </Box>
          </Stack>
        )}
        <>
          {formik.values?.unsecuredExternalLoans?.length > 0 && (
            <Divider
              sx={{
                borderColor: '#000',
                borderWidth: '1px',
                marginTop: '8px'
              }}
            />
          )}
          {formik.values?.unsecuredExternalLoans?.map((p, i) => {
            return (
              <Stack direction="row" gap={'1.5rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.${p.typ}`} />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="PLAN_OBJECT_DATA.LENDER" />
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="w_100 c_input border_0"
                    name={`unsecuredExternalLoans[${i}].lender`}
                    value={p.lender}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="PLAN_OBJECT_DATA.EXTERNAL_LOAN_OBJ.LOAN_AMOUNT" />
                  </Typography>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name={`unsecuredExternalLoans[${i}].amount`}
                      value={p.amount}
                      onChange={formik.handleChange}
                      onBlur={() => unSecuredLoanCalculation(formik)}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">€</InputAdornment>
                      }}
                    />
                  </Box>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="PLAN_OBJECT_DATA.EXTERNAL_LOAN_OBJ.LOAN_INSTALLMENT" />
                  </Typography>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name={`unsecuredExternalLoans[${i}].rateMonthly`}
                      value={p.rateMonthly}
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">€</InputAdornment>
                      }}
                    />
                  </Box>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="PLAN_OBJECT_DATA.INTEREST_RATE_TILL" />
                  </Typography>

                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="w_100 c_input border_0"
                    name={`unsecuredExternalLoans[${i}].endOfFixedIntPeriod`}
                    value={p.endOfFixedIntPeriod}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="PLAN_OBJECT_DATA.DURATION_UNTIL" />
                  </Typography>

                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="w_100 c_input border_0"
                    name={`unsecuredExternalLoans[${i}].endOfTerm`}
                    value={p.endOfTerm}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box marginLeft="auto">
                  <IconButton sx={{ padding: 0 }} onClick={() => removeExternalLoans(p.typ, i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            );
          })}
        </>
      </Box>
    </form>
  );
}

export default ExternalLoans;
