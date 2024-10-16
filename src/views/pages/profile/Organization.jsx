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
import {
  saveBasicInfo,
  uploadBuildingPicture,
  uploadCompanyLogo
} from '@/services/api/private/profile';
import AccordianComp from '@/views/components/AccordianComp';

// import { setLocale } from 'yup';

const Organization = ({ profileData, user, profileId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [haveCompany, setHaveCompany] = useState(false);
  const [fileUplading, setFileUploading] = useState({
    logo: false,
    building: false
  });
  const [logo, setLogo] = useState(null);
  const [buildingImage, setBuildingImage] = useState(null);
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
      setLogo(
        profileData?.organization?.companyLogo?.viewUrl
          ? profileData?.organization?.companyLogo
          : null
      );
      setBuildingImage(
        profileData?.organization?.buildingImage?.viewUrl
          ? profileData?.organization?.buildingImage
          : null
      );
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
    setLoading(true);
    saveBasicInfo(user.roleId, sendData)
      .then((res) => {
        if (res && res.success) {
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

  const handleCompanyLogo = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Bitte wählen Sie eine Datei');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
      return;
    }

    // Check file size (max 2MB for example)
    const maxSizeInMB = 2;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }
    try {
      setFileUploading((prev) => ({ ...prev, logo: true }));
      let formData = new FormData();
      formData.append('companyLogo', file);
      let res = await uploadCompanyLogo(profileId, formData);

      if (res && res.success) {
        // Success feedback to user
        setLogo(res.data.file);
        toast.success('Erfolgreich hochgeladen ', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setFileUploading((prev) => ({ ...prev, logo: false }));
      } else if (res.code === 400) {
        // Bad request handling
        toast.error('Ungültige Daten übermittelt', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (res.code === 401) {
        // Unauthorized error
        toast.error('Sie sind nicht berechtigt, diese Aktion durchzuführen', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Handle other status codes
        toast.error('Profilaktualisierung fehlgeschlagen', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
      setFileUploading((prev) => ({ ...prev, logo: false }));
    } catch (err) {
      setFileUploading((prev) => ({ ...prev, logo: false }));
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Netzwerkfehler, bitte überprüfen Sie Ihre Verbindung', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Zeitüberschreitung der Anfrage', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Generic error
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }

      // Log error details for debugging
      console.error('Error details:', err);
    }
    e.target.value = '';
  };

  const handleBuildingImage = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Bitte wählen Sie eine Datei');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
      return;
    }

    // Check file size (max 2MB for example)
    const maxSizeInMB = 2;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }
    try {
      setFileUploading((prev) => ({ ...prev, building: true }));
      let formData = new FormData();
      formData.append('buildingImage', file);
      let res = await uploadBuildingPicture(profileId, formData);

      if (res && res.success) {
        // Success feedback to user
        setBuildingImage(res.data.file);
        toast.success('Erfolgreich hochgeladen ', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setFileUploading((prev) => ({ ...prev, building: false }));
      } else if (res.code === 400) {
        // Bad request handling
        toast.error('Ungültige Daten übermittelt', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (res.code === 401) {
        // Unauthorized error
        toast.error('Sie sind nicht berechtigt, diese Aktion durchzuführen', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Handle other status codes
        toast.error('Profilaktualisierung fehlgeschlagen', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
      setFileUploading((prev) => ({ ...prev, building: false }));
    } catch (err) {
      setFileUploading((prev) => ({ ...prev, building: false }));
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Netzwerkfehler, bitte überprüfen Sie Ihre Verbindung', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Zeitüberschreitung der Anfrage', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Generic error
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }

      // Log error details for debugging
      console.error('Error details:', err);
    }
    e.target.value = '';
  };
  return (
    <AccordianComp id="panel6" header="Unternehmen">
      <form onSubmit={formik.handleSubmit} style={{ padding: '1rem' }}>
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
                onChange={(e) => formik.setFieldValue('haveCompany', e.target.value === 'true')}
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
              <Grid item xs={12} sm={12}>
                <Typography className="required">Firmenlogo</Typography>
                {logo ? (
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="start"
                    gap={4}
                    flexWrap="wrap">
                    <Box>
                      <Link target="_blank" href={logo?.viewUrl}>
                        <Button variant="outlined">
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
                    </Box>
                    <Box>{fileUplading.logo ? <CircularProgress size={20} /> : logo?.name}</Box>
                    <Box>
                      <label htmlFor="firmLogo" style={{ cursor: 'pointer' }}>
                        <input
                          type="file"
                          style={{ display: 'none' }}
                          id="firmLogo"
                          onChange={(e) => {
                            handleCompanyLogo(e);
                          }}
                        />
                        <Typography
                          sx={(theme) => ({
                            border: `1px solid ${theme.palette.primary.main}`,
                            borderRadius: '4px',
                            padding: '2px 8px',
                            color: 'primary.main',
                            '&:hover': {
                              backgroundColor: theme.palette.primary.light,
                              color: '#fff'
                            }
                          })}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.2em"
                            height="1.2em"
                            viewBox="0 0 24 24"
                            style={{ marginRight: '5px' }}>
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.1}
                              d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                          </svg>
                          <Typography as="span" color="inherit">
                            Auswählen...
                          </Typography>
                        </Typography>
                      </label>
                    </Box>
                  </Stack>
                ) : (
                  <>
                    <label htmlFor="firmLogo" style={{ cursor: 'pointer' }}>
                      <input
                        type="file"
                        style={{ display: 'none' }}
                        id="firmLogo"
                        onChange={(e) => {
                          handleCompanyLogo(e);
                        }}
                      />
                      <Typography
                        sx={(theme) => ({
                          border: `1px solid ${theme.palette.primary.main}`,
                          borderRadius: '4px',
                          padding: '2px 8px',
                          color: 'primary.main',
                          '&:hover': {
                            backgroundColor: theme.palette.primary.light,
                            color: '#fff'
                          }
                        })}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.2em"
                          height="1.2em"
                          viewBox="0 0 24 24"
                          style={{ marginRight: '5px' }}>
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}
                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                        </svg>
                        <Typography as="span" color="inherit">
                          Auswählen...
                        </Typography>
                      </Typography>
                    </label>
                    <Typography as="span" marginRight={5} ml={3} mt={1}>
                      {fileUplading.logo && <CircularProgress size={20} />}
                      {logo?.name}
                    </Typography>
                  </>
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
                <Typography as="p" mb={1}>
                  üroaußenaufnahme - (Falls du ein eigenes Büro hast, lade uns bitte ein Außenbild
                  deines Büro hoch.)
                </Typography>
                {buildingImage ? (
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="start"
                    gap={4}
                    flexWrap="wrap">
                    <Box>
                      <Link target="_blank" href={buildingImage?.viewUrl}>
                        <Button variant="outlined">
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
                    </Box>
                    <Box>
                      {fileUplading.building ? <CircularProgress size={20} /> : buildingImage?.name}
                    </Box>
                    <Box>
                      <label htmlFor="buildingPicture" style={{ cursor: 'pointer' }}>
                        <input
                          type="file"
                          style={{ display: 'none' }}
                          id="buildingPicture"
                          onChange={(e) => {
                            handleBuildingImage(e);
                          }}
                        />
                        <Typography
                          sx={(theme) => ({
                            border: `1px solid ${theme.palette.primary.main}`,
                            borderRadius: '4px',
                            padding: '2px 8px',
                            color: 'primary.main',
                            '&:hover': {
                              backgroundColor: theme.palette.primary.light,
                              color: '#fff'
                            }
                          })}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.2em"
                            height="1.2em"
                            viewBox="0 0 24 24"
                            style={{ marginRight: '5px' }}>
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.1}
                              d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                          </svg>
                          <Typography as="span" color="inherit">
                            Auswählen...
                          </Typography>
                        </Typography>
                      </label>
                    </Box>
                  </Stack>
                ) : (
                  <>
                    <label htmlFor="buildingPicture" style={{ cursor: 'pointer' }}>
                      <input
                        type="file"
                        style={{ display: 'none' }}
                        id="buildingPicture"
                        onChange={(e) => {
                          handleBuildingImage(e);
                        }}
                      />
                      <Typography
                        sx={(theme) => ({
                          border: `1px solid ${theme.palette.primary.main}`,
                          borderRadius: '4px',
                          padding: '2px 8px',
                          color: 'primary.main',
                          '&:hover': {
                            backgroundColor: theme.palette.primary.light,
                            color: '#fff'
                          }
                        })}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.2em"
                          height="1.2em"
                          viewBox="0 0 24 24"
                          style={{ marginRight: '5px' }}>
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}
                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                        </svg>
                        <Typography as="span" color="inherit">
                          Auswählen...
                        </Typography>
                      </Typography>
                    </label>
                    <Typography as="span" marginRight={5} ml={3} mt={1}>
                      {fileUplading.building && <CircularProgress size={20} />}
                      {buildingImage?.name}
                    </Typography>
                  </>
                )}
              </Grid>
            </>
          )}

          <Grid item xs={12} textAlign="right">
            <Box textAlign="right">
              <Button
                variant="contained"
                type="submit"
                disabled={loading || fileUplading.logo || fileUplading.building}>
                {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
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
