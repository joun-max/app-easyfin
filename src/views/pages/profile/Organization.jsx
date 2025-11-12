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
  TextField,
  IconButton,
  Skeleton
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
  uploadCompanyIcon,
  uploadCompanyLogo
} from '@/services/api/private/profile';
import AccordianComp from '@/views/components/AccordianComp';
import Image from 'next/image';
import DefaultLogo from '@/images/default/defaultLogo.svg';
import DefaultImage from '@/images/default/buildingimage.svg';
import { CsTextField } from '@/@core/components/styledComponents';

// import { setLocale } from 'yup';

const Organization = ({ profileData, user, profileId, disabled }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [haveCompany, setHaveCompany] = useState(false);
  const [fileUplading, setFileUploading] = useState({
    logo: false,
    icon: false,
    building: false
  });
  const [logo, setLogo] = useState(null);
  const [icon, setIcon] = useState(null);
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
      tnclink: '',
      orgType: ''
    },
    onSubmit: (values) => {
      submit(values);
    }
  });
  const companyTypeOptions = [
    { value: 'Einzelunternehmen', label: 'Einzelunternehmen' },
    {
      value: 'Gesellschaft bürgerlichen Rechts (GbR)',
      label: 'Gesellschaft bürgerlichen Rechts (GbR)'
    },
    {
      value: 'Eingetragener Kaufmann (e.K.)',
      label: 'Eingetragener Kaufmann (e.K.)'
    },
    {
      value: 'Offene Handelsgesellschaft (OHG)',
      label: 'Offene Handelsgesellschaft (OHG)'
    },
    {
      value: 'Kommanditgesellschaft (KG)',
      label: 'Kommanditgesellschaft (KG)'
    },
    {
      value: 'GmbH',
      label: 'GmbH'
    },
    {
      value: 'UG',
      label: 'UG'
    },
    {
      value: 'Aktiengesellschaft (AG)',
      label: 'Aktiengesellschaft (AG)'
    },
    {
      value: 'GmbH & Co KG',
      label: 'GmbH & Co KG'
    }
  ];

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
      formik.setFieldValue('orgType', profileData?.organization?.orgType);
      setLogo(
        profileData?.organization?.companyLogo?.viewUrl
          ? profileData?.organization?.companyLogo
          : null
      );
      setIcon(
        profileData?.organization?.companyIcon?.viewUrl
          ? profileData?.organization?.companyIcon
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
        haveCompany: data.haveCompany,
        impressumLink: data.impressumLink,
        impressum: data.impressum,
        orgType: data?.orgType,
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

  const handleCompanyIcon = async (e) => {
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
    const maxSizeInMB = 25;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }
    try {
      setFileUploading((prev) => ({ ...prev, icon: true }));
      let formData = new FormData();
      formData.append('companyIcon', file);
      let res = await uploadCompanyIcon(profileId, formData);

      if (res && res.success) {
        // Success feedback to user
        setIcon(res.data.file);
        toast.success('Erfolgreich hochgeladen ', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setFileUploading((prev) => ({ ...prev, icon: false }));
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
      setFileUploading((prev) => ({ ...prev, icon: false }));
    } catch (err) {
      setFileUploading((prev) => ({ ...prev, icon: false }));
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
    const maxSizeInMB = 25;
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

    // Check file size (max 25MB for example)
    const maxSizeInMB = 25;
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

  if (!profileData) {
    return (
      <>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <UiSkeleton />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <UiSkeleton />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <UiSkeleton />
          </Grid>
          <Grid item xs={12}>
            <Skeleton animation width={'50%'} height={20} />
            <Skeleton
              animation
              width={'100%'}
              height={400}
              sx={{ transformOrigin: '0 7%', transform: 'scale(1, 0.9)' }}
            />
          </Grid>
          <Grid item xs={12} textAlign="left">
            <Skeleton animation width={200} height={50} />
          </Grid>
        </Grid>
      </>
    );
  }

  return (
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
              onChange={
                !disabled
                  ? (e) => formik.setFieldValue('haveCompany', e.target.value === 'true')
                  : () => {}
              }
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

        {formik.values?.haveCompany && (
          <>
            <Grid item xs={12} sm={6}>
              <Typography className="required">Firmenlogo</Typography>
              <Box
                style={{
                  position: 'relative',
                  maxWidth: 300,
                  maxHeight: 150,
                  border: '1px solid rgba(34, 34, 34,.4)',
                  borderRadius: '6px'
                }}>
                {fileUplading.logo ? (
                  <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    height="150px">
                    <CircularProgress />
                  </Stack>
                ) : (
                  <>
                    <Image
                      src={
                        logo?.viewUrl &&
                        ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                          logo?.fileType
                        )
                          ? logo.viewUrl
                          : DefaultLogo
                      }
                      width={300}
                      height={150}
                      alt="logo"
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        height: 'auto',
                        maxHeight: '150px',
                        objectFit: 'contain',
                        padding: '6px'
                      }}
                    />
                    {!disabled && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: '2px',
                          right: '2px',
                          background: '#eee',
                          borderRadius: '50%',
                          zIndex: 1,
                          padding: '6px'
                        }}>
                        <label htmlFor="companyLogo" style={{ cursor: 'pointer' }}>
                          <input
                            accept="image/*"
                            type="file"
                            style={{ display: 'none' }}
                            id="companyLogo"
                            onChange={(e) => {
                              handleCompanyLogo(e);
                            }}
                          />
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.2em"
                            height="1.2em"
                            viewBox="0 0 24 24">
                            <g
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.1}>
                              <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                              <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                            </g>
                          </svg>
                        </label>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography className="required">Firme Icon</Typography>
              <Box
                style={{
                  position: 'relative',
                  maxWidth: 300,
                  maxHeight: 150,
                  border: '1px solid rgba(34, 34, 34,.4)',
                  borderRadius: '6px'
                }}>
                {fileUplading.icon ? (
                  <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    height="150px">
                    <CircularProgress />
                  </Stack>
                ) : (
                  <>
                    <Image
                      src={
                        icon?.viewUrl &&
                        ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                          icon?.fileType
                        )
                          ? icon.viewUrl
                          : DefaultLogo
                      }
                      width={300}
                      height={150}
                      alt="Logo Icon"
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        height: 'auto',
                        maxHeight: '150px',
                        objectFit: 'contain',
                        padding: '6px'
                      }}
                    />
                    {!disabled && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: '2px',
                          right: '2px',
                          background: '#eee',
                          borderRadius: '50%',
                          zIndex: 1,
                          padding: '6px'
                        }}>
                        <label htmlFor="companyIcon" style={{ cursor: 'pointer' }}>
                          <input
                            accept="image/*"
                            type="file"
                            style={{ display: 'none' }}
                            id="companyIcon"
                            onChange={(e) => {
                              handleCompanyIcon(e);
                            }}
                          />
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.2em"
                            height="1.2em"
                            viewBox="0 0 24 24">
                            <g
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.1}>
                              <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                              <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                            </g>
                          </svg>
                        </label>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormGroup>
                <Typography className="required">Name des Unternehmens</Typography>

                <CsTextField
                  disabled={disabled}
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
                <Typography as="p">Website-URL</Typography>

                <CsTextField
                  disabled={disabled}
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

                <CsTextField
                  disabled={disabled}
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

                <CsTextField
                  disabled={disabled}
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

                <CsTextField
                  disabled={disabled}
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
                <CsTextField
                  disabled={disabled}
                  name="orgComNumber"
                  size="small"
                  type="text"
                  value={formik.values?.orgComNumber}
                  onChange={formik.handleChange}
                />
              </FormGroup>
            </Grid>
          </>
        )}
        <>
          <Grid item xs={12} sm={12} md={6}>
            <FormGroup>
              <Typography as="p" mb={1}>
                Impressum Link
              </Typography>

              <CsTextField
                disabled={disabled}
                name="impressumLink"
                size="small"
                value={formik.values?.impressumLink}
                onChange={formik.handleChange}
              />
            </FormGroup>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormGroup>
              <Typography as="p" mb={1}>
                Art des Unternehmens
              </Typography>
              <Select
                native
                size="small"
                value={formik.values?.orgType}
                onChange={formik.handleChange}
                name="orgType">
                {companyTypeOptions.map((item) => {
                  return (
                    <option value={item.value} key={item?.value}>
                      {item.label}
                    </option>
                  );
                })}
              </Select>
            </FormGroup>
          </Grid>
          <Grid item xs={12}>
            <FormGroup>
              <Typography as="p" mb={1}>
                Impressum
              </Typography>
              <TextField
                disabled={disabled}
                size="small"
                name="impressum"
                multiline
                rows={15}
                value={formik.values?.impressum}
                onChange={formik.handleChange}
              />
            </FormGroup>
          </Grid>
        </>
        {formik.values?.haveCompany && (
          <>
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
                <CsTextField
                  disabled={disabled}
                  name="manDirector"
                  size="small"
                  type="text"
                  value={formik.values?.manDirector}
                  onChange={formik.handleChange}
                  sx={{
                    '& .MuiOutlinedInput-input.Mui-disabled': {
                      color: '#222',
                      '-webkit-text-fill-color': '#222'
                    }
                  }}
                />
              </FormGroup>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormGroup>
                <Typography as="p" mb={1}>
                  Registrierungsnummer des Maklers
                </Typography>
                <CsTextField
                  disabled={disabled}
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
                <CsTextField
                  disabled={disabled}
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
                <CsTextField
                  disabled={disabled}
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
                <CsTextField
                  disabled={disabled}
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
              <Box
                style={{
                  position: 'relative',
                  maxWidth: 300,
                  maxHeight: 150,
                  border: '1px solid rgba(34, 34, 34,.4)',
                  borderRadius: '6px'
                }}>
                {fileUplading.building ? (
                  <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    height="150px">
                    <CircularProgress />
                  </Stack>
                ) : (
                  <>
                    <Image
                      src={
                        buildingImage?.viewUrl &&
                        ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                          buildingImage?.fileType
                        )
                          ? buildingImage.viewUrl
                          : DefaultImage
                      }
                      width={300}
                      height={150}
                      alt="logo"
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        height: 'auto',
                        maxHeight: '150px',
                        objectFit: 'contain',
                        padding: '6px'
                      }}
                    />
                    {!disabled && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: '2px',
                          right: '2px',
                          background: '#eee',
                          borderRadius: '50%',
                          zIndex: 1,
                          padding: '6px'
                        }}>
                        <label htmlFor="buildingPicture" style={{ cursor: 'pointer' }}>
                          <input
                            accept="image/*"
                            type="file"
                            style={{ display: 'none' }}
                            id="buildingPicture"
                            onChange={(e) => {
                              handleBuildingImage(e);
                            }}
                          />
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.2em"
                            height="1.2em"
                            viewBox="0 0 24 24">
                            <g
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.1}>
                              <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                              <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                            </g>
                          </svg>
                        </label>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Grid>
          </>
        )}

        <Grid item xs={12} textAlign="left">
          {!disabled && (
            <Box textAlign="left" mt={5}>
              <Button
                variant="contained"
                type="submit"
                disabled={loading || fileUplading.logo || fileUplading.building}>
                <Translations text="COMMON.SUBMIT" />
                {loading && <CircularProgress size={20} sx={{ marginLeft: '5px' }} />}
              </Button>
            </Box>
          )}
        </Grid>
      </Grid>
    </form>
  );
};

export default Organization;

const UiSkeleton = () => {
  return (
    <>
      <Skeleton animation width={'50%'} height={20} />
      <Skeleton animation width={'100%'} height={70} />
    </>
  );
};
