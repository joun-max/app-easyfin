import Translations from '@/layouts/components/Translations';
import {
  Box,
  Button,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useEffect, useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { useSelector } from 'react-redux';
import { saveSmptSettings, testSmptSettings } from '@/services/api/private/settings';
import { toast } from 'react-toastify';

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
  const { settings } = useSelector((state) => state.settings);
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

  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      console.log(values);
      handleSave(values);
    }
  });

  useEffect(() => {
    formik.setFieldValue('mailboxType', settings?.smtp?.mailboxType);
    formik.setFieldValue('smtpService', settings?.smtp?.smtpService);
    formik.setFieldValue('host', settings?.smtp?.host);
    formik.setFieldValue('port', settings?.smtp?.port);
    formik.setFieldValue('encryption', settings?.smtp?.encryption);
    formik.setFieldValue('username', settings?.smtp?.username);
    formik.setFieldValue('password', settings?.smtp?.password);
  }, [settings]);

  const handleSave = async (values) => {
    try {
      let res = await saveSmptSettings(values);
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
        formik.resetForm();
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
      {console.log(formik.errors, formik.touched)}
      <Box sx={{ maxWidth: 700 }}>
        <Typography variant="h6" mb={2}>
          <Translations text="SETTINGS.EMAIL_BOX" />
        </Typography>

        <RadioGroup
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
        </RadioGroup>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" mb={2}>
          <Translations text="SETTINGS.OUTGOING_MAIL_SERVER" />
        </Typography>

        <FormControl fullWidth size="small" sx={{ mb: 3 }}>
          <Select
            name="smtpService"
            value={formik.values?.smtpService}
            onChange={formik.handleChange}>
            <MenuItem value="OTHER">Other service</MenuItem>
            {/* <MenuItem value="GMAIL">Gmail</MenuItem>
          <MenuItem value="MICROSOFT">Microsoft</MenuItem> */}
          </Select>
        </FormControl>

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
            value={formik.values?.password}
            onChange={formik.handleChange}
            autoComplete="new-password webauthn"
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
    </form>
  );
};

export default SmtpSettings;
