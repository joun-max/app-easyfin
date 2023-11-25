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
  Tooltip
} from '@mui/material';
import styles from '@/styles/Auth.module.css';
import AuthBanner from '@/images/AuthBanner.png';
import Logo from '@/images/logo.svg';

const Login = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(true);
  const { setUser } = useAuth();
  const schema = yup.object().shape({
    email: yup.string().email('Invalid email').required('Email field id required'),
    password: yup.string().required('Password field is required')
  });
  const defaultValues = {
    password: '',
    email: '',
    keepLogedIn: false
  };
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  });

  const submit = (data) => {
    setLoading(true);
    // const { email, password } = data;

    localStorage.setItem(
      'userData',
      JSON.stringify({
        id: '655dc957760be7e29597e847',
        email: 'john.doe303@yopmail.com'
      })
    );
    localStorage.setItem(
      'accessToken',
      JSON.stringify(
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImpvaG4uZG9lMzAzQHlvcG1haWwuY29tIiwidXNlcklEIjoiNjU1ZGM5NTc3NjBiZTdlMjk1OTdlODQ3IiwiYWNjb3VudFR5cGUiOiJQQVJUTkVSIiwiZW1haWxWZXJpZmllZCI6dHJ1ZSwiaWF0IjoxNzAwOTAxNjQzfQ.0sw5_ki2HhU37pqr7GWdWT-PRB-c6qw8mp_kZam3ue8'
      )
    );
    toast.success('Logged in successfully', {
      position: toast.POSITION.BOTTOM_LEFT
    });
    setUser({
      id: '655dc957760be7e29597e847',
      email: 'john.doe303@yopmail.com',
      accessToken:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImpvaG4uZG9lMzAzQHlvcG1haWwuY29tIiwidXNlcklEIjoiNjU1ZGM5NTc3NjBiZTdlMjk1OTdlODQ3IiwiYWNjb3VudFR5cGUiOiJQQVJUTkVSIiwiZW1haWxWZXJpZmllZCI6dHJ1ZSwiaWF0IjoxNzAwOTAxNjQzfQ.0sw5_ki2HhU37pqr7GWdWT-PRB-c6qw8mp_kZam3ue8',
      role: 'admin'
    });
    router.push(`/dashboard`);
    // Auth.login({ email, password })
    //   .then((res) => {
    //     console.log('ERRRRR', res);
    //     if (res && res.success) {
    //       setLoading(false);
    //       localStorage.setItem(
    //         'userData',
    //         JSON.stringify({
    //           id: '655dc957760be7e29597e847',
    //           email: 'john.doe303@yopmail.com'
    //         })
    //       );
    //       localStorage.setItem(
    //         'accessToken',
    //         JSON.stringify(
    //           'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImpvaG4uZG9lMzAzQHlvcG1haWwuY29tIiwidXNlcklEIjoiNjU1ZGM5NTc3NjBiZTdlMjk1OTdlODQ3IiwiYWNjb3VudFR5cGUiOiJQQVJUTkVSIiwiZW1haWxWZXJpZmllZCI6dHJ1ZSwiaWF0IjoxNzAwOTAxNjQzfQ.0sw5_ki2HhU37pqr7GWdWT-PRB-c6qw8mp_kZam3ue8'
    //         )
    //       );
    //       toast.success('Logged in successfully', {
    //         position: toast.POSITION.BOTTOM_LEFT
    //       });
    //       setUser({
    //         id: '655dc957760be7e29597e847',
    //         email: 'john.doe303@yopmail.com',
    //         accessToken:
    //           'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImpvaG4uZG9lMzAzQHlvcG1haWwuY29tIiwidXNlcklEIjoiNjU1ZGM5NTc3NjBiZTdlMjk1OTdlODQ3IiwiYWNjb3VudFR5cGUiOiJQQVJUTkVSIiwiZW1haWxWZXJpZmllZCI6dHJ1ZSwiaWF0IjoxNzAwOTAxNjQzfQ.0sw5_ki2HhU37pqr7GWdWT-PRB-c6qw8mp_kZam3ue8',
    //         role: 'admin'
    //       });
    //       router.push(`/dashboard`);
    //     } else if (res && !res.success) {
    //       setLoading(false);
    //       if (res.error.message === 'NOT_FOUND') {
    //         toast.error('Email is not registered with us.', {
    //           position: toast.POSITION.BOTTOM_LEFT
    //         });
    //       } else if (res.error.code === '"INCORRECT_PASSWORD"') {
    //         toast.error('Incorrect Password ', {
    //           position: toast.POSITION.BOTTOM_LEFT
    //         });
    //       } else {
    //         toast.error('Somthing went wrong ', {
    //           position: toast.POSITION.BOTTOM_LEFT
    //         });
    //       }
    //     } else {
    //       setLoading(false);
    //       toast.error('Bad connection', {
    //         position: toast.POSITION.BOTTOM_LEFT
    //       });
    //     }
    //   })
    //   .catch((err) => {
    //     toast.error('Login failed !', {
    //       position: toast.POSITION.BOTTOM_LEFT
    //     });
    //   });
  };
  return (
    <>
      <Grid container spacing={4} overflow={'hidden'}>
        <Grid item xs={12} sm={12} md={6}>
          <Stack
            direction="row"
            className={`${styles.user_data_section}`}
            sx={{ position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ margin: 'auto', position: 'relative' }} className={`${styles.form_wrapper}`}>
              <Box textAlign="center">
                <Image src={Logo} alt="logo" width={300} height={70} style={{ width: '100%' }} />
              </Box>

              <form
                noValidate
                onSubmit={handleSubmit(submit)}
                className="user-data-form mt-40 lg-mt-30">
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <FormControl fullWidth className="input-group-meta mb-25">
                      <Typography as="label" className={styles.required}>
                        Email
                      </Typography>
                      <Controller
                        name="email"
                        control={control}
                        render={({ field: { value, onChange, onBlur } }) => (
                          <TextField
                            size="small"
                            type="email"
                            value={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            error={errors.email}
                            helperText={errors.email && errors.email.message}
                          />
                        )}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth className="input-group-meta mb-25">
                      <Typography
                        as="label"
                        className={styles.required}
                        sx={{ position: 'relative' }}>
                        Password
                        <Tooltip
                          position="top"
                          title={
                            <>
                              Your password must meet following criteria:
                              <ul
                                style={{
                                  listStyle: 'disc',
                                  marginLeft: '1rem'
                                }}>
                                <li
                                  style={{
                                    padding: '3px 0'
                                  }}>
                                  Atleast 8 characters long.
                                </li>
                                <li
                                  style={{
                                    paddingBottom: '3px'
                                  }}>
                                  Atleast one capital letter(AZ).
                                </li>
                                <li
                                  style={{
                                    paddingBottom: '3px'
                                  }}>
                                  Atleast one lowercase letter(az).
                                </li>
                                <li
                                  style={{
                                    paddingBottom: '3px'
                                  }}>
                                  Atleast one digit(0-9).
                                </li>
                                <li
                                  style={{
                                    paddingBottom: '3px'
                                  }}>
                                  Atleast one special characters(@#$%^*!).
                                </li>
                              </ul>
                            </>
                          }>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: '75px',
                              top: 0
                            }}>
                            <Icon icon="charm:info" />
                          </Box>
                        </Tooltip>
                      </Typography>
                      <Controller
                        name="password"
                        control={control}
                        render={({ field: { value, onChange, onBlur } }) => (
                          <TextField
                            size="small"
                            type={showPassword ? 'password' : 'text'}
                            value={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    aria-label="toggle password visibility"
                                    onClick={() => setShowPassword((prevState) => !prevState)}>
                                    {showPassword ? (
                                      <Icon icon="tabler:eye-closed" />
                                    ) : (
                                      <Icon icon="tabler:eye" />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                            error={errors.password}
                            helperText={errors.password && errors.password.message}
                          />
                        )}
                      />
                      {/* {errors.password && (
                                        <small className='text-danger'>
                                            {errors.password.message}
                                        </small>
                                    )} */}
                    </FormControl>
                  </Grid>

                  <Grid item xs={12}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box className="form-check form-check-inline">
                        <FormGroup>
                          <Controller
                            name="keepLogedIn"
                            control={control}
                            render={({ field: { value, onChange, onBlur } }) => (
                              <FormControlLabel
                                control={<Checkbox onChange={onChange} />}
                                label=" Keep me logged in"
                              />
                            )}
                          />
                        </FormGroup>
                      </Box>
                      <Box>
                        <Link href="/forgot-password" className="no_styles">
                          <Typography as="span" color="primary.main">
                            Forget Password?
                          </Typography>
                        </Link>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      sx={{ textTransform: 'initial' }}
                      type="submit">
                      Login
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </Box>
            <Backdrop open={loading}>
              <CircularProgress />
            </Backdrop>
          </Stack>
        </Grid>
        <Grid item xs={12} sm={12} md={6} position="relative">
          <Image src={AuthBanner} fill={1} alt="banner" />
        </Grid>
      </Grid>

      <ToastContainer theme="colored" />
    </>
  );
};

export default Login;
