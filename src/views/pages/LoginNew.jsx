import Image from 'next/image';
import React from 'react';
import Link from 'next/link';
import { login } from '@/services/api/auth';
import { useAuth } from '@/hooks/useAuth';

import { Icon } from '@iconify/react';
import Logo from '@/images/logo.svg';
import MessageInbox from '@/images/header-dialog.svg';
import LanguageImage from '@/images/language.svg';
import DE from '@/images/DE.svg';
import EN from '@/images/EN.svg';
// ** Third Party Imports
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Slide, toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import configs from '@/configs/config';
import { LoadingButton } from '@mui/lab';
import {
  Stack,
  Box,
  Menu,
  MenuItem,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputAdornment,
  IconButton,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import styles from '@/styles/Auth.module.css';

import ExpandIcon from '@/images/expand-more.svg';
import Translations from '@/layouts/components/Translations';

import { useTranslation } from 'react-i18next';
import BannerSlider from '@/views/components/BannerSlider';
import { AccountType, UserRoleEnum } from '@/utils/userRoleEnum';

const LoginNew = () => {
  const router = useRouter();

  const [loging, setLoging] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const { setUser, setImpersonated } = useAuth();
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState(i18n.language.toUpperCase());
  const [anchorElLanguage, setAnchorElLanguage] = React.useState(null);
  const openLanguage = Boolean(anchorElLanguage);

  useEffect(() => {
    let localStorageLng = JSON.parse(localStorage.getItem('easyFinLang'));
    if (i18n.language) {
      setLanguage(i18n.language.toUpperCase());
    }
    if (localStorageLng) {
      i18n.changeLanguage(localStorageLng.toLowerCase());
      setLanguage(localStorageLng.toUpperCase());
    }
  }, [i18n.language]);

  const handleLanguageClick = (event) => {
    setAnchorElLanguage(event.currentTarget);
  };
  const handleLanguageClose = () => {
    setAnchorElLanguage(null);
  };

  const changeLang = (lang) => {
    i18n.changeLanguage(lang.toLowerCase());
    setLanguage(lang.toUpperCase());
    localStorage.setItem('easyFinLang', JSON.stringify(lang.toLowerCase()));
    handleLanguageClose();
  };

  const schema = yup.object().shape({
    email: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.EMAIL_REQUIRED" />),
    password: yup.string().required(<Translations text="ERRORS.PASSWORD_REQUIRED" />)
  });
  const defaultValues = {
    password: '',
    email: '',
    keepLogedIn: false
  };

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema)
  });

  const submit = (data) => {
    setLoging(true);
    const { email, password } = data;

    window.localStorage.removeItem('applicationData');
    window.localStorage.removeItem('userParentData');
    window.localStorage.removeItem('userParentToken');
    setImpersonated(false);
    login({ email, password })
      .then((res) => {
        if (res && res.success) {
          setLoging(false);
          if (
            res.data.user.accountType === AccountType.PARTNER ||
            res.data.user.accountType === AccountType.COMPANY_OWNER
          ) {
            localStorage.setItem('userData', JSON.stringify(res.data.user));
            localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));

            setUser({
              ...res.data.user,
              accessToken: res.data.accessToken,
              role: res?.data?.user?.roleData?.role || 'CUSTOMER'
            });
            if (!res.data.user.roleId) {
              router.push(`/companies`);
              return false;
            }

            if (!res.data.user.emailVerified) {
              toast.error(<Translations text="TOAST_MSG.EMAIL_NOT_VERIFIED" />, {
                position: toast.POSITION.BOTTOM_LEFT
              });
            } else {
              toast.success(<Translations text="TOAST_MSG.LOGIN_SUCCESSFULL" />, {
                position: toast.POSITION.BOTTOM_LEFT
              });
              if (res.data.user.roleId) {
                router.push('/dashboard');
              } else {
                router.push(`/companies`);
              }
            }
          } else {
            toast.error('Unauthorized login', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            router.push('/signin');
          }
        } else if (res && !res.success) {
          setLoging(false);
          if (res.error.code === 'NOT_FOUND') {
            toast.error(<Translations text="TOAST_MSG.EMAIL_NOT_REGISTER" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else if (res.error.code === 'INCORRECT_PASSWORD') {
            toast.error(<Translations text="TOAST_MSG.INCORRECT_PASSWORD" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else if (res?.error?.code === 'INACTIVE_USER') {
            toast.error('Konto ist nicht aktiv', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            toast.error(<Translations text="TOAST_MSG.SOMTHING_WENT_WRONG" />, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        } else {
          setLoging(false);
          toast.error('Bad connection', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoging(false);

        toast.error(<Translations text="TOAST_MSG.LOGIN_FALIED" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  return (
    <>
      <Box
        sx={{
          flex: '1 0 auto',
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'column',
          justifyContent: 'center',
          p: { xs: 2 },
          gap: '2rem'
        }}>
        <Box
          sx={{
            bgcolor: '#fff',
            borderRadius: '12px',
            boxShadow: '0 6px 18px rgba(0,0,0,0.1)',
            maxWidth: '1000px',
            width: '100%',
            p: { xs: 2 },
            overflow: 'hidden'
          }}>
          <Grid container spacing={4}>
            {/* Left Side - Banner */}
            <BannerSlider />

            {/* Right Side - Form */}
            <Grid item xs={12} md={6}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                {/* Logo */}
                <Box>
                  <Image src={Logo} alt="Logo" width={130} />
                </Box>

                {/* Center SVG Image */}
                <Box
                  sx={{
                    display: { xs: 'none', md: 'block', marginLeft: '-2rem' } // hide <768px, show ≥768px
                  }}>
                  <Image src={MessageInbox} alt="Illustration" width={90} />
                </Box>

                {/* Language Switcher */}
                <Box>
                  {/* Globe icon button */}
                  <IconButton
                    onClick={handleLanguageClick}
                    aria-controls={openLanguage ? 'basic-menu-language' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openLanguage ? 'true' : undefined}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      mt: '-1rem',
                      '&:hover': {
                        backgroundColor: 'transparent'
                      }
                    }}>
                    <Image src={LanguageImage} alt="language" width={25} height={25} />
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: '0.8rem',
                        color: 'black',
                        fontWeight: 500
                      }}>
                      {language}
                    </Typography>

                    <Image src={ExpandIcon} alt="Drop Down" />
                  </IconButton>

                  {/* Dropdown menu */}
                  <Menu
                    id="basic-menu-language"
                    anchorEl={anchorElLanguage}
                    open={openLanguage}
                    onClose={handleLanguageClose}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'center'
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'center'
                    }}>
                    <MenuItem onClick={() => changeLang('DE')}>
                      <Image src={DE} alt="DE" width={20} height={14} style={{ marginRight: 8 }} />
                      Deutsch (DE)
                    </MenuItem>
                    <MenuItem onClick={() => changeLang('EN')}>
                      <Image src={EN} alt="EN" width={20} height={14} style={{ marginRight: 8 }} />
                      English (EN)
                    </MenuItem>
                  </Menu>
                </Box>
              </Stack>
              <Box
                sx={{ maxWidth: 450, mx: 'auto', position: 'relative' }}
                className={`${styles.form_wrapper}`}>
                <Box mb={3}>
                  <Typography variant="h4" fontWeight={600} mb={1}>
                    <Translations text="AUTH.LOGIN" />
                  </Typography>
                  <Typography as="p" mb={3}>
                    <Translations text="AUTH.DONT_HAVE_ACCOUNT" />{' '}
                    <Link href={`${configs.publicURL}/partner/signup`} className="no_styles">
                      <Typography as="span" color="primary.main">
                        <Translations text="AUTH.SIGNUP" />
                      </Typography>
                    </Link>
                  </Typography>
                </Box>

                <form
                  noValidate
                  onSubmit={handleSubmit(submit)}
                  className="user-data-form mt-40 lg-mt-30">
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <FormControl fullWidth className="input-group-meta mb-25">
                        <Controller
                          name="email"
                          control={control}
                          render={({ field: { value, onChange, onBlur } }) => (
                            <TextField
                              id="email"
                              label={<Translations text="AUTH.EMAIL" />}
                              variant="outlined"
                              InputLabelProps={{
                                sx: {
                                  // Reduce the notch padding
                                  '&.MuiInputLabel-outlined': {
                                    transform: 'translate(11px, 32px) scale(1)'
                                  },
                                  '&.MuiInputLabel-shrink': {
                                    transform: 'translate(11px, 16px) scale(0.75)'
                                  }
                                }
                              }}
                              InputProps={{
                                sx: {
                                  '& .MuiOutlinedInput-notchedOutline legend span': {
                                    paddingRight: 0,
                                    paddingLeft: 0 // remove extra padding on the span inside legend
                                  }
                                }
                              }}
                              size="small"
                              type="email"
                              value={value}
                              onChange={onChange}
                              onBlur={onBlur}
                              error={!!errors.email}
                              helperText={errors.email?.message}
                              fullWidth
                              autoComplete="email webauthn"
                            />
                          )}
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <FormControl fullWidth className="input-group-meta mb-25">
                        <Controller
                          name="password"
                          control={control}
                          render={({ field: { value, onChange, onBlur } }) => (
                            <TextField
                              id="password"
                              label={<Translations text="AUTH.PASSWORD" />}
                              variant="outlined"
                              autoComplete="new-password webauthn"
                              InputLabelProps={{
                                sx: {
                                  // Reduce the notch padding
                                  '&.MuiInputLabel-outlined': {
                                    transform: 'translate(11px, 32px) scale(1)'
                                  },
                                  '&.MuiInputLabel-shrink': {
                                    transform: 'translate(11px, 16px) scale(0.75)'
                                  }
                                }
                              }}
                              size="small"
                              type={showPassword ? 'text' : 'password'} // 👈 corrected
                              value={value}
                              onChange={onChange}
                              onBlur={onBlur}
                              fullWidth
                              error={!!errors.password}
                              helperText={errors.password?.message}
                              InputProps={{
                                sx: {
                                  '& .MuiOutlinedInput-notchedOutline legend span': {
                                    paddingRight: 0,
                                    paddingLeft: 0
                                  }
                                },
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      aria-label="toggle password visibility"
                                      onClick={() => setShowPassword((prev) => !prev)}
                                      edge="end">
                                      {showPassword ? (
                                        <Icon
                                          icon="lucide:eye-off"
                                          style={{
                                            fontSize: 20,
                                            color: '#555'
                                          }}
                                        />
                                      ) : (
                                        <Icon
                                          icon="lucide:eye"
                                          style={{
                                            fontSize: 20,
                                            color: '#555'
                                          }}
                                        />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                            />
                          )}
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box className="form-check form-check-inline" sx={{ paddingLeft: '1px' }}>
                          <FormGroup>
                            <Controller
                              name="keepLogedIn"
                              control={control}
                              render={({ field: { value, onChange } }) => (
                                <FormControlLabel
                                  style={{ marginRight: '0' }}
                                  control={
                                    <Checkbox
                                      style={{ padding: '6px' }}
                                      checked={!!value}
                                      onChange={onChange}
                                      sx={{
                                        '& .MuiSvgIcon-root': {
                                          width: '0.9em',
                                          height: '0.9em' // 👈 controls SVG (box + check) size
                                        }
                                      }}
                                    />
                                  }
                                  label={<Translations text="AUTH.REMEMBER_ME" />}
                                />
                              )}
                            />
                          </FormGroup>
                        </Box>

                        <Box>
                          <Link href={`${configs.publicURL}/forgot-password`} className="no_styles">
                            <Typography as="span" color="primary.main">
                              <Translations text="AUTH.FORGOT_PASSWORD" />?
                            </Typography>
                          </Link>
                        </Box>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      {loging && (
                        <LoadingButton
                          loading
                          variant="outlined"
                          sx={{ textTransform: 'initial', width: '100%' }}>
                          <Translations text="AUTH.LOGIN" />
                        </LoadingButton>
                      )}
                      {!loging && (
                        <Button
                          fullWidth
                          variant="contained"
                          sx={{ textTransform: 'initial' }}
                          type="submit">
                          <Translations text="AUTH.LOGIN" />
                        </Button>
                      )}
                    </Grid>
                  </Grid>
                </form>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Box
          sx={{
            width: '100%',
            color: '#000',
            py: 1,
            textAlign: 'center'
            // mt: "auto",
          }}>
          <Stack
            direction="row"
            spacing={2}
            justifyContent="center"
            alignItems="center"
            divider={<span style={{ color: '#000' }}>|</span>} // divider between items
          >
            <Typography variant="label1" fontWeight={400} component="div" color={'primary.main'}>
              <Link href="#" style={{ textDecoration: 'none' }} color="inherit">
                Datenschutz
              </Link>
            </Typography>
            <Typography variant="label1" fontWeight={400} component="div" color={'primary.main'}>
              <Link
                href={`${configs.publicURL}/partner/signup`}
                style={{ textDecoration: 'none' }}
                color="inherit">
                Registrieren
              </Link>
            </Typography>
            <Typography variant="label1" fontWeight={400} component="div" color={'primary.main'}>
              <Link
                href={`${configs.publicURL}/impressum`}
                style={{ textDecoration: 'none' }}
                color="inherit">
                Impressum
              </Link>
            </Typography>
          </Stack>
        </Box>
      </Box>

      <ToastContainer theme="colored" transition={Slide} />
    </>
  );
};

export default LoginNew;
