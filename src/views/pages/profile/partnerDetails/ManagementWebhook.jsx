import Translations from '@/layouts/components/Translations';
import { addWebhookApi, deleteWebhookApi } from '@/services/api/private/profile';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  Typography,
  Stack,
  Box,
  FormControl,
  Select,
  MenuItem,
  Button,
  Card,
  FormHelperText,
  CircularProgress,
  TextField,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton
} from '@mui/material';
import { useFormik } from 'formik';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

const style = {};

function ManagementWebhook({ webhook, data, reload }) {
  const [loading, setLoading] = useState({});
  const [dloading, setDLoading] = useState({});
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  const handleOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };
  const formik = useFormik({
    initialValues: {
      webhook: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.webhook) {
        errors.webhook = t('ERRORS.FEILD_REQUIRED');
      }

      return errors;
    },
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = async (item) => {
    const url = item?.url;
    const id = item?._id;

    try {
      setLoading((prev) => ({ ...prev, [id]: true }));
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data,
          '@type': undefined,
          organization: undefined,
          webhook: undefined,
          userClearanceStatus: undefined,
          companyId: undefined,
          clearanceId: undefined,
          id: undefined
        })
      });

      const result = await res.json();
      if (result.status === 200) {
        toast.success('Data successfully send to webhook');
      } else {
        toast.error('Failed to send data to webhook');
      }
      console.log('Success:', result);
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const deleteWebhook = async (id) => {
    try {
      setDLoading((prev) => ({ ...prev, [id]: true }));
      let res = await deleteWebhookApi(id);
      if (res && res.success) {
        reload((prev) => !prev);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setDLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  if (!webhook || (Array.isArray(webhook) && webhook.length === 0)) {
    return (
      <>
        <Stack
          direction="column"
          sx={{ height: '50vh', cursor: 'pointer' }}
          justifyContent={'center'}
          alignItems={'center'}
          gap={5}
          onClick={handleOpen}>
          <Box>
            <svg xmlns="http://www.w3.org/2000/svg" width="70px" height="70px" viewBox="0 0 24 24">
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                fill-rule="evenodd"
                d="M7.345 4.017a42.3 42.3 0 0 1 9.31 0c1.713.192 3.095 1.541 3.296 3.26a40.7 40.7 0 0 1 0 9.446c-.201 1.719-1.583 3.068-3.296 3.26a42.3 42.3 0 0 1-9.31 0c-1.713-.192-3.095-1.541-3.296-3.26a40.7 40.7 0 0 1 0-9.445a3.734 3.734 0 0 1 3.295-3.26M12 7.007a.75.75 0 0 1 .75.75v3.493h3.493a.75.75 0 1 1 0 1.5H12.75v3.493a.75.75 0 0 1-1.5 0V12.75H7.757a.75.75 0 0 1 0-1.5h3.493V7.757a.75.75 0 0 1 .75-.75"
                clip-rule="evenodd"
              />
            </svg>
          </Box>
          <Box>
            <Typography as="h3" variant="h4">
              Add Webhook
            </Typography>
          </Box>
        </Stack>
        <MuiDrawer open={open} onClose={handleClose}>
          <ModalHeader title={'Add Webhook'} close={handleClose} />
          <Box mt={5}>
            <AddWebHook reload={reload} close={handleClose} />
          </Box>
        </MuiDrawer>
      </>
    );
  }

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'}>
        <Box>
          <Typography as="h4" variant="h4" mb={'2rem'}>
            Webhook
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" size="small" onClick={handleOpen}>
            Add webhook
          </Button>
        </Box>
      </Stack>
      <Card sx={{ width: { xs: '100%' }, padding: '1rem' }}>
        {/* <form onSubmit={formik.handleSubmit}>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Select
              native
              name="webhook"
              size="small"
              value={formik.values.webhook}
              onChange={formik.handleChange}
              fullWidth>
              <option value="">
                <Translations text="COMMON.SELECT" />
              </option>
              {webhook &&
                Array.isArray(webhook) &&
                webhook.map((hook) => {
                  return (
                    <option key={hook?.url} value={hook?.url}>
                      {hook?.name}
                    </option>
                  );
                })}
            </Select>
            {formik.touched.webhook && Boolean(formik.errors.webhook) && (
              <FormHelperText error>{formik.errors.webhook}</FormHelperText>
            )}
          </FormControl>
          <FormControl>
            <Button variant="contained" fullWidth type="submit" disabled={loading}>
              {!loading ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20px"
                  height="20px"
                  viewBox="0 0 24 24"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h24v24H0z" fill="none" />
                  <g fill="none">
                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                    <path
                      fill="currentColor"
                      d="M20.25 3.532a1 1 0 0 1 1.183 1.329l-6 15.5a1 1 0 0 1-1.624.362l-3.382-3.235l-1.203 1.202c-.636.636-1.724.186-1.724-.714v-3.288L2.309 9.723a1 1 0 0 1 .442-1.691l17.5-4.5Zm-2.114 4.305l-7.998 6.607l3.97 3.798zm-1.578-1.29L4.991 9.52l3.692 3.53l7.875-6.505Z"
                    />
                  </g>
                </svg>
              ) : (
                <CircularProgress size={16} sx={{ marginRight: '8px' }} />
              )}

              <Translations text="COMMON.SUBMIT" />
            </Button>
          </FormControl>
        </form> */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Url</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {webhook &&
                Array.isArray(webhook) &&
                webhook.map((hook, i) => {
                  return (
                    <TableRow key={hook?.url}>
                      <TableCell>
                        <Typography as="p" variant="label4">
                          {++i}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography as="p" variant="label4">
                          {hook?.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography as="p" variant="label4">
                          {hook?.url}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction={'row'} alignItems={'center'} gap={2}>
                          <Box>
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleSubmit(hook)}
                              disabled={loading[hook?._id]}>
                              {loading[hook?._id] ? (
                                <CircularProgress size={20} />
                              ) : (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20px"
                                  height="20px"
                                  viewBox="0 0 24 24"
                                  style={{ marginRight: '8px' }}>
                                  <path d="M0 0h24v24H0z" fill="none" />
                                  <g fill="none">
                                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                                    <path
                                      fill="currentColor"
                                      d="M20.25 3.532a1 1 0 0 1 1.183 1.329l-6 15.5a1 1 0 0 1-1.624.362l-3.382-3.235l-1.203 1.202c-.636.636-1.724.186-1.724-.714v-3.288L2.309 9.723a1 1 0 0 1 .442-1.691l17.5-4.5Zm-2.114 4.305l-7.998 6.607l3.97 3.798zm-1.578-1.29L4.991 9.52l3.692 3.53l7.875-6.505Z"
                                    />
                                  </g>
                                </svg>
                              )}
                            </IconButton>
                          </Box>
                          <Box>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => deleteWebhook(hook?._id)}
                              disabled={dloading[hook?._id]}>
                              {dloading[hook?._id] ? (
                                <CircularProgress size={20} />
                              ) : (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="1em"
                                  height="1em"
                                  viewBox="0 0 24 24">
                                  <path d="M0 0h24v24H0z" fill="none" />
                                  <path
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                  />
                                </svg>
                              )}
                            </IconButton>
                          </Box>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <MuiDrawer open={open} onClose={handleClose}>
        <ModalHeader title={'Add Webhook'} close={handleClose} />
        <Box mt={5}>
          <AddWebHook reload={reload} close={handleClose} />
        </Box>
      </MuiDrawer>
    </>
  );
}

export default ManagementWebhook;

const AddWebHook = ({ reload, close }) => {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const formik = useFormik({
    initialValues: {
      name: '',
      url: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.name) {
        errors.name = t('ERRORS.FEILD_REQUIRED');
      }
      if (!values.url) {
        errors.url = t('ERRORS.FEILD_REQUIRED');
      }

      return errors;
    },
    onSubmit: (values) => {
      addWebhook(values);
    }
  });

  const addWebhook = async (values) => {
    try {
      let res = await addWebhookApi({
        name: values?.name,
        url: values?.url
      });
      if (res && res.success) {
        close();
        reload((prev) => !prev);
        toast.success('Webhook added successfully');
      } else {
        toast.error('failed to add webhook');
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label" className="form-label">
          Name
        </Typography>
        <TextField
          size="small"
          name="name"
          value={formik.values.name}
          onChange={formik.handleChange}
          error={formik.touched.name && Boolean(formik.errors.name)}
          helperText={formik.touched.name && formik.errors.name}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
        <Typography as="label" className="form-label">
          Webhook url
        </Typography>
        <TextField
          size="small"
          name="url"
          value={formik.values.url}
          onChange={formik.handleChange}
          error={formik.touched.url && Boolean(formik.errors.url)}
          helperText={formik.touched.url && formik.errors.url}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: '1rem' }} disabled={loading}>
        <Button variant="contained" type="submit">
          <Translations text="COMMON.SUBMIT" /> {loading && <CircularProgress size={15} />}
        </Button>
      </FormControl>
    </form>
  );
};
