import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function SecondaryEmployment({ closeSideBar }) {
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
                    <label className='f15w400 label_block'>Amount</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='number'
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
                    <label className='f15w400 label_block'>
                        Start of secondary activity
                    </label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='secondaryStartDate'
                        value={formik.values.secondaryStartDate}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.secondaryStartDate &&
                            formik.errors.secondaryStartDate}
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

export default SecondaryEmployment;
