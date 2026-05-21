import { sendPartnerInviteApi } from '@/services/api/private';
import {
  Accordion,
  AccordionActions,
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

function InvitePartner({ close, reload }) {
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [expanded, setExpanded] = useState(0);

  const Schema = Yup.object({
    invites: Yup.array()
      .of(
        Yup.object({
          email: Yup.string()
            .trim()
            .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
            .email(<Translations text="ERRORS.INVALID_EMAIL" />)
        })
      )
      .min(1, <Translations text="ERRORS.ATLEAT_ONE_INVITE" />)
  });
  const emptyValues = {
    email: '',
    phone: '',
    role: 'MAKLER',
    skipOnBoarding: 'true'
  };

  const formik = useFormik({
    initialValues: {
      invites: [{ email: '', phone: '', role: 'MAKLER', skipOnBoarding: 'true' }]
    },
    validationSchema: Schema,
    onSubmit: (values) => {
      sendInvite(values);
    }
  });

  const sendInvite = (data) => {
    try {
      setLoading(true);
      sendPartnerInviteApi(data)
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

  const addMoreInvite = () => {
    const updatedInvites = [...formik.values.invites, emptyValues];

    formik.setFieldValue('invites', updatedInvites);

    setExpanded(updatedInvites.length - 1);
  };

  const removeInvite = (e, i) => {
    e.stopPropagation();

    const updatedInvites = formik.values.invites.filter((_, index) => index !== i);

    formik.setFieldValue('invites', updatedInvites);
  };
  const handleAccordionChange = (panel) => (_, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="h6" variant="h6">
          <Translations text="COMMON.INVITE_PARTNER" />
        </Typography>
        <IconButton onClick={close}>
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <Box mt={'1.5rem'}>
        <form onSubmit={formik.handleSubmit}>
          {formik.values.invites?.map((invite, i) => {
            return (
              <Accordion
                key={i}
                expanded={expanded === i}
                onChange={handleAccordionChange(i)}
                sx={{ mb: 2 }}
                className={
                  formik.touched.invites?.[i]?.email && Boolean(formik.errors.invites?.[i]?.email)
                    ? 'acc_error'
                    : ''
                }>
                <AccordionSummary
                  expandIcon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="0.63em"
                      height="1em"
                      viewBox="0 0 320 512">
                      <path d="M0 0h320v512H0z" fill="none" />
                      <path
                        fill="currentColor"
                        d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4l96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0"
                      />
                    </svg>
                  }
                  sx={{ flexDirection: 'row-reverse', gap: 3 }}>
                  <Stack
                    direction={'row'}
                    justifyContent="space-between"
                    alignItems={'center'}
                    width={'100%'}>
                    <Typography
                      variant="body1"
                      as="p"
                      sx={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Translations text="COMMON.INVITE" />{' '}
                      {invite?.email && !Boolean(formik.errors.invites?.[i]?.email)
                        ? `(${invite?.email})`
                        : ` #${i + 1}`}
                    </Typography>
                    {formik.values.invites &&
                      Array.isArray(formik.values.invites) &&
                      formik.values.invites.length > 1 && (
                        <Box>
                          <IconButton size="small" onClick={(e) => removeInvite(e, i)}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="1em"
                              height="1em"
                              viewBox="0 0 24 24">
                              <path d="M0 0h24v24H0z" fill="none" />
                              <path
                                fill="none"
                                stroke="#f00"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                              />
                            </svg>
                          </IconButton>
                        </Box>
                      )}
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
                    <Typography as="label" variant="label1" mb={1}>
                      Partner E-mail
                    </Typography>

                    <TextField
                      name={`invites.${i}.email`}
                      type="email"
                      fullWidth
                      size="small"
                      value={invite.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.invites?.[i]?.email &&
                        Boolean(formik.errors.invites?.[i]?.email)
                      }
                      helperText={
                        formik.touched.invites?.[i]?.email && formik.errors.invites?.[i]?.email
                      }
                    />
                  </FormControl>

                  <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
                    <Typography as="label" variant="label1" mb={1}>
                      <Translations text="COMMON.PHONE" />
                    </Typography>

                    <TextField
                      name={`invites.${i}.phone`}
                      type="number"
                      fullWidth
                      size="small"
                      value={invite.phone}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.invites?.[i]?.phone &&
                        Boolean(formik.errors.invites?.[i]?.phone)
                      }
                      helperText={
                        formik.touched.invites?.[i]?.phone && formik.errors.invites?.[i]?.phone
                      }
                    />
                  </FormControl>

                  <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
                    <Typography as="label" variant="label1" mb={1}>
                      Role
                    </Typography>

                    <Select
                      name={`invites.${i}.role`}
                      fullWidth
                      size="small"
                      value={invite.role}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.invites?.[i]?.role &&
                        Boolean(formik.errors.invites?.[i]?.role)
                      }>
                      <MenuItem value="MAKLER">Finanzmakler</MenuItem>
                      <MenuItem value="TIPGIVER">Tippgeber</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
                    <Typography as="label" variant="label1" mb={1}>
                      Onboarding
                    </Typography>

                    <Select
                      name={`invites.${i}.skipOnBoarding`}
                      fullWidth
                      size="small"
                      value={invite.skipOnBoarding}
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
                </AccordionDetails>
              </Accordion>
            );
          })}
          <Box mt={'1rem'}>
            {formik.values.invites &&
              Array.isArray(formik.values.invites) &&
              formik.values.invites.length < 5 && (
                <Button variant="outlined" onClick={addMoreInvite} fullWidth>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 16 16"
                    style={{ marginRight: '10px' }}>
                    <path d="M0 0h16v16H0z" fill="none" />
                    <path
                      fill="currentColor"
                      d="M9 3a1 1 0 0 0-2 0v4H3a1 1 0 0 0 0 2h4v4a1 1 0 0 0 2 0V9h4a1 1 0 0 0 0-2H9z"
                    />
                  </svg>
                  <Translations text="COMMON.ADD_MORE_INVITES" />
                </Button>
              )}
          </Box>
          {/* {console.log(formik.errors.invites)}
          {formik.errors.invites &&
            Array.isArray(formik.errors.invites) &&
            formik.errors.invites.length > 0 && (
              <Alert severity="error" size="small" sx={{ marginTop: '12px' }}>
                <AlertTitle sx={{ fontSize: '14px', marginBottom: '4px !important' }}>
                  Error
                </AlertTitle>
                <Typography as="p" fontSize={'11px'} color={'error'}>
                  E-Mail <Translations text="ERRORS.FEILD_REQUIRED" />
                </Typography>
              </Alert>
            )} */}
          <Box textAlign="right" mt={'2rem'}>
            <Button variant="contained" type="submit" disabled={loading}>
              <Icon icon="carbon:send-alt" style={{ marginRight: '8px' }} width={20} />
              <Translations text="COMMON.SUBMIT" />
              {loading && <CircularProgress size={16} sx={{ marginLeft: '10px' }} />}
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
}

export default InvitePartner;

// Leagacy code

// const addEmails = (value) => {
//   if (!value) return;

//   const emails = value
//     .split(/[\s,]+/)
//     .map((e) => e.trim())
//     .filter(Boolean);

//   // validate emails
//   const validEmails = emails.filter((email) => emailRegex.test(email));

//   // invalid emails
//   const invalidEmails = emails.filter((email) => !emailRegex.test(email));

//   // merge with existing
//   const uniqueEmails = [...new Set([...formik.values.partnerEmails, ...validEmails])];

//   // max 5 emails
//   const limitedEmails = uniqueEmails.slice(0, 5);

//   formik.setFieldValue('partnerEmails', limitedEmails);

//   // validation messages
//   if (invalidEmails.length > 0) {
//     formik.setFieldError('partnerEmails', `Ungültige E-Mail: ${invalidEmails.join(', ')}`);

//     return;
//   }

//   if (uniqueEmails.length > 5) {
//     formik.setFieldError('partnerEmails', 'Maximal 5 E-Mail-Adressen erlaubt');

//     return;
//   }

//   // clear error
//   formik.setFieldError('partnerEmails', '');
// };

//   <Autocomplete
//     multiple
//     freeSolo
//     options={[]}
//     value={formik.values.partnerEmails}
//     inputValue={inputValue}
//     onInputChange={(event, newInputValue) => {
//       setInputValue(newInputValue);

//       // detect comma or space
//       if (newInputValue.includes(',') || newInputValue.includes(' ')) {
//         addEmails(newInputValue);
//         setInputValue('');
//       }
//     }}
//     onChange={(event, newValue) => {
//       const validEmails = newValue.filter((email) => emailRegex.test(email));

//       // detect invalid emails
//       const invalidEmails = newValue.filter((email) => !emailRegex.test(email));

//       if (invalidEmails.length > 0) {
//         formik.setFieldError('partnerEmails', `Ungültige E-Mail: ${invalidEmails[0]}`);
//       } else {
//         formik.setFieldError('partnerEmails', '');
//       }

//       // remove duplicates
//       const uniqueEmails = [...new Set(validEmails)];

//       // max 5
//       formik.setFieldValue('partnerEmails', uniqueEmails.slice(0, 5));
//     }}
//     onKeyDown={(e) => {
//       if (e.key === 'Enter') {
//         e.preventDefault();

//         addEmails(inputValue);
//         setInputValue('');
//       }
//     }}
//     renderTags={(value, getTagProps) =>
//       value.map((option, index) => (
//         <Chip
//           variant="contained"
//           color="primary"
//           label={option}
//           {...getTagProps({ index })}
//           key={option}
//         />
//       ))
//     }
//     renderInput={(params) => (
//       <TextField
//         {...params}
//         size="small"
//         sx={{
//           '& input::placeholder': {
//             fontSize: '12px'
//           }
//         }}
//         placeholder="E-Mail eingeben und mit Leerzeichen oder Komma trennen"
//         error={formik.touched.partnerEmails && Boolean(formik.errors.partnerEmails)}
//         helperText={formik.touched.partnerEmails && formik.errors.partnerEmails}
//         onBlur={() => {
//           addEmails(inputValue);
//           setInputValue('');
//           formik.setFieldTouched('partnerEmails', true);
//         }}
//       />
//     )}
//   />;
