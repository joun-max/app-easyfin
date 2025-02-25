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
  Select,
  TextField,
  RadioGroup,
  Radio,
  FormControlLabel,
  Tooltip
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { CsTextField } from '@/@core/components/styledComponents';
import FinanceRequestPopup from '@/views/components/FinanceRequestPopup';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import {
  BuildingSocietyLoanDesiredParametersEnum,
  FinancingModulesEnum,
  RepaymentRequestEnum
} from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';
import * as yup from 'yup';

import { BuildingSavingOption } from '@/utils/hepler';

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
  const [annutyOption, setAnnutyOption] = useState(null);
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
    validationSchema: yup.object().shape({
      annuityDetails: yup.object().shape({
        fixedInterestInyears: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      })
    }),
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

  const selectedValues =
    formik.values.annuityDetails?.repaymentRequest?.buildingSavings?.parameters.map(
      (item) => item['@type']
    ) || [];

  // Filter available options
  const availableOptions = BuildingSavingOption.filter(
    (option) => !selectedValues.includes(option.value)
  );

  const handleBuildingSavingChange = (event) => {
    const value = event.target.value;

    // Ensure parameters is always an array
    const existingParameters =
      formik.values?.annuityDetails?.repaymentRequest?.buildingSavings?.parameters || [];

    formik.setFieldValue('annuityDetails.repaymentRequest.buildingSavings.parameters', [
      ...existingParameters,
      { '@type': value }
    ]);
  };

  const BuildingSavingsForm = (obj, index) => {
    switch (obj['@type']) {
      case BuildingSocietyLoanDesiredParametersEnum.BAUSPARSUMME:
        return (
          <>
            <Grid item xs={8}>
              {' '}
              <DesiredParameterSelect
                name={`annuityDetails.repaymentRequest.buildingSavings.parameters[index]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <CsTextField />
            </Grid>
          </>
        );
      case BuildingSocietyLoanDesiredParametersEnum.MONATLICHER_SPARBEITRAG:
        break;
      case BuildingSocietyLoanDesiredParametersEnum.SPARBEGINN:
        break;
      case BuildingSocietyLoanDesiredParametersEnum.ZUTEILUNGSZEITPUNKT:
        break;
      case BuildingSocietyLoanDesiredParametersEnum.TILGUNGSRATE:
        break;

      default:
        break;
    }
  };

  const DesiredParameterSelect = (name) => {
    return (
      <FormControl sx={{ minWidth: '300px' }}>
        <Select native size="small" name={name} onChange={formik.handleChange}>
          {availableOptions.map((option) => (
            <option value={option.value}>{option.label}</option>
          ))}
        </Select>
      </FormControl>
    );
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
                  error={
                    formik.touched['annuityDetails.fixedInterestInyears'] &&
                    Boolean(formik.errors['annuityDetails.fixedInterestInyears'])
                  }
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="label4">
              Tilgungswunsch
            </Typography>
            <FormControl sx={{ minWidth: '300px' }}>
              <Select
                native
                size="small"
                onChange={(e) => {
                  debugger;
                  let val = e.target.value;
                  if (val === 'other') {
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_IN_PROZENT
                    );
                    setAnnutyOption('other');
                  }
                  if (val === RepaymentRequestEnum.RATE) {
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.RATE
                    );
                    setAnnutyOption('rate');
                  }
                  if (val === 'suspend1') {
                    setAnnutyOption('suspend1');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_AUSGESETZT
                    );
                  }
                  if (val === 'suspend2') {
                    setAnnutyOption('suspend2');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_AUSGESETZT
                    );
                  }
                  if (val === '1' || val === '2' || val === '3') {
                    setAnnutyOption(null);
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_IN_PROZENT
                    );
                    formik.setFieldValue(
                      'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                      val
                    );
                  }
                  if (val === RepaymentRequestEnum.VOLLTILGER) {
                    setAnnutyOption(null);

                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.VOLLTILGER
                    );
                    formik.setFieldValue(
                      'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                      undefined
                    );
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                  }
                }}>
                <optgroup label="Anfängliche Tilgung">
                  <option value={1}>1%</option>
                  <option value={2}>2%</option>
                  <option value={3}>3%</option>
                  <option value="other">Other</option>
                </optgroup>
                <optgroup label="Alternativ">
                  <option value={RepaymentRequestEnum.VOLLTILGER}>Volltilger</option>
                  <option value={RepaymentRequestEnum.RATE}>Rate</option>
                  <option value={'suspend1'}>Ausgesetzt (berechnet)</option>
                  <option values={'suspend2'}>Ausgesetzt (eigenes Angebot)</option>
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
          {annutyOption === 'other' && (
            <Grid item xs={12}>
              <Typography as="p" variant="label4">
                Other
              </Typography>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  focused
                  fullWidth
                  size="small"
                  name="annuityDetails.repaymentRequest.RepaymentRateInPercent"
                  value={formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                />
              </FormControl>
            </Grid>
          )}
          {annutyOption === 'rate' && (
            <Grid item xs={12}>
              <Typography as="p" variant="label4">
                Rate
              </Typography>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  focused
                  fullWidth
                  size="small"
                  name="annuityDetails.repaymentRequest.rate"
                  value={formik.values?.annuityDetails?.repaymentRequest?.rate}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </Grid>
          )}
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
          {annutyOption === 'suspend1' && (
            <>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Tarif
                </Typography>
                <FormControl sx={{ minWidth: '300px' }}>
                  <CsTextField
                    fullWidth
                    size="small"
                    name="annuityDetails.repaymentRequest.rate"
                    value={formik.values?.annuityDetails?.repaymentRequest?.rate}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              {console.log(
                formik.values?.annuityDetails?.repaymentRequest?.buildingSavings?.parameters
              )}
              {formik.values?.annuityDetails?.repaymentRequest?.buildingSavings?.parameters &&
                formik.values?.annuityDetails?.repaymentRequest?.buildingSavings?.parameters.map(
                  (parameter, index) => {
                    return <>{BuildingSavingsForm(parameter, index)}</>;
                  }
                )}
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Bausparwunsch anpassen (optional)
                </Typography>
                <FormControl sx={{ minWidth: '300px' }}>
                  <Select native size="small" onChange={(e) => handleBuildingSavingChange(e)}>
                    {availableOptions.map((option) => (
                      <option value={option.value}>{option.label}</option>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Vertragspartner (Antragsteller)
                </Typography>
                <FormControl sx={{ minWidth: '300px' }}>
                  <CsTextField
                    fullWidth
                    size="small"
                    name="annuityDetails.repaymentRequest.rate"
                    value={formik.values?.annuityDetails?.repaymentRequest?.rate}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Abschlussgebühr
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name="row-radio-buttons-group">
                    <FormControlLabel value="female" control={<Radio />} label="Sofortzahlung" />
                    <FormControlLabel value="male" control={<Radio />} label="Verrechnung" />
                  </RadioGroup>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Sonderzahlungen{' '}
                  <Tooltip title={``}>
                    <Icon icon="material-symbols:info-outline-rounded" width="24" height="24" />
                  </Tooltip>
                </Typography>

                <Typography
                  as="p"
                  variant="label1"
                  color={'primary.main'}
                  sx={{ cursor: 'pointer', mt: 1 }}>
                  <Icon icon="icons8:plus" width="24" height="24" style={{ marginRight: '10px' }} />
                  Sonderzahlungen hinzufügen
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography as="p" variant="label4">
                  Betrag
                </Typography>
                <CsTextField />
              </Grid>
              <Grid item xs={6}>
                <Typography as="p" variant="label4">
                  Zahlweise
                </Typography>
                <FormControl size="small" fullWidth>
                  <Select native size="small">
                    <option value="1">einmalig</option>
                    <option value="2">monatlich</option>
                    <option value="4">halbjährlich</option>
                    <option value="5">jährlich</option>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <Typography as="p" variant="label4">
                  Termin
                </Typography>
                <FormControl size="small" fullWidth>
                  <CsTextField type="date" fullWidth />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <Typography as="p" variant="label4">
                  Anzahl der Zahlungen
                </Typography>
                <FormControl size="small" fullWidth>
                  <CsTextField type="date" fullWidth />
                </FormControl>
              </Grid>
            </>
          )}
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
