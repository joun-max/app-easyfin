import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Grid,
  FormGroup,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Box,
  Stack,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControl,
  LinearProgress,
  Card,
  Backdrop,
  CircularProgress,
  Divider,
  TextField
} from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import { saveBasicInfo } from '@/services/api/private/profile';
import AccordianComp from '@/views/components/AccordianComp';

// import { setLocale } from 'yup';

const Organization = ({ profileData, user }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [haveCompany, setHaveCompany] = useState(false);
  const schema = yup.object().shape({
    isCompany: yup.boolean(),
    companyName: yup.string().when('isCompany', {
      is: true,
      then: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    }),
    partnerPicture: yup
      .mixed()
      .test('required', <Translations text="ERRORS.PROVIDE_FILE" />, (file) => {
        if (file) return true;
        return false;
      }),
    companyLogo: yup.mixed().when('isCompany', {
      is: true,
      then: yup.mixed().test('required', <Translations text="ERRORS.PROVIDE_FILE" />, (file) => {
        if (file) return true;
        return false;
      })
    })
  });

  const formik = useFormik({
    initialValues: {
      haveCompany: '',
      impressumLink: '',
      impressum: '',
      orgName: '',
      orgWebsite: '',
      email: '',
      phone: '',
      address: '',
      manDirector: '',
      brokerRegNumber: '',
      orgChCommerce: '',
      orgComNumber: '',
      policylink: '',
      tnclink: ''
    },
    onSubmit: (values) => {
      submit(values);
    }
  });

  useEffect(() => {
    if (profileData) {
      formik.setFieldValue('haveCompany', profileData?.haveCompany);
      formik.setFieldValue('impressumLink', profileData?.impressumLink);
      formik.setFieldValue('impressum', profileData?.impressum);
      formik.setFieldValue('orgName', profileData?.organization?.orgName);
      formik.setFieldValue('orgWebsite', profileData?.organization?.orgWebsite);
      formik.setFieldValue('email', profileData?.organization?.email);
      formik.setFieldValue('phone', profileData?.organization?.phone);
      formik.setFieldValue('address', profileData?.organization?.address);
      formik.setFieldValue('manDirector', profileData?.organization?.manDirector);
      formik.setFieldValue('brokerRegNumber', profileData?.organization?.brokerRegNumber);
      formik.setFieldValue('orgChCommerce', profileData?.organization?.orgChCommerce);
      formik.setFieldValue('orgComNumber', profileData?.organization?.orgComNumber);
      formik.setFieldValue('policylink', profileData?.organization?.policylink);
      formik.setFieldValue('tnclink', profileData?.organization?.tnclink);
    }
  }, [profileData]);

  const submit = (data) => {
    setLoading(true);

    let sendData = {
      organization: {
        haveCompany: data.isCompany,
        impressumLink: data.impressumLink,
        impressum: data.impressum,
        org: {
          orgName: data.orgName,
          orgWebsite: data.orgWebsite,
          email: data.email,
          phone: data.phone,
          address: data.address,
          manDirector: data.manDirector,
          brokerRegNumber: data.brokerRegNumber,
          orgChCommerce: data.orgChCommerce,
          orgComNumber: data.orgComNumber,
          policylink: data.policylink,
          tnclink: data.tnclink
        }
      }
    };

    saveBasicInfo(user.roleId, sendData)
      .then((res) => {
        if (res && res.code === 200) {
          setLoading(false);
          toast.success('Profile updated successfully');
        } else {
          setLoading(false);
          toast.error('Profile updation failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch((err) => {
        setLoading(false);

        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  return (
    <AccordianComp id="panel6" header="Unternehmen">
      <form onSubmit={formik.handleSubmit} style={{ padding: '1rem' }}>
        {console.log('ORG', formik.values)}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl>
              <Typography as="p" mb={1}>
                Hast du eine eigene Marke?
              </Typography>

              <RadioGroup
                row
                value={formik.values?.haveCompany}
                name="haveCompany"
                onChange={formik.handleChange}
                aria-label="simple-radio">
                <FormControlLabel
                  value={true}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  value={false}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </FormControl>
            {/* <FormError errors={errors} name='isCompany' /> */}
          </Grid>

          <>
            <Grid item xs={12} sm={12} md={6}>
              <Typography className="required">Professionelles Profilbild</Typography>
              {profileData?.partnerPicture?.viewUrl ? (
                <Link target="_blank" href={profileData?.partnerPicture?.viewUrl}>
                  <Button variant="outlined" size="small">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1.5em"
                      height="1.5em"
                      style={{ marginRight: '5px' }}
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.1}
                        d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                    </svg>
                    Datei anzeigen
                  </Button>
                </Link>
              ) : (
                ''
              )}
            </Grid>

            <Grid item xs={12} sm={12} md={6}>
              <FormGroup>
                <Typography as="p" mb={1}>
                  Impressum Link
                </Typography>

                <TextField
                  name="impressumLink"
                  size="small"
                  value={formik.values?.impressumLink}
                  onChange={formik.handleChange}
                />
              </FormGroup>
            </Grid>
            <Grid item xs={12}>
              <FormGroup>
                <Typography as="p" mb={1}>
                  Impressum
                </Typography>
                <TextField
                  size="small"
                  name="impressum"
                  multiline
                  rows={4}
                  value={formik.values?.impressum}
                  onChange={formik.handleChange}
                />
              </FormGroup>
            </Grid>
          </>

          {formik.values?.haveCompany && (
            <>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography className="required">Name des Unternehmens</Typography>

                  <TextField
                    name="orgName"
                    size="small"
                    type="text"
                    value={formik.values?.orgName}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Website-URL
                  </Typography>

                  <TextField
                    name="orgWebsite"
                    size="small"
                    type="text"
                    value={formik.values?.orgWebsite}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Rufnummer
                  </Typography>

                  <TextField
                    name="phone"
                    size="small"
                    type="number"
                    value={formik.values?.phone}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    E-Mail des Unternehmens
                  </Typography>

                  <TextField
                    name="email"
                    size="small"
                    type="email"
                    value={formik.values?.email}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Adresse des Unternehmens
                  </Typography>

                  <TextField
                    name="address"
                    size="small"
                    type="text"
                    value={formik.values?.address}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Kammernummer der Organisation
                  </Typography>
                  <TextField
                    name="orgComNumber"
                    size="small"
                    type="text"
                    value={formik.values?.orgComNumber}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography className="required">Firmenlogo</Typography>
                {profileData?.organization?.companyLogo?.viewUrl ? (
                  <Link target="_blank" href={profileData?.organization?.companyLogo?.viewUrl}>
                    <Button variant="outlined" size="small">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
              </Grid>
              <Grid item xs={12}>
                <Divider />
              </Grid>
              <Grid item xs={12}>
                <Typography as="p">Rechtliche Einzelheiten</Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Geschäftsführender Direktor
                  </Typography>
                  <TextField
                    name="manDirector"
                    size="small"
                    type="text"
                    value={formik.values?.manDirector}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Registrierungsnummer des Maklers
                  </Typography>
                  <TextField
                    name="brokerRegNumber"
                    size="small"
                    type="text"
                    value={formik.values?.brokerRegNumber}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Organisation Industrie- und Handelskammer
                  </Typography>
                  <TextField
                    name="orgChCommerce"
                    size="small"
                    type="text"
                    value={formik.values?.orgChCommerce}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>

              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Link zur Datenschutzrichtlinie
                  </Typography>
                  <TextField
                    name="policylink"
                    size="small"
                    type="text"
                    value={formik.values?.policylink}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    Link zu den Allgemeinen Geschäftsbedingungen
                  </Typography>
                  <TextField
                    name="tnclink"
                    size="small"
                    type="text"
                    value={formik.values?.tnclink}
                    onChange={formik.handleChange}
                  />
                </FormGroup>
              </Grid>

              <Grid item xs={12}>
                <FormGroup>
                  <Typography as="p" mb={1}>
                    üroaußenaufnahme - (Falls du ein eigenes Büro hast, lade uns bitte ein Außenbild
                    deines Büro hoch.)
                  </Typography>
                  {profileData?.organization?.buildingImage?.viewUrl ? (
                    <Link target="_blank" href={profileData?.organization?.buildingImage?.viewUrl}>
                      <Button variant="outlined" size="small">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 24 24">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}
                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                        </svg>
                        Datei anzeigen
                      </Button>
                    </Link>
                  ) : (
                    ''
                  )}
                </FormGroup>
              </Grid>
            </>
          )}

          <Grid item xs={12} textAlign="right">
            <Box textAlign="right">
              <Button variant="contained" type="submit">
                <Translations text="COMMON.SUBMIT" />
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </AccordianComp>
  );
};

export default Organization;
