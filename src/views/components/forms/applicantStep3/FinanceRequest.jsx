import React from 'react';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

function FinanceRequest() {
    return (
        <Stack
            direction='row'
            justifyContent='space-between'
            className='bg_main applicant_form'
        >
            <Box flexBasis="10%">
                <Typography as='p' variant='subtitle2'>
                    Annuity loan
                </Typography>
            </Box>
            <Box flexBasis="85%">
            <Stack direction="row" justifyContent="space-between" gap={2}>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Loan amount
                    </Typography>
                    <Box position='relative'>
                        <input
                            type='text'
                            className='w_100 c_input border_0'
                            name='financeRequest.loanAmount'
                        />
                        <span className='input-props'>€</span>
                    </Box>
                </Box>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Fixed interest rate
                    </Typography>

                    <input
                        type='text'
                        className='w_100 c_input border_0'
                        name='financeRequest.years'
                    />
                </Box>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Repayment request
                    </Typography>

                    <input
                        type='text'
                        className='w_100 c_input border_0'
                        name='financeRequest.repaymentRequest'
                    />
                </Box>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Special repayment
                    </Typography>

                    <Box position='relative'>
                        <input
                            type='text'
                            className='w_100 c_input border_0'
                            name='financeRequest.specialRepayment'
                        />
                        <span className='input-props'>%</span>
                    </Box>
                </Box>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Payout time
                    </Typography>
                    <input
                        type='text'
                        className='w_100 c_input border_0'
                        name='financeRequest.payoutTime'
                    />
                </Box>
                <Box>
                    <Typography as='label' variant='subtitle1'>
                        Commitment interest-free period
                    </Typography>
                    <input
                        type='text'
                        className='w_100 c_input border_0'
                        name='financeRequest.payoutTime'
                        placeholder='months'
                    />
                </Box>
            </Stack>
            </Box>
            <Box flexBasis="5%" marginLeft="auto" textAlign="right">
                <IconButton>
                    <Icon icon='carbon:trash-can' width={15} height={15} />
                </IconButton>
            </Box>
        </Stack>
    );
}

export default FinanceRequest;
