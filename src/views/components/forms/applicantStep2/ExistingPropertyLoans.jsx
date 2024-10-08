import React, { useState } from 'react';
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
  useTheme
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
// import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { CsAutoCompleteSM, CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  ExisitingLoanEnum,
  ExistRealEstateRecEnum,
  LenderEnum,
  ProductProvidersEnum,
  ExistLoanRecordDARLEnum
} from '@/utils/LoanAppEnums ';

import Translations from '@/layouts/components/Translations';
import { getLoanTypeName, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '../../FieldWithTooltip';

function ExistingPropertyLoans({
  type = undefined,
  handleNoLoans,
  loanCapture = {},
  haveLoans = false,
  lendersOptions,
  submitForms,
  loanIndex
}) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [expanded, setExpanded] = React.useState('panel1');
  const theme = useTheme();
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const initialState = {
    loanList: [
      {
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
    ]
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[loanIndex]?.loanListCapture?.loanList,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[loanIndex]?.loanListCapture?.loanList
          ).length > 0
          ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[loanIndex]?._id
            ? {
                loanList: mergeImmobileWithDifferences(
                  applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                    ?.existingImmobilien?.[loanIndex].loanListCapture?.loanList,
                  importData.households?.[
                    '0'
                  ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien?.find(
                    (item) =>
                      item._id ===
                      applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                        ?.existingImmobilien?.[loanIndex]?._id
                  )?.loanListCapture?.loanList
                )
              }
            : initialState
          : initialState
        : applicantData.financeObject?.loanListCapture?.loanList
          ? { loanList: applicantData.financeObject?.loanListCapture?.loanList }
          : initialState,
    onSubmit: (values) => {
      debugger;
      if (Object.keys(loanCapture).length === 0 && !haveLoans) {
        let sendData = {
          '@type': ExistLoanRecordDARLEnum.KEINE_BESTEHENDEN_DARLEHEN
        };
        if (submitForms) {
          if (type) {
            let property = mergeImmobileWithDifferences(
              applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
                ?.existingImmobilien?.[loanIndex].loanListCapture?.loanList,
              importData.households?.['0']?.financialSituation?.existingImmobilienCapture
                ?.existingImmobilien?.[loanIndex].loanListCapture?.loanList
            );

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
          '@type': ExistLoanRecordDARLEnum.VORHANDENE_BESTEHENDE_DARLEHEN,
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

    formik.setFieldValue(`loanList[${index}]`, {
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
    });
  };

  const removeLoan = (index) => {
    let rwv = formik.values['loanList'].filter((item, i) => i !== index);
    formik.setFieldValue(`loanList`, rwv);
  };

  const handleNoloans = (i) => {
    handleNoLoans(i);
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

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <>
      {console.log(
        'EXISTING LOANSA',
        loanIndex,
        applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
          ?.existingImmobilien?.[loanIndex]
      )}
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
          <Button variant="outlined" size="small" onClick={() => handleNoloans(loanIndex)}>
            <Translations text="REAL_ESTATE.NO_LOAN_AVAILABLE" />
          </Button>
        </Box>
      </Stack>
      <form style={{ marginTop: '0.5rem' }}>
        {formik.values.loanList.map((item, index) => {
          return (
            <Accordion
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
              <Grid
                container
                spacing={2}
                key={index}
                mt={4}
                bgcolor="#fff"
                paddingRight={2}
                paddingBottom={2}>
                <Grid item xs={12} sm={2}>
                  <FieldWithTooltip
                    isDifference={item?.isDifferent ?? false}
                    action={switchValueAction}
                    name={`loanList[${index}]['@type']`}
                    label={<Translations text="REAL_ESTATE.LOAN_FORM.LOAN_TYPE" />}
                    serverData={item?.['@type']}
                    thirdPartyData={item?.thirdPartyData?.['@type']}>
                    <FormControl fullWidth>
                      <CsSelectSM
                        name={`loanList[${index}]['@type']`}
                        value={item?.['@type']}
                        onChange={formik.handleChange}>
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
                  </FieldWithTooltip>
                </Grid>
                <Grid item xs={12} sm={9}>
                  <Grid container>
                    <Grid item xs={12} sm={5}>
                      <FieldWithTooltip
                        isDifference={item?.isDifferent ?? false}
                        action={null}
                        name={`loanList[${index}]['@type']`}
                        label={<Translations text="REAL_ESTATE.LOAN_FORM.LENDER" />}
                        serverData={
                          item.lender?.['@type'] === LenderEnum.SONSTIGER_DARLEHENSGEBER
                            ? 'Sonstiger Darlehensgeber'
                            : lendersOptions.find(
                                (option) => option.value === item?.lender?.productProvider
                              )?.label || ''
                        }
                        thirdPartyData={
                          item?.thirdPartyData?.lender?.['@type'] ===
                          LenderEnum.SONSTIGER_DARLEHENSGEBER
                            ? 'Sonstiger Darlehensgeber'
                            : lendersOptions.find(
                                (option) =>
                                  option.value === item?.thirdPartyData?.lender?.productProvider
                              )?.label || ''
                        }>
                        <FormControl fullWidth>
                          <CsAutoCompleteSM
                            size="small"
                            value={
                              item.lender?.['@type'] === LenderEnum.SONSTIGER_DARLEHENSGEBER
                                ? {
                                    label: 'Sonstiger Darlehensgeber',
                                    value: 'SONSTIGER_DARLEHENSGEBER'
                                  }
                                : lendersOptions.find(
                                    (option) => option.value === item?.lender?.productProvider
                                  ) || null
                            }
                            inputValue={
                              item.lender?.['@type'] === LenderEnum.SONSTIGER_DARLEHENSGEBER
                                ? 'Sonstiger Darlehensgeber'
                                : lendersOptions.find(
                                    (option) => option.value === item?.lender?.productProvider
                                  )?.label || ''
                            }
                            onChange={(event, newValue) => {
                              if (newValue) {
                                if (newValue.value === 'SONSTIGER_DARLEHENSGEBER') {
                                  formik.setFieldValue(`loanList[${index}].lender`, {
                                    '@type': LenderEnum.SONSTIGER_DARLEHENSGEBER,
                                    name: ''
                                  });
                                } else {
                                  formik.setFieldValue(`loanList[${index}].lender`, {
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
                            isOptionEqualToValue={(option, value) => option.value === value?.value}
                            sx={{ width: 300 }}
                            renderOption={(props, option) => {
                              const { key, ...optionProps } = props;
                              console.log('option', option);
                              return (
                                <Box key={key} component="li" {...optionProps}>
                                  {option.label}
                                </Box>
                              );
                            }}
                            renderInput={(params) => (
                              <TextField
                                sx={{ background: '#fff' }}
                                name={`loanList[${index}].lender`}
                                {...params}
                                placeholder="Select bank"
                              />
                            )}
                          />
                        </FormControl>
                      </FieldWithTooltip>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      {item.lender?.['@type'] === LenderEnum.SONSTIGER_DARLEHENSGEBER && (
                        <FormControl fullWidth>
                          <FieldWithTooltip
                            isDifference={item?.isDifferent ?? false}
                            action={switchValueAction}
                            name={`loanList[${index}].lender.name`}
                            label={' Sonstiger Darlehensgeber'}
                            serverData={item?.lender?.name}
                            thirdPartyData={item?.thirdPartyData?.lender?.name}>
                            <CsTextFieldSM
                              name={`loanList[${index}].lender.name`}
                              value={item.lender?.name}
                              onChange={formik.handleChange}
                            />
                          </FieldWithTooltip>
                        </FormControl>
                      )}
                    </Grid>
                  </Grid>

                  <Box mt={4}>
                    <Stack direction="row" alignItems="center" gap={3} flexWrap="wrap">
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].mortgage`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.MORTGAGE" />}
                          serverData={item?.mortgage}
                          thirdPartyData={item?.thirdPartyData?.mortgage}>
                          <Box position="relative">
                            <CsTextFieldSM
                              fullWidth
                              type="number"
                              className="w_100 c_input border_0"
                              name={`loanList[${index}].mortgage`}
                              value={item.mortgage}
                              onChange={formik.handleChange}
                              InputProps={{
                                endAdornment: <InputAdornment position="end">€</InputAdornment>
                              }}
                            />
                          </Box>
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].mortgage`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.LOAN_AMOUNT" />}
                          serverData={item?.loanAmount}
                          thirdPartyData={item?.thirdPartyData?.loanAmount}>
                          <Box position="relative">
                            <CsTextFieldSM
                              fullWidth
                              type="number"
                              className="w_100 c_input border_0"
                              name={`loanList[${index}].loanAmount`}
                              value={item.loanAmount}
                              onChange={formik.handleChange}
                              InputProps={{
                                endAdornment: <InputAdornment position="end">€</InputAdornment>
                              }}
                            />
                          </Box>
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].monthlyRate`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.RATE" />}
                          serverData={item?.monthlyRate}
                          thirdPartyData={item?.thirdPartyData?.monthlyRate}>
                          <Box position="relative">
                            <CsTextFieldSM
                              fullWidth
                              type="number"
                              className="w_100 c_input border_0"
                              name={`loanList[${index}].monthlyRate`}
                              value={item.monthlyRate}
                              onChange={formik.handleChange}
                              InputProps={{
                                endAdornment: <InputAdornment position="end">€</InputAdornment>
                              }}
                            />
                          </Box>
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].targetInterest`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.DEBIT_INTEREST" />}
                          serverData={item?.targetInterest}
                          thirdPartyData={item?.thirdPartyData?.targetInterest}>
                          <Box position="relative">
                            <CsTextFieldSM
                              fullWidth
                              type="number"
                              className="w_100 c_input border_0"
                              name={`loanList[${index}].targetInterest`}
                              value={item.targetInterest}
                              onChange={formik.handleChange}
                              InputProps={{
                                endAdornment: <InputAdornment position="end">%</InputAdornment>
                              }}
                            />
                          </Box>
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].interestRateFixedUntil`}
                          label={
                            <Translations text="REAL_ESTATE.LOAN_FORM.INTEREST_RATE_FIXED_UNTIL" />
                          }
                          serverData={item?.interestRateFixedUntil}
                          thirdPartyData={item?.thirdPartyData?.interestRateFixedUntil}>
                          <CsTextFieldSM
                            fullWidth
                            type="date"
                            className="w_100 c_input border_0"
                            name={`loanList[${index}].interestRateFixedUntil`}
                            value={item.interestRateFixedUntil}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].interestRateFixedUntil`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.END_OF_TERM" />}
                          serverData={item?.endOfTerm}
                          thirdPartyData={item?.thirdPartyData?.endOfTerm}>
                          <CsTextFieldSM
                            fullWidth
                            type="date"
                            className="w_100 c_input border_0"
                            name={`loanList[${index}].endOfTerm`}
                            value={item.endOfTerm}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="15%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].residualDebt.current`}
                          label={
                            <Translations text="REAL_ESTATE.LOAN_FORM.CURRENT_REMAINING_DET" />
                          }
                          serverData={item?.residualDebt?.current}
                          thirdPartyData={item?.thirdPartyData?.residualDebt?.current}>
                          <CsTextFieldSM
                            fullWidth
                            type="number"
                            className="w_100 c_input border_0"
                            name={`loanList[${index}].residualDebt.current`}
                            value={item.residualDebt?.current}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Box>
                      <Box flexBasis="25%">
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].residualDebt.forTheReplacementDate`}
                          label={
                            <Translations text="REAL_ESTATE.LOAN_FORM.REMAINING_DEBT_AT_REDEMPTION_DATE" />
                          }
                          serverData={item?.residualDebt?.forTheReplacementDate}
                          thirdPartyData={
                            item?.thirdPartyData?.residualDebt?.forTheReplacementDate
                          }>
                          <CsTextFieldSM
                            fullWidth
                            type="number"
                            className="w_100 c_input border_0"
                            name={`loanList[${index}].residualDebt.forTheReplacementDate`}
                            value={item.residualDebt?.forTheReplacementDate}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Box>
                      <Box>
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].loanAccountNumber`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.LOAN_ACCOUNT_NUMBER" />}
                          serverData={item?.loanAccountNumber}
                          thirdPartyData={item?.thirdPartyData?.loanAccountNumber}>
                          <CsTextFieldSM
                            fullWidth
                            type="text"
                            className="w_100 c_input border_0"
                            name={`loanList[${index}].loanAccountNumber`}
                            value={item.loanAccountNumber}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Box>
                      <Box>
                        <FieldWithTooltip
                          isDifference={item?.isDifferent ?? false}
                          action={switchValueAction}
                          name={`loanList[${index}].primaryDebtType`}
                          label={<Translations text="REAL_ESTATE.LOAN_FORM.PRIMARY_SCHOOL_TYPE" />}
                          serverData={item?.primaryDebtType}
                          thirdPartyData={item?.thirdPartyData?.primaryDebtType}>
                          <FormControl>
                            <RadioGroup
                              row
                              name={`loanList[${index}].primaryDebtType`}
                              value={item.primaryDebtType}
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
                        </FieldWithTooltip>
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
            </Accordion>
          );
        })}
      </form>
    </>
  );
}

export default ExistingPropertyLoans;
