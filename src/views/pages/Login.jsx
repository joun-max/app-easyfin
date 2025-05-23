import Image from 'next/image';

import Link from 'next/link';
import { login } from '@/services/api/auth';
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
  Container
} from '@mui/material';
import styles from '@/styles/Auth.module.css';
import AuthBanner from '@/images/finance-image.jpg';
import Logo from '@/images/logo.svg';
import { LoadingButton } from '@mui/lab';
import Translations from '@/layouts/components/Translations';

const Login = () => {
  const router = useRouter();

  const [loging, setLoging] = useState(false);
  const [showPassword, setShowPassword] = useState(true);
  const { setUser, setImpersonated } = useAuth();
  const schema = yup.object().shape({
    email: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.EMAIL_REQUIRED" />),
    password: yup.string().required(<Translations text="ERRORS.PASSWORD_REQUIRED" />)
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
    resolver: yupResolver(schema)
  });

  const submit = (data) => {
    setLoging(true);
    const { email, password } = data;
    window.localStorage.removeItem('applicationData');
    window.localStorage.removeItem('userParentData');
    window.localStorage.removeItem('userParentToken');
    setImpersonated(false);
    login({ email, password })
      .then((res) => {
        if (res && res.success) {
          setLoging(false);
          if (res.data.user.accountType === 'PARTNER') {
            console.log('userID', !res.data.user.roleId);
            if (!res.data.user.roleId) {
              router.push(`/companies`);
              return false;
            }
            localStorage.setItem('userData', JSON.stringify(res.data.user));
            localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));

            setUser({
              ...res.data.user,
              accessToken: res.data.accessToken,
              role: 'admin'
            });

            if (!res.data.user.emailVerified) {
              toast.error(<Translations text="TOAST_MSG.EMAIL_NOT_VERIFIED" />, {
                position: toast.POSITION.BOTTOM_LEFT
              });
            } else {
              toast.success(<Translations text="TOAST_MSG.LOGIN_SUCCESSFULL" />, {
                position: toast.POSITION.BOTTOM_LEFT
              });
              if (res.data.user.roleId) {
                router.push('/dashboard');
              } else {
                router.push(`/companies`);
              }
            }
          } else {
            toast.error('Unauthorized login', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            router.push('/signin');
          }
        } else if (res && !res.success) {
          setLoging(false);
          if (res.error.code === 'NOT_FOUND') {
            toast.error(<Translations text="TOAST_MSG.EMAIL_NOT_REGISTER" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else if (res.error.code === 'INCORRECT_PASSWORD') {
            toast.error(<Translations text="TOAST_MSG.INCORRECT_PASSWORD" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else if (res?.error?.code === 'INACTIVE_USER') {
            toast.error('Konto ist nicht aktiv', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            toast.error(<Translations text="TOAST_MSG.SOMTHING_WENT_WRONG" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        } else {
          setLoging(false);
          toast.error('Bad connection', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoging(false);

        toast.error(<Translations text="TOAST_MSG.LOGIN_FALIED" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  return (
    <Container maxWidth="lg">
      <Grid container overflow={'hidden'} spacing={4}>
        <Grid item xs={12} sm={6}>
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
                      <Typography as="label" variant="body2" className={styles.required}>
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
                            error={!!errors.email}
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
                        variant="body2"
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
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    aria-label="toggle password visibility"
                                    onClick={() => setShowPassword((prevState) => !prevState)}>
                                    {showPassword ? (
                                      <Icon icon="mdi:eye-off-outline" />
                                    ) : (
                                      <Icon icon="mdi:eye-outline" />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                            error={!!errors.password}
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
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap={'wrap'}>
                      <Box className="">
                        <FormGroup>
                          <Controller
                            name="keepLogedIn"
                            control={control}
                            render={({ field: { onChange } }) => (
                              <FormControlLabel
                                sx={{ fontSize: '14px' }}
                                control={<Checkbox onChange={onChange} />}
                                label=" Keep me logged in"
                              />
                            )}
                          />
                        </FormGroup>
                      </Box>
                      <Box>
                        <Link
                          href={`${process.env.PUBLIC_URL}/forgot-password`}
                          className="no_styles">
                          <Typography as="span" color="primary.main">
                            Forget Password?
                          </Typography>
                        </Link>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    {loging && (
                      <LoadingButton
                        loading
                        variant="outlined"
                        sx={{ textTransform: 'initial', width: '100%' }}>
                        Login
                      </LoadingButton>
                    )}
                    {!loging && (
                      <Button
                        fullWidth
                        variant="contained"
                        sx={{ textTransform: 'initial' }}
                        type="submit">
                        Login
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Stack>
        </Grid>
        <Grid
          item
          xs={12}
          sm={6}
          position="relative"
          sx={{ margin: 'auto', display: { xs: 'none', sm: 'block' } }}>
          {/* <Box className='auth_banner'></Box> */}
          <Image
            src={AuthBanner}
            width={400}
            height={750}
            alt="banner"
            style={{ height: 'auto', width: '100%' }}
          />
        </Grid>
      </Grid>

      <ToastContainer theme="colored" />
    </Container>
  );
};

export default Login;
