import { Box, Button, Grid, TextField, Typography,Stack,IconButton } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';


function BuildingSavingsContractForm({ closeSideBar }) {
    const { applicantData, setApplicantData } = useAuth();
    const initialState = {
        buildingSavings: [
            {
                amountSaved: '',
                savingscontribution: '',
            },
        ],
    };

    const Schema = yup.object({
        buildingSavings: yup.array().of(
            yup.object().shape({
                amountSaved: yup.number().required('Field is required'),
                savingscontribution: yup.number().required('Field is required'),
            })
        ),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.buildingSavings
            ? { buildingSavings: applicantData.finance?.buildingSavings }
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['buildingSavingContract']: [...values.buildingSavings],
                },
            });
            closeSideBar();
        },
    });

    const addAnother = () => {
        formik.setTouched({});
        formik.setErrors({});

        let index = formik.values.buildingSavings.length;

        formik.setFieldValue(`buildingSavings[${index}]`, {
            amountSaved: '',
            savingscontribution: '',
        });
    };

    const removeinsurance = (index) => {
        let rwv = formik.values.buildingSavings.filter(
            (item, i) => i !== index
        );

        formik.setFieldValue(`buildingSavings`, rwv);
    };

    return (
        <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3}>
                {formik.values.buildingSavings.map((item, index) => {
                    return (
                        <Grid
                            item
                            xs={12}
                            key={index}
                            sx={{ background: '#f7f7f7' }}
                            p={3}
                            mb={2}
                        >
                            <Grid container spacing={3}>
                            <Grid item xs={12}>
                                    <Stack
                                        direction='row'
                                        justifyContent='space-between'
                                    >
                                        <Typography as='p' className='f15w400'>
                                            Insurance {index + 1}
                                        </Typography>
                                        {formik.values.buildingSavings.length >
                                            1 && (
                                            <IconButton
                                                onClick={() =>
                                                    removeinsurance(index)
                                                }
                                            >
                                                <Icon
                                                    icon='carbon:trash-can'
                                                    width={15}
                                                />
                                            </IconButton>
                                        )}
                                    </Stack>
                                </Grid>
                                <Grid item xs={12}>
                                    <label className='f15w400 label_block'>
                                        Amount saved
                                    </label>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        type='text'
                                        className='w-100 c_input'
                                        name={`buildingSavings[${index}].amountSaved`}
                                        value={
                                            formik.values.buildingSavings[index]
                                                .amountSaved
                                        }
                                        onChange={formik.handleChange}
                                        error={
                                            formik.touched.buildingSavings &&
                                            Boolean(
                                                formik.errors.buildingSavings?.[0]
                                                    ?.amountSaved
                                            )
                                        }
                                        helperText={
                                            formik.touched.buildingSavings &&
                                            formik.errors.buildingSavings?.[index]
                                                ?.amountSaved
                                        }
                                    />
                                   
                                </Grid>
                                <Grid item xs={12}>
                                    <label className='f15w400 label_block'>
                                        Savings contribution
                                    </label>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        type='text'
                                        className='w-100 c_input'
                                        name={`buildingSavings[${index}].savingscontribution`}
                                        value={
                                            formik.values.buildingSavings[index]
                                                .savingscontribution
                                        }
                                        onChange={formik.handleChange}
                                        error={
                                            formik.touched.buildingSavings &&
                                            Boolean(
                                                formik.errors.buildingSavings?.[0]
                                                    ?.savingscontribution
                                            )
                                        }
                                        helperText={
                                            formik.touched.buildingSavings &&
                                            formik.errors.buildingSavings?.[index]
                                                ?.savingscontribution
                                        }
                                    />
                                    <Typography
                                        as='p'
                                        fontSize='13px'
                                        color='error.main'
                                    >
                                        {formik.touched.savingscontribution &&
                                            formik.errors.savingscontribution}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Grid>
                    );
                })}
                 <Grid item xs={12}>
                    {!formik.values.length <= 3 && (
                        <Button
                            size='small'
                            variant='text'
                            sx={{ textTransform: 'initial' }}
                            onClick={addAnother}
                        >
                            <Icon
                                icon='carbon:add-large'
                                style={{ marginRight: '8px' }}
                            />
                            Add another insurance
                        </Button>
                    )}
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

export default BuildingSavingsContractForm;
