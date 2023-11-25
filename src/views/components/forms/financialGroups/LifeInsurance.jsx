import {
    Box,
    Button,
    Grid,
    Typography,
    TextField,
    Stack,
    IconButton,
} from '@mui/material';
import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';

function LifeInsurance({ closeSideBar,index }) {
    const { applicantData, setApplicantData } = useAuth();
    useEffect(()=>{console.log("INDEX",5,index)},[])

    const initialState = {
        lifeInsurance: [
            {
                redemptionValue: '',
                bonus: '',
            },
        ],
    };
    const Schema = yup.object({
        lifeInsurance: yup.array().of(
            yup.object().shape({
                redemptionValue: yup.number().required('Field is required'),
                bonus: yup.number().typeError('Only numbers are allowed'),
            })
        ),
    });
    const formik = useFormik({
        initialValues: applicantData.finance?.lifeInsurance
            ? { lifeInsurance: index ?  applicantData.finance?.lifeInsurance.find((it,i) => index===i) : applicantData.finance?.lifeInsurance }
            : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['lifeInsurance']: [...values.lifeInsurance],
                },
            });
            closeSideBar();
        },
    });

    const addAnother = () => {
        formik.setTouched({});
        formik.setErrors({});

        let index = formik.values.lifeInsurance.length;

        formik.setFieldValue(`lifeInsurance[${index}]`, {
            redemptionValue: '',
            bonus: '',
        });
    };

    const removeinsurance = (index) => {
        let rwv = formik.values.lifeInsurance.filter((item, i) => i !== index);

        formik.setFieldValue(`lifeInsurance`, rwv);
    };

    return (
        <form onSubmit={formik.handleSubmit}>
           
            <Grid container spacing={3}>
                {formik.values.lifeInsurance.map((item, index) => {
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
                                        {formik.values.lifeInsurance.length >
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
                                        Redemption value
                                    </label>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        type='number'
                                        className='w-100 c_input'
                                        name={`lifeInsurance[${index}].redemptionValue`}
                                        value={
                                            formik.values.lifeInsurance[index]
                                                .redemptionValue
                                        }
                                        onChange={formik.handleChange}
                                        error={
                                            formik.touched.lifeInsurance &&
                                            Boolean(
                                                formik.errors.lifeInsurance?.[0]
                                                    ?.redemptionValue
                                            )
                                        }
                                        helperText={
                                            formik.touched.lifeInsurance &&
                                            formik.errors.lifeInsurance?.[index]
                                                ?.redemptionValue
                                        }
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <label className='f15w400 label_block'>
                                        Bonus
                                    </label>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        type='number'
                                        className='w-100 c_input'
                                        name={`lifeInsurance[${index}].bonus`}
                                        value={
                                            formik.values.lifeInsurance[index]
                                                .bonus
                                        }
                                        onChange={formik.handleChange}
                                        error={
                                            formik.touched.lifeInsurance &&
                                            Boolean(
                                                formik.errors.lifeInsurance?.[0]
                                                    ?.bonus
                                            )
                                        }
                                        helperText={
                                            formik.touched.lifeInsurance &&
                                            formik.errors.lifeInsurance?.[index]
                                                ?.bonus
                                        }
                                    />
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

export default LifeInsurance;
