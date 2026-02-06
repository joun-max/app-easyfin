import { Grid, Stack, Box, Typography, Drawer, IconButton, Button } from '@mui/material';
import React, { useState, useCallback } from 'react';
import { Icon } from '@iconify/react';
import SavingBalanceForm from '@/views/components/forms/financialGroups/assets/SavingBalanceForm';
import SavingsPlans from '@/views/components/forms/financialGroups/assets/SavingsPlans';
import StocksForm from '@/views/components/forms/financialGroups/assets/StocksForm';
import BuildingSavingsContractForm from '@/views/components/forms/financialGroups/assets/BuildingSavingsContractForm';
import LifeInsurance from '@/views/components/forms/financialGroups/assets/LifeInsurance';
import OtherAssets from '@/views/components/forms/financialGroups/assets/OtherAssets';
import SecondaryEmployment from '@/views/components/forms/financialGroups/income/SecondaryEmployment';
import PermanentPension from '@/views/components/forms/financialGroups/income/PermanentPension';
import VariableIncome from '@/views/components/forms/financialGroups/income/VariableIncome';
import OtherIncome from '@/views/components/forms/financialGroups/income/OtherIncome';
import SpouceSupport from '@/views/components/forms/financialGroups/income/SpouceSupport';
import RentExpences from '@/views/components/forms/financialGroups/expence/RentExpences';
import MaintenanceObligations from '@/views/components/forms/financialGroups/expence/MaintenanceObligations';
import PrivateHealthIncurance from '@/views/components/forms/financialGroups/expence/PrivateHealthIncurance';
import OtherExpences from '@/views/components/forms/financialGroups/expence/OtherExpences';
import OtherInsuranceExpences from '@/views/components/forms/financialGroups/expence/OtherInsuranceExpences';
import InstallmentLoan from '@/views/components/forms/financialGroups/liablilities/InstallmentLoan';
import PrivateLoan from '@/views/components/forms/financialGroups/liablilities/PrivateLoan';
import OtherLiabilities from '@/views/components/forms/financialGroups/liablilities/OtherLiabilities';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { FormatNumber } from '@/utils/Formator';
import configs from '@/configs/config';
import {
  compareArrayOfObjects,
  compareArrays,
  compareArraysOfObject2,
  compareObjects,
  compareObjectsWithoutID,
  formatDate,
  mergeAndShowDifferences
} from '@/utils/hepler';
import { useRouter } from 'next/router';

