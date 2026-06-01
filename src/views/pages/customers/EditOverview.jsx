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
import { useFormik } from 'formik';
import { createNewCustomer, updateOverviewApi } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';
import LocalServices from '@/services/LocalServices';
import { partnerAllActiveApi } from '@/services/api/private';

const EditOverview = ({ type, data, address, id, close }) => {
  const [loading, setLoading] = React.useState(false);
  const [partners, setPartners] = React.useState([]);
  const schema = yup.object().shape({
    gender: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    country: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    street: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    zip: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    city: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    country: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const formik = useFormik({
    initialValues: {
      gender: data?.data?.salutation || '',
      title: data?.data?.title || '',
      firstName: data?.data?.firstName || '',
      lastName: data?.data?.lastName || '',
      country: data?.data?.nationality || '',
      dob: data?.data?.dob || '',
      mediator: data?.data?.mediator?._id || LocalServices.getServices('user').roleId,
      houseNo: address?.address1 || '',
      street: address?.street || '',
      zip: address?.zipCode || '',
      city: address?.city || ''
    },
    validationSchema: schema,
    onSubmit: (values) => {
      let sentData = {
        '@type': type,
        salutation: values?.gender,
        title: values?.title,
        firstName: values?.firstName,
        lastName: values?.lastName,
        mediator: values?.mediator,
        nationality: values?.country,
        dob: values?.dob,
        address: {
          address1: values?.houseNo,
          street: values?.street,
          zipCode: values?.zip,
          city: values?.city,
          country: values?.country
        }
      };

      updateOverview(sentData);
    }
  });

  const updateOverview = async (data) => {
    setLoading(true);
    try {
      let res = await updateOverviewApi(id, data);
      if (res && res.success) {
        formik.resetForm();
        toast.success('Successfully updated');
        close();
      } else {
        if (res && !res.success && res.data.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed update overview');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  React.useEffect(() => {
    getAllPartners();
  }, []);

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
        <Grid item xs={12}>
          <Typography as="label" variant="label2">
            Anrede
          </Typography>

          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={formik.touched.gender && Boolean(formik.errors.gender)}>
                <CsSelect
                  native
                  name="gender"
                  value={formik.values?.gender}
                  onChange={formik.handleChange}>
                  <option value="" disabled>
                    <Translations text="COMMON.SELECT" />
                  </option>
                  <option value="HERR">
                    <Translations text="COMMON.HERR" />
                  </option>
                  <option value="FRAU">
                    <Translations text="COMMON.FRAU" />
                  </option>
                </CsSelect>
              </FormControl>{' '}
              <FormHelperText error>{formik.touched.gender && formik.errors.gender}</FormHelperText>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <CsTextField
                  fullWidth
                  placeholder="title"
                  name="title"
                  value={formik.values?.title}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                <Translations text="COMMON.FIRST_NAME" />
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="firstName"
                  value={formik.values?.firstName}
                  onChange={formik.handleChange}
                  error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                  helperText={formik.touched.firstName && formik.errors.firstName}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label2">
                <Translations text="COMMON.LAST_NAME" />
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="lastName"
                  value={formik.values?.lastName}
                  onChange={formik.handleChange}
                  error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                  helperText={formik.touched.lastName && formik.errors.lastName}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={6}>
          <Typography as="label" variant="label2">
            <Translations text="HOUSEHOLD.DOB" />
          </Typography>
          <FormControl fullWidth>
            <CsTextField
              type="date"
              name="dob"
              value={formik.values?.dob}
              onChange={formik.handleChange}
              error={formik.touched.dob && Boolean(formik.errors.dob)}
              helperText={formik.touched.dob && formik.errors.dob}
            />
          </FormControl>
        </Grid>
        <Grid item xs={6}>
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

        <Grid item xs={12}>
          <Grid container spacing={4}>
            <Grid item xs={3} sm={3}>
              <Typography as="label" variant="label2">
                <Translations text="COMMON.ADDRESS.HOUSE_NO_2" />
              </Typography>
              <FormControl fullWidth>
                <CsTextField
                  name="houseNo"
                  value={formik.values?.houseNo}
                  onChange={formik.handleChange}
                  error={formik.touched.houseNo && Boolean(formik.errors.houseNo)}
                  helperText={formik.touched.houseNo && formik.errors.houseNo}
                />
              </FormControl>
            </Grid>
            <Grid item xs={3} sm={3}>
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
            <Grid item xs={6} sm={6}>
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

        <Grid item xs={6}>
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

        <Grid item xs={6}>
          <Typography as="label" variant="label2">
            Vermittier
          </Typography>
          <FormControl fullWidth size="small">
            {console.log('formik?.values?.mediator', formik?.values?.mediator)}
            <Select
              name="mediator"
              value={formik?.values?.mediator}
              onChange={formik.handleChange}
              native>
              <option disabled selected>
                <option disabled>Wähle bitte</option>
              </option>
              <option value={LocalServices.getServices('user').roleId}>
                {LocalServices.getServices('user').name}
              </option>
              {partners &&
                partners.map((partner) => {
                  return (
                    <option value={partner.id} key={partner.id}>
                      {partner.name}
                    </option>
                  );
                })}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} textAlign="right" mt={5}>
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

export default EditOverview;
