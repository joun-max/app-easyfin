import { sendPartnerInviteApi } from '@/services/api/private';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

function InvitePartner({ close, reload }) {
  const [loading, setLoading] = useState(false);
  const Schema = yup.object({
    partnerEmail: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      .typeError(<Translations text="ERRORS.INVALID_EMAIL" />),
    partnerPhoneNumber: yup
      .string()
      .min(9, 'muss mindestens 9 Zeichen lang sein')
      .max(11, 'darf höchstens 11 Zeichen lang sein')
  });

  const formik = useFormik({
    initialValues: { partnerEmail: '', partnerPhoneNumber: '', role: '', skipOnBoarding: false },
    validationSchema: Schema,
    onSubmit: (values) => {
      sendInvite(values);
    }
  });

  const sendInvite = (data) => {
    try {
      const email = data?.partnerEmail;
      const phone = data?.partnerPhoneNumber;
      const role = data?.role;
      const skipOnBoarding = data?.skipOnBoarding;
      setLoading(true);
      sendPartnerInviteApi({ email, phone, role, skipOnBoarding })
        .then((res) => {
          if (res && res.success) {
            toast.success('Invite been sent successfully', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setLoading(false);
            formik.resetForm();
            close();
            if (reload) {
              reload((prev) => !prev);
            }
          } else if (res && res?.data?.error?.code === 'ALREADY_INVITED') {
            setLoading(false);
            toast.error(res?.data?.error?.message, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else if (res && !res.success && res?.status === 403) {
            setLoading(false);
            toast.error('Keine Berechtigung zum Einladen von Partnern', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            setLoading(false);
            if (res && !res.success && res?.data?.error) {
              toast.error(res?.data?.error?.message, {
                position: toast.POSITION.BOTTOM_LEFT
              });
            } else {
              toast.error('Einladung senden fehlgeschlagen! Versuchen Sie es erneut.', {
                position: toast.POSITION.BOTTOM_LEFT
              });
            }
          }
        })
        .catch((error) => {
          setLoading(false);
          toast.error(error, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="h6" variant="h6">
          Invite partner
        </Typography>
        <IconButton onClick={close}>
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <Box mt={'1.5rem'}>
        <form onSubmit={formik.handleSubmit}>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Typography as="label" variant="label1" mb={1}>
              Partner E-mail
            </Typography>

            <TextField
              name="partnerEmail"
              type="email"
              fullWidth
              size="small"
              onChange={formik.handleChange}
              error={formik.touched.partnerEmail && Boolean(formik.errors.partnerEmail)}
              helperText={formik.touched.partnerEmail && formik.errors.partnerEmail}
            />
          </FormControl>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Typography as="label" variant="label1" mb={1}>
              Partner Rufnummer
            </Typography>

            <TextField
              name="partnerPhoneNumber"
              type="number"
              fullWidth
              size="small"
              onChange={formik.handleChange}
              error={formik.touched.partnerPhoneNumber && Boolean(formik.errors.partnerPhoneNumber)}
              helperText={formik.touched.partnerPhoneNumber && formik.errors.partnerPhoneNumber}
            />
          </FormControl>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Typography as="label" variant="label1" mb={1}>
              Role
            </Typography>

            <Select name="role" fullWidth size="small" onChange={formik.handleChange}>
              <MenuItem value="MAKLER">Finanzmakler</MenuItem>
              {/* <MenuItem value="MANAGEMENT">Management</MenuItem> */}
              {/* <MenuItem value="IMMOMAKLER">Immobilienmakler</MenuItem> */}
              <MenuItem value="TIPGIVER">Tippgeber</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Typography as="label" variant="label1" mb={1}>
              Onboarding
            </Typography>
            <Select name="skipOnBoarding" fullWidth size="small" onChange={formik.handleChange}>
              <MenuItem value={false}>
                <Translations text="COMMON.DETAILED" /> onboarding
              </MenuItem>
              <MenuItem value={true}>
                <Translations text="COMMON.SHORT" /> onboarding
              </MenuItem>
            </Select>
          </FormControl>
          <Box textAlign="right" mt={'2rem'}>
            <Button variant="contained" type="submit" disabled={loading} sx={{ fontSize: '1rem' }}>
              <Icon icon="carbon:send-alt" style={{ marginRight: '8px' }} width={25} />
              Senden {loading && <CircularProgress size={18} sx={{ marginLEft: '10px' }} />}
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
}

export default InvitePartner;
