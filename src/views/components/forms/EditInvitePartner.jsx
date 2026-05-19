import { editPartnerInviteApi, sendPartnerInviteApi } from '@/services/api/private';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  AlertTitle,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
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
import * as Yup from 'yup';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function EditInvitePartner({ close, reload, activeRow }) {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: activeRow?.email || '',
      phone: activeRow?.phone || '',
      role: activeRow?.role || '',
      skipOnBoarding: activeRow?.skipOnboarding
    },
    onSubmit: (values) => {
      EditInvite(values);
    }
  });

  const EditInvite = (data) => {
    try {
      setLoading(true);
      let sendData = {
        phone: data?.phone,
        role: data?.role,
        skipOnBoarding: data?.skipOnBoarding
      };
      editPartnerInviteApi(activeRow?._id, sendData)
        .then((res) => {
          if (res && res.success) {
            toast.success('Invite updated successfully', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setLoading(false);
            formik.resetForm();
            close();
            if (reload) {
              reload((prev) => !prev);
            }
          } else {
            setLoading(false);

            toast.error('Failed to update invite', {
              position: toast.POSITION.BOTTOM_LEFT
            });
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
      <form onSubmit={formik.handleSubmit}>
        <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
          <Typography as="label" variant="label1" mb={1}>
            Partner E-mail
          </Typography>

          <TextField
            name={`email`}
            type="email"
            fullWidth
            size="small"
            value={formik.values?.email}
            disabled
          />
        </FormControl>

        <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
          <Typography as="label" variant="label1" mb={1}>
            <Translations text="COMMON.PHONE" />
          </Typography>

          <TextField
            name={`phone`}
            type="number"
            fullWidth
            size="small"
            value={formik.values?.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched?.phone && Boolean(formik.errors?.phone)}
            helperText={formik.touched?.phone && formik.errors?.phone}
          />
        </FormControl>

        <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
          <Typography as="label" variant="label1" mb={1}>
            Role
          </Typography>

          <Select
            name={`role`}
            fullWidth
            size="small"
            value={formik.values?.role}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched?.role && Boolean(formik.errors?.role)}>
            <MenuItem value="MAKLER">Finanzmakler</MenuItem>
            <MenuItem value="TIPGIVER">Tippgeber</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
          <Typography as="label" variant="label1" mb={1}>
            Onboarding
          </Typography>

          <Select
            name={`skipOnBoarding`}
            fullWidth
            size="small"
            value={formik.values?.skipOnBoarding}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}>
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
            <Translations text="COMMON.SUBMIT" />
            {loading && <CircularProgress size={18} sx={{ marginLeft: '10px' }} />}
          </Button>
        </Box>
      </form>
    </Box>
  );
}

export default EditInvitePartner;
