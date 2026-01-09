import Image from 'next/image';

import { forgotPassword } from '@/services/api/auth';

// ** Third Party Imports
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useEffect } from 'react';

import {
  Backdrop,
  CircularProgress,
  Stack,
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  Button,
  Container
} from '@mui/material';
import styles from '@/styles/Auth.module.css';
import AuthBanner from '@/images/AuthBanner.png';
import { useRouter } from 'next/router';
import LocalServices from '@/services/LocalServices';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const route = useRouter();

  useEffect(() => {
    if (LocalServices.getServices('token')) {
      route.push('/companies');
    }
  }, []);
  const schema = yup.object().shape({
    email: yup.string().email('Invalid email').required('Email field id required')
  });
  const defaultValues = {
    email: ''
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

  const onSubmit = (data) => {
    const { email } = data;
    setLoading(true);
    forgotPassword({ email })
      .then((res) => {
        setLoading(false);
        if (res && res.success) {
          setEmailSent(true);
          toast.success('Mail sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          setEmailSent(false);
          toast.error('Email not registed with us', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }

        // reset();
      })
      .catch(() => {
        setLoading(false);
        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };
  return (
    <Container maxWidth="lg">
      <Grid container>
        <Grid xs={12} sm={12} md={6}>
          <Stack
            direction="row"
            className={`${styles.user_data_section}`}
            sx={{ position: 'relative' }}>
            <Box sx={{ margin: 'auto', position: 'relative' }} className={`${styles.form_wrapper}`}>
              <Box textAlign="center">
                <Typography as="h2" variant="h4" fontWeight={600} mb={3}>
                  Forgot Password
                </Typography>
                <Typography as="p" mb={5} textAlign="center">
                  Please enter your email, will send an verification link to reset your password
                </Typography>
              </Box>

              <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="user-data-form mt-40 lg-mt-30">
                <Grid container spacing={4} className="row">
                  <Grid item xs={12}>
                    <FormControl fullWidth className="input-group-meta mb-25">
                      <Typography as="label" className={styles.required} color="text.primary">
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
                          />
                        )}
                      />
                      {errors.email && (
                        <Typography
                          as="small"
                          className="text-danger"
                          color="#f00"
                          fontSize={'14px'}>
                          {errors.email.message}
                        </Typography>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Button variant="contained" type="submit" fullWidth>
                      Submit
                    </Button>
                    {emailSent && (
                      <Box sx={{ backgroundColor: '#d6f7d6' }} mt={5} p={2}>
                        <Typography as="p">
                          Email has been sent with password reset link. Please click on that link to
                          reset your password
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Stack>
        </Grid>
        <Grid xs={12} sm={12} md={6} position="relative">
          <Image src={AuthBanner} fill={1} alt="banner" />
        </Grid>
      </Grid>
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </Container>
  );
};

export default ForgotPassword;
