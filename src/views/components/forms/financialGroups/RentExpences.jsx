import { Box, Button, Grid, TextField, Typography } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function RentExpences({ closeSideBar }) {
    const { applicantData, setApplicantData } = useAuth();

    const initialState = {
        amount: '',
        eliminatedWithFinance: false,
    };
    const Schema = yup.object({
        amount: yup.number().required('Field is required'),
        eliminatedWithFinance: yup.boolean(),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.rentExpenses
            ? applicantData.finance?.rentExpenses
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['rentExpenses']: { ...values },
                },
            });
            closeSideBar();
        },
    });
    return (
        <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>Amount</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='amount'
                        value={formik.values.amount}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.amount && formik.errors.amount}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <label className='f15w400'>
                        <input
                            type='checkbox'
                            className='c_input'
                            name='eliminatedWithFinance'
                            value={formik.values.eliminatedWithFinance}
                            onChange={formik.handleChange}
                            style={{ marginRight: '10px' }}
                            i
                        />
                        Eliminated with financing
                    </label>

                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.eliminatedWithFinance &&
                            formik.errors.eliminatedWithFinance}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <Box textAlign='right' mt={4}>
                        <Button variant='contained' type='submit'>
                            Save
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </form>
    );
}

export default RentExpences;
