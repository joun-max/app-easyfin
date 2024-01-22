import { Button, Stack, Box, Divider, Typography, IconButton } from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function ExternalLoans({ submitForms, setSubmitForms }) {
  const [showCapture, setShowCapture] = useState(false);
  const { applicantData, setApplicantData } = useAuth();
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
        console.log('asd', values);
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
  };

  const resetUnsecuredLoans = () => {
    setShowCapture(false);
    formik.resetForm();
    setApplicantData((prevState) => ({
      ...prevState,
      financeRequirement: {
        ...prevState.financeRequirement,
        unsecuredExternalLoans: []
      }
    }));
  };



  return (
    <form>
      <Stack direction="row" alignItems="center" gap={5}>
        <Box>
          <Translations text="PLAN_OBJECT_DATA.UNSECURED_TITILE" />
        </Box>
        <Box marginLeft="auto">
          <Translations text="PLAN_OBJECT_DATA.EXTERNAL_LOAN" />: 0€
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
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
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('ARBEITGEBERDARLEHEN')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.ARBEITGEBERDARLEHEN`} />
                </Typography>
              </Box>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('OEFFENTLICHES_DARLEHEN')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.OEFFENTLICHES_DARLEHEN`} />
                </Typography>
              </Box>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('RATENKREDIT')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.RATENKREDIT`} />
                </Typography>
              </Box>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('BAUSPARDARLEHEN')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.BAUSPARDARLEHEN`} />
                </Typography>
              </Box>
            </Stack>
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
                  <Typography as="p" variant="label1">
                    <Translations text={`PLAN_OBJECT_DATA.UNSECURED_LOANS.${p.typ}`} />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" marginBottom={1}>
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
                  <Typography as="label" variant="label1" marginBottom={1}>
                    <Translations text="PLAN_OBJECT_DATA.LOAN_AMOUNT" />
                  </Typography>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name={`unsecuredExternalLoans[${i}].amount`}
                      value={p.amount}
                      onChange={formik.handleChange}
                    />
                    <span className="input-props">€</span>
                  </Box>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" marginBottom={1}>
                    <Translations text="PLAN_OBJECT_DATA.LOAN_INSTALLMENT" />
                  </Typography>
                  <Box position="relative">
                    <CsTextFieldSM
                      fullWidth
                      type="number"
                      className="w_100 c_input border_0"
                      name={`unsecuredExternalLoans[${i}].rateMonthly`}
                      value={p.rateMonthly}
                      onChange={formik.handleChange}
                    />
                    <span className="input-props">€</span>
                  </Box>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" marginBottom={1}>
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
                  <Typography as="label" variant="label1" marginBottom={1}>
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
