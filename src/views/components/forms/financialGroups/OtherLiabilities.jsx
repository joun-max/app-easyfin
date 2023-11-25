import { Box, Button, Grid, Typography, TextField } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function OtherLiabilities({ closeSideBar }) {
    const { applicantData, setApplicantData } = useAuth();

    const initialState = {
        rate: '',
        creditor: '',
        currentRemainingDebt: '',
        endOfTerm: '',
    };
    const Schema = yup.object({
        rate: yup.number().required('Field is required'),
        creditor: yup.string(),
        currentRemainingDebt: yup
            .number()
            .typeError('Only numbers are allowed'),
        endOfTerm: yup.string(),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.otherLiablities
            ? applicantData.finance?.otherLiablities
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['otherLiablities']: { ...values },
                },
            });
            closeSideBar();
        },
    });
    return (
        <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>Rate</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='rate'
                        value={formik.values.rate}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.rate && formik.errors.rate}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>Creditor</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='creditor'
                        value={formik.values.creditor}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.creditor && formik.errors.creditor}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>
                        Current remaining debt
                    </label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='currentRemainingDebt'
                        value={formik.values.currentRemainingDebt}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.currentRemainingDebt &&
                            formik.errors.currentRemainingDebt}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <label className='f15w400 label_block'>End of term</label>
                    <TextField
                        fullWidth
                        size='small'
                        type='text'
                        className='w-100 c_input'
                        name='endOfTerm'
                        value={formik.values.endOfTerm}
                        onChange={formik.handleChange}
                    />
                    <Typography as='p' fontSize='13px' color='error.main'>
                        {formik.touched.endOfTerm && formik.errors.endOfTerm}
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

export default OtherLiabilities;