function FinancialGroups() {
  const [sideBar, setSideBar] = useState(false);
  const [activeComponent, setActiveComponent] = useState(null);
  const [editIndex, setEditIndex] = useState(null);
  const { applicantData, setApplicantData, importData } = useAuth();
  const route = useRouter();
  let { caseid } = route.query;
  const closeSideBar = () => {
    setSideBar(false);
    // setActiveComponent(null)
  };
  const actions = [
    {
      name: <Translations text="HOUSEHOLD.ASSETS.BANKING_AND_SAVINGS" />,
      key: 'bankSavingBalance',
      group: 'assets',
      component: (
        <SavingBalanceForm closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.assets
              ?.totalBankAndSavingsBalance,
            importData?.households?.['0']?.financialSituation?.assets?.totalBankAndSavingsBalance
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.ASSETS.SECURITY_STOCKS" />,
      component: (
        <StocksForm closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'securitiesStocks',
      group: 'assets',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets,
            importData?.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.ASSETS.BUILDING_SAVINGS_CONTRACT" />,
      component: (
        <BuildingSavingsContractForm
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
        />
      ),
      key: 'buildingSavingContract',
      group: 'assets',
      isDiffrence: caseid
        ? compareArrayOfObjects(
            applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts,
            importData?.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.ASSETS.LIFE_INSURANCE" />,
      component: (
        <LifeInsurance
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
          isDiffrence={
            caseid
              ? compareArrayOfObjects(
                  applicantData.households?.['0']?.financialSituation?.assets
                    ?.lifeOrPensionInsurance,
                  importData?.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance
                )
              : false
          }
        />
      ),
      key: 'lifeInsurance',
      group: 'assets',
      isDiffrence: caseid
        ? compareArraysOfObject2(
            applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance,
            importData?.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.ASSETS.SAVINGS_PLANS" />,
      component: (
        <SavingsPlans closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'savingsPlans',
      group: 'assets',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.assets?.totalSavingsPlans,
            importData?.households?.['0']?.financialSituation?.assets?.totalSavingsPlans
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.ASSETS.OTHER_ASSETS" />,
      component: (
        <OtherAssets closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'otherAssets',
      group: 'assets',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.assets
              ?.incomeFromSidelineActivities,
            importData?.households?.['0']?.financialSituation?.assets?.incomeFromSidelineActivities
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.INCOME.INCOME_FROM_SECONDARY_EMPLOYMENT" />,
      component: (
        <SecondaryEmployment
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
        />
      ),
      key: 'secondaryEmplyment',
      group: 'income',
      isDiffrence: caseid
        ? compareArraysOfObject2(
            applicantData.households?.['0']?.financialSituation?.incomes
              ?.incomeFromSidelineActivities,
            importData?.households?.['0']?.financialSituation?.incomes?.incomeFromSidelineActivities
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.INCOME.PERMANENT_PENSION" />,
      component: (
        <PermanentPension closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'permanentPension',
      group: 'income',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.incomes
              ?.totalUnlimitedSupplementaryPensionsMonthly,
            importData?.households?.['0']?.financialSituation?.incomes
              ?.totalUnlimitedSupplementaryPensionsMonthly
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.INCOME.SPOUSAL_SUPPORT" />,
      component: (
        <SpouceSupport closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'spousalSupport',
      group: 'income',
      isDiffrence: caseid
        ? applicantData?.households?.['0']?.financialSituation?.incomes?.totalSpousalSupport !==
          importData?.households?.['0']?.financialSituation?.incomes?.totalSpousalSupport
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.INCOME.VAIABLE_INCOME" />,
      component: (
        <VariableIncome closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'variableIncome',
      group: 'income',
      isDiffrence: caseid
        ? applicantData?.households?.['0']?.financialSituation?.incomes
            ?.totalVariableIncomeMonthly !==
          importData?.households?.['0']?.financialSituation?.incomes?.totalVariableIncomeMonthly
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.INCOME.OTHER_REVENUE" />,
      component: (
        <OtherIncome closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'otherRevenue',
      group: 'income',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.incomes?.totalOtherIncomeMonthly,
            importData?.households?.['0']?.financialSituation?.incomes?.totalOtherIncomeMonthly
          )
        : false
    },

    {
      name: <Translations text="HOUSEHOLD.EXPENSE.RENT_EXPENSE" />,
      component: (
        <RentExpences closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'rentExpenses',
      group: 'expence',
      isDiffrence: caseid
        ? compareObjects(
            applicantData?.households?.['0']?.financialSituation?.expenses?.totalRentalExpenses,
            importData?.households?.['0']?.financialSituation?.expenses?.totalRentalExpenses
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.EXPENSE.MAINTENANCE_OBLIGATION" />,
      component: (
        <MaintenanceObligations
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
        />
      ),
      key: 'maintenanceObligations',
      group: 'expence',
      isDiffrence: caseid
        ? compareArrays(
            applicantData?.households?.['0']?.financialSituation?.expenses
              ?.maintenanceObligationsMonthly,
            importData?.households?.['0']?.financialSituation?.expenses
              ?.maintenanceObligationsMonthly
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.EXPENSE.PRIVATE_HEALTH_INSURANCE" />,
      component: (
        <PrivateHealthIncurance
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
        />
      ),
      key: 'privateHealthInsurance',
      group: 'expence',
      isDiffrence: caseid
        ? applicantData?.households?.['0']?.financialSituation?.expenses
            ?.totalPrivateHealthInsurancesMonthly !==
          importData?.households?.['0']?.financialSituation?.expenses
            ?.totalPrivateHealthInsurancesMonthly
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.EXPENSE.OTHER_EXPENSES" />,
      component: (
        <OtherExpences closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'otherExpenses',
      group: 'expence',
      isDiffrence: caseid
        ? compareArrays(
            applicantData?.households?.['0']?.financialSituation?.expenses
              ?.totalOtherExpensesMonthly,
            importData?.households?.['0']?.financialSituation?.expenses?.totalOtherExpensesMonthly
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.EXPENSE.OTHER_INSURANCE_EXPENSE" />,
      component: (
        <OtherInsuranceExpences
          closeSideBar={closeSideBar}
          index={editIndex}
          importData={importData}
        />
      ),
      key: 'otherInsuranceExpenses',
      group: 'expence',
      isDiffrence: caseid
        ? compareArrays(
            applicantData?.households?.['0']?.financialSituation?.expenses
              ?.totalOtherInsuranceExpensesMonthly,
            importData?.households?.['0']?.financialSituation?.expenses
              ?.totalOtherInsuranceExpensesMonthly
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.LIABILITIES.INSTALLMENT_LOAN_LEASING" />,
      component: (
        <InstallmentLoan closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'installmentLoad',
      group: 'liability',
      isDiffrence: caseid
        ? compareArraysOfObject2(
            applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans,
            importData?.households?.['0']?.financialSituation?.liabilities?.installmentLoans
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.LIABILITIES.PRIVATE_LOAN" />,
      component: (
        <PrivateLoan closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'privateLoan',
      group: 'liability',
      isDiffrence: caseid
        ? compareArraysOfObject2(
            applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan,
            importData?.households?.['0']?.financialSituation?.liabilities?.personalLoan,
            true
          )
        : false
    },
    {
      name: <Translations text="HOUSEHOLD.LIABILITIES.OTHER_LIABILITIES" />,
      component: (
        <OtherLiabilities closeSideBar={closeSideBar} index={editIndex} importData={importData} />
      ),
      key: 'otherLiablities',
      group: 'liability',
      isDiffrence: caseid
        ? compareObjectsWithoutID(
            applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities,
            importData?.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
          )
        : false
    }
  ];
  const showComponent = (item, index) => {
    if (index) {
      setEditIndex(index);
    }
    setSideBar((prevState) => !prevState);
    setActiveComponent(item);
  };

  const getComponent = useCallback(
    (component, index = undefined) => {
      switch (component.key) {
        case 'bankSavingBalance':
          return (
            <SavingBalanceForm closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'securitiesStocks':
          return <StocksForm closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'buildingSavingContract':
          return (
            <BuildingSavingsContractForm
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
            />
          );
        case 'lifeInsurance':
          return (
            <LifeInsurance
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
              isDiffrence={compareArrayOfObjects(
                applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance,
                importData?.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance,
                true
              )}
            />
          );
        case 'savingsPlans':
          return <SavingsPlans closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'otherAssets':
          return <OtherAssets closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'secondaryEmplyment':
          return (
            <SecondaryEmployment
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
            />
          );
        case 'permanentPension':
          return (
            <PermanentPension closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'spousalSupport':
          return (
            <SpouceSupport closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'variableIncome':
          return (
            <VariableIncome closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'otherRevenue':
          return <OtherIncome closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'rentExpenses':
          return <RentExpences closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'maintenanceObligations':
          return (
            <MaintenanceObligations
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
            />
          );
        case 'privateHealthInsurance':
          return (
            <PrivateHealthIncurance
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
            />
          );
        case 'otherExpenses':
          return (
            <OtherExpences closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'otherInsuranceExpenses':
          return (
            <OtherInsuranceExpences
              closeSideBar={closeSideBar}
              index={index}
              importData={importData}
            />
          );
        case 'installmentLoad':
          return (
            <InstallmentLoan closeSideBar={closeSideBar} index={index} importData={importData} />
          );
        case 'privateLoan':
          return <PrivateLoan closeSideBar={closeSideBar} index={index} importData={importData} />;
        case 'otherLiablities':
          return (
            <OtherLiabilities closeSideBar={closeSideBar} index={index} importData={importData} />
          );

        default:
          break;
      }
      return activeComponent.component;
    },
    [editIndex, applicantData]
  );

  const removeFinanceData = (group, key, index = undefined) => {
    if (index !== undefined) {
      let rwv = applicantData.households?.['0'].financialSituation?.[group][key].filter(
        (item, i) => i !== index
      );

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household.financialSituation,
            [group]: {
              ...household.financialSituation[group],
              [key]: rwv.length > 0 ? rwv : null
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
            [group]: {
              ...household.financialSituation[group],
              [key]: null
            }
          }
        }))
      }));
    }
  };

  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="start"
        gap={5}
        className="bg_main"
        flexWrap="wrap">
        <>
          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'assets')
              .map((item) => {
                return (
                  <Stack
                    className={`${item.isDiffrence ? 'diffrence' : ''}`}
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item?.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item?.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'income')
              .map((item) => {
                return (
                  <Stack
                    className={`${item.isDiffrence ? 'diffrence' : ''}`}
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item?.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item?.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'expence')
              .map((item) => {
                return (
                  <Stack
                    className={`${item.isDiffrence ? 'diffrence' : ''}`}
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item?.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item?.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'liability')
              .map((item) => {
                return (
                  <Stack
                    className={`${item.isDiffrence ? 'diffrence' : ''}`}
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item?.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item?.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>
        </>
      </Stack>

      {/* Data visiblity after save area */}

      <Box>
        <Grid container spacing={2}>
          {applicantData.households?.['0']?.financialSituation?.assets
            ?.totalBankAndSavingsBalance && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.ASSETS.BANKING_AND_SAVINGS" />
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CREDIT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalBankAndSavingsBalance?.creditBalance
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.INTEREST_INCOME" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalBankAndSavingsBalance?.intIncomeYearly
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>
                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="assets"
                      keyId="totalBankAndSavingsBalance"
                      Akey="bankSavingBalance"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.totalPortfolioAssets && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.ASSETS.SECURITY_STOCKS" />
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.MARKET_VALUE" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalPortfolioAssets?.depositValue
                      )}
                      {configs.currency}
                    </Typography>
                  </Box>
                  {/* <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Dividends
                    </Typography>
                    <Typography as="p" variant="label2">
                      {applicantData?.finance?.securitiesStocks.dividends}
                    </Typography>
                  </Box> */}
                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="assets"
                      keyId="totalPortfolioAssets"
                      Akey="securitiesStocks"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts && (
            <>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.assets?.buildingSavingContracts.map((item, index) => {
                return (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box className="finance_grid_bg">
                      <Typography as="p" mb={2}>
                        <Translations text="HOUSEHOLD.ASSETS.BUILDING_SAVINGS_CONTRACT" />
                      </Typography>

                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT_SAVED" />
                          </Typography>
                          <Typography as="p" variant="label2">
                            {FormatNumber(item?.savedAmount)} {configs.currency}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.SAVINGS_CONTRIBUTION" />
                          </Typography>
                          <Typography as="p" variant="label2">
                            {FormatNumber(item?.contributionMonthly)} {configs.currency}
                          </Typography>
                        </Box>

                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            group="assets"
                            keyId="buildingSavingContracts"
                            Akey="buildingSavingContract"
                            index={index}
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                            details={true}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance && (
            <>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.assets?.lifeOrPensionInsurance?.map((insurance, index) => {
                return (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box className="finance_grid_bg">
                      <Typography as="p" mb={2}>
                        <Translations text="HOUSEHOLD.ASSETS.LIFE_INSURANCE" />
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.REDEMPTION_VALUE" />
                          </Typography>
                          <Typography as="p" variant="label2" mb={1}>
                            {FormatNumber(insurance.repuchaseValue)}
                            {configs.currency}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.BONUS" />
                          </Typography>
                          <Typography as="p" variant="label2" mb={1}>
                            {FormatNumber(insurance.premiumMonthly)} {configs.currency}
                          </Typography>
                        </Box>
                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            group="assets"
                            keyId="lifeOrPensionInsurance"
                            Akey="lifeInsurance"
                            index={index}
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                            details={true}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.ASSETS.SAVINGS_PLANS" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_VALUE" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalSavingsPlans?.currentValue
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CONTRIBUTION" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalSavingsPlans?.amountMonthly
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>
                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="assets"
                      keyId="totalSavingsPlans"
                      Akey="savingsPlans"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.totalOtherAssets && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.ASSETS.OTHER_ASSETS" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_VALUE" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalOtherAssets.currentValue
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="assets"
                      keyId="totalOtherAssets"
                      Akey="otherAssets"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes
            ?.incomeFromSidelineActivities && (
            <>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.incomes?.incomeFromSidelineActivities.map((item, index) => {
                return (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box className="finance_grid_bg">
                      <Typography as="p" mb={2}>
                        <Translations text="HOUSEHOLD.INCOME.INCOME_FROM_SECONDARY_EMPLOYMENT" />
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                          </Typography>
                          <Typography as="p" variant="label2">
                            {FormatNumber(item?.amountMonthly)} {configs.currency}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.START_OF_SECONDARY_ACTIVITY" />
                          </Typography>
                          <Typography as="p" variant="label2">
                            {formatDate(item?.startOfActivity)}
                          </Typography>
                        </Box>
                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            group="incomes"
                            keyId="incomeFromSidelineActivities"
                            Akey="secondaryEmplyment"
                            index={index}
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes
            ?.totalUnlimitedSupplementaryPensionsMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.INCOME.PERMANENT_PENSION" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalUnlimitedSupplementaryPensionsMonthly?.amount
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="incomes"
                      keyId="totalUnlimitedSupplementaryPensionsMonthly"
                      Akey="permanentPension"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes?.totalSpousalSupport && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.INCOME.SPOUSAL_SUPPORT" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalSpousalSupport
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="incomes"
                      keyId="totalSpousalSupport"
                      Akey="spousalSupport"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes
            ?.totalVariableIncomeMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.INCOME.VAIABLE_INCOME" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalVariableIncomeMonthly
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="incomes"
                      keyId="totalVariableIncomeMonthly"
                      Akey="variableIncome"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes
            ?.totalOtherIncomeMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.INCOME.OTHER_REVENUE" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalOtherIncomeMonthly?.amount
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="incomes"
                      keyId="totalOtherIncomeMonthly"
                      Akey="otherRevenue"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses?.totalRentalExpenses && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.EXPENSE.RENT_EXPENSE" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalRentalExpenses?.amountMonthly
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.ELIMINATED_WITH_FINANCING" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {applicantData.households?.['0']?.financialSituation?.expenses
                        ?.totalRentalExpenses?.withFinancing
                        ? 'Yes'
                        : 'No'}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="expenses"
                      keyId="totalRentalExpenses"
                      Akey="rentExpenses"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses
            ?.maintenanceObligationsMonthly && (
            <>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.expenses?.maintenanceObligationsMonthly.map((item, index) => {
                return (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box className="finance_grid_bg">
                      <Typography as="p" mb={2}>
                        <Translations text="HOUSEHOLD.EXPENSE.MAINTENANCE_OBLIGATION" />
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box>
                          <Typography as="p" variant="label1" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                          </Typography>
                          <Typography as="p" variant="label2">
                            {FormatNumber(item)} {configs.currency}
                          </Typography>
                        </Box>

                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            group="expenses"
                            keyId="maintenanceObligationsMonthly"
                            Akey="maintenanceObligations"
                            index={index}
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses
            ?.totalPrivateHealthInsurancesMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.EXPENSE.PRIVATE_HEALTH_INSURANCE" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalPrivateHealthInsurancesMonthly
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="expenses"
                      keyId="totalPrivateHealthInsurancesMonthly"
                      Akey="privateHealthInsurance"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses
            ?.totalOtherExpensesMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.EXPENSE.OTHER_EXPENSES" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalOtherExpensesMonthly?.amount
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="expenses"
                      keyId="totalOtherExpensesMonthly"
                      Akey="otherExpenses"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses
            ?.totalOtherInsuranceExpensesMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.EXPENSE.OTHER_INSURANCE_EXPENSE" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                    </Typography>
                    <Typography as="p" variant="label2">
                      {FormatNumber(
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalOtherInsuranceExpensesMonthly?.amount
                      )}{' '}
                      {configs.currency}
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="expenses"
                      keyId="totalOtherInsuranceExpensesMonthly"
                      Akey="otherInsuranceExpenses"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans && (
            <>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.liabilities?.installmentLoans.map((item, index) => {
                return (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box className="finance_grid_bg">
                      <Typography as="p" mb={2}>
                        <Translations text="HOUSEHOLD.LIABILITIES.INSTALLMENT_LOAN_LEASING" />
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box flex={1}>
                          <Grid container spacing={1}>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {FormatNumber(item?.rateMonthly)} {configs.currency}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {item?.creditor}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {FormatNumber(item?.residualDebt)} {configs.currency}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                <Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {formatDate(item?.endOfTerm)}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>

                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            group="liabilities"
                            keyId="installmentLoans"
                            Akey="installmentLoad"
                            index={index}
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </>
          )}
          {applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan && (
            <>
              {applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan.map(
                (item, index) => {
                  return (
                    <Grid item xs={12} sm={6} key={index}>
                      <Box className="finance_grid_bg">
                        <Typography as="p" mb={2}>
                          <Translations text="HOUSEHOLD.LIABILITIES.PRIVATE_LOAN" />
                        </Typography>
                        <Stack direction="row" justifyContent="space-between" alignItems="start">
                          <Box flex={1}>
                            <Grid container spacing={1}>
                              <Grid item xs={12} sm={6}>
                                <Typography as="p" variant="label1" mb={1}>
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                                </Typography>
                                <Typography as="p" variant="label2" mb={1}>
                                  {FormatNumber(item?.rateMonthly)} {configs.currency}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography as="p" variant="label1" mb={1}>
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                                </Typography>
                                <Typography as="p" variant="label2" mb={1}>
                                  {item?.creditor}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography as="p" variant="label1" mb={1}>
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                                </Typography>
                                <Typography as="p" variant="label2" mb={1}>
                                  {FormatNumber(item?.residualDebt)} {configs.currency}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography as="p" variant="label1" mb={1}>
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />
                                </Typography>
                                <Typography as="p" variant="label2" mb={1}>
                                  {formatDate(item?.endOfTerm)}
                                </Typography>
                              </Grid>
                            </Grid>
                          </Box>

                          <Box alignSelf="center">
                            <ActionBUtton
                              actions={actions}
                              group="liabilities"
                              keyId="personalLoan"
                              Akey="privateLoan"
                              index={index}
                              showComponent={showComponent}
                              removeFinanceData={removeFinanceData}
                            />
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                  );
                }
              )}
            </>
          )}

          {applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  <Translations text="HOUSEHOLD.LIABILITIES.OTHER_LIABILITIES" />
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box flex={1}>
                    <Grid container spacing={1}>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {FormatNumber(
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiabilities?.rateMonthly
                          )}{' '}
                          {configs.currency}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiabilities?.creditor
                          }
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {FormatNumber(
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiabilities?.residualDebt
                          )}{' '}
                          {configs.currency}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.END_OF_TERM" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {formatDate(
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiabilities?.endOfTerm
                          )}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      group="liabilities"
                      keyId="otherLiablities"
                      Akey="otherLiablities"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
      <Drawer
        open={sideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 380 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        <Stack direction={'row'} justifyContent="space-between" alignItems="center" mb={5}>
          <Box>
            <Typography as="h6" variant="h6" fontWeight={600}>
              {activeComponent ? activeComponent.name : 'jasghfjasgd'}
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={closeSideBar} size="small">
              <Icon icon="carbon:close" width="24" />
            </IconButton>
          </Box>
        </Stack>

        {/* Components */}
        <Box className="saving_assets">
          {activeComponent && getComponent(activeComponent, editIndex)}
        </Box>
      </Drawer>
    </>
  );
}

export default FinancialGroups;

function ActionBUtton({
  keyId,
  Akey,
  showComponent,
  removeFinanceData,
  group,
  actions,
  index = undefined,
  details = undefined
}) {
  return (
    <>
      {details && (
        <Button
          variant="text"
          onClick={() => showComponent(actions.find((item) => item?.key === Akey, index))}>
          Details
        </Button>
      )}
      <IconButton onClick={() => showComponent(actions.find((item) => item?.key === Akey, index))}>
        <Icon icon="carbon:edit" />
      </IconButton>
      <IconButton onClick={() => removeFinanceData(group, keyId, index)}>
        <Icon icon="carbon:trash-can" />
      </IconButton>
    </>
  );
}
