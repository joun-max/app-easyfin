import {
    Button,
    Stack,
    Box,
    Divider,
    Typography,
    IconButton,
} from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';

function ExternalLoans({ formik }) {
    const [showCapture, setShowCapture] = useState(false);

    const addToFieldArray = (key) => {
        let index = formik.values[key].length;

        formik.setFieldValue(`${key}[${index}]`, {
            lender: '',
            loanAmount: '',
            loanInstallment: '',
            instrestRateFixedUntil: '',
            durationUntil: '',
        });
    };

    const removeExternalLoans = (key, index) => {
        let rwv = formik.values[key].filter((item, i) => i !== index);
        formik.setFieldValue(`${key}`, rwv);
    };

    return (
        <>
            <Stack direction='row' alignItems='center' gap={5}>
                <Box>Unsecured external loans for this project</Box>
                <Box marginLeft='auto'>External loans: 0€</Box>
            </Stack>
            <Box className='bg_main applicant_form'>
                <Stack direction='row' justifyContent='space-between'>
                    <Box>
                        {!showCapture && (
                            <Button
                                sx={{ textTransform: 'initial' }}
                                variant='outlined'
                                size='small'
                                onClick={() => setShowCapture(true)}
                            >
                                Capture external loans
                            </Button>
                        )}
                    </Box>
                </Stack>
                {showCapture && (
                    <Stack direction='row' gap={3} alignItems='center'>
                        <Stack
                            direction='row'
                            alignItems='center'
                            gap={2}
                            sx={{ cursor: 'pointer' }}
                            onClick={() => addToFieldArray('employerLoan')}
                        >
                            <Box>
                                <Icon
                                    icon='typcn:plus'
                                    className='plus_icon'
                                    width={12}
                                    height={12}
                                />
                            </Box>
                            <Box>
                                <Typography
                                    as='p'
                                    color='primary.main'
                                    variant='subtitle1'
                                >
                                    Employer loan
                                </Typography>
                            </Box>
                        </Stack>
                        <Stack
                            direction='row'
                            alignItems='center'
                            gap={2}
                            sx={{ cursor: 'pointer' }}
                            onClick={() => addToFieldArray('publicLoan')}
                        >
                            <Box>
                                <Icon
                                    icon='typcn:plus'
                                    className='plus_icon'
                                    width={12}
                                    height={12}
                                />
                            </Box>
                            <Box>
                                <Typography
                                    as='p'
                                    color='primary.main'
                                    variant='subtitle1'
                                >
                                    Public loan
                                </Typography>
                            </Box>
                        </Stack>
                        <Stack
                            direction='row'
                            alignItems='center'
                            gap={2}
                            sx={{ cursor: 'pointer' }}
                            onClick={() => addToFieldArray('installmentLoan')}
                        >
                            <Box>
                                <Icon
                                    icon='typcn:plus'
                                    className='plus_icon'
                                    width={12}
                                    height={12}
                                />
                            </Box>
                            <Box>
                                <Typography
                                    as='p'
                                    color='primary.main'
                                    variant='subtitle1'
                                >
                                    Installment loan
                                </Typography>
                            </Box>
                        </Stack>
                        <Stack
                            direction='row'
                            alignItems='center'
                            gap={2}
                            sx={{ cursor: 'pointer' }}
                            onClick={() =>
                                addToFieldArray('buildingSavingsLoan')
                            }
                        >
                            <Box>
                                <Icon
                                    icon='typcn:plus'
                                    className='plus_icon'
                                    width={12}
                                    height={12}
                                />
                            </Box>
                            <Box>
                                <Typography
                                    as='p'
                                    color='primary.main'
                                    variant='subtitle1'
                                >
                                    Building savings loan
                                </Typography>
                            </Box>
                        </Stack>
                        <Box marginLeft='auto'>
                            {showCapture && (
                                <Button
                                    sx={{ textTransform: 'initial' }}
                                    variant='outlined'
                                    size='small'
                                    onClick={() => setShowCapture(false)}
                                >
                                    No external loans
                                </Button>
                            )}
                        </Box>
                    </Stack>
                )}
                <>
                    {formik.values.employerLoan.length > 0 && (
                        <Divider
                            sx={{
                                borderColor: '#000',
                                borderWidth: '1px',
                                marginTop: '8px',
                            }}
                        />
                    )}
                    {formik.values.employerLoan.map((p, i) => {
                        return (
                            <Stack direction='row' gap={'3rem'} key={i} m={3}>
                                <Box flexBasis={'20%'}>
                                    <Typography as='p' variant='subtitle2'>
                                        Employer loan
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Lender
                                    </Typography>
                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='lender'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Amount of loan
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='number'
                                            className='w_100 c_input border_0'
                                            name='loanAmount'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Loan installment
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='text'
                                            className='w_100 c_input border_0'
                                            name='loanInstallment'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Instrest rate fixed until
                                    </Typography>

                                    <input
                                        type='number'
                                        className='w_100 c_input border_0'
                                        name='instrestRateFixedUntil'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Duration untill
                                    </Typography>

                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='durationUntill'
                                    />
                                </Box>
                                <Box marginLeft='auto'>
                                    <IconButton
                                        sx={{ padding: 0 }}
                                        onClick={() =>
                                            removeExternalLoans('employerLoan',i)
                                        }
                                    >
                                        <Icon
                                            icon='carbon:trash-can'
                                            width={15}
                                            height={15}
                                        />
                                    </IconButton>
                                </Box>
                            </Stack>
                        );
                    })}

                    {formik.values.publicLoan.length > 0 && (
                        <Divider
                            sx={{
                                borderColor: '#000',
                                borderWidth: '1px',
                                marginTop: '8px',
                            }}
                        />
                    )}
                    {formik.values.publicLoan.map((p, i) => {
                        return (
                            <Stack direction='row' gap={'3rem'} key={i} m={3}>
                                <Box flexBasis={'20%'}>
                                    <Typography as='p' variant='subtitle2'>
                                        Public loan
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Lender
                                    </Typography>
                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='lender'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Amount of loan
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='number'
                                            className='w_100 c_input border_0'
                                            name='loanAmount'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Loan installment
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='text'
                                            className='w_100 c_input border_0'
                                            name='loanInstallment'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Instrest rate fixed until
                                    </Typography>

                                    <input
                                        type='number'
                                        className='w_100 c_input border_0'
                                        name='instrestRateFixedUntil'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Duration untill
                                    </Typography>

                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='durationUntill'
                                    />
                                </Box>
                                <Box marginLeft='auto'>
                                    <IconButton
                                        sx={{ padding: 0 }}
                                        onClick={() =>
                                            removeExternalLoans('publicLoan',i)
                                        }
                                    >
                                        <Icon
                                            icon='carbon:trash-can'
                                            width={15}
                                            height={15}
                                        />
                                    </IconButton>
                                </Box>
                            </Stack>
                        );
                    })}

                    {formik.values.installmentLoan.length > 0 && (
                        <Divider
                            sx={{
                                borderColor: '#000',
                                borderWidth: '1px',
                                marginTop: '8px',
                            }}
                        />
                    )}
                    {formik.values.installmentLoan.map((p, i) => {
                        return (
                            <Stack direction='row' gap={'3rem'} key={i} m={3}>
                                <Box flexBasis={'20%'}>
                                    <Typography as='p' variant='subtitle2'>
                                        Installment loan
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Lender
                                    </Typography>
                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='lender'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Amount of loan
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='number'
                                            className='w_100 c_input border_0'
                                            name='loanAmount'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Loan installment
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='text'
                                            className='w_100 c_input border_0'
                                            name='loanInstallment'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Instrest rate fixed until
                                    </Typography>

                                    <input
                                        type='number'
                                        className='w_100 c_input border_0'
                                        name='instrestRateFixedUntil'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Duration untill
                                    </Typography>

                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='durationUntill'
                                    />
                                </Box>
                                <Box marginLeft='auto'>
                                    <IconButton
                                        sx={{ padding: 0 }}
                                        onClick={() =>
                                            removeExternalLoans(
                                                'installmentLoan',i
                                            )
                                        }
                                    >
                                        <Icon
                                            icon='carbon:trash-can'
                                            width={15}
                                            height={15}
                                        />
                                    </IconButton>
                                </Box>
                            </Stack>
                        );
                    })}

                    {formik.values.buildingSavingsLoan.length > 0 && (
                        <Divider
                            sx={{
                                borderColor: '#000',
                                borderWidth: '1px',
                                marginTop: '8px',
                            }}
                        />
                    )}
                    {formik.values.buildingSavingsLoan.map((p, i) => {
                        return (
                            <Stack direction='row' gap={'3rem'} key={i} m={3}>
                                <Box flexBasis={'20%'}>
                                    <Typography as='p' variant='subtitle2'>
                                        Building savings loan
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Lender
                                    </Typography>
                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='lender'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Amount of loan
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='number'
                                            className='w_100 c_input border_0'
                                            name='loanAmount'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Loan installment
                                    </Typography>
                                    <Box position='relative'>
                                        <input
                                            type='text'
                                            className='w_100 c_input border_0'
                                            name='loanInstallment'
                                        />
                                        <span className='input-props'>€</span>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Instrest rate fixed until
                                    </Typography>

                                    <input
                                        type='number'
                                        className='w_100 c_input border_0'
                                        name='instrestRateFixedUntil'
                                    />
                                </Box>
                                <Box>
                                    <Typography
                                        as='label'
                                        variant='subtitle1'
                                        marginBottom={1}
                                    >
                                        Duration untill
                                    </Typography>

                                    <input
                                        type='text'
                                        className='w_100 c_input border_0'
                                        name='durationUntill'
                                    />
                                </Box>
                                <Box marginLeft='auto'>
                                    <IconButton
                                        sx={{ padding: 0 }}
                                        onClick={() =>
                                            removeExternalLoans(
                                                'buildingSavingsLoan',i
                                            )
                                        }
                                    >
                                        <Icon
                                            icon='carbon:trash-can'
                                            width={15}
                                            height={15}
                                        />
                                    </IconButton>
                                </Box>
                            </Stack>
                        );
                    })}
                </>
            </Box>
        </>
    );
}

export default ExternalLoans;
