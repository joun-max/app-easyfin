import Image from 'next/image';

import Link from 'next/link';
import Auth from '@/services/api/auth';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
// ** Third Party Imports
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState } from 'react';
import { useRouter } from 'next/router';
import {
    Backdrop,
    CircularProgress,
    Stack,
    Box,
    Typography,
    Grid,
    TextField,
    FormControl,
    InputAdornment,
    IconButton,
    Button,
    FormGroup,
    FormControlLabel,
    Checkbox,
    Tooltip,
    Container,
} from '@mui/material';
import styles from '@/styles/Auth.module.css';
import AuthBanner from '@/images/AuthBanner.png';


const ResetPassword = () => {
    const [showPassword, setShowPassword] = useState(true);
    const [showCPassword, setShowCPassword] = useState(true);
    const schema = yup.object().shape({
        password: yup
            .string()
            .required('Please Enter your password')
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/,
                'Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character'
            ),
        confirmPassword: yup
            .string()
            .oneOf([yup.ref('password'), null], 'Passwords must match'),
    });
    const defaultValues = {
        password: '',
        email: '',
        keepLogedIn: false,
    };
    const {
        control,
        setError,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues,
        mode: 'onBlur',
        resolver: yupResolver(schema),
    });

    const onSubmit = (data) => {
        const { password } = data;
        Auth.resetPassword({ password, email: 'joun@dmaxos.com' })
            .then((res) => {
                console.log(res.status);
                if (res.success) {
                    toast.success('Password reset success', {
                        position: toast.POSITION.BOTTOM_LEFT,
                    });
                    reset();
                } else {
                    toast.error(res.data.data.message, {
                        position: toast.POSITION.BOTTOM_LEFT,
                    });
                }
            })
            .catch((err) => {
                toast.error('Password reset failed', {
                    position: toast.POSITION.BOTTOM_LEFT,
                });
            });
        // console.log(res)
    };
    return (
        <Container maxWidth='lg'>
            <Grid container>
                <Grid item xs={12} sm={12} md={6}>
                    <Stack
                        direction='row'
                        className={`${styles.user_data_section}`}
                        sx={{ position: 'relative' }}
                    >
                        <Box
                            sx={{ margin: 'auto', position: 'relative' }}
                            className={`${styles.form_wrapper}`}
                        >
                            <Box textAlign='center'>
                                <Typography
                                    as='h2'
                                    variant='h2'
                                    fontWeight={600}
                                    mb={3}
                                >
                                    Reset password
                                </Typography>
                            </Box>

                            <form
                                noValidate
                                onSubmit={handleSubmit(onSubmit)}
                                className='user-data-form mt-40 lg-mt-30'
                            >
                                <Grid container spacing={4}>
                                    <Grid item xs={12}>
                                        <FormControl fullWidth>
                                            <Typography
                                                as='label'
                                                className={styles.required}
                                                color='text.primary'
                                            >
                                                New password
                                            </Typography>
                                            <Controller
                                                name='password'
                                                control={control}
                                                render={({
                                                    field: {
                                                        value,
                                                        onChange,
                                                        onBlur,
                                                    },
                                                }) => (
                                                    <TextField
                                                        size='small'
                                                        tabIndex={`0`}
                                                        type={
                                                            showPassword
                                                                ? 'password'
                                                                : 'text'
                                                        }
                                                        value={value}
                                                        onChange={onChange}
                                                        onBlur={onBlur}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position='end'>
                                                                    <IconButton
                                                                        aria-label='toggle password visibility'
                                                                        onClick={() =>
                                                                            setShowPassword(
                                                                                (
                                                                                    prevState
                                                                                ) =>
                                                                                    !prevState
                                                                            )
                                                                        }
                                                                    >
                                                                        {showPassword ? (
                                                                            <Icon icon="mdi:eye-off-outline" />
                                                                        ) : (
                                                                            <Icon icon="mdi:eye-outline" />
                                                                        )}
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                        error={errors.password}
                                                        helperText={
                                                            errors.password &&
                                                            errors.password
                                                                .message
                                                        }
                                                    />
                                                )}
                                            />
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControl
                                            fullWidth
                                            className='input-group-meta mb-25'
                                        >
                                            <Typography
                                                as='label'
                                                className={styles.required}
                                                color='text.primary'
                                            >
                                                Re-type new Password
                                            </Typography>
                                            <Controller
                                                name='confirmPassword'
                                                control={control}
                                                render={({
                                                    field: {
                                                        value,
                                                        onChange,
                                                        onBlur,
                                                    },
                                                }) => (
                                                    <TextField
                                                        size='small'
                                                        tabIndex={`1`}
                                                        type={
                                                            showCPassword
                                                                ? 'password'
                                                                : 'text'
                                                        }
                                                        value={value}
                                                        onChange={onChange}
                                                        onBlur={onBlur}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position='end'>
                                                                    <IconButton
                                                                        aria-label='toggle password visibility'
                                                                        onClick={() =>
                                                                            setShowCPassword(
                                                                                (
                                                                                    prevState
                                                                                ) =>
                                                                                    !prevState
                                                                            )
                                                                        }
                                                                    >
                                                                        {showCPassword ? (
                                                                            <Icon icon="mdi:eye-off-outline" />
                                                                        ) : (
                                                                            <Icon icon="mdi:eye-outline" />
                                                                        )}
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                        error={
                                                            errors.confirmPassword
                                                        }
                                                        helperText={
                                                            errors.confirmPassword &&
                                                            errors
                                                                .confirmPassword
                                                                .message
                                                        }
                                                    />
                                                )}
                                            />
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Button variant='contained' fullWidth>
                                            Submit
                                        </Button>
                                    </Grid>
                                </Grid>
                            </form>
                        </Box>
                    </Stack>
                </Grid>
                <Grid item xs={12} sm={12} md={6} position={'relative'}>
                    <Image src={AuthBanner} fill={1} alt='banner' />
                </Grid>
            </Grid>
            <ToastContainer />
        </Container>
    );
};

export default ResetPassword;
