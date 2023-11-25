import {
    Grid,
    Stack,
    Box,
    Typography,
    Drawer,
    IconButton,
} from '@mui/material';
import React, { useState, useCallback } from 'react';
import { Icon } from '@iconify/react';
import SavingBalanceForm from '@/views/components/forms/financialGroups/SavingBalanceForm';
import SecondaryEmployment from '@/views/components/forms/financialGroups/SecondaryEmployment';
import RentExpences from '@/views/components/forms/financialGroups/RentExpences';
import StocksForm from '@/views/components/forms/financialGroups/StocksForm';
import BuildingSavingsContractForm from '@/views/components/forms/financialGroups/BuildingSavingsContractForm';
import LifeInsurance from '@/views/components/forms/financialGroups/LifeInsurance';
import SavingsPlans from '@/views/components/forms/financialGroups/SavingsPlans';
import OtherAssets from '@/views/components/forms/financialGroups/OtherAssets';
import PermanentPension from '@/views/components/forms/financialGroups/PermanentPension';
import VariableIncome from '@/views/components/forms/financialGroups/VariableIncome';
import OtherIncome from '@/views/components/forms/financialGroups/OtherIncome';
import SpouceSupport from '@/views/components/forms/financialGroups/SpouceSupport';
import MaintenanceObligations from '@/views/components/forms/financialGroups/MaintenanceObligations';
import PrivateHealthIncurance from '@/views/components/forms/financialGroups/PrivateHealthIncurance';
import OtherExpences from '@/views/components/forms/financialGroups/OtherExpences';
import OtherInsuranceExpences from '@/views/components/forms/financialGroups/OtherInsuranceExpences';
import InstallmentLoan from '@/views/components/forms/financialGroups/InstallmentLoan';
import PrivateLoan from '@/views/components/forms/financialGroups/PrivateLoan';
import OtherLiabilities from '@/views/components/forms/financialGroups/OtherLiabilities';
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
            component: (
                <SavingBalanceForm
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
        },
        {
            name: 'Securities/stocks',
            component: (
                <StocksForm closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'securitiesStocks',
            group: 'assets',
        },
        {
            name: 'Building savings contract',
            component: (
                <BuildingSavingsContractForm
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'buildingSavingContract',
            group: 'assets',
        },
        {
            name: 'Life/pension insurance',
            component: (
                <LifeInsurance closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'lifeInsurance',
            group: 'assets',
        },
        {
            name: 'Savings plans',
            component: (
                <SavingsPlans closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'savingsPlans',
            group: 'assets',
        },
        {
            name: 'Other assets',
            component: (
                <OtherAssets closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'otherAssets',
            group: 'assets',
        },
        {
            name: 'Income from secondary employment',
            component: (
                <SecondaryEmployment
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'secondaryEmplyment',
            group: 'income',
        },
        {
            name: 'Permanent supplementary pension',
            component: (
                <PermanentPension
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'permanentPension',
            group: 'income',
        },
        {
            name: 'Spousal support',
            component: (
                <SpouceSupport closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'spousalSupport',
            group: 'income',
        },
        {
            name: 'Variable income',
            component: (
                <VariableIncome closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'variableIncome',
            group: 'income',
        },
        {
            name: 'Other revenue',
            component: (
                <OtherIncome closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'otherRevenue',
            group: 'income',
        },

        {
            name: 'Rent Expenses',
            component: (
                <RentExpences closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'rentExpenses',
            group: 'expence',
        },
        {
            name: 'Maintenance obligations',
            component: (
                <MaintenanceObligations
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'maintenanceObligations',
            group: 'expence',
        },
        {
            name: 'Private health insurance',
            component: (
                <PrivateHealthIncurance
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'privateHealthInsurance',
            group: 'expence',
        },
        {
            name: 'Other expenses',
            component: (
                <OtherExpences closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'otherExpenses',
            group: 'expence',
        },
        {
            name: 'Other insurance expenses',
            component: (
                <OtherInsuranceExpences
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'otherInsuranceExpenses',
            group: 'expence',
        },
        {
            name: 'Insatallment loan/leasing',
            component: (
                <InstallmentLoan
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'installmentLoad',
            group: 'liability',
        },
        {
            name: 'Private loan',
            component: (
                <PrivateLoan closeSideBar={closeSideBar} index={editIndex} />
            ),
            key: 'privateLoan',
            group: 'liability',
        },
        {
            name: 'Other liabilities',
            component: (
                <OtherLiabilities
                    closeSideBar={closeSideBar}
                    index={editIndex}
                />
            ),
            key: 'otherLiablities',
            group: 'liability',
        },
    ];
    const showComponent = (item, index) => {
        console.log("INDEX",1,index)
        if (index){
            console.log("INDEX",987,editIndex)
            setEditIndex(index);
        }
        setSideBar((prevState) => !prevState);
        setActiveComponent(item);
    }



    const getComponent = useCallback(
        (component, index = undefined) => {
            console.log('INDEX',2,index,editIndex)
            switch (component.key) {
                case "bankSavingBalance":
                    return (
                        <SavingBalanceForm
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "securitiesStocks":
                    return (
                        <StocksForm
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "buildingSavingContract":
                    return (
                        <BuildingSavingsContractForm
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "lifeInsurance":
                    return (
                        <LifeInsurance
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "savingsPlans":
                    return (
                        <SavingsPlans
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "otherAssets":
                    return (
                        <OtherAssets
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "secondaryEmplyment":
                    return (
                        <SecondaryEmployment
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "permanentPension":
                    return (
                        <PermanentPension
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "spousalSupport":
                    return (
                        <SpouceSupport
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case "variableIncome":
                    return (
                        <VariableIncome
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'otherRevenue':
                    return (
                        <OtherIncome
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'rentExpenses':
                    return (
                        <RentExpences
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'maintenanceObligations':
                    return (
                        <MaintenanceObligations
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'privateHealthInsurance':
                    return (
                        <PrivateHealthIncurance
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'otherExpenses':
                    return (
                        <OtherExpences
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'otherInsuranceExpenses':
                    return (
                        <OtherInsuranceExpences
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'installmentLoad':
                    return (
                        <InstallmentLoan
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'privateLoan':
                    return (
                        <PrivateLoan
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );
                case 'otherLiablities':
                    return (
                        <OtherLiabilities
                            closeSideBar={closeSideBar}
                            index={index}
                        />
                    );

                default:
                    break;
            }
            return activeComponent.component;
        },
        [editIndex]
    );

    const removeFinanceData = (key, index = undefined) => {
        if (index) {
            let rwv = applicantData.finance[key].filter(
                (item, i) => i !== index
            );

            setApplicantData((prev) => ({
                ...prev,
                finance: { ...prev.finance, [key]: rwv },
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
                direction='row'
                justifyContent='space-between'
                alignItems='start'
                gap={5}
                className='bg_main'
            >
                <>
                    <Box mb={1} flexBasis={'33%'}>
                        {actions
                            .filter((act) => act.group === 'assets')
                            .map((item, index) => {
                                return (
                                    <Stack
                                        direction='row'
                                        alignItems='center'
                                        gap={2}
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => showComponent(item)}
                                        key={item.key}
                                        mb={1}
                                    >
                                        <Box>
                                            <Icon
                                                icon='typcn:plus'
                                                className='plus_icon'
                                                width={18}
                                                height={18}
                                            />
                                        </Box>
                                        <Box>
                                            <Typography
                                                as='p'
                                                color='primary.main'
                                                variant='body1'
                                            >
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
                                        direction='row'
                                        alignItems='center'
                                        gap={2}
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => showComponent(item)}
                                        key={item.key}
                                        mb={1}
                                    >
                                        <Box>
                                            <Icon
                                                icon='typcn:plus'
                                                className='plus_icon'
                                                width={18}
                                                height={18}
                                            />
                                        </Box>
                                        <Box>
                                            <Typography
                                                as='p'
                                                color='primary.main'
                                                variant='body1'
                                            >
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
                                        direction='row'
                                        alignItems='center'
                                        gap={2}
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => showComponent(item)}
                                        key={item.key}
                                        mb={1}
                                    >
                                        <Box>
                                            <Icon
                                                icon='typcn:plus'
                                                className='plus_icon'
                                                width={18}
                                                height={18}
                                            />
                                        </Box>
                                        <Box>
                                            <Typography
                                                as='p'
                                                color='primary.main'
                                                variant='body1'
                                            >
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
                                        direction='row'
                                        alignItems='center'
                                        gap={2}
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => showComponent(item)}
                                        key={item.key}
                                        mb={1}
                                    >
                                        <Box>
                                            <Icon
                                                icon='typcn:plus'
                                                className='plus_icon'
                                                width={18}
                                                height={18}
                                            />
                                        </Box>
                                        <Box>
                                            <Typography
                                                as='p'
                                                color='primary.main'
                                                variant='body1'
                                            >
                                                {item.name}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                );
                            })}
                    </Box>
                </>
            </Stack>
            <Box>
                {/* Data visiblity after save area */}
                <Grid container spacing={2}>
                    {applicantData?.finance?.bankSavingBalance && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Bank and saving balance
                                </Typography>

                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Credit
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    .bankSavingBalance.credit
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Interest income
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    .bankSavingBalance
                                                    .interestIncome
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='bankSavingBalance'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.securitiesStocks && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Securities/stocks
                                </Typography>

                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Market value
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.securitiesStocks
                                                    .marketValue
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Dividends
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.securitiesStocks.dividends
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='securitiesStocks'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.buildingSavingContract && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Life/pension insurance
                                </Typography>

                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount Saved
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.buildingSavingContract
                                                    .amountSaved
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Savings contribution
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.buildingSavingContract
                                                    .savingscontribution
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='buildingSavingContract'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.lifeInsurance && (
                        <Grid item xs={12} sm={6}>
                            {applicantData?.finance?.lifeInsurance?.map(
                                (insurance, index) => {
                                    return (
                                        <Box
                                            className='finance_grid_bg'
                                            key={index}
                                        >
                                            <Typography as='p' mb={2}>
                                                Life/pension insurance
                                            </Typography>
                                            <Stack
                                                direction='row'
                                                justifyContent='space-between'
                                                alignItems='start'
                                            >
                                                <Box>
                                                    <label className='f15w400 label_block'>
                                                        Redemption value
                                                    </label>
                                                    <label className='f15w400 label_block'>
                                                        {
                                                            applicantData
                                                                ?.finance
                                                                ?.lifeInsurance[
                                                                index
                                                            ].redemptionValue
                                                        }
                                                    </label>
                                                </Box>
                                                <Box>
                                                    <label className='f15w400 label_block'>
                                                        Bonus
                                                    </label>
                                                    <label className='f15w400 label_block'>
                                                        {
                                                            applicantData
                                                                ?.finance
                                                                ?.lifeInsurance[
                                                                index
                                                            ].bonus
                                                        }
                                                    </label>
                                                </Box>
                                                <Box alignSelf='center'>
                                                    <ActionBUtton
                                                        actions={actions}
                                                        keyId='lifeInsurance'
                                                        index={index}
                                                        showComponent={
                                                            showComponent
                                                        }
                                                        removeFinanceData={
                                                            removeFinanceData
                                                        }
                                                    />
                                                </Box>
                                            </Stack>
                                        </Box>
                                    );
                                }
                            )}
                        </Grid>
                    )}
                    {applicantData?.finance?.savingsPlans && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Savings plans
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Current value
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.savingsPlans.currentValue
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Contribution
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.savingsPlans.contribution
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='savingsPlans'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.otherAssets && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Other assets
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount Saved
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.otherAssets.amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='buildingSavingContract'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.secondaryEmplyment && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Income from secondary employment
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.secondaryEmplyment.amount
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Start of secondary activity
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.secondaryEmplyment
                                                    .secondaryStartDate
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='secondaryStartDate'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.permanentPension && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Permanent supplementary pension
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.secondaryEmplyment.amount
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Start of secondary activity
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.secondaryEmplyment
                                                    .secondaryStartDate
                                            }
                                        </label>
                                    </Box>
                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='secondaryStartDate'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.spousalSupport && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Spousal support
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.variableIncome.amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='variableIncome'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.variableIncome && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Variable income
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.variableIncome.amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='variableIncome'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.otherRevenue && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Other revenue
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.otherRevenue.amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='otherRevenue'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.rentExpenses && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Rent Expenses
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.rentExpenses.amount
                                            }
                                        </label>
                                    </Box>
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Eliminated with financing
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.rentExpenses
                                                    .eliminatedWithFinance
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='rentExpenses'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.maintenanceObligations && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Maintenance obligations
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.maintenanceObligations
                                                    .amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='maintenanceObligations'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.privateHealthInsurance && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Private health insurance
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.privateHealthInsurance
                                                    .amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='privateHealthInsurance'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.otherExpenses && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Other expenses
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.otherExpenses.amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='otherExpenses'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.otherInsuranceExpenses && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Other insurance expenses
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box>
                                        <label className='f15w400 label_block'>
                                            Amount
                                        </label>
                                        <label className='f15w400 label_block'>
                                            {
                                                applicantData?.finance
                                                    ?.otherInsuranceExpenses
                                                    .amount
                                            }
                                        </label>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='otherInsuranceExpenses'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.installmentLoad && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Insatallment loan/leasing
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box flex={1}>
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Rate
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.installmentLoad
                                                            .Rate
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Creditor
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.installmentLoad
                                                            .Creditor
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Current remaining debt
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.installmentLoad
                                                            .currentRemainingDebt
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    End of term
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.installmentLoad
                                                            .endOfTerm
                                                    }
                                                </label>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='installmentLoad'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.privateLoan && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Private loan
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box flex={1}>
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Rate
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.privateLoan.rate
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Creditor
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.privateLoan
                                                            .creditor
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Current remaining debt
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.privateLoan
                                                            .currentRemainingDebt
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    End of term
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.privateLoan
                                                            .endOfTerm
                                                    }
                                                </label>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='privateLoan'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
                                        />
                                    </Box>
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                    {applicantData?.finance?.otherLiablities && (
                        <Grid item xs={12} sm={6}>
                            <Box className='finance_grid_bg'>
                                <Typography as='p' mb={2}>
                                    Other liabilitiesn
                                </Typography>
                                <Stack
                                    direction='row'
                                    justifyContent='space-between'
                                    alignItems='start'
                                >
                                    <Box flex={1}>
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Rate
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.otherLiablities
                                                            .Rate
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Creditor
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.otherLiablities
                                                            .Creditor
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    Current remaining debt
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.otherLiablities
                                                            .currentRemainingDebt
                                                    }
                                                </label>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <label className='f15w400 label_block'>
                                                    End of term
                                                </label>
                                                <label className='f15w400 label_block'>
                                                    {
                                                        applicantData?.finance
                                                            ?.otherLiablities
                                                            .endOfTerm
                                                    }
                                                </label>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    <Box alignSelf='center'>
                                        <ActionBUtton
                                            actions={actions}
                                            keyId='otherLiablities'
                                            showComponent={showComponent}
                                            removeFinanceData={
                                                removeFinanceData
                                            }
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
                anchor='right'
                sx={{
                    '& .MuiDrawer-paper': {
                        width: { xs: '100%', sm: 380 },
                        padding: '1rem 1rem 2rem 1rem',
                    },
                }}
            >
                <Stack direction={'row'} justifyContent='space-between' mb={3}>
                    <Box>
                        <Typography as='h4' fontWeight={600}>
                            {activeComponent
                                ? activeComponent.name
                                : 'jasghfjasgd'}
                        </Typography>
                    </Box>
                    <Box>
                        <IconButton onClick={closeSideBar}>
                            <Icon icon='carbon:close' width='20' />
                        </IconButton>
                    </Box>
                </Stack>
                {/* Components */}
                <Box className='saving_assets'>
                    {console.log("INDEX",4,editIndex)}
                    {activeComponent && getComponent(activeComponent,editIndex)}
                </Box>
            </Drawer>
        </>
    );
}

export default FinancialGroups;

function ActionBUtton({
    keyId,
    showComponent,
    removeFinanceData,
    actions,
    index = undefined,
}) {
    return (
        <>
            {console.log(
                'INDEX',3,
                index
            )}
            <IconButton
                onClick={() =>
                    showComponent(
                        actions.find((item) => item.key === keyId, index)
                    )
                }
            >
                <Icon icon='carbon:edit' />
            </IconButton>
            <IconButton onClick={() => removeFinanceData(keyId, index)}>
                <Icon icon='carbon:trash-can' />
            </IconButton>
        </>
    );
}
