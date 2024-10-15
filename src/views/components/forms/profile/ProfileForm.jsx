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
  Stack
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
import { saveBasicInfo } from '@/services/api/private/profile';
import { LoadingButton } from '@mui/lab';

function ProfileForm({ profileData, user }) {
  const [loading, setLoading] = useState(false);

  const schema = yup.object().shape({
    firstName: yup.string().required(errorTransaltion.required),
    lastName: yup.string().required(errorTransaltion.required),
    dob: yup.date().required(errorTransaltion.required).typeError(errorTransaltion.required),
    phoneNumber: yup
      .number()
      .required(errorTransaltion.required)
      .typeError(errorTransaltion.required),
    email: yup.string().email(),
    fax: yup.number().required(errorTransaltion.required).typeError(errorTransaltion.required),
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
    setValue('fax', profileData?.fax);
    setValue('building', profileData?.address?.building);
    setValue('street', profileData?.address?.street);
    setValue('city', profileData?.address?.city);
    setValue('state', profileData?.address?.state);
    setValue('zipCode', profileData?.address?.zipCode);
    setValue('country', profileData?.address?.country);
  }, [profileData]);

  const submit = (data) => {
    setLoading(true);
    let sentData = {
      basicInfo: {
        gender: data?.gender,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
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
      saveBasicInfo(user.roleId, sentData)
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
    }
  };
  return (
    <form onSubmit={handleSubmit(submit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Stack direction="row" gap={10}>
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    position: 'relative',
                    padding: '10px'
                  }}>
                  <Image
                    src={profileData?.partnerPicture?.viewUrl}
                    fill={1}
                    size={150}
                    alt={profileData?.partnerPicture?.name}
                  />
                </Box>
                <Box>
                  <Typography>Bild einstellen</Typography>
                  <Typography as="label" htmlFor="profilePic">
                    <input type="file" style={{ display: 'none' }} id="profilePic" />
                    <Typography
                      sx={(theme) => ({
                        border: `1px solid ${theme.palette.primary.main}`,
                        borderRadius: '4px',
                        padding: '2px 8px',
                        '&:hover': { backgroundColor: theme.palette.primary.light, color: '#fff' }
                      })}>
                      Auswählen...
                    </Typography>
                  </Typography>
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="gender"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormControl>
                    <RadioGroup
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      value={value}
                      onChange={onChange}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="Herr"
                        control={<Radio />}
                        label="Herr"
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="Frau"
                        control={<Radio />}
                        label="Frau"
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="Divers"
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
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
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
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="lastName" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup fullWidth>
                <CsFormLabel className="required">Geburtsdatum</CsFormLabel>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  {/* <DemoContainer components={["DatePicker", "DatePicker"]}> */}
                  <Controller
                    name="dob"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsDatepicker
                        value={dayjs(value)}
                        onChange={(newValue) => onChange(newValue)}
                      />
                    )}
                  />
                  {/* </DemoContainer> */}
                </LocalizationProvider>
              </FormGroup>
              <FormError errors={errors} name="dob" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Mobilnummer</CsFormLabel>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="number" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="phoneNumber" />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={1} sm={6}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Fax</CsFormLabel>
                <Controller
                  name="fax"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="number" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="fax" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">E-Mail</CsFormLabel>
                <Controller
                  name="email"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="email" value={value} disabled />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="email" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Hausnummer</CsFormLabel>
                <Controller
                  name="building"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="building" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Stadt</CsFormLabel>
                <Controller
                  name="city"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="city" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Straße</CsFormLabel>
                <Controller
                  name="street"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="street" />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Staat/Provinz</CsFormLabel>
                <Controller
                  name="state"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="state" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">PLZ/Postleitzahl</CsFormLabel>
                <Controller
                  name="zipCode"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="zipCode" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Country</CsFormLabel>
                <Controller
                  name="country"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsSelect
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={value}
                      onChange={onChange}>
                      {countryList.map((item) => {
                        return (
                          <MenuItem
                            value={item.code3}
                            key={item.code3}
                            selected={value === item.code3}>
                            {item.name}
                          </MenuItem>
                        );
                      })}
                    </CsSelect>
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="country" />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end' }}>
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
        </Grid>
      </Grid>
    </form>
  );
}

export default ProfileForm;
