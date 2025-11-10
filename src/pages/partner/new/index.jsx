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
  Paper,
  FormControl,
  Select,
  FormHelperText
} from '@mui/material';
import { useFormik } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import * as yup from 'yup';
import { countries, generateOptions } from '@/utils/hepler';
import { PartnerProfileTypeEnum } from '@/utils/LoanAppEnums';
import { AclSubjectEnum } from '@/configs/acl';

const NewPartner = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const firstNameRef = useRef();
  const Schema = yup.object().shape({
    firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    email: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    phone: yup.number().typeError(<Translations text="ERRORS.PHONE_ONLY_NUMBER" />),
    partnerType: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      street: '',
      zip: '',
      city: '',
      country: '',
      partnerType: ''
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
        phone: values?.phone,
        partnerType: values?.partnerType,
        address: {
          street: values.street,
          city: values.city,
          zip: values.zip,
          country: values.country
        }
      };

      let res = await quickPartner(sentData);

      if (res && res.success) {
        formik.resetForm();
        toast.success('Partner created successfully');
        router.push('/partner/list');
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
                <FormControl fullWidth>
                  <Typography a="p" variant="label1" mb={1}>
                    <Translations text="COMMON.FIRST_NAME" />
                  </Typography>
                  <TextField
                    fullWidth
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
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <Typography a="p" variant="label1" mb={1}>
                    <Translations text="COMMON.LAST_NAME" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    name="lastName"
                    value={formik.values?.lastName}
                    onChange={formik.handleChange}
                    error={formik.touched.lastName && Boolean(formik.errors?.lastName)}
                    helperText={formik.touched.lastName && formik.errors?.lastName}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <Typography a="p" variant="label1" mb={1}>
                    <Translations text="COMMON.EMAIL" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    name="email"
                    value={formik.values?.email}
                    onChange={formik.handleChange}
                    error={formik.touched.email && Boolean(formik.errors?.email)}
                    helperText={formik.touched.email && formik.errors?.email}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <Typography a="p" variant="label1" mb={1}>
                    <Translations text="COMMON.PHONE" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    name="phone"
                    value={formik.values?.phone}
                    onChange={formik.handleChange}
                    error={formik.touched.phone && Boolean(formik.errors?.phone)}
                    helperText={formik.touched.phone && formik.errors?.phone}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="label2">
                  <Translations text="COMMON.ADDRESS.STREET" />
                </Typography>
                <FormControl fullWidth>
                  <TextField
                    size="small"
                    fullWidth
                    name="street"
                    value={formik.values?.street}
                    onChange={formik.handleChange}
                    error={formik.touched.street && Boolean(formik.errors.street)}
                    helperText={formik.touched.street && formik.errors.street}
                  />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={4}>
                    <Typography as="label" variant="label2">
                      <Translations text="COMMON.ADDRESS.ZIP" />
                    </Typography>
                    <FormControl fullWidth>
                      <TextField
                        size="small"
                        fullWidth
                        name="zip"
                        value={formik.values?.zip}
                        onChange={formik.handleChange}
                        error={formik.touched.zip && Boolean(formik.errors.zip)}
                        helperText={formik.touched.zip && formik.errors.zip}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <Typography as="label" variant="label2">
                      <Translations text="COMMON.ADDRESS.CITY" />
                    </Typography>
                    <FormControl fullWidth>
                      <TextField
                        size="small"
                        fullWidth
                        name="city"
                        value={formik.values?.city}
                        onChange={formik.handleChange}
                        error={formik.touched.city && Boolean(formik.errors.city)}
                        helperText={formik.touched.city && formik.errors.city}
                      />
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="label2">
                  <Translations text="COMMON.ADDRESS.NATIONALITY" />
                </Typography>
                <FormControl
                  size="small"
                  fullWidth
                  error={formik.touched.country && Boolean(formik.errors.country)}>
                  <Select
                    size="small"
                    className="border_0 c_input"
                    name="country"
                    native
                    value={formik.values?.country}
                    onChange={formik.handleChange}>
                    <option value="" disabled>
                      <Translations text="COMMON.SELECT" />
                    </option>
                    {countries.map((country) => {
                      return (
                        <option value={country.code3} key={country.code}>
                          {country.label}
                        </option>
                      );
                    })}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="label2">
                  Partner type
                </Typography>
                <FormControl
                  size="small"
                  fullWidth
                  error={formik.touched.partnerType && Boolean(formik.errors.partnerType)}>
                  <Select
                    size="small"
                    className="border_0 c_input"
                    name="partnerType"
                    native
                    value={formik.values?.partnerType}
                    onChange={formik.handleChange}>
                    <option value="" disabled>
                      <Translations text="COMMON.SELECT" />
                    </option>
                    {Object.keys(PartnerProfileTypeEnum).map((type) => {
                      return (
                        <option value={type} key={type}>
                          {PartnerProfileTypeEnum[type]}
                        </option>
                      );
                    })}
                  </Select>
                  <FormHelperText error>
                    {formik.touched.partnerType && formik.errors.partnerType}
                  </FormHelperText>
                </FormControl>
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

NewPartner.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_SHOW };

export default NewPartner;
