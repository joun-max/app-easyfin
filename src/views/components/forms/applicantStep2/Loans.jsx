import React from 'react';
import {
  Grid,
  Stack,
  Typography,
  Box,
  IconButton,
  Button,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  MenuItem,
  Autocomplete,
  TextField,
  Divider,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
import ShortUniqueId from 'short-unique-id';
// import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { CsAutoCompleteSM, CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  ExisitingLoanEnum,
  ExistLoanRecordObjectEnum,
  ExistRealEstateRecEnum,
  LenderEnum,
  ProductProvidersEnum
} from '@/utils/LoanAppEnums';
import { getLoanTypeName, mergeImmobileWithDifferences } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';
import { useRouter } from 'next/router';

function Loans({
  type = undefined,
  handleNoLoans,
  loanCapture = {},
  haveLoans = false,
  submitForms,
  loanIndex,
  lendersOptions
}) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const uid = new ShortUniqueId({ length: 15 });
  const route = useRouter();
  let { caseid } = route.query;
  const [expanded, setExpanded] = React.useState('panel1');
  const theme = useTheme();
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const initialState = {
    loanList: [
      {
        referenzId: '',
        loan: {
          '@type': '',
          lender: {},
          mortgage: '',
          loanAmount: '',
          monthlyRate: '',
          targetInterest: '',
          interestRateFixedUntil: '',
          endOfTerm: '',
          residualDebt: {
            current: '',
            forTheReplacementDate: ''
          },
          loanAccountNumber: '',
          primaryDebtType: ''
        }
      }
    ]
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien?.[loanIndex].loanListCapture?.loanList
          ? {
              loanList:
                applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                  ?.existingImmobilien?.[loanIndex].loanListCapture?.loanList
            }
          : initialState
        : applicantData.financeObject?.loanListCapture?.loanList ||
            importData?.financeObject?.loanListCapture?.loanList
          ? caseid
            ? {
                loanList: mergeImmobileWithDifferences(
                  applicantData.financeObject?.loanListCapture?.loanList,
                  importData?.financeObject?.loanListCapture?.loanList
                )
              }
            : {
                loanList: applicantData.financeObject?.loanListCapture?.loanList
              }
          : initialState,
    onSubmit: (values) => {
      if (Object.keys(loanCapture).length === 0 && !haveLoans) {
        let sendData = {
          '@type': ExistLoanRecordObjectEnum.KEINE_BESTEHENDE_DARLEHEN_DES_FINANZIERUNGSOBJEKTES
        };
        if (submitForms) {
          if (type) {
            let property =
              applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                ?.existingImmobilien;

            property[loanIndex] = { ...property?.[loanIndex], loanListCapture: sendData };
            setApplicantData((prevData) => ({
              ...prevData,
              households: prevData.households.map((household) => ({
                ...household,
                financialSituation: {
                  ...household.financialSituation,
                  existingImmobilienCapture: {
                    '@type': ExistRealEstateRecEnum.VORHANDENE_BESTEHENDE_IMMOBILIEN,
                    existingImmobilien: property
                  }
                }
              }))
            }));
          } else {
            setApplicantData((prevData) => ({
              ...prevData,
              financeObject: {
                ...prevData.financeObject,
                loanListCapture: sendData
              }
            }));
          }
        }
      } else {
        let sendData = {
          '@type':
            ExistLoanRecordObjectEnum.VORHANDENE_BESTEHENDE_DARLEHEN_DES_FINANZIERUNGSOBJEKTES,
          loanList: values.loanList
        };
        if (submitForms) {
          if (type) {
            let property =
              applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                ?.existingImmobilien;

            property[loanIndex] = { ...property?.[loanIndex], loanListCapture: sendData };

            setApplicantData((prevData) => ({
              ...prevData,
              households: prevData.households.map((household) => ({
                ...household,
                financialSituation: {
                  ...household.financialSituation,
                  existingImmobilienCapture: {
                    '@type': ExistRealEstateRecEnum.VORHANDENE_BESTEHENDE_IMMOBILIEN,
                    existingImmobilien: property
                  }
                }
              }))
            }));
          } else {
            setApplicantData((prevData) => ({
              ...prevData,
              financeObject: {
                ...prevData.financeObject,
                loanListCapture: sendData
              }
            }));
          }
        }
      }
    }
  });

  const addToFieldArray = () => {
    let index = formik.values['loanList'].length;

    formik.setFieldValue(`loanList[${index}].loan`, {
      referenzId: uid.rnd(),
      loan: {
        '@type': '',
        lender: {},
        mortgage: '',
        loanAmount: '',
        monthlyRate: '',
        targetInterest: '',
        interestRateFixedUntil: '',
        endOfTerm: '',
        residualDebt: {
          current: '',
          forTheReplacementDate: ''
        },
        loanAccountNumber: '',
        primaryDebtType: ''
      }
    });
  };

  const removeLoan = (index) => {
    let rwv = formik.values['loanList'].filter((item, i) => i !== index);
    formik.setFieldValue(`loanList`, rwv);
  };

  const Noloans = () => {
    handleNoLoans();
    formik.setFieldValue(`loanList`, []);
  };

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };
  return (
    <>
      {haveLoans && (
        <Stack direction="row" alignItems="center" gap={5}>
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray()}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="body1">
                  <Translations text="REAL_ESTATE.CAPTURE_ANOTHER_LOAN" />
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box></Box>
          <Box marginLeft="auto">
            <Button variant="outlined" size="small" onClick={Noloans}>
              <Translations text="REAL_ESTATE.NO_LOAN_AVAILABLE" />
            </Button>
          </Box>
        </Stack>
      )}

      <form style={{ marginTop: '0.5rem' }}>
        {formik.values.loanList &&
          haveLoans &&
          formik.values.loanList.map((item, index) => {
            return (
              <>
                {index === 0 && <Divider sx={{ my: 2, borderColor: '#000', borderWidth: '1px' }} />}
                <Accordion
                  key={`immobilen-loan${index}`}
                  expanded={expanded === `immobilen-loan${index}`}
                  onChange={handleChange(`immobilen-loan${index}`)}>
                  <AccordionSummary
                    sx={
                      item?.isNew
                        ? { background: theme.palette.warning.light }
                        : item?.isDifferent
                          ? { background: theme.palette.error.light }
                          : {}
                    }
                    aria-controls={`immobilen${index}d-content`}
                    id={`immobilen${index}d-header`}>
                    <Icon
                      icon="tabler:chevron-down"
                      width={22}
                      style={
                        expanded === `immobilen-loan${index}`
                          ? { rotate: '360deg', marginRight: '8px' }
                          : { rotate: '180deg', marginRight: '8px' }
                      }
                    />
                    Darlehen {index + 1}
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid
                      container
                      spacing={2}
                      key={index}
                      mt={4}
                      sx={{ background: '#fff', padding: '12px' }}>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label4" mb={1}>
                          <Translations text="REAL_ESTATE.LOAN_FORM.LOAN_TYPE" />
                        </Typography>
                        <FormControl fullWidth>
                          <CsSelectSM
                            placeholder="Wähle bitte"
                            name={`loanList[${index}].loan['@type']`}
                            value={item?.loan['@type']}
                            displayEmpty
                            onChange={formik.handleChange}>
                            <MenuItem value="">
                              <Translations text="COMMON.SELECT" />
                            </MenuItem>
                            <MenuItem value={ExisitingLoanEnum.BESTEHENDES_BAUSPARDARLEHEN}>
                              {getLoanTypeName(ExisitingLoanEnum.BESTEHENDES_BAUSPARDARLEHEN)}
                            </MenuItem>
                            <MenuItem value={ExisitingLoanEnum.BESTEHENDES_FOERDERDARLEHEN}>
                              {getLoanTypeName(ExisitingLoanEnum.BESTEHENDES_FOERDERDARLEHEN)}
                            </MenuItem>
                            <MenuItem value={ExisitingLoanEnum.BESTEHENDES_IMMOBILIENDARLEHEN}>
                              {getLoanTypeName(ExisitingLoanEnum.BESTEHENDES_IMMOBILIENDARLEHEN)}
                            </MenuItem>
                            <MenuItem value={ExisitingLoanEnum.BESTEHENDES_PRIVATDARLEHEN}>
                              {getLoanTypeName(ExisitingLoanEnum.BESTEHENDES_PRIVATDARLEHEN)}
                            </MenuItem>
                            <MenuItem value={ExisitingLoanEnum.BESTEHENDES_SONSTIGES_DARLEHEN}>
                              {getLoanTypeName(ExisitingLoanEnum.BESTEHENDES_SONSTIGES_DARLEHEN)}
                            </MenuItem>
                          </CsSelectSM>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={9}>
                        <Grid container>
                          <Grid item xs={12} sm={4}>
                            <Typography as="label" variant="label4" mb={1}>
                              <Translations text="REAL_ESTATE.LOAN_FORM.LENDER" />
                            </Typography>
                            <FormControl fullWidth>
                              {lendersOptions && (
                                <CsAutoCompleteSM
                                  size="small"
                                  value={
                                    item.loan?.lender?.['@type'] ===
                                    LenderEnum.SONSTIGER_DARLEHENSGEBER
                                      ? {
                                          label: 'Sonstiger Darlehensgeber',
                                          value: 'SONSTIGER_DARLEHENSGEBER'
                                        }
                                      : lendersOptions.find(
                                          (option) =>
                                            option.value === item?.loan?.lender?.productProvider
                                        ) || null
                                  }
                                  inputValue={
                                    item.loan?.lender?.['@type'] ===
                                    LenderEnum.SONSTIGER_DARLEHENSGEBER
                                      ? 'Sonstiger Darlehensgeber'
                                      : lendersOptions.find(
                                          (option) =>
                                            option.value === item?.loan?.lender?.productProvider
                                        )?.label || ''
                                  }
                                  onChange={(event, newValue) => {
                                    if (newValue) {
                                      if (newValue.value === 'SONSTIGER_DARLEHENSGEBER') {
                                        formik.setFieldValue(`loanList[${index}].loan.lender`, {
                                          '@type': LenderEnum.SONSTIGER_DARLEHENSGEBER,
                                          name: ''
                                        });
                                      } else {
                                        formik.setFieldValue(`loanList[${index}].loan.lender`, {
                                          '@type': LenderEnum.PRODUKTANBIETER_DARLEHENSGEBER,
                                          productProvider: newValue.value
                                        });
                                      }
                                    } else {
                                      // Handle clearing the selection
                                      formik.setFieldValue(`loanList[${index}].lender`, {
                                        '@type': '',
                                        productProvider: '',
                                        name: ''
                                      });
                                    }
                                  }}
                                  id="controllable-states-demo"
                                  options={lendersOptions}
                                  getOptionLabel={(option) => (option ? option.label : '')}
                                  isOptionEqualToValue={(option, value) =>
                                    option.value === value?.value
                                  }
                                  sx={{ width: 300 }}
                                  renderInput={(params) => (
                                    <TextField
                                      sx={{ background: '#fff' }}
                                      name={`loanList[${index}].loan.lender`}
                                      {...params}
                                      placeholder="Wähle bitte"
                                    />
                                  )}
                                />
                              )}
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            {item.loan?.lender?.['@type'] ===
                              LenderEnum.SONSTIGER_DARLEHENSGEBER && (
                              <FormControl fullWidth>
                                <Typography as="label" variant="label4" mb={1}>
                                  Sonstiger Darlehensgeber
                                </Typography>
                                <CsTextFieldSM
                                  name={`loanList[${index}].loan.lender.name`}
                                  value={item.loan?.lender?.name}
                                  onChange={formik.handleChange}
                                />
                              </FormControl>
                            )}
                          </Grid>
                        </Grid>

                        <Box mt={4}>
                          <Stack direction="row" alignItems="center" gap={3} flexWrap="wrap">
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.MORTGAGE" />
                              </Typography>
                              <Box position="relative">
                                <CsTextFieldSM
                                  fullWidth
                                  type="number"
                                  className="w_100 c_input border_0"
                                  name={`loanList[${index}].loan.mortgage`}
                                  value={item?.loan?.mortgage}
                                  onChange={formik.handleChange}
                                  InputProps={{
                                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.LOAN_AMOUNT" />
                              </Typography>
                              <Box position="relative">
                                <CsTextFieldSM
                                  fullWidth
                                  type="number"
                                  className="w_100 c_input border_0"
                                  name={`loanList[${index}].loan.loanAmount`}
                                  value={item?.loan?.loanAmount}
                                  onChange={formik.handleChange}
                                  InputProps={{
                                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.RATE" />
                              </Typography>
                              <Box position="relative">
                                <CsTextFieldSM
                                  fullWidth
                                  type="number"
                                  className="w_100 c_input border_0"
                                  name={`loanList[${index}].loan.monthlyRate`}
                                  value={item?.loan?.monthlyRate}
                                  onChange={formik.handleChange}
                                  InputProps={{
                                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.DEBIT_INTEREST" />
                              </Typography>
                              <Box position="relative">
                                <CsTextFieldSM
                                  fullWidth
                                  type="number"
                                  className="w_100 c_input border_0"
                                  name={`loanList[${index}].loan.targetInterest`}
                                  value={item?.loan?.targetInterest}
                                  onChange={formik.handleChange}
                                  InputProps={{
                                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                                  }}
                                />
                              </Box>
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.INTEREST_RATE_FIXED_UNTIL" />
                              </Typography>

                              <CsTextFieldSM
                                fullWidth
                                type="date"
                                className="w_100 c_input border_0"
                                name={`loanList[${index}].loan.interestRateFixedUntil`}
                                value={item?.loan?.interestRateFixedUntil}
                                onChange={formik.handleChange}
                              />
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.END_OF_TERM" />
                              </Typography>

                              <CsTextFieldSM
                                fullWidth
                                type="date"
                                className="w_100 c_input border_0"
                                name={`loanList[${index}].loan.endOfTerm`}
                                value={item?.loan?.endOfTerm}
                                onChange={formik.handleChange}
                              />
                            </Box>
                            <Box flexBasis="15%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.CURRENT_REMAINING_DET" />
                              </Typography>

                              <CsTextFieldSM
                                fullWidth
                                type="number"
                                className="w_100 c_input border_0"
                                name={`loanList[${index}].loan.residualDebt.current`}
                                value={item?.loan?.residualDebt?.current}
                                onChange={formik.handleChange}
                              />
                            </Box>
                            <Box flexBasis="25%">
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.REMAINING_DEBT_AT_REDEMPTION_DATE" />
                              </Typography>

                              <CsTextFieldSM
                                fullWidth
                                type="number"
                                className="w_100 c_input border_0"
                                name={`loanList[${index}].loan.residualDebt.forTheReplacementDate`}
                                value={item?.loan?.residualDebt?.forTheReplacementDate}
                                onChange={formik.handleChange}
                              />
                            </Box>
                            <Box>
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.LOAN_ACCOUNT_NUMBER" />
                              </Typography>

                              <CsTextFieldSM
                                fullWidth
                                type="text"
                                className="w_100 c_input border_0"
                                name={`loanList[${index}].loan.loanAccountNumber`}
                                value={item?.loan?.loanAccountNumber}
                                onChange={formik.handleChange}
                              />
                            </Box>
                            <Box>
                              <Typography as="label" variant="label4" mb={1}>
                                <Translations text="REAL_ESTATE.LOAN_FORM.PRIMARY_SCHOOL_TYPE" />
                              </Typography>
                              <FormControl>
                                <RadioGroup
                                  row
                                  name={`loanList[${index}].loan.primaryDebtType`}
                                  value={item?.loan?.primaryDebtType}
                                  onChange={formik.handleChange}
                                  aria-labelledby="demo-row-radio-buttons-group-label">
                                  <FormControlLabel
                                    sx={{ fontSize: '14px' }}
                                    value="BRIEF_GRUNDSCHULD"
                                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                                    label={
                                      <Translations text="REAL_ESTATE.LOAN_FORM.LETTER_MORTGAGE" />
                                    }
                                  />
                                  <FormControlLabel
                                    sx={{ fontSize: '14px' }}
                                    value="BUCH_GRUNDSCHULD"
                                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                                    label={
                                      <Translations text="REAL_ESTATE.LOAN_FORM.REGISTERED_MORTGAGE" />
                                    }
                                  />
                                </RadioGroup>
                              </FormControl>
                            </Box>
                          </Stack>
                        </Box>
                      </Grid>
                      <Grid item xs={12} sm={1} alignSelf="center" textAlign="right">
                        <Box marginLeft="auto" alignSelf="center">
                          <IconButton sx={{ padding: 0 }} onClick={() => removeLoan(index)}>
                            <Icon icon="carbon:trash-can" width={25} height={25} />
                          </IconButton>
                        </Box>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </>
            );
          })}
      </form>
    </>
  );
}

export default Loans;
