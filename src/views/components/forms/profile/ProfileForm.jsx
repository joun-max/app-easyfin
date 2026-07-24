import React, { useState, useEffect } from 'react';
import {
  Grid,
  Button,
  Select,
  MenuItem,
  Backdrop,
  CircularProgress,
  FormGroup,
  Typography,
  IconButton,
  Box,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel,
  Stack,
  Skeleton
} from '@mui/material';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { errorTransaltion, countryList } from '@/helper';
import DefaultProfile from '@/images/default/defaultProfile.png';
import {
  CsTextField,
  CsSelect,
  CsDatepicker,
  CsFormLabel
} from '@/@core/components/styledComponents';
import FormError from '@/views/components/FormError';
// import { ApiOnboarding } from "@/services/api/ApiOnboarding";
import { Icon } from '@iconify/react';
import Image from 'next/image';
import Translations from '@/layouts/components/Translations';
import {
  deleteProfilePicture,
  saveBasicInfo,
  updateProfilePicture
} from '@/services/api/private/profile';
import { LoadingButton } from '@mui/lab';
import configs from '@/configs/config';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { useAuth } from '@/hooks/useAuth';

function ProfileForm({
  profileData = null,
  user,
  profileId,
  disabled,
  handleBack,
  handleNext,
  activeStep,
  viewMode,
  reload
}) {
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileUploading, setProfileUploading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const schema = yup.object().shape({
    firstName: yup.string().required(errorTransaltion.required),
    lastName: yup.string().required(errorTransaltion.required),
    dob: yup.date().required(errorTransaltion.required).typeError(errorTransaltion.required),
    phoneNumber: yup
      .number()
      .required(errorTransaltion.required)
      .typeError(errorTransaltion.required),
    email: yup.string().email(),
    fax: yup.number().typeError(errorTransaltion.required),
    street: yup.string().required(errorTransaltion.required),
    building: yup.string().required(errorTransaltion.required),
    city: yup.string().required(errorTransaltion.required),
    zipCode: yup.string().required(errorTransaltion.required),
    state: yup.string().required(errorTransaltion.required),
    country: yup.string().required(errorTransaltion.required)
  });

  const {
    control,
    setError,
    handleSubmit,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: {
      gender: '',
      firstName: '',
      lastName: '',
      dob: '',
      phoneNumber: '',
      secondaryEmail: '',
      fax: '',
      building: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    mode: 'onBlur',
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    setValue('gender', profileData?.gender);
    setValue('firstName', profileData?.firstName);
    setValue('lastName', profileData?.lastName);
    setValue('dob', profileData?.dob);
    setValue('phoneNumber', profileData?.phoneNumber);
    setValue('email', profileData?.email);
    setValue('secondaryEmail', profileData?.secondaryEmail);
    setValue('fax', profileData?.fax);
    setValue('building', profileData?.address?.building);
    setValue('street', profileData?.address?.street);
    setValue('city', profileData?.address?.city);
    setValue('state', profileData?.address?.state);
    setValue('zipCode', profileData?.address?.zipCode);
    setValue('country', profileData?.address?.country);

    setProfileImage(profileData?.partnerPicture);
  }, [profileData]);

  const submit = (data) => {
    let sentData = {
      onBoardingStep: handleNext ? activeStep : undefined,
      basicInfo: {
        gender: data?.gender,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        dob: data.dob,
        fax: data.fax,
        secondaryEmail: data?.secondaryEmail,
        address: {
          building: data.building,
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          country: data.country
        }
      }
    };
    if (isDirty) {
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            if (handleNext) {
              handleNext();
            }
            if (viewMode) {
              reload();
              viewMode();
            }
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
    } else if (handleNext) {
      handleNext();
    }
  };

  const handleProfilePicture = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, and jpg files are allowed.');
      return;
    }

    // Check file size (max 2MB for example)

    if (file.size > configs.maxFileSizeInKB) {
      toast.error(`File size exceeds ${configs.maxFileSizeInKB} MB.`);
      return;
    }
    try {
      setLoading(true);
      setProfileUploading(true);

      let key = `media/avatars/${Date.now().toString()}`;
      let contentType = file?.type;
      let type = 'AVATAR';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: file,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await updateProfilePicture(profileId, {
            name: file.name,
            path: key,
            fileSize: file.size,
            fileType: file?.type
          });
          if (res && res?.success) {
            if (res?.data?.file?.viewUrl) {
              setProfileImage(res?.data?.file);
              setUser((prev) => ({
                ...prev,
                avatar: {
                  _id: res?.data?.file?.id,
                  name: res?.data?.file?.name,
                  path: key,
                  url: res?.data?.file?.viewUrl,
                  id: res?.data?.file?.id
                }
              }));
            }
            toast.success('Profile updated successfully', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setLoading(false);
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }

      setLoading(false);
    } catch (err) {
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Network error, please check your connection', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Request timed out', {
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
    } finally {
      setProfileUploading(false);
      setLoading(false);
    }
    e.target.value = '';
  };

  const removePicture = async () => {
    setLoading(true);
    try {
      let res = await deleteProfilePicture(profileId);
      if (res && res.success) {
        setLoading(false);
        setProfileImage(null);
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
    } catch (error) {
      setLoading(false);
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
  };

  if (!profileData) {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Skeleton animation width={180} height={180} />
            </Grid>
            <Grid item xs={12}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>

            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UiSkeleton />
            </Grid>
          </Grid>
        </Grid>
        {!disabled && (
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'start' }}>
            <Box mt={5}>
              {!loading && (
                <Button variant="contained" type="submit" size="medium">
                  <Translations text="COMMON.SUBMIT" />
                </Button>
              )}
              {loading && (
                <Button variant="outlined" size="medium">
                  <CircularProgress size={20} style={{ marginRight: '10px' }} />{' '}
                  <Translations text="COMMON.SUBMIT" />
                </Button>
              )}
            </Box>
          </Grid>
        )}
      </Grid>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Stack direction="row" gap={10} flexWrap="wrap">
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                    border: '1px solid rgba(34,34,34,.4)',
                    borderRadius: '4px',
                    position: 'relative',
                    padding: '10px'
                  }}>
                  {profileImage && !profileUploading ? (
                    <>
                      <Image
                        src={
                          profileImage?.viewUrl &&
                          ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                            profileImage?.fileType
                          )
                            ? profileImage?.viewUrl
                            : DefaultProfile
                        }
                        fill={1}
                        size={150}
                        alt={'Profile picture'}
                        style={{ padding: '6px', objectFit: 'contain' }}
                      />
                      {!disabled && (
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: '2px',
                            right: '2px',
                            zIndcex: 1,
                            background: '#f1f1f1',
                            borderRadius: '50%'
                          }}>
                          <IconButton onClick={removePicture}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width=".81em"
                              height=".81em"
                              viewBox="0 0 24 24">
                              <path
                                fill="none"
                                stroke="#ff0000"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.1}
                                d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                            </svg>
                          </IconButton>
                        </Box>
                      )}
                    </>
                  ) : (
                    <>
                      {profileUploading && (
                        <Stack direction="column" justifyContent="center" alignItems="center">
                          <Skeleton
                            animation="wave"
                            width={'140px'}
                            height={'130px'}
                            sx={{ transform: 'scale(1)' }}
                          />
                        </Stack>
                      )}
                      {!profileImage && !profileUploading && (
                        <Image
                          src={DefaultProfile}
                          fill={1}
                          size={150}
                          alt={'default'}
                          style={{ padding: '6px', objectFit: 'contain' }}
                        />
                      )}
                    </>
                  )}
                </Box>
                {!disabled && (
                  <Box>
                    <Typography>Bild einstellen (500X500)</Typography>
                    <label htmlFor="profilePic" style={{ cursor: 'pointer' }}>
                      <input
                        type="file"
                        style={{ display: 'none' }}
                        id="profilePic"
                        onChange={(e) => {
                          handleProfilePicture(e);
                        }}
                      />
                      <Typography
                        sx={(theme) => ({
                          border: `1px solid ${theme.palette.primary.main}`,
                          borderRadius: '4px',
                          padding: '2px 8px',
                          '&:hover': { backgroundColor: theme.palette.primary.light, color: '#fff' }
                        })}>
                        Auswählen...
                      </Typography>
                    </label>
                  </Box>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="gender"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormControl fullWidth>
                    <RadioGroup
                      disabled={disabled}
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      value={value}
                      onChange={onChange}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="HERR"
                        control={<Radio />}
                        label="Herr"
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="FRAU"
                        control={<Radio />}
                        label="Frau"
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="DIVERS"
                        control={<Radio />}
                        label="Divers"
                      />
                    </RadioGroup>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Vorname</CsFormLabel>
                <Controller
                  name="firstName"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="firstName" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Nachname</CsFormLabel>
                <Controller
                  name="lastName"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="lastName" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormGroup fullWidth>
                <CsFormLabel className="required">Geburtsdatum</CsFormLabel>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  {/* <DemoContainer components={["DatePicker", "DatePicker"]}> */}
                  <Controller
                    name="dob"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsDatepicker
                        format={'DD.MM.YYYY'}
                        disabled={disabled}
                        value={dayjs(value)}
                        onChange={(newValue) => onChange(newValue)}
                        fullWidth
                      />
                    )}
                  />
                  {/* </DemoContainer> */}
                </LocalizationProvider>
              </FormGroup>
              <FormError errors={errors} name="dob" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormGroup>
                <CsFormLabel className="required">Mobilnummer</CsFormLabel>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="number"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="phoneNumber" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormGroup>
                <CsFormLabel className="required">Fax</CsFormLabel>
                <Controller
                  name="fax"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="number"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="fax" />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">E-Mail</CsFormLabel>
                <Controller
                  name="email"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled
                      type="email"
                      value={value}
                      fullWidth
                      sx={{ cursor: 'not-allowed' }}
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="email" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">
                  <Translations text="COMMUNICATION_EMAIL" />
                </CsFormLabel>
                <Controller
                  name="secondaryEmail"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      type="email"
                      value={value}
                      fullWidth
                      onChange={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="email" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Straße</CsFormLabel>
                <Controller
                  name="street"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="street" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Hausnummer</CsFormLabel>
                <Controller
                  name="building"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="building" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">PLZ/Postleitzahl</CsFormLabel>
                <Controller
                  name="zipCode"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="zipCode" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Stadt</CsFormLabel>
                <Controller
                  name="city"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="city" />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Staat/Provinz</CsFormLabel>
                <Controller
                  name="state"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      disabled={disabled}
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      fullWidth
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="state" />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <CsFormLabel className="required">
                  <Translations text="COMMON.ADDRESS.NATIONALITY" />
                </CsFormLabel>
                <Controller
                  name="country"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsSelect
                      native
                      disabled={disabled}
                      className={disabled ? 'j-disabled' : ''}
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={value}
                      onChange={onChange}>
                      <option value="">
                        <Translations text="COMMON.SELECT" />
                      </option>
                      {countryList.map((item) => {
                        return (
                          <option
                            value={item.code3}
                            key={item.code3}
                            selected={value === item.code3}>
                            {item.name}
                          </option>
                        );
                      })}
                    </CsSelect>
                  )}
                />
              </FormControl>
              <FormError errors={errors} name="country" />
            </Grid>
          </Grid>
        </Grid>
        {!disabled && (
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'start' }}>
            <Stack
              direction={'row'}
              justifyContent={'space-between'}
              alignItems={'center'}
              mt={5}
              width={'100%'}>
              <Box>
                {!loading && (
                  <Button variant="contained" type="submit" size="medium">
                    <Translations text="COMMON.SUBMIT" />
                  </Button>
                )}
                {loading && (
                  <Button variant="outlined" size="medium">
                    <CircularProgress size={20} style={{ marginRight: '10px' }} />{' '}
                    <Translations text="COMMON.SUBMIT" />
                  </Button>
                )}
              </Box>
              {viewMode && (
                <Box>
                  <Button variant="outlined" onClick={viewMode}>
                    <Translations text="COMMON.BACK" />
                  </Button>
                </Box>
              )}
            </Stack>
          </Grid>
        )}
      </Grid>

      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </form>
  );
}

export default ProfileForm;

const UiSkeleton = () => {
  return (
    <>
      <Skeleton animation width={'50%'} height={20} />
      <Skeleton animation width={'100%'} height={40} />
    </>
  );
};
