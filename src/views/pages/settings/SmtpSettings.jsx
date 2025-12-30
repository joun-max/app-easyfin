import Translations from '@/layouts/components/Translations';
import {
  Box,
  Button,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import {
  getCompanySettings,
  getPartnerSettings,
  saveSmptSettings,
  testSmptSettings
} from '@/services/api/private/settings';
import { toast, ToastContainer } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { setFetchLoading, setSettings } from '@/redux/slices/settingSlice';
import { UserRoleEnum } from '@/utils/userRoleEnum';

const initialState = {
  mailboxType: 'NONE',
  smtpService: 'OTHER',
  host: '',
  port: '',
  encryption: 'SSL_TLS',
  username: '',
  password: ''
};

const SmtpSettings = () => {
  const dispatch = useDispatch();
  const { settings, fetchLoading } = useSelector((state) => state.settings);
  const { user } = useAuth();
  const [hasPassword, setHasPassword] = useState(false);
  const passwordRef = useRef(null);
  const [loading, setLoading] = useState({
    get: true,
    save: false,
    testing: false
  });
  const schema = yup.object({
    smtpService: yup.string().required('ERRORS.FEILD_REQUIRED'),
    host: yup.string().when('smtpService', {
      is: 'OTHER',
      then: (schema) => schema.required('ERRORS.FEILD_REQUIRED'),
      otherwise: (schema) => schema.notRequired()
    }),
    port: yup.string().when('smtpService', {
      is: 'OTHER',
      then: (schema) => schema.required('ERRORS.FEILD_REQUIRED'),
      otherwise: (schema) => schema.notRequired()
    }),
    username: yup.string().when('smtpService', {
      is: 'OTHER',
      then: (schema) => schema.required('ERRORS.FEILD_REQUIRED'),
      otherwise: (schema) => schema.notRequired()
    }),
    password: yup.string().when('smtpService', {
      is: 'OTHER',
      then: (schema) => schema.required('ERRORS.FEILD_REQUIRED'),
      otherwise: (schema) => schema.notRequired()
    })
  });

  const handleEditPassword = () => {
    passwordRef.current.focus();
    setHasPassword(false);
  };

  const getSettings = async () => {
    dispatch(setFetchLoading(true));
    try {
      let res;
      if (user.role === UserRoleEnum.OWNER) {
        res = await getCompanySettings();
      } else if (UserRoleEnum.MAKLER === user?.role) {
        res = await getPartnerSettings();
      }
      if (res && res.success) {
        let settings = res?.data?.settings;
        dispatch(
          setSettings({
            smtp: settings?.smtp
          })
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        dispatch(setFetchLoading(false));
      }, 2000);
    }
  };

  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      handleSave(values);
    }
  });

  useEffect(() => {
    getSettings();
  }, []);

  useEffect(() => {
    formik.setFieldValue('mailboxType', settings?.smtp?.mailboxType);
    formik.setFieldValue('smtpService', settings?.smtp?.smtpService);
    formik.setFieldValue('host', settings?.smtp?.host);
    formik.setFieldValue('port', settings?.smtp?.port);
    formik.setFieldValue('encryption', settings?.smtp?.encryption);
    formik.setFieldValue('username', settings?.smtp?.username);

    if (settings?.smtp?.username) setHasPassword(true);
  }, [settings]);

  const handleSave = async (values) => {
    if (!user.role) return false;
    try {
      let res = await saveSmptSettings(values, user);
      if (res && res.success) {
        formik.resetForm();
        toast.success('Smpt settings saved');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const testConnection = async () => {
    try {
      let res = await testSmptSettings();
      if (res && res.success) {
        toast.success('Smpt Tested successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Box sx={{ maxWidth: 700 }}>
        <Typography variant="h6" mb={2}>
          <Translations text="SETTINGS.EMAIL_BOX" />
        </Typography>

        {/* <RadioGroup
          value={formik.values?.mailboxType}
          onChange={formik.handleChange}
          name="mailboxType">
          <FormControlLabel
            value="NONE"
            control={<Radio />}
            label={<Translations text="SETTINGS.NONE" />}
          />
          <FormControlLabel value="GMAIL" control={<Radio />} label="Google G Suite Mail" />
          <FormControlLabel
            value="OFFICE365"
            control={<Radio />}
            label="Microsoft Office 365 Mail"
          />
          <FormControlLabel value="BLUE" control={<Radio />} label="blue email mailbox" />
        </RadioGroup> */}

        {/* <Divider sx={{ my: 3 }} />

        <Typography variant="h6" mb={2}>
          <Translations text="SETTINGS.OUTGOING_MAIL_SERVER" />
        </Typography>

        <FormControl fullWidth size="small" sx={{ mb: 3 }}>
          <Select
            name="smtpService"
            value={formik.values?.smtpService}
            onChange={formik.handleChange}>
            <MenuItem value="OTHER">Other service</MenuItem>
            <MenuItem value="GMAIL">Gmail</MenuItem>
          <MenuItem value="MICROSOFT">Microsoft</MenuItem>
          </Select>
        </FormControl> */}

        <FormControl fullWidth sx={{ mb: 3 }}>
          <FormLabel>
            <Translations text="SETTINGS.HOST" />
          </FormLabel>
          <TextField
            fullWidth
            size="small"
            name="host"
            value={formik.values?.host}
            onChange={formik.handleChange}
            sx={{ mb: 2 }}
            error={formik.touched?.host && Boolean(formik.errors?.host)}
            helperText={formik.touched?.host && <Translations text={formik.errors?.host} />}
          />
        </FormControl>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <FormLabel>
            <Translations text="SETTINGS.PORT" />
          </FormLabel>
          <TextField
            fullWidth
            size="small"
            name="port"
            value={formik.values?.port}
            onChange={formik.handleChange}
            sx={{ mb: 2 }}
            error={formik.touched?.port && Boolean(formik.errors?.port)}
            helperText={formik.touched?.port && <Translations text={formik.errors?.port} />}
          />
        </FormControl>

        <FormControl fullWidth size="small" sx={{ mb: 3 }}>
          <FormLabel>
            <Translations text="SETTINGS.ENCRYPTION" />
          </FormLabel>

          <Select
            name="encryption"
            value={formik.values?.encryption}
            onChange={formik.handleChange}>
            <MenuItem value="SSL_TLS">SSL / TLS</MenuItem>
            <MenuItem value="STARTTLS">STARTTLS</MenuItem>
            <MenuItem value="NONE">None</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <FormLabel>
            <Translations text="SETTINGS.USERNAME" />
          </FormLabel>
          <TextField
            fullWidth
            size="small"
            name="username"
            value={formik.values?.username}
            onChange={formik.handleChange}
            autoComplete="username webauthn"
            sx={{ mb: 2 }}
            error={formik.touched?.username && Boolean(formik.errors?.username)}
            helperText={formik.touched?.username && <Translations text={formik.errors?.username} />}
          />
        </FormControl>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <FormLabel>
            <Translations text="SETTINGS.PASSWORD" />
          </FormLabel>
          <TextField
            fullWidth
            size="small"
            type="password"
            name="password"
            placeholder="****"
            value={formik.values?.password}
            onChange={formik.handleChange}
            disabled={hasPassword}
            autoComplete="new-password webauthn"
            inputRef={passwordRef}
            InputProps={{
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleEditPassword()}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={16}
                    height={16}
                    viewBox="0 0 24 24">
                    <g
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}>
                      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path>
                    </g>
                  </svg>
                </InputAdornment>
              )
            }}
            sx={{ mb: 3 }}
            error={formik.touched?.password && Boolean(formik.errors?.password)}
            helperText={formik.touched?.password && <Translations text={formik.errors?.password} />}
          />
        </FormControl>
        <Stack direction={'row'} justifyContent={'space-between'}>
          <Button variant="outlined" onClick={testConnection} sx={{ mr: 2 }}>
            <Translations text="SETTINGS.TEST_CONNECTION" />
          </Button>

          <Button variant="contained" type="submit">
            <Translations text="COMMON.SAVE" />
          </Button>
        </Stack>
      </Box>
      <ToastContainer position="bottom-left" />
    </form>
  );
};

export default SmtpSettings;
