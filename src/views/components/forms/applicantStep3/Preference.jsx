import { Box, Grid, Stack, Typography } from '@mui/material';
import React from 'react';

function Preference() {
    return (
        <Box>
            <Typography as='p' variant='body1'>
                Financing details
            </Typography>
            <Grid container spacing={5}>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Fixed interest rates
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        Interest rates are variable. Depending on the product,
                        the interest rate can be variable or fixed over a
                        certain period of time (fixed interest rate). The
                        duration of the fixed interest rate should match the
                        planned lifestyle during the financing period.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        What interest rate commitment did the customer imagine?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.fixedinterestRate.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Interest rate fixation of{' '}
                                <input
                                    type='number'
                                    name='preferences.fixedinterestRate.years'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                                years
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.interestRateFixation.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Between{' '}
                                <input
                                    type='number'
                                    name='preferences.interestRateFixation.startYear'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                                until{' '}
                                <input
                                    type='number'
                                    name='preferences.interestRateFixation.endYear'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.flexable.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Flexible, able to act at short notice
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.fixedinterestRate.isFixed'
                            />{' '}
                            <label className='f15w400'>
                                Long interest rate security
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.fixedinterestRate.isFixed'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.fixedinterestRate.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Duration
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        The amount of the monthly repayment influences the time
                        until full repayment (term). The appropriate term should
                        take into account important events in the
                        customer&apos;s life, such as retirement.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        By when should the loan be repaid in full?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.duration.ASAP.isActive'
                            />{' '}
                            <label className='f15w400'>
                                As soon as possible{' '}
                                <input
                                    type='number'
                                    name='preferences.fixedinterestRate.years'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.duration.inYears.isActive'
                            />{' '}
                            <label className='f15w400'>
                                In{' '}
                                <input
                                    type='number'
                                    name='preferences.duration.inYear.content'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                                years
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.duration.untilYear.isActive'
                            />{' '}
                            <label className='f15w400'>Until the year</label>{' '}
                            <input
                                type='number'
                                name='preferences.duration.untilYear.content'
                                className='c_input border_light'
                                style={{
                                    width: '100px',
                                    textAlign: 'right',
                                }}
                            />
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.duration.untilRetirementYear.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Until retirement in the year
                            </label>{' '}
                            <input
                                type='number'
                                name='preferences.duration.untilRetirementYear.content'
                                className='c_input border_light'
                                style={{
                                    width: '100px',
                                    textAlign: 'right',
                                }}
                            />
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.duration.noPreference.isActive'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.duration.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Rate amount
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        A low monthly rate increases your financial flexibility.
                        A higher rate reduces the term of the loan and the
                        interest costs for the customer
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        What amount has the customer budgeted for financing each
                        month?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.warnRent.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Today&apos;s rental expenses (warm rent).{' '}
                                <input
                                    type='number'
                                    name='preferences.rateAmount.warRent.content'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.warnRent.content'
                            />{' '}
                            <label className='f15w400'>
                                Between{' '}
                                <input
                                    type='number'
                                    name='preferences.rateAmount.rateRange.startAmount'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                                until{' '}
                                <input
                                    type='number'
                                    name='preferences.rateAmount.rateRange.endAmount'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.lowestPossibleRate'
                            />{' '}
                            <label className='f15w400'>
                                Lowest possible rate
                            </label>{' '}
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.maximumAvailableIncome'
                            />{' '}
                            <label className='f15w400'>
                                Maximize available income
                            </label>{' '}
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.noPreference.isActive'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.rateAmount.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Repayment rate change
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        The monthly financing burden can be adjusted by changing
                        the repayment rate. This can be useful if your life
                        situation changes or you want to consciously influence
                        the rate.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        How frequently should the repayment be changed?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateChange.min.isActive'
                            />{' '}
                            <label className='f15w400'>
                                min.{' '}
                                <input
                                    type='number'
                                    name='preferences.rateChange.min.amount'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                />{' '}
                                Repayment rate changes are required
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateChange.foreseeable.iActive'
                            />{' '}
                            <label className='f15w400'>
                                Not currently planned or foreseeable{' '}
                            </label>
                        </Box>

                        <Box>
                            <input
                                type='radio'
                                name='preferences.rateAmount.noPreference.isActive'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.rateAmount.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Special repayment
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        A special repayment makes sense if, in addition to the
                        monthly income, there is additional capital available
                        that can be used for repayment. This can reduce the
                        customer&apos;s term and interest costs.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        How much capital is available for unscheduled repayment?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.specialRepayment.yearly.isActive'
                            />{' '}
                            <label className='f15w400'>
                                <Box as='span' position='relative'>
                                    <input
                                        type='number'
                                        className='c_input border_light'
                                        style={{
                                            width: '100px',
                                            textAlign: 'right',
                                        }}
                                        name='preferences.specialRepayment.yearly.amount'
                                    />
                                    <span className='input-props basis'>€</span>
                                </Box>{' '}
                                yearly
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.specialRepayment.yearlyPercent.iActive'
                            />{' '}
                            <label className='f15w400'>
                                <Box as='span' position='relative'>
                                    <input
                                        type='number'
                                        className='c_input border_light'
                                        style={{
                                            width: '100px',
                                            textAlign: 'right',
                                        }}
                                        name='preferences.specialRepayment.yearlyPercent.percent'
                                    />
                                    <span className='input-props basis'>%</span>
                                </Box>{' '}
                                yearly
                            </label>
                        </Box>

                        <Box>
                            <input
                                type='radio'
                                name='preferences.specialRepayment.unique.iActive'
                            />{' '}
                            <label className='f15w400'>
                                <Box as='span' position='relative'>
                                    <input
                                        type='number'
                                        className='c_input border_light'
                                        style={{
                                            width: '100px',
                                            textAlign: 'right',
                                        }}
                                        name='preferences.specialRepayment.unique.amount'
                                    />
                                    <span className='input-props basis'>€</span>
                                </Box>{' '}
                                yearly
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.specialRepayment.notPlanned.iActive'
                            />{' '}
                            <label className='f15w400'>
                                Not currently planned
                            </label>
                        </Box>

                        <Box>
                            <input
                                type='radio'
                                name='preferences.specialRepayment.noPreference.isActive'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.specialRepayment.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Commitment interest-free period
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        The bank demands a fee (commitment interest) for the
                        unclaimed loan amount. The time without commitment
                        interest should be based on the payment agreements for
                        the project.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        When is the majority of the loan needed?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.interestFreePeriod.shortAterLoan.isActive'
                            />{' '}
                            <label className='f15w400'>
                                Shortly after the loan agreement
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.interestFreePeriod.inMonths.iActive'
                            />{' '}
                            <label className='f15w400'>
                                In
                                <input
                                    type='number'
                                    className='c_input border_light'
                                    style={{
                                        width: '100px',
                                        textAlign: 'right',
                                    }}
                                    name='preferences.interestFreePeriod.inMonths.amount'
                                />
                                months
                            </label>
                        </Box>

                        <Box>
                            <input
                                type='radio'
                                name='preferences.interestFreePeriod.notYetDetermined.iActive'
                            />{' '}
                            <label className='f15w400'>
                                Not yet determined
                            </label>
                        </Box>

                        <Box>
                            <input
                                type='radio'
                                name='preferences.interestFreePeriod.noPreference.isActive'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.interestFreePeriod.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12}>
                    <Typography as='p' variant='body1'>
                        Overall view of financing
                    </Typography>
                </Grid>
                <Grid item xs={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Components of financing
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        The financing can consist of various components and
                        lenders with flexible payment structures.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        How specific is the customer&apos;s idea of ​​the
                        financing structure?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.componentsFinancing.isActive'
                            />
                            <label className='f15w400'>
                                The customer wants to concentrate on the
                                project. That&apos;s why he&apos;s looking for
                                an uncomplicated solution.
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.componentsFinancing.isActive'
                            />{' '}
                            <label className='f15w400'>
                                The financing can include public funding such as
                                KfW as additional products.
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.componentsFinancing.isActive'
                            />{' '}
                            <label className='f15w400'>
                                The financing can include other products such as
                                subsidies or building savings products.
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.componentsFinancing.isFixed'
                            />{' '}
                            <label className='f15w400'>
                                The customer has specific ideas about the
                                products to be used in the financing.
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.componentsFinancing.isFixed'
                            />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.componentsFinancing.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12}>
                    <Typography as='p' variant='body1'>
                        Overall view of the consultation
                    </Typography>
                </Grid>
                <Grid item xs={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Timeframe
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        The time it takes to get financing approved is
                        influenced by various factors: time for advice,
                        selection of the offer, processing time by the bank.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        What time leeway does the customer have until the
                        financing is approved?
                    </Typography>
                    <Stack ml={5} justifyContent={'center'} gap={1}>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.timeframe'
                                value='1'
                            />
                            <label className='f15w400'>
                                There is no concrete financing situation yet.
                                The customer just wants to find out about his
                                financing framework.
                            </label>
                        </Box>
                        <Box>
                            <input
                                type='radio'
                                name='preferences.timeframe'
                                value='2'
                            />{' '}
                            <label className='f15w400'>
                                The financing can include public funding such as
                                KfW as additional products.
                            </label>
                        </Box>
                        <Box>
                            <input type='radio' name='preferences.timeframe' />{' '}
                            <label className='f15w400'>
                                The financing can include other products such as
                                subsidies or building savings products.
                            </label>
                        </Box>
                        <Box>
                            <input type='radio' name='preferences.timeframe' />{' '}
                            <label className='f15w400'>
                                The customer has specific ideas about the
                                products to be used in the financing.
                            </label>
                        </Box>
                        <Box>
                            <input type='radio' name='preferences.timeframe' />{' '}
                            <label className='f15w400'>no preference</label>
                        </Box>
                    </Stack>
                    <Box mt={4}>
                        <textarea
                            name='preferences.timeframe.comment'
                            className='w_100'
                        ></textarea>
                    </Box>
                </Grid>
                <Grid item xs={12}>
                    Special conditions for current accounts
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Existing checking accounts
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        Some lenders offer interest rate advantages if you
                        already have a checking account.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        Which banks have a checking account?
                    </Typography>
                    <input
                        name='preferences.checkingBank'
                        className='c_input border_light w_100'
                        style={{height:"30px"}}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as='p' variant='subtitle2' my={3}>
                        Willingness to change
                    </Typography>
                    <Typography as='p' variant='subtitle1'>
                        Some lenders offer interest rate advantages if a
                        checking account is set up when the financing is
                        completed.
                    </Typography>
                    <Typography as='p' variant='subtitle1' my={2}>
                        Would the customer transfer his checking account to the
                        lender? Exact conditions can be found here .
                    </Typography>
                    <Stack direction='row' gap={3}>
                        <Box>
                            <label className='f15w400'>
                                <input type="radio" name='willingnessChange' value='yes' />{' '}
                                Yes
                            </label>
                        </Box>
                        <Box>
                            <label className='f15w400'>
                                <input type="radio" name='willingnessChange' value='no' /> No
                            </label>
                        </Box>
                    </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography as="p" variant='body1' mb={2}>
                        Other preferences
                    </Typography>
                    <textarea name="preferences.otherPreferences" className='w_100'></textarea>
                </Grid>
            </Grid>
        </Box>
    );
}

export default Preference;
