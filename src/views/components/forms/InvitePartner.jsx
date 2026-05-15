import { sendPartnerInviteApi } from '@/services/api/private';
import {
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
import * as yup from 'yup';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function InvitePartner({ close, reload }) {
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const Schema = yup.object({
    partnerEmails: yup
      .array()
      .of(yup.string().matches(emailRegex, 'Ungültige E-Mail-Adresse'))
      .min(1, 'Mindestens eine E-Mail erforderlich')
      .max(5, 'Maximal 5 E-Mail-Adressen erlaubt'),
    // partnerEmail: yup
    //   .string()
    //   .email(<Translations text="ERRORS.INVALID_EMAIL" />)
    //   .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    //   .typeError(<Translations text="ERRORS.INVALID_EMAIL" />),
    partnerPhoneNumber: yup.string()
  });

  const formik = useFormik({
    initialValues: { partnerEmails: [], partnerPhoneNumber: '', role: '', skipOnBoarding: false },
    validationSchema: Schema,
    onSubmit: (values) => {
      sendInvite(values);
    }
  });

  const addEmails = (value) => {
    if (!value) return;

    const emails = value
      .split(/[\s,]+/)
      .map((e) => e.trim())
      .filter(Boolean);

    // validate emails
    const validEmails = emails.filter((email) => emailRegex.test(email));

    // invalid emails
    const invalidEmails = emails.filter((email) => !emailRegex.test(email));

    // merge with existing
    const uniqueEmails = [...new Set([...formik.values.partnerEmails, ...validEmails])];

    // max 5 emails
    const limitedEmails = uniqueEmails.slice(0, 5);

    formik.setFieldValue('partnerEmails', limitedEmails);

    // validation messages
    if (invalidEmails.length > 0) {
      formik.setFieldError('partnerEmails', `Ungültige E-Mail: ${invalidEmails.join(', ')}`);

      return;
    }

    if (uniqueEmails.length > 5) {
      formik.setFieldError('partnerEmails', 'Maximal 5 E-Mail-Adressen erlaubt');

      return;
    }

    // clear error
    formik.setFieldError('partnerEmails', '');
  };

  const sendInvite = (data) => {
    try {
      const emails = data?.partnerEmails;
      const phone = data?.partnerPhoneNumber;
      const role = data?.role;
      const skipOnBoarding = data?.skipOnBoarding;
      setLoading(true);
      sendPartnerInviteApi({ emails, phone, role, skipOnBoarding })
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

            <Autocomplete
              multiple
              freeSolo
              options={[]}
              value={formik.values.partnerEmails}
              inputValue={inputValue}
              onInputChange={(event, newInputValue) => {
                setInputValue(newInputValue);

                // detect comma or space
                if (newInputValue.includes(',') || newInputValue.includes(' ')) {
                  addEmails(newInputValue);
                  setInputValue('');
                }
              }}
              onChange={(event, newValue) => {
                const validEmails = newValue.filter((email) => emailRegex.test(email));

                // detect invalid emails
                const invalidEmails = newValue.filter((email) => !emailRegex.test(email));

                if (invalidEmails.length > 0) {
                  formik.setFieldError('partnerEmails', `Ungültige E-Mail: ${invalidEmails[0]}`);
                } else {
                  formik.setFieldError('partnerEmails', '');
                }

                // remove duplicates
                const uniqueEmails = [...new Set(validEmails)];

                // max 5
                formik.setFieldValue('partnerEmails', uniqueEmails.slice(0, 5));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();

                  addEmails(inputValue);
                  setInputValue('');
                }
              }}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="contained"
                    color="primary"
                    label={option}
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  sx={{
                    '& input::placeholder': {
                      fontSize: '12px'
                    }
                  }}
                  placeholder="E-Mail eingeben und mit Leerzeichen oder Komma trennen"
                  error={formik.touched.partnerEmails && Boolean(formik.errors.partnerEmails)}
                  helperText={formik.touched.partnerEmails && formik.errors.partnerEmails}
                  onBlur={() => {
                    addEmails(inputValue);
                    setInputValue('');
                    formik.setFieldTouched('partnerEmails', true);
                  }}
                />
              )}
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
