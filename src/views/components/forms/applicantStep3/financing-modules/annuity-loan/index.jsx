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
  Box,
  Select
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { CsTextField } from '@/@core/components/styledComponents';
import FinanceRequestPopup from '@/views/components/FinanceRequestPopup';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { FinancingModulesEnum, RepaymentRequestEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';

function AnnuityLoan({ close, editKey = undefined, amount, fmodule }) {
  const {
    applicantData,
    setApplicantData,
    calculationResults,
    setCaculationResults,
    getFianance,
    importData
  } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const handlePoper = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen((previousOpen) => !previousOpen);
  };
  let finId = editKey ? applicantData?.financeRequirement?.financingModules?.[editKey]._id : null;
  const importDetails = finId
    ? importData?.financeRequirement?.financingModules.find((item) => item._id === finId)
    : null;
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
  useEffect(() => {
    if (editKey === undefined) formik.setFieldValue('loanAmount', Math.abs(amount));
  }, [amount]);
  const formik = useFormik({
    initialValues:
      editKey !== undefined
        ? applicantData?.financeRequirement?.financingModules?.[editKey]
        : initialState,
    onSubmit: (values) => {
      if (editKey !== undefined) {
        let moduli = applicantData?.financeRequirement?.financingModules;
        moduli[editKey] = {
          ...moduli?.[editKey],
          ...values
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
        //   loanAmount: Number(prev.loanAmount) + Number(values.loanAmount)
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
                '@type': FinancingModulesEnum.ANNUITAETENDARLEHEN,
                ...values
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

  const paperValueShow = (value) => {
    if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FULL_PAYMENT" />;
    } else if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      return formik.values?.annuityDetails?.repaymentRequest?.rate;
    } else {
      return formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent;
    }
  };

  const poperUnitShow = () => {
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
          <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />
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
              <FieldWithTooltip
                action={switchValueAction}
                name="annuityDetails.fixedInterestInyears"
                label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FIXED_INTEREST_RATE" />}
                serverData={formik.values?.annuityDetails?.fixedInterestInyears}
                thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.fixedInterestInyears}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Translations text="COMMON.YEARS" />
                      </InputAdornment>
                    )
                  }}
                  name="annuityDetails.fixedInterestInyears"
                  value={formik.values?.annuityDetails?.fixedInterestInyears}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="label4">
              Tilgungswunsch
            </Typography>
            <FormControl sx={{ minWidth: '300px' }}>
              <Select native size="small">
                <optgroup label="Category 1">
                  <option value={1}>1%</option>
                  <option value={2}>2%</option>
                  <option value={3}>3%</option>
                  <option values="other">Other</option>
                </optgroup>
              </Select>
              {/* <Box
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
                      <Typography as="span">{paperValueShow(formik.values)}</Typography>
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
              </Box> */}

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
            <FieldWithTooltip
              action={switchValueAction}
              name="annuityDetails.specialRepaymentAnnual"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.SPECIAL_REPAYMENT" />}
              serverData={formik.values?.annuityDetails?.specialRepaymentAnnual}
              thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.specialRepaymentAnnual}>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                  name="annuityDetails.specialRepaymentAnnual"
                  value={formik.values?.annuityDetails?.specialRepaymentAnnual}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12}>
            <FieldWithTooltip
              action={switchValueAction}
              name="annuityDetails.payoutDate"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.PAYOUT_TIME" />}
              serverData={formik.values?.annuityDetails?.payoutDate}
              thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.payoutDate}>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  fullWidth
                  type="date"
                  name="annuityDetails.payoutDate"
                  value={formik.values?.annuityDetails?.payoutDate}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="interestFreePeriodInmonths"
                label={
                  <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.COMMITMENT_INTEREST_FREE_PERIOD" />
                }
                serverData={formik.values?.interestFreePeriodInmonths}
                thirdPartyData={fmodule?.thirdPartyData?.interestFreePeriodInmonths}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.MONTHS" />
                      </InputAdornment>
                    )
                  }}
                  name="interestFreePeriodInmonths"
                  value={formik.values?.interestFreePeriodInmonths}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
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

export default AnnuityLoan;
