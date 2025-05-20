import Translations from '@/layouts/components/Translations';
import { quickPartner } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
import {
  Box,
  Stack,
  Typography,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Paper
} from '@mui/material';
import { useFormik } from 'formik';
import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import * as yup from 'yup';

const NewPartner = () => {
  const [loading, setLoading] = useState(false);
  const firstNameRef = useRef();
  const Schema = yup.object().shape({
    firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    email: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    phone: yup.number().typeError(<Translations text="ERRORS.PHONE_ONLY_NUMBER" />)
  });
  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: ''
    },
    validationSchema: Schema,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      let sentData = {
        firstName: values?.firstName,
        lastName: values?.lastName,
        email: values?.email,
        phone: values?.phone
      };

      let res = await quickPartner(sentData);

      if (res && res.success) {
        formik.resetForm();
        toast.success('Partner created successfully');
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Somthing went wrong');
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (firstNameRef.current) firstNameRef.current.focus();
  }, []);

  if (LocalServices.getServices('user')?.roleData?.role === 'OWNER') {
    return (
      <>
        <Stack direction="row" justifyContent="space-between" mb={5}>
          <Box>
            <Typography as="h3" variant="h5">
              Add new Partner
            </Typography>
          </Box>
          <Box>
            <Link href="/partner/list">
              <Button variant="outlined" sx={{ textTransform: 'initial' }}>
                View partners
              </Button>
            </Link>
          </Box>
        </Stack>
        <Paper sx={{ padding: 8, width: { xs: '90%', sm: '60%' } }}>
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <Typography a="p" variant="label1" mb={1}>
                  <Translations text="COMMON.FIRST_NAME" />
                </Typography>
                <TextField
                  size="small"
                  name="firstName"
                  value={formik.values?.firstName}
                  onChange={formik.handleChange}
                  error={formik.touched.firstName && Boolean(formik.errors?.firstName)}
                  helperText={formik.touched.firstName && formik.errors?.firstName}
                  InputProps={{
                    inputRef: firstNameRef
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography a="p" variant="label1" mb={1}>
                  <Translations text="COMMON.LAST_NAME" />
                </Typography>
                <TextField
                  size="small"
                  name="lastName"
                  value={formik.values?.lastName}
                  onChange={formik.handleChange}
                  error={formik.touched.lastName && Boolean(formik.errors?.lastName)}
                  helperText={formik.touched.lastName && formik.errors?.lastName}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography a="p" variant="label1" mb={1}>
                  <Translations text="COMMON.EMAIL" />
                </Typography>
                <TextField
                  size="small"
                  name="email"
                  value={formik.values?.email}
                  onChange={formik.handleChange}
                  error={formik.touched.email && Boolean(formik.errors?.email)}
                  helperText={formik.touched.email && formik.errors?.email}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography a="p" variant="label1" mb={1}>
                  <Translations text="COMMON.PHONE" />
                </Typography>
                <TextField
                  size="small"
                  name="phone"
                  value={formik.values?.phone}
                  onChange={formik.handleChange}
                  error={formik.touched.phone && Boolean(formik.errors?.phone)}
                  helperText={formik.touched.phone && formik.errors?.phone}
                />
              </Grid>

              <Grid item xs={12}>
                <Button variant="contained" type="submit" disabled={loading}>
                  <Translations text="COMMON.SUBMIT" />{' '}
                  {loading && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
        <ToastContainer position="bottom-left" />
      </>
    );
  } else {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        minHeight={'80vh'}>
        <CircularProgress />
      </Stack>
    );
  }
};

export default NewPartner;
