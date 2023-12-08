import Image from 'next/image';

import Link from 'next/link';
import Auth from '@/services/api/auth';
import { Icon } from '@iconify/react';
// ** Third Party Imports
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect, useState } from 'react';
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
  Container
} from '@mui/material';
import styles from '@/styles/Auth.module.css';
import AuthBanner from '@/images/AuthBanner.png';

const ResetPassword = (props) => {
  const [showPassword, setShowPassword] = useState(true);
  const [showCPassword, setShowCPassword] = useState(true);
  const [tokenError, setTokenError] = useState(false);
  const [email, setEmail] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const schema = yup.object().shape({
    password: yup
      .string()
      .required('Please Enter your password')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/,
        'Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character'
      ),
    confirmPassword: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match')
  });
  const defaultValues = {
    password: '',
    confirmPassword: ''
  };
  const {
    control,
    setError,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    if (!props.id) {
      setTokenError(true);
    }

    if (props.data && props.data.message === '"tokenInvalidOrExpired"') {
      setTokenError(true);
    } else if (props.data && props.data.code === 200) {
      setEmail(props.data.message.email);
    } else {
      setTokenError(true);
    }
  }, []);

  const onSubmit = (data) => {
    const { password } = data;
    if (email) {
      Auth.resetPassword({ password, token: props.id })
        .then((res) => {
          if (res && res.code) {
            toast.success('Password reset success', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setResetSuccess(true);
            reset();
          } else {
            toast.error(res.data.data.message, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          toast.error('Password reset failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } else {
      setTokenError(true);
    }
  };
  return (
    <Container maxWidth="lg">
      <Grid container>
        <Grid item xs={12} sm={12} md={6}>
          {tokenError && (
            <Stack
              direction="column"
              className={`${styles.user_data_section}`}
              sx={{ position: 'relative' }}
              justifyContent="center">
              <Box textAlign="center">
                <Typography as="h2" variant="h2" fontWeight={600} mb={3}>
                  Invalid password reset token or email is not registered with us.
                </Typography>
                <Typography as="p">
                  Click to resend the reset link
                  <Link href="/forgot-password" className="no_styles">
                    <Typography as="p">Forgot password</Typography>
                  </Link>
                </Typography>
              </Box>
            </Stack>
          )}
          {!tokenError && (
            <Stack
              direction="row"
              className={`${styles.user_data_section}`}
              sx={{ position: 'relative' }}>
              <Box
                sx={{ margin: 'auto', position: 'relative' }}
                className={`${styles.form_wrapper}`}>
                <Box textAlign="center">
                  <Typography as="h2" variant="h2" fontWeight={600} mb={3}>
                    Reset password
                  </Typography>
                </Box>

                <form
                  noValidate
                  onSubmit={handleSubmit(onSubmit)}
                  className="user-data-form mt-40 lg-mt-30">
                  <Grid container spacing={4}>
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <Typography as="label" className={styles.required} color="text.primary">
                          New password
                        </Typography>
                        <Controller
                          name="password"
                          control={control}
                          render={({ field: { value, onChange, onBlur } }) => (
                            <TextField
                              size="small"
                              tabIndex={`0`}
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
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth className="input-group-meta mb-25">
                        <Typography as="label" className={styles.required} color="text.primary">
                          Re-type new Password
                        </Typography>
                        <Controller
                          name="confirmPassword"
                          control={control}
                          render={({ field: { value, onChange, onBlur } }) => (
                            <TextField
                              size="small"
                              tabIndex={`1`}
                              type={showCPassword ? 'password' : 'text'}
                              value={value}
                              onChange={onChange}
                              onBlur={onBlur}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      aria-label="toggle password visibility"
                                      onClick={() => setShowCPassword((prevState) => !prevState)}>
                                      {showCPassword ? (
                                        <Icon icon="tabler:eye-closed" />
                                      ) : (
                                        <Icon icon="tabler:eye" />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                              error={errors.confirmPassword}
                              helperText={errors.confirmPassword && errors.confirmPassword.message}
                            />
                          )}
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <Button variant="contained" fullWidth type="submit">
                        Submit
                      </Button>
                    </Grid>
                    {resetSuccess && (
                      <Grid item xs={12}>
                        <Box sx={{ background: '#d6f7d6' }} p={2}>
                          <Typography as="p">
                            Password has been reset successfully. Please{' '}
                            <Link href="/signin" className="no_styles">
                              Login
                            </Link>
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </form>
              </Box>
            </Stack>
          )}
        </Grid>
        <Grid item xs={12} sm={12} md={6} position={'relative'}>
          <Image src={AuthBanner} fill={1} alt="banner" />
        </Grid>
      </Grid>

      <ToastContainer />
    </Container>
  );
};

export default ResetPassword;

export async function getServerSideProps(context) {
  const res = await fetch(`https://api.dev.easyfin.io/v1/password/token/verify`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      token: context.query.id
    }
  });
  const data = await res.json();

  return { props: { id: context.query.id, data: data } };
}
