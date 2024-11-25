import Translations from '@/layouts/components/Translations';
import {
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  FormControl,
  Grid,
  Popper,
  Button,
  Box
} from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { CsTextField } from '@/@core/components/styledComponents';
import FinanceRequestPopup from '@/views/components/FinanceRequestPopup';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { FinancingModulesEnum, RepaymentRequestEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';

function VariableLoan({ close, editKey = undefined, amount, fmodule }) {
  const { applicantData, setApplicantData, calculationResults, setCaculationResults } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const handlePoper = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen((previousOpen) => !previousOpen);
  };

  const canBeOpen = open && Boolean(anchorEl);
  const id = canBeOpen ? 'transition-popper' : undefined;

  const initialState = {
    referenceId: '',
    loanAmount: '',
    annuityDetails: {
      fixedInterestInyears: '',
      repaymentRequest: '',
      specialRepaymentAnnual: '',
      payoutDate: ''
    },
    interestFreePeriodInmonths: '',
    customerReferenceIdOfTheRiesterFundedPerson: '',
    provision: ''
  };
  React.useEffect(() => {
    formik.setFieldValue('loanAmount', Math.abs(amount));
  }, [amount]);
  const formik = useFormik({
    initialValues:
      editKey === 0 || editKey !== undefined
        ? {
            ...applicantData?.financeRequirement?.financingModules?.[editKey],
            annuityDetails: {
              repaymentRequest:
                applicantData?.financeRequirement?.financingModules?.[editKey].repaymentRequest
            }
          }
        : initialState,
    onSubmit: (values) => {
      if (editKey !== undefined || editKey === 0) {
        let moduli = applicantData?.financeRequirement?.financingModules;
        moduli[editKey] = {
          ...moduli?.[editKey],
          ...values,
          repaymentRequest: values.annuityDetails.repaymentRequest
        };
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            financingModules: moduli
          }
        }));
        // setCaculationResults((prev) => ({
        //   ...prev,
        //   financeAmount: Number(prev.financeAmount) + Number(values.loanAmount)
        // }));
        close();
      } else {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            financingModules: [
              ...prevState.financeRequirement.financingModules,
              {
                '@type': FinancingModulesEnum.VARIABLES_DARLEHEN,
                ...values,
                repaymentRequest: values.annuityDetails.repaymentRequest
              }
            ]
          }
        }));
        // setCaculationResults((prev) => ({
        //   ...prev,
        //   financeAmount: Number(prev.financeAmount) + Number(values.loanAmount)
        // }));
        close();
      }
    }
  });

  const paperValueShow = () => {
    // // debugger;
    if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FULL_PAYMENT" />;
    } else if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      console.log('PLOIUYT');
      return formik.values?.annuityDetails?.repaymentRequest?.rate;
    } else {
      return formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent;
    }
  };

  const poperUnitShow = () => {
    console.log(formik.values?.annuityDetails?.repaymentRequest?.['@type']);
    if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return '';
    } else if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      return 'Rate';
    } else {
      return '%';
    }
  };
  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="p" variant="h5">
          <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.VARIABLE_LOAN" />
        </Typography>
        <IconButton onClick={close} size="small">
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} mt={3}>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="loanAmount"
                label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.LOAN_AMOUNT" />}
                serverData={formik.values?.loanAmount}
                thirdPartyData={fmodule?.thirdPartyData?.loanAmount}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                  name="loanAmount"
                  value={formik.values?.loanAmount}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <Typography as="label" variant="label1" mb={1}>
                <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FIXED_INTEREST_RATE" />
              </Typography>
              <Box
                onClick={handlePoper}
                sx={{
                  lineHeight: '1.4375em',
                  color: 'rgba(34, 34, 34, 1)',
                  padding: '14px',
                  width: '100%',
                  height: '40px',
                  fontSize: '14px',
                  borderRadius: '4px',
                  border: '1px solid rgba(34, 34, 34,.4)',
                  cursor: 'pointer'
                }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="start"
                  gap={4}
                  sx={{ marginTop: '-5px' }}>
                  <Box textAlign="right" alignSelf="flex-end" flex={1}>
                    <Typography as="p" textAlign="right">
                      <Typography as="span">{paperValueShow()}</Typography>
                      <Typography as="span" ml={1}>
                        {poperUnitShow()}
                      </Typography>
                    </Typography>
                  </Box>
                  <Box textAlign="right">
                    <Icon
                      icon="uil:angle-down"
                      width={20}
                      style={open ? { transform: 'rotate(180deg)' } : {}}
                    />
                  </Box>
                </Stack>
              </Box>

              <Popper
                id={id}
                open={open}
                anchorEl={anchorEl}
                sx={{ zIndex: 9999999 }}
                placement="bottom-start">
                <FinanceRequestPopup formik={formik} close={handlePoper} />
              </Popper>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="provision"
                label={'Provision'}
                serverData={formik.values?.provision}
                thirdPartyData={fmodule?.thirdPartyData?.provision}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                  name="provision"
                  value={formik.values?.provision}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Box
              sx={{
                position: 'sticky',
                bottom: 0,
                right: 0,
                textAlign: 'right',
                marginTop: '1rem'
              }}>
              <Button variant="contained" type="submit">
                <Translations text="COMMON.SAVE" />
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </>
  );
}

export default VariableLoan;
