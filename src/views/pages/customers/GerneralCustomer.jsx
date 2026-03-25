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
import React, { useState, useEffect } from 'react';
import { buildTree, countries, generateOptions } from '@/utils/hepler';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { createNewCustomer } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';
import LocalServices from '@/services/LocalServices';
import { partnerAllActiveApi } from '@/services/api/private';
import { RelationshipEnum } from '@/utils/LoanAppEnums';
import { useTranslation } from 'react-i18next';

const GerneralCustomer = ({ sm = 6, getNewCustomer = undefined, profileId }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = React.useState(false);
  const [partners, setPartners] = useState([]);
  const [tree, setTree] = useState([]);
  const schema = yup.object().shape({
    gender: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    email: yup
      .string()
      .email()
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    phone: yup.number().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    street: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    zip: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    city: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    country: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    ...(getNewCustomer !== undefined && {
      relationship: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    })
  });
  const getAllPartners = async () => {
    setLoading(true);
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners);

        setTree(buildTree(res.data.partners));
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPartners();
  }, []);

  const formik = useFormik({
    initialValues: {
      '@type': 'GENERAL',
      gender: '',
      title: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      street: '',
      zip: '',
      city: '',
      country: '',
      dob: '',
      mediator: '',
      relationship: ''
    },
    validationSchema: schema,
    onSubmit: (values) => {
      let sentData = {
        profileId: profileId,
        relationship: values?.relationship,
        email: values?.email,
        data: {
          '@type': values?.['@type'],
          salutation: values?.gender,
          title: values?.title,
          firstName: values?.firstName,
          lastName: values?.lastName,
          mediator: values?.mediator,
          nationality: values?.country,
          dob: values?.dob,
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
              type: 'SONSTIGES',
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
    setLoading(true);
    try {
      let res = await createNewCustomer(data);
      if (res && res.success) {
        formik.resetForm();
        if (getNewCustomer !== undefined) {
          getNewCustomer(res?.data?.customer);
        }
        toast.success('Successfully created customer');
      } else {
        if (getNewCustomer !== undefined) {
          getNewCustomer({
            error: res?.response?.data?.error?.message || 'Failed to create customer'
          });
        }
        if (res && !res.success && res.data.error) {
          toast.error(res?.data?.error?.message);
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
        <Grid item xs={12} sm={sm}>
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
                  placeholder={t('COMMON.TITLE')}
                  name="title"
                  value={formik.values?.title}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={sm}>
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

        <Grid item xs={12} sm={sm}>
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
        <Grid item xs={12} sm={sm}>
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
        <Grid item xs={12} sm={sm}>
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

        <Grid item xs={12} sm={sm}>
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

        <Grid item xs={12} sm={sm}>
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
                  <option value={country.code} key={country.code3}>
                    {country.label}
                  </option>
                );
              })}
            </CsSelect>
            <FormHelperText error>{formik.touched.country && formik.errors.country}</FormHelperText>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={sm}>
          <Typography as="label" variant="label2">
            <Translations text="COMMON.INTERMIDIATORY" />
          </Typography>
          <FormControl fullWidth size="small">
            {partners && tree ? (
              <Select
                name="mediator"
                value={getAdvisorName()}
                onChange={formik.handleChange}
                native>
                <option disabled selected>
                  <option disabled>Wähle bitte</option>
                </option>
                <option value={LocalServices.getServices('user').roleId}>
                  {LocalServices.getServices('user').name}
                </option>
                {generateOptions(tree)}
              </Select>
            ) : (
              <CircularProgress />
            )}
          </FormControl>
        </Grid>
        {getNewCustomer !== undefined && (
          <Grid item xs={12} sm={sm}>
            <FormControl
              fullWidth
              size="large"
              error={formik.touched?.relationship && Boolean(formik.errors?.relationship)}>
              <Typography variant="label2" mb={1}>
                Beziehung
              </Typography>
              <Select
                size="small"
                native
                name="relationship"
                value={formik.values?.relationship}
                onChange={formik.handleChange}>
                <option selected value="" style={{ display: 'none' }}></option>

                {Object.keys(RelationshipEnum).map((r) => {
                  if (r === 'SONSTIGES') return null;
                  return (
                    <option key={r} value={r}>
                      {RelationshipEnum[r]}
                    </option>
                  );
                })}
              </Select>
              <Typography variant="label2" mt={1}>
                von Antragsteller 1
              </Typography>
              <FormHelperText error>
                {formik.touched.relationship && formik.errors.relationship}
              </FormHelperText>
            </FormControl>
          </Grid>
        )}

        <Grid item xs={12} textAlign="right">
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
        style={{ zIndex: 9400 }} // higher than MUI Drawer (default 1200)
        toastStyle={{ zIndex: 9400 }} // ensures individual toasts also have high z-index
      />
    </form>
  );
};

export default GerneralCustomer;
