import { Grid, Stack, Box, Typography, Drawer, IconButton } from '@mui/material';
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

function FinancialGroups() {
  const [sideBar, setSideBar] = useState(false);
  const [activeComponent, setActiveComponent] = useState(null);
  const [editIndex, setEditIndex] = useState(null);
  const { applicantData, setApplicantData } = useAuth();
  const closeSideBar = () => {
    setSideBar(false);
    // setActiveComponent(null)
  };
  const actions = [
    {
      name: 'Bank and saving balance',
      key: 'bankSavingBalance',
      group: 'assets',
      component: <SavingBalanceForm closeSideBar={closeSideBar} index={editIndex} />
    },
    {
      name: 'Securities/stocks',
      component: <StocksForm closeSideBar={closeSideBar} index={editIndex} />,
      key: 'securitiesStocks',
      group: 'assets'
    },
    {
      name: 'Building savings contract',
      component: <BuildingSavingsContractForm closeSideBar={closeSideBar} index={editIndex} />,
      key: 'buildingSavingContract',
      group: 'assets'
    },
    {
      name: 'Life/pension insurance',
      component: <LifeInsurance closeSideBar={closeSideBar} index={editIndex} />,
      key: 'lifeInsurance',
      group: 'assets'
    },
    {
      name: 'Savings plans',
      component: <SavingsPlans closeSideBar={closeSideBar} index={editIndex} />,
      key: 'savingsPlans',
      group: 'assets'
    },
    {
      name: 'Other assets',
      component: <OtherAssets closeSideBar={closeSideBar} index={editIndex} />,
      key: 'otherAssets',
      group: 'assets'
    },
    {
      name: 'Income from secondary employment',
      component: <SecondaryEmployment closeSideBar={closeSideBar} index={editIndex} />,
      key: 'secondaryEmplyment',
      group: 'income'
    },
    {
      name: 'Permanent supplementary pension',
      component: <PermanentPension closeSideBar={closeSideBar} index={editIndex} />,
      key: 'permanentPension',
      group: 'income'
    },
    {
      name: 'Spousal support',
      component: <SpouceSupport closeSideBar={closeSideBar} index={editIndex} />,
      key: 'spousalSupport',
      group: 'income'
    },
    {
      name: 'Variable income',
      component: <VariableIncome closeSideBar={closeSideBar} index={editIndex} />,
      key: 'variableIncome',
      group: 'income'
    },
    {
      name: 'Other revenue',
      component: <OtherIncome closeSideBar={closeSideBar} index={editIndex} />,
      key: 'otherRevenue',
      group: 'income'
    },

    {
      name: 'Rent Expenses',
      component: <RentExpences closeSideBar={closeSideBar} index={editIndex} />,
      key: 'rentExpenses',
      group: 'expence'
    },
    {
      name: 'Maintenance obligations',
      component: <MaintenanceObligations closeSideBar={closeSideBar} index={editIndex} />,
      key: 'maintenanceObligations',
      group: 'expence'
    },
    {
      name: 'Private health insurance',
      component: <PrivateHealthIncurance closeSideBar={closeSideBar} index={editIndex} />,
      key: 'privateHealthInsurance',
      group: 'expence'
    },
    {
      name: 'Other expenses',
      component: <OtherExpences closeSideBar={closeSideBar} index={editIndex} />,
      key: 'otherExpenses',
      group: 'expence'
    },
    {
      name: 'Other insurance expenses',
      component: <OtherInsuranceExpences closeSideBar={closeSideBar} index={editIndex} />,
      key: 'otherInsuranceExpenses',
      group: 'expence'
    },
    {
      name: 'Insatallment loan/leasing',
      component: <InstallmentLoan closeSideBar={closeSideBar} index={editIndex} />,
      key: 'installmentLoad',
      group: 'liability'
    },
    {
      name: 'Private loan',
      component: <PrivateLoan closeSideBar={closeSideBar} index={editIndex} />,
      key: 'privateLoan',
      group: 'liability'
    },
    {
      name: 'Other liabilities',
      component: <OtherLiabilities closeSideBar={closeSideBar} index={editIndex} />,
      key: 'otherLiablities',
      group: 'liability'
    }
  ];
  const showComponent = (item, index) => {
    console.log('INDEX', 1, index);
    if (index) {
      console.log('INDEX', 987, editIndex);
      setEditIndex(index);
    }
    setSideBar((prevState) => !prevState);
    setActiveComponent(item);
  };

  const getComponent = useCallback(
    (component, index = undefined) => {
      console.log('INDEX', 2, index, editIndex);
      switch (component.key) {
        case 'bankSavingBalance':
          return <SavingBalanceForm closeSideBar={closeSideBar} index={index} />;
        case 'securitiesStocks':
          return <StocksForm closeSideBar={closeSideBar} index={index} />;
        case 'buildingSavingContract':
          return <BuildingSavingsContractForm closeSideBar={closeSideBar} index={index} />;
        case 'lifeInsurance':
          return <LifeInsurance closeSideBar={closeSideBar} index={index} />;
        case 'savingsPlans':
          return <SavingsPlans closeSideBar={closeSideBar} index={index} />;
        case 'otherAssets':
          return <OtherAssets closeSideBar={closeSideBar} index={index} />;
        case 'secondaryEmplyment':
          return <SecondaryEmployment closeSideBar={closeSideBar} index={index} />;
        case 'permanentPension':
          return <PermanentPension closeSideBar={closeSideBar} index={index} />;
        case 'spousalSupport':
          return <SpouceSupport closeSideBar={closeSideBar} index={index} />;
        case 'variableIncome':
          return <VariableIncome closeSideBar={closeSideBar} index={index} />;
        case 'otherRevenue':
          return <OtherIncome closeSideBar={closeSideBar} index={index} />;
        case 'rentExpenses':
          return <RentExpences closeSideBar={closeSideBar} index={index} />;
        case 'maintenanceObligations':
          return <MaintenanceObligations closeSideBar={closeSideBar} index={index} />;
        case 'privateHealthInsurance':
          return <PrivateHealthIncurance closeSideBar={closeSideBar} index={index} />;
        case 'otherExpenses':
          return <OtherExpences closeSideBar={closeSideBar} index={index} />;
        case 'otherInsuranceExpenses':
          return <OtherInsuranceExpences closeSideBar={closeSideBar} index={index} />;
        case 'installmentLoad':
          return <InstallmentLoan closeSideBar={closeSideBar} index={index} />;
        case 'privateLoan':
          return <PrivateLoan closeSideBar={closeSideBar} index={index} />;
        case 'otherLiablities':
          return <OtherLiabilities closeSideBar={closeSideBar} index={index} />;

        default:
          break;
      }
      return activeComponent.component;
    },
    [editIndex]
  );

  const removeFinanceData = (key, index = undefined) => {
    if (index) {
      let rwv = applicantData.finance[key].filter((item, i) => i !== index);

      setApplicantData((prev) => ({
        ...prev,
        finance: { ...prev.finance, [key]: rwv }
      }));
    } else {
      let refApplicant = applicantData;
      delete refApplicant.finance[key];

      setApplicantData((prev) => ({ ...refApplicant }));
    }
  };

  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="start"
        gap={5}
        className="bg_main">
        <>
          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'assets')
              .map((item, index) => {
                return (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'income')
              .map((item, index) => {
                return (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'expence')
              .map((item, index) => {
                return (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item.name}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
          </Box>

          <Box mb={1} flexBasis={'33%'}>
            {actions
              .filter((act) => act.group === 'liability')
              .map((item, index) => {
                return (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={2}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => showComponent(item)}
                    key={item.key}
                    mb={1}>
                    <Box>
                      <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
                    </Box>
                    <Box>
                      <Typography as="p" color="primary.main" variant="body1">
                        {item.name}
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
        {console.log(applicantData)}
        <Grid container spacing={2}>
          {applicantData.households?.['0']?.financialSituation?.assets
            ?.totalBankAndSavingsBalance && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  Bank and saving balance
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Credit
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalBankAndSavingsBalance?.creditBalance
                      }
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Interest income
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalBankAndSavingsBalance?.intIncomeYearly
                      }
                    </Typography>
                  </Box>
                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="bankSavingBalance"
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
                  Securities/stocks
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Market value
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalPortfolioAssets?.depositValue
                      }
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
                      keyId="securitiesStocks"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
             && (
            <Grid item xs={12} sm={6}>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.assets?.buildingSavingContracts.map((item, index) => {
                return (
                  <Box className="finance_grid_bg" key={index}>
                    <Typography as="p" mb={2}>
                      Building saving contract
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="start">
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Amount Saved
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item.savedAmount}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Savings contribution
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item.contributionMonthly}
                        </Typography>
                      </Box>
                      <Box alignSelf="center">
                        <ActionBUtton
                          actions={actions}
                          keyId="buildingSavingContract"
                          showComponent={showComponent}
                          removeFinanceData={removeFinanceData}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance
            && (
            <Grid item xs={12} sm={6}>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.assets?.lifeOrPensionInsurance?.map((insurance, index) => {
                return (
                  <Box className="finance_grid_bg" key={index}>
                    <Typography as="p" mb={2}>
                      Life/pension insurance
                    </Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="start">
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Redemption value
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {insurance.repuchaseValue}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Bonus
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {insurance.premiumMonthly}
                        </Typography>
                      </Box>
                      <Box alignSelf="center">
                        <ActionBUtton
                          actions={actions}
                          keyId="lifeInsurance"
                          index={index}
                          showComponent={showComponent}
                          removeFinanceData={removeFinanceData}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.totalSavingsPlans && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  Savings plans
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Current value
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalSavingsPlans?.currentValue
                      }
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Contribution
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalSavingsPlans?.amountMonthly
                      }
                    </Typography>
                  </Box>
                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="savingsPlans"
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
                  Other assets
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Current value
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.assets
                          ?.totalOtherAssets.currentValue
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="buildingSavingContract"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.assets?.incomeFromSidelineActivities
             && (
            <Grid item xs={12} sm={6}>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.incomes?.incomeFromSidelineActivities.map((item, index) => {
                return (
                  <Box className="finance_grid_bg" key={index}>
                    <Typography as="p" mb={2}>
                      Income from secondary employment
                    </Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="start">
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Amount
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item.amountMonthly}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Start of secondary activity
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item.startOfActivity}
                        </Typography>
                      </Box>
                      <Box alignSelf="center">
                        <ActionBUtton
                          actions={actions}
                          keyId="secondaryEmplyment"
                          showComponent={showComponent}
                          removeFinanceData={removeFinanceData}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.incomes
            ?.totalUnlimitedSupplementaryPensionsMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  Permanent supplementary pension
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalUnlimitedSupplementaryPensionsMonthly?.amount
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="secondaryStartDate"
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
                  Spousal support
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalSpousalSupport
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="variableIncome"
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
                  Variable income
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalVariableIncomeMonthly
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="variableIncome"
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
                  Other revenue
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.incomes
                          ?.totalOtherIncomeMonthly?.amount
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="otherRevenue"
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
                  Rent Expenses
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalRentalExpenses?.amountMonthly
                      }
                    </Typography>
                  </Box>
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Eliminated with financing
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
                      keyId="rentExpenses"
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
            <Grid item xs={12} sm={6}>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.expenses?.maintenanceObligationsMonthly.map((item, index) => {
                return (
                  <Box className="finance_grid_bg" key={index}>
                    <Typography as="p" mb={2}>
                      Maintenance obligations
                    </Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="start">
                      <Box>
                        <Typography as="p" variant="label1" mb={1}>
                          Amount
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item.amount}
                        </Typography>
                      </Box>

                      <Box alignSelf="center">
                        <ActionBUtton
                          actions={actions}
                          keyId="maintenanceObligations"
                          showComponent={showComponent}
                          removeFinanceData={removeFinanceData}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.expenses
            ?.totalPrivateHealthInsurancesMonthly && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  Private health insurance
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalPrivateHealthInsurancesMonthly
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="privateHealthInsurance"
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
                  Other expenses
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalOtherExpensesMonthly?.amount
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="otherExpenses"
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
                  Other insurance expenses
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box>
                    <Typography as="p" variant="label1" mb={1}>
                      Amount
                    </Typography>
                    <Typography as="p" variant="label2">
                      {
                        applicantData.households?.['0']?.financialSituation?.expenses
                          ?.totalOtherInsuranceExpensesMonthly?.amount
                      }
                    </Typography>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="otherInsuranceExpenses"
                      showComponent={showComponent}
                      removeFinanceData={removeFinanceData}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans
             && (
            <Grid item xs={12} sm={6}>
              {applicantData.households?.[
                '0'
              ]?.financialSituation?.liabilities?.installmentLoans.map((item, index) => {
                return (
                  <Box className="finance_grid_bg" key={index}>
                    <Typography as="p" mb={2}>
                      Insatallment loan/leasing
                    </Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="start">
                      <Box flex={1}>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={6}>
                            <Typography as="p" variant="label1" mb={1}>
                              Rate
                            </Typography>
                            <Typography as="p" variant="label2" mb={1}>
                              {item.rateMonthly}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography as="p" variant="label1" mb={1}>
                              Creditor
                            </Typography>
                            <Typography as="p" variant="label2" mb={1}>
                              {item.creditor}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography as="p" variant="label1" mb={1}>
                              Current remaining debt
                            </Typography>
                            <Typography as="p" variant="label2" mb={1}>
                              {item.residualDebt}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography as="p" variant="label1" mb={1}>
                              End of term
                            </Typography>
                            <Typography as="p" variant="label2" mb={1}>
                              {item.endOfTerm}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>

                      <Box alignSelf="center">
                        <ActionBUtton
                          actions={actions}
                          keyId="installmentLoad"
                          showComponent={showComponent}
                          removeFinanceData={removeFinanceData}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Grid>
          )}
          {applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan && (
            <Grid item xs={12} sm={6}>
              {applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan.map(
                (item, index) => {
                  return (
                    <Box className="finance_grid_bg" key={index}>
                      <Typography as="p" mb={2}>
                        Private loan
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="start">
                        <Box flex={1}>
                          <Grid container spacing={1}>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                Rate
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {item.rateMonthly}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                Creditor
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {item.creditor}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                Current remaining debt
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {item.residualDebt}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography as="p" variant="label1" mb={1}>
                                End of term
                              </Typography>
                              <Typography as="p" variant="label2" mb={1}>
                                {item.endOfTerm}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>

                        <Box alignSelf="center">
                          <ActionBUtton
                            actions={actions}
                            keyId="privateLoan"
                            showComponent={showComponent}
                            removeFinanceData={removeFinanceData}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                }
              )}
            </Grid>
          )}

          {applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiablities && (
            <Grid item xs={12} sm={6}>
              <Box className="finance_grid_bg">
                <Typography as="p" mb={2}>
                  Other liabilitiesn
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Box flex={1}>
                    <Grid container spacing={1}>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          Rate
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiablities?.rateMonthly
                          }
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          Creditor
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiablities?.creditor
                          }
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          Current remaining debt
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiablities?.residualDebt
                          }
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography as="p" variant="label1" mb={1}>
                          End of term
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {
                            applicantData.households?.['0']?.financialSituation?.liabilities
                              ?.otherLiablities?.endOfTerm
                          }
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>

                  <Box alignSelf="center">
                    <ActionBUtton
                      actions={actions}
                      keyId="otherLiablities"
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

function ActionBUtton({ keyId, showComponent, removeFinanceData, actions, index = undefined }) {
  return (
    <>
      <IconButton onClick={() => showComponent(actions.find((item) => item.key === keyId, index))}>
        <Icon icon="carbon:edit" />
      </IconButton>
      <IconButton onClick={() => removeFinanceData(keyId, index)}>
        {/* <Icon icon="carbon:trash-can" /> */}
      </IconButton>
    </>
  );
}
