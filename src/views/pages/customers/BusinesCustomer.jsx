import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import {
  FormControl,
  Grid,
  Typography,
  Button,
  FormHelperText,
  CircularProgress,
  Select,
  MenuItem
} from '@mui/material';
import React from 'react';
import { countries } from '@/utils/hepler';
import * as yup from 'yup';
import { Form, useFormik } from 'formik';
import { createNewCustomer } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';
import LocalServices from '@/services/LocalServices';

const BusinesCustomer = ({ partners }) => {
  const [loading, setLoading] = React.useState(false);
  const schema = yup.object().shape({
    email: yup
      .string()
      .email()
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    company: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    street: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    zip: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    city: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    country: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const formik = useFormik({
    initialValues: {
      '@type': 'BUSINESS',
      legalForm: '',
      company: '',
      contactPerson: '',
      email: '',
      phone: '',
      street: '',
      zip: '',
      city: '',
      country: '',
      origin: '',
      mediator: ''
    },
    validationSchema: schema,
    onSubmit: (values) => {
      let sentData = {
        email: values?.email,
        data: {
          '@type': values?.['@type'],
          legalForm: values?.legalForm,
          company: values?.company,
          contactPerson: values?.contactPerson,
          email: values?.email,
          mediator: values?.mediator,
          origin: values?.origin,
          contacts: [
            {
              '@type': 'EMAIL',
              value: values?.email,
              type: 'PRIVATE',
              stared: true
            },
            {
              '@type': 'TELEPHONE',
              value: values?.phone,
              type: 'PRIVATE',
              stared: true
            }
          ],
          addresses: [
            {
              type: 'FIRMA',
              street: values?.street,
              city: values?.city,
              zipCode: values?.zip,
              country: values?.country,
              isMain: true
            }
          ]
        }
      };
      createCustomer(sentData);
    }
  });

  const createCustomer = async (data) => {
    // debugger
    setLoading(true);
    try {
      let res = await createNewCustomer(data);
      if (res && res.success) {
        formik.resetForm();
        toast.success('Successfully created customer');
      } else {
        if (res && !res.success && res.response.data.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to create customer');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getAdvisorName = () => {
    let match = partners.find((partner) => partner?.id === formik.values?.advisor);

    if (match) {
      return match?.name;
    }
    if (formik?.values?.advisor === LocalServices.getServices('user').id) {
      return LocalServices.getServices('user').name;
    }
  };
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label2">
            Rechtsform
          </Typography>
          <FormControl
            fullWidth
            error={formik.touched.legalForm && Boolean(formik.errors.legalForm)}>
            <CsSelect
              displayEmpty
              name="legalForm"
              native
              value={formik.values?.legalForm}
              onChange={formik.handleChange}>
              <option value="" disabled>
                <Translations text="COMMON.SELECT" />
              </option>
              <option value="Einzelunternehmer">Einzelunternehmer</option>
              <option value="GbR">GbR</option>
              <option value="OHG">OHG</option>
              <option value="KG">KG</option>
              <option value="GmbH">GmbH</option>
              <option value="GmbH & Co KG">GmbH & Co KG</option>
              <option value="AG">AG</option>
              <option value="Limited">Limited</option>
              <option value="Sonstiges">Sonstiges</option>
              <option value="UG">UG</option>
              <option value="UG & Co KG">UG & Co KG</option>
              <option value="Verein">Verein</option>
            </CsSelect>
            <FormHelperText error>
              {formik.touched.legalForm && formik.errors.legalForm}
            </FormHelperText>
          </FormControl>{' '}
        </Grid>

        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                Firma
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="company"
                  value={formik.values?.company}
                  onChange={formik.handleChange}
                  error={formik.touched.company && Boolean(formik.errors.company)}
                  helperText={formik.touched.company && formik.errors.company}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                Ansprechpartner
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="contactPerson"
                  value={formik.values?.contactPerson}
                  onChange={formik.handleChange}
                  error={formik.touched.contactPerson && Boolean(formik.errors.contactPerson)}
                  helperText={formik.touched.contactPerson && formik.errors.contactPerson}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                <Translations text="COMMON.EMAIL" />
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="email"
                  value={formik.values?.email}
                  onChange={formik.handleChange}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                <Translations text="COMMON.PHONE" />
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="phone"
                  value={formik.values?.phone}
                  onChange={formik.handleChange}
                  error={formik.touched.phone && Boolean(formik.errors.phone)}
                  helperText={formik.touched.phone && formik.errors.phone}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label2">
            <Translations text="COMMON.DATE_OF_ORIGIN" />
          </Typography>
          <FormControl fullWidth>
            <CsTextField
              type="date"
              name="origin"
              value={formik.values?.origin}
              onChange={formik.handleChange}
              error={formik.touched.origin && Boolean(formik.errors.origin)}
              helperText={formik.touched.origin && formik.errors.origin}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label2">
            <Translations text="COMMON.ADDRESS.STREET" />
          </Typography>
          <FormControl fullWidth>
            <CsTextField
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
                <CsTextField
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
                <CsTextField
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
          <FormControl fullWidth error={formik.touched.country && Boolean(formik.errors.country)}>
            <CsSelect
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
                  <option value={country.code} key={country.code}>
                    {country.label}
                  </option>
                );
              })}
            </CsSelect>
            <FormHelperText error>{formik.touched.country && formik.errors.country}</FormHelperText>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label2">
            Vermittier
          </Typography>

          <FormControl fullWidth size="small">
            <Select name="mediator" value={getAdvisorName()} onChange={formik.handleChange} native>
              <option disabled selected>
                Wähle bitte
              </option>
              <option value={LocalServices.getServices('user').roleId}>
                {LocalServices.getServices('user').name}
              </option>
              {partners &&
                partners.map((partner) => {
                  return <option value={partner.id}>{partner.name}</option>;
                })}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} textAlign="right">
          {console.log(formik.errors)}
          <Button variant="contained" type="submit" disabled={loading}>
            <Translations text="COMMON.SAVE" />{' '}
            {loading && <CircularProgress size={20} sx={{ marginLeft: '10px' }} />}
          </Button>
        </Grid>
      </Grid>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </form>
  );
};

export default BusinesCustomer;
