import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function SavingsPlans({ closeSideBar }) {
    const { applicantData, setApplicantData } = useAuth();

    const initialState = {
        amount: '',
        secondaryStartDate: '',
    };
    const Schema = yup.object({
        amount: yup.number().required('Field is required'),
        secondaryStartDate: yup.number().required('Field is required'),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.secondaryEmplyment
            ? applicantData.finance?.secondaryEmplyment
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['secondaryEmplyment']: { ...values },
                },
            });
            closeSideBar();
        },
    });
    return (
        <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>CurrentValue</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='number'
                        className='w-100 c_input'
                        name='currentValue'
                        value={formik.values.currentValue}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.currentValue && formik.errors.currentValue}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>
                        Contribution
                    </label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='contribution'
                        value={formik.values.contribution}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.contribution &&
                            formik.errors.contribution}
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

export default SavingsPlans;
