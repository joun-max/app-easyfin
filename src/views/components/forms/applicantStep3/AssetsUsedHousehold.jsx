import {
  Box,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
  Stack,
  Typography,
  InputAdornment
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { useFormik } from 'formik';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { LiquidableAddSecUseEnum } from '@/utils/LoanAppEnums ';

function AssetsUsedHousehold({ submitForms, setSubmitForms }) {
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    AssetsCapitalCalculation,
    calculationResults
  } = useAuth();

  // const usage = {
  //   '@type': '',
  //   maxAmountToBeDeposited: '',
  //   comment: ''
  // };

  const initialState = {
    totalBankAndSavingsBalance: '',
    totalSavingsPlans: '',
    totalPortfolioAssets: '',
    buildingSavingContracts: [],
    lifeOrPensionInsurance: [],
    totalOtherAssets: ''
  };
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.assets
      ? applicantData.households?.['0']?.financialSituation?.assets
      : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household) => ({
            ...household,
            financialSituation: {
              ...household.financialSituation,
              assets: values
            }
          }))
        }));
      }
    }
  });

  const addToFieldArray = (key) => {
    if (key === 'buildingContract') {
      formik.setFieldValue(`buildingSavingContracts[0]`, {
        savedAmount: '',
        contributionMonthly: '',
        usage: {}
      });
    }
    if (key === 'LifeInsurance') {
      formik.setFieldValue(`lifeOrPensionInsurance[0]`, {
        repuchaseValue: '',
        premiumMonthly: '',
        usage: {}
      });
    }
    if (key === 'BANKING_AND_SAVINGS') {
      formik.setFieldValue(`totalBankAndSavingsBalance`, {
        creditBalance: '',
        intIncomeYearly: '',
        usage: {}
      });
    }
  };

  const removeField = (key, index = undefined) => {
    if (index) {
      let rwv = applicantData.households?.['0']?.financialSituation?.assets?.[key];
      rwv.splice(index, 1);
      formik.setFieldValue(`${key}`, rwv.length > 0 ? rwv : null);
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState?.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            assets: {
              ...household?.financialSituation?.assets,
              [key]: rwv.length > 0 ? rwv : null
            }
          }
        }))
      }));
    } else {
      formik.setFieldValue(`${key}`, null);
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState?.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            assets: {
              ...household?.financialSituation?.assets,
              [key]: null
            }
          }
        }))
      }));
    }
  };

  const savingToLocalContaxt = (key, insideKey, index, value) => {
    if (index >= 0) {
      let curr = applicantData.households?.['0']?.financialSituation?.assets?.[key];
      curr[index] = { ...curr?.[index], [insideKey]: value };

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household.financialSituation,
            assets: {
              ...household.financialSituation.assets,
              [key]: curr
            }
          }
        }))
      }));
    } else {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household.financialSituation,
            assets: {
              ...household.financialSituation.assets,
              [key]: {
                ...household.financialSituation.assets[key],
                [insideKey]: value
              }
            }
          }
        }))
      }));
    }
  };

  React.useEffect(() => {
    AssetsCapitalCalculation(formik);
  }, []);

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
      {console.log('FORMIK.VALUES', formik.values)}
      <Stack direction="row" justifyContent="end" alignItems="center" gap={5}>
        <Box display="flex" alignItems="center" gap={5}>
          <Typography as="span">
            <Translations text="PLAN_OBJECT_DATA.ASSETS_TO_BE_USED" /> :
          </Typography>
          <Typography as="span" variant="label1">
            {
              applicantData.households?.[0]?.applicants?.firstApplicant?.personData?.person
                ?.firstName
            }
          </Typography>
        </Box>
        {/* <Box marginLeft="auto">
          <Translations text="PLAN_OBJECT_DATA.ASSIGNED_ASSETS" />: 0 €
        </Box> */}
        <Box marginLeft="auto">
          <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />: {calculationResults.assetUsed} €
        </Box>
      </Stack>
      <Box className="bg_main applicant_form" mt={1}>
        <Stack direction="row" alignItems="center" gap="1rem">
          {!formik.values?.buildingSavingContracts?.length && (
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('buildingContract')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={16} height={16} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text="HOUSEHOLD.ASSETS.BUILDING_SAVINGS_CONTRACT" />
                </Typography>
              </Box>
            </Stack>
          )}
          {!formik.values?.lifeOrPensionInsurance?.length && (
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('LifeInsurance')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={16} height={16} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text="HOUSEHOLD.ASSETS.LIFE_INSURANCE" />
                </Typography>
              </Box>
            </Stack>
          )}
          {!formik.values?.totalBankAndSavingsBalance && (
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: 'pointer' }}
              onClick={() => addToFieldArray('BANKING_AND_SAVINGS')}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={16} height={16} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="label2">
                  <Translations text="HOUSEHOLD.ASSETS.BANKING_AND_SAVINGS" />
                </Typography>
              </Box>
            </Stack>
          )}
        </Stack>

        {formik.values?.lifeOrPensionInsurance?.length > 0 && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            {formik.values?.lifeOrPensionInsurance?.map((insurance, index) => {
              return (
                <Stack
                  key={index}
                  direction="row"
                  alignItems="start"
                  //   justifyContent="space-between"
                  gap={5}>
                  <Box flexBasis={'20%'}>
                    <Typography as="p" variant="label1" fontWeight={600}>
                      <Translations text="HOUSEHOLD.ASSETS.LIFE_INSURANCE" />
                    </Typography>
                  </Box>
                  <Box flexBasis={'10%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.VALUE" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name={`lifeOrPensionInsurance[${index}].repuchaseValue`}
                        value={insurance?.repuchaseValue}
                        onChange={formik.handleChange}
                        onBlur={(e) =>
                          savingToLocalContaxt(
                            'lifeOrPensionInsurance',
                            'repuchaseValue',
                            index,
                            e.target.value
                          )
                        }
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                  <Box flexBasis={'30%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.HOW_SHOULD_THE_ASSETS_USED" />
                    </Typography>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="demo-row-radio-buttons-group-label"
                        name={`lifeOrPensionInsurance[${index}].usage['@type']`}
                        value={insurance?.usage?.['@type']}
                        onChange={(e) => {
                          formik.handleChange(e);
                          formik.setFieldError(
                            `lifeOrPensionInsurance[${index}].usage.maxAmountToBeDeposited`,
                            undefined
                          );
                        }}>
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                        />
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                        />
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.ABTRETEN_ALS_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.ASSIGNED_REPAYMENT" />}
                        />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                  {insurance?.usage?.['@type'] &&
                    insurance?.usage?.['@type'] !== LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                      <Box flexBasis={'15%'}>
                        <Typography as="label" variant="label1" mb={1}>
                          <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                        </Typography>
                        <Box position="relative">
                          <CsTextFieldSM
                            fullWidth
                            type="number"
                            className="w_100 c_input border_0"
                            name={`lifeOrPensionInsurance[${index}].usage.maxAmountToBeDeposited`}
                            value={insurance?.usage?.maxAmountToBeDeposited}
                            onChange={(e) => {
                              formik.handleChange(e);
                            }}
                            onBlur={(e) => {
                              if (e.target.value < insurance?.repuchaseValue) {
                                AssetsCapitalCalculation(formik);
                              }
                              if (e.target.value > insurance?.repuchaseValue) {
                                formik.setFieldError(
                                  `lifeOrPensionInsurance[${index}].usage.maxAmountToBeDeposited`,
                                  undefined
                                );
                                formik.setFieldError(
                                  `lifeOrPensionInsurance[${index}].usage.maxAmountToBeDeposited`,
                                  'Cannot enter more than Amount value'
                                );
                              } else {
                                formik.setFieldError(
                                  `lifeOrPensionInsurance[${index}].usage.maxAmountToBeDeposited`,
                                  ''
                                );
                              }
                            }}
                            error={Boolean(
                              formik.errors.lifeOrPensionInsurance?.[index]?.usage
                                ?.maxAmountToBeDeposited
                            )}
                            helperText={
                              formik.errors.lifeOrPensionInsurance?.[index]?.usage
                                ?.maxAmountToBeDeposited
                            }
                            InputProps={{
                              endAdornment: <InputAdornment position="end">€</InputAdornment>
                            }}
                          />
                        </Box>
                      </Box>
                    )}

                  <Box marginLeft="auto">
                    <IconButton onClick={() => removeField('lifeOrPensionInsurance', index)}>
                      <Icon icon="carbon:trash-can" width={15} height={15} />
                    </IconButton>
                  </Box>
                </Stack>
              );
            })}
          </>
        )}

        {formik.values?.totalBankAndSavingsBalance && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            <Stack
              direction="row"
              alignItems="start"
              //   justifyContent="space-between"
              gap={5}>
              <Box flexBasis={'20%'}>
                <Typography as="p" variant="label1" fontWeight={600}>
                  <Translations text="HOUSEHOLD.ASSETS.BANKING_AND_SAVINGS" />
                </Typography>
              </Box>
              <Box flexBasis={'10%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.VALUE" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="totalBankAndSavingsBalance.creditBalance"
                    value={formik.values?.totalBankAndSavingsBalance?.creditBalance}
                    onChange={formik.handleChange}
                    onBlur={(e) =>
                      savingToLocalContaxt(
                        'totalBankAndSavingsBalance',
                        'creditBalance',
                        undefined,
                        e.target.value
                      )
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Box>
              <Box flexBasis={'30%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name={`totalBankAndSavingsBalance.usage['@type']`}
                    value={formik.values?.totalBankAndSavingsBalance?.usage?.['@type']}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldError(
                        `totalBankAndSavingsBalance.usage.maxAmountToBeDeposited`,
                        undefined
                      );
                    }}>
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                    />
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
              {formik.values?.totalBankAndSavingsBalance?.usage?.['@type'] &&
                formik.values?.totalBankAndSavingsBalance?.usage?.['@type'] !==
                  LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                  <Box flexBasis={'15%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name="totalBankAndSavingsBalance.usage.maxAmountToBeDeposited"
                        value={
                          formik.values?.totalBankAndSavingsBalance?.usage?.maxAmountToBeDeposited
                        }
                        onChange={formik.handleChange}
                        onBlur={(e) => {
                          if (
                            e.target.value <
                            formik.values?.totalBankAndSavingsBalance?.creditBalance
                          ) {
                            AssetsCapitalCalculation(formik);
                          }
                          if (
                            e.target.value >
                            formik.values?.totalBankAndSavingsBalance?.creditBalance
                          ) {
                            formik.setFieldError(
                              `totalBankAndSavingsBalance.usage.maxAmountToBeDeposited`,
                              undefined
                            );
                            formik.setFieldError(
                              `totalBankAndSavingsBalance.usage.maxAmountToBeDeposited`,
                              'Cannot enter more than Amount value'
                            );
                          } else {
                            formik.setFieldError(
                              `totalBankAndSavingsBalance.usage.maxAmountToBeDeposited`,
                              ''
                            );
                          }
                        }}
                        error={Boolean(
                          formik.errors?.totalBankAndSavingsBalance?.usage?.maxAmountToBeDeposited
                        )}
                        helperText={
                          formik.errors?.totalBankAndSavingsBalance?.usage?.maxAmountToBeDeposited
                        }
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                )}
              <Box marginLeft="auto">
                <IconButton onClick={() => removeField('totalBankAndSavingsBalance', undefined)}>
                  <Icon icon="carbon:trash-can" width={15} height={15} />
                </IconButton>
              </Box>
            </Stack>
          </>
        )}

        {formik.values?.totalPortfolioAssets && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            <Stack
              direction="row"
              alignItems="start"
              //   justifyContent="space-between"
              gap={5}>
              <Box flexBasis={'20%'}>
                <Typography as="p" variant="label1" fontWeight={600}>
                  <Translations text="HOUSEHOLD.ASSETS.SECURITY_STOCKS" />
                </Typography>
              </Box>
              <Box flexBasis={'10%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.VALUE" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="totalPortfolioAssets.depositValue"
                    value={formik.values?.totalPortfolioAssets?.depositValue}
                    onChange={formik.handleChange}
                    onBlur={(e) =>
                      savingToLocalContaxt(
                        'totalPortfolioAssets',
                        'depositValue',
                        undefined,
                        e.target.value
                      )
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Box>
              <Box flexBasis={'30%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name={`totalPortfolioAssets.usage['@type']`}
                    value={formik.values?.totalPortfolioAssets?.usage?.['@type']}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldError(
                        `totalPortfolioAssets.usage.maxAmountToBeDeposited`,
                        undefined
                      );
                    }}>
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                    />
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
              {formik.values?.totalPortfolioAssets?.usage?.['@type'] &&
                formik.values?.totalPortfolioAssets?.usage?.['@type'] !==
                  LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                  <Box flexBasis={'15%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name="totalPortfolioAssets.usage.maxAmountToBeDeposited"
                        value={formik.values?.totalPortfolioAssets?.usage?.maxAmountToBeDeposited}
                        onChange={formik.handleChange}
                        onBlur={(e) => {
                          if (e.target.value < formik.values?.totalPortfolioAssets?.depositValue) {
                            AssetsCapitalCalculation(formik);
                          }

                          if (e.target.value > formik.values?.totalPortfolioAssets?.depositValue) {
                            formik.setFieldError(
                              `totalPortfolioAssets.usage.maxAmountToBeDeposited`,
                              undefined
                            );
                            formik.setFieldError(
                              `totalPortfolioAssets.usage.maxAmountToBeDeposited`,
                              'Cannot enter more than Amount value'
                            );
                          } else {
                            formik.setFieldError(
                              `totalPortfolioAssets.usage.maxAmountToBeDeposited`,
                              ''
                            );
                          }
                        }}
                        error={Boolean(
                          formik.errors?.totalPortfolioAssets?.usage?.maxAmountToBeDeposited
                        )}
                        helperText={
                          formik.errors?.totalPortfolioAssets?.usage?.maxAmountToBeDeposited
                        }
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                )}
              <Box marginLeft="auto">
                <IconButton onClick={() => removeField('totalPortfolioAssets', undefined)}>
                  <Icon icon="carbon:trash-can" width={15} height={15} />
                </IconButton>
              </Box>
            </Stack>
          </>
        )}

        {formik.values?.totalOtherAssets && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            <Stack
              direction="row"
              alignItems="start"
              //   justifyContent="space-between"
              gap={5}>
              <Box flexBasis={'20%'}>
                <Typography as="p" variant="label1" fontWeight={600}>
                  <Translations text="HOUSEHOLD.ASSETS.OTHER_ASSETS" />
                </Typography>
              </Box>
              <Box flexBasis={'10%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.VALUE" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="totalOtherAssets.currentValue"
                    value={formik.values?.totalOtherAssets?.currentValue}
                    onChange={formik.handleChange}
                    onBlur={(e) =>
                      savingToLocalContaxt(
                        'totalOtherAssets',
                        'currentValue',
                        undefined,
                        e.target.value
                      )
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Box>
              <Box flexBasis={'30%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name={`totalOtherAssets.usage['@type']`}
                    value={formik.values?.totalOtherAssets?.usage?.['@type']}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldError(
                        `totalOtherAssets.usage.maxAmountToBeDeposited`,
                        undefined
                      );
                    }}>
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                    />
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
              {formik.values?.totalOtherAssets?.usage?.['@type'] &&
                formik.values?.totalOtherAssets?.usage?.['@type'] !==
                  LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                  <Box flexBasis={'15%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name="totalOtherAssets.usage.maxAmountToBeDeposited"
                        value={formik.values?.totalOtherAssets?.usage?.maxAmountToBeDeposited}
                        onChange={formik.handleChange}
                        onBlur={(e) => {
                          if (e.target.value < formik.values?.totalOtherAssets?.currentValue) {
                            AssetsCapitalCalculation(formik);
                          }
                          if (e.target.value > formik.values?.totalOtherAssets?.currentValue) {
                            formik.setFieldError(
                              `totalOtherAssets.usage.maxAmountToBeDeposited`,
                              undefined
                            );
                            formik.setFieldError(
                              `totalOtherAssets.usage.maxAmountToBeDeposited`,
                              'Cannot enter more than Amount value'
                            );
                          } else {
                            formik.setFieldError(
                              `totalOtherAssets.usage.maxAmountToBeDeposited`,
                              ''
                            );
                          }
                        }}
                        error={Boolean(
                          formik.errors?.totalOtherAssets?.usage?.maxAmountToBeDeposited
                        )}
                        helperText={formik.errors?.totalOtherAssets?.usage?.maxAmountToBeDeposited}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                )}
              <Box marginLeft="auto">
                <IconButton onClick={() => removeField('totalOtherAssets', undefined)}>
                  <Icon icon="carbon:trash-can" width={15} height={15} />
                </IconButton>
              </Box>
            </Stack>
          </>
        )}

        {formik.values?.totalSavingsPlans && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            <Stack
              direction="row"
              alignItems="start"
              //   justifyContent="space-between"
              gap={5}>
              <Box flexBasis={'20%'}>
                <Typography as="p" variant="label1" fontWeight={600}>
                  <Translations text="HOUSEHOLD.ASSETS.SAVINGS_PLANS" />
                </Typography>
              </Box>
              <Box flexBasis={'10%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.VALUE" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="totalSavingsPlans.currentValue"
                    value={formik.values?.totalSavingsPlans?.currentValue}
                    onChange={formik.handleChange}
                    onBlur={(e) =>
                      savingToLocalContaxt(
                        'totalSavingsPlans',
                        'currentValue',
                        undefined,
                        e.target.value
                      )
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </Box>
              <Box flexBasis={'30%'}>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name={`totalSavingsPlans.usage['@type']`}
                    value={formik.values?.totalSavingsPlans?.usage?.['@type']}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldError(
                        `totalSavingsPlans.usage.maxAmountToBeDeposited`,
                        undefined
                      );
                    }}>
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                    />
                    <FormControlLabel
                      value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                      control={<Radio />}
                      label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
              {formik.values?.totalSavingsPlans?.usage?.['@type'] &&
                formik.values?.totalSavingsPlans?.usage?.['@type'] !==
                  LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                  <Box flexBasis={'15%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name="totalSavingsPlans.usage.maxAmountToBeDeposited"
                        value={formik.values?.totalSavingsPlans?.usage?.maxAmountToBeDeposited}
                        onChange={formik.handleChange}
                        onBlur={(e) => {
                          if (e.target.value < formik.values?.totalSavingsPlans?.currentValue) {
                            AssetsCapitalCalculation(formik);
                          }
                          if (e.target.value > formik.values?.totalSavingsPlans?.currentValue) {
                            formik.setFieldError(
                              `totalSavingsPlans.usage.maxAmountToBeDeposited`,
                              undefined
                            );
                            formik.setFieldError(
                              `totalSavingsPlans.usage.maxAmountToBeDeposited`,
                              'Cannot enter more than Amount value'
                            );
                          } else {
                            formik.setFieldError(
                              `totalSavingsPlans.usage.maxAmountToBeDeposited`,
                              ''
                            );
                          }
                        }}
                        error={Boolean(
                          formik.errors?.totalSavingsPlans?.usage?.maxAmountToBeDeposited
                        )}
                        helperText={formik.errors?.totalSavingsPlans?.usage?.maxAmountToBeDeposited}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                )}
              <Box marginLeft="auto">
                <IconButton onClick={() => removeField('totalSavingsPlans', undefined)}>
                  <Icon icon="carbon:trash-can" width={15} height={15} />
                </IconButton>
              </Box>
            </Stack>
          </>
        )}

        {formik.values?.buildingSavingContracts?.length > 0 && (
          <>
            <Divider sx={{ borderColor: '#000', margin: '12px 0' }} />

            {formik.values?.buildingSavingContracts?.map((building, index) => {
              return (
                <Stack
                  key={index}
                  direction="row"
                  alignItems="start"
                  //   justifyContent="space-between"
                  gap={5}>
                  <Box flexBasis={'20%'}>
                    {console.log('BUILDING', formik.errors)}
                    <Typography as="p" variant="label1" fontWeight={600}>
                      <Translations text="HOUSEHOLD.ASSETS.BUILDING_SAVINGS_CONTRACT" />
                    </Typography>
                  </Box>
                  <Box flexBasis={'10%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.VALUE" />
                    </Typography>
                    <Box position="relative">
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="w_100 c_input border_0"
                        name={`buildingSavingContracts[${index}].savedAmount`}
                        value={building?.savedAmount}
                        onChange={formik.handleChange}
                        onBlur={(e) =>
                          savingToLocalContaxt(
                            'buildingSavingContracts',
                            'savedAmount',
                            index,
                            e.target.value
                          )
                        }
                        InputProps={{
                          endAdornment: <InputAdornment position="end">€</InputAdornment>
                        }}
                      />
                    </Box>
                  </Box>
                  <Box flexBasis={'30%'}>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="PLAN_OBJECT_DATA.ASSETS_USED" />
                    </Typography>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="demo-row-radio-buttons-group-label"
                        defaultChecked={`${LiquidableAddSecUseEnum.KEINE_VERWENDUNG}`}
                        name={`buildingSavingContracts[${index}].usage['@type']`}
                        value={building?.usage?.['@type']}
                        onChange={(e) => {
                          formik.handleChange(e);
                          formik.setFieldError(
                            `buildingSavingContracts[${index}].usage.maxAmountToBeDeposited`,
                            undefined
                          );
                        }}>
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.KEINE_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.NOT_AT_ALL" />}
                        />
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.AUFLOESUNG_ALS_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.DISSOLVED" />}
                        />
                        <FormControlLabel
                          value={LiquidableAddSecUseEnum.ABTRETEN_ALS_VERWENDUNG}
                          control={<Radio />}
                          label={<Translations text="PLAN_OBJECT_DATA.ASSIGNED_REPAYMENT" />}
                        />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                  {building?.usage?.['@type'] &&
                    building?.usage?.['@type'] !== LiquidableAddSecUseEnum.KEINE_VERWENDUNG && (
                      <Box flexBasis={'15%'}>
                        <Typography as="label" variant="label1" mb={1}>
                          <Translations text="PLAN_OBJECT_DATA.MAX_AMOUNT_USED" />
                        </Typography>
                        <Box position="relative">
                          <CsTextFieldSM
                            fullWidth
                            min={0}
                            max={formik.values.buildingSavingContracts?.[index]?.savedAmount}
                            type="number"
                            className="w_100 c_input border_0"
                            name={`buildingSavingContracts[${index}].usage.maxAmountToBeDeposited`}
                            value={building?.usage?.maxAmountToBeDeposited}
                            onChange={formik.handleChange}
                            onBlur={(e) => {
                              if (e.target.value < building?.savedAmount) {
                                AssetsCapitalCalculation(formik);
                              }
                              if (e.target.value > building?.savedAmount) {
                                formik.setFieldError(
                                  `buildingSavingContracts[${index}].usage.maxAmountToBeDeposited`,
                                  undefined
                                );
                                formik.setFieldError(
                                  `buildingSavingContracts[${index}].usage.maxAmountToBeDeposited`,
                                  'Cannot enter more than Amount value'
                                );
                              } else {
                                formik.setFieldError(
                                  `buildingSavingContracts[${index}].usage.maxAmountToBeDeposited`,
                                  ''
                                );
                              }
                            }}
                            error={Boolean(
                              formik.errors.buildingSavingContracts?.[index]?.usage
                                ?.maxAmountToBeDeposited
                            )}
                            helperText={
                              formik.errors.buildingSavingContracts?.[index]?.usage
                                ?.maxAmountToBeDeposited
                            }
                            InputProps={{
                              endAdornment: <InputAdornment position="end">€</InputAdornment>
                            }}
                          />
                        </Box>
                      </Box>
                    )}
                  <Box marginLeft="auto">
                    <IconButton onClick={() => removeField('buildingSavingContracts', index)}>
                      <Icon icon="carbon:trash-can" width={15} height={15} />
                    </IconButton>
                  </Box>
                </Stack>
              );
            })}
          </>
        )}
      </Box>
    </form>
  );
}

export default AssetsUsedHousehold;
