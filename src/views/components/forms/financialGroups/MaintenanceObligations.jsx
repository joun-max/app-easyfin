import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function MaintenanceObligations({ closeSideBar }) {
    const { applicantData, setApplicantData } = useAuth();

    const initialState = {
        amount: '',
    };
    const Schema = yup.object({
        amount: yup.number().required('Field is required'),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.maintenanceObligations
            ? applicantData.finance?.maintenanceObligations
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['maintenanceObligations']: { ...values },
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

export default MaintenanceObligations;
