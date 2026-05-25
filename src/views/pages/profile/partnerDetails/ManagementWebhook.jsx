import Translations from '@/layouts/components/Translations';
import { getWebhookApi } from '@/services/api/private';
import {
  addWebhookApi,
  deleteWebhookApi,
  sendDataWebhookApi
} from '@/services/api/private/profile';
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
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import styles from '@/styles/components/webhook.module.css';
import WebhookEndpoints from './Webhookcard';

function ManagementWebhook({ from = '', data }) {
  const [firstLoading, setFirstLoading] = useState(true);
  const [loading, setLoading] = useState({});
  const [dloading, setDLoading] = useState({});
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const [webhook, setWebhook] = useState([]);
  const [reload, setReload] = useState(false);
  const router = useRouter();

  const getWebhook = async () => {
    try {
      let res = await getWebhookApi();
      if (res && res.success) {
        setWebhook(res?.data);
      } else {
        toast.error('Failed to get webhook');
      }
    } catch (error) {
      toast.error(error?.message);
    } finally {
      setFirstLoading(false);
    }
  };

  useEffect(() => {
    getWebhook();
  }, [reload]);

  const handleOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async (item) => {
    const id = item?._id;

    try {
      setDLoading((prev) => ({ ...prev, [id]: true }));
      let res = await sendDataWebhookApi(router?.query?.id, id);
      if (res && res.success) {
        toast.success('Data successfully sent to webhook');
      }
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setDLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const deleteWebhook = async (id) => {
    try {
      setDLoading((prev) => ({ ...prev, [id]: true }));
      let res = await deleteWebhookApi(id);
      if (res && res.success) {
        setWebhook((prev) => prev.filter((item) => item?._id !== id));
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
          {firstLoading && <CircularProgress />}
          {!firstLoading && (
            <>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="70px"
                  height="70px"
                  viewBox="0 0 24 24">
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
            </>
          )}
        </Stack>
        <MuiDrawer open={open} onClose={handleClose}>
          <ModalHeader title={'Add Webhook'} close={handleClose} />
          <Box mt={5}>
            <AddWebHook reload={setReload} close={handleClose} />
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
        {!from && (
          <Box>
            <Button variant="contained" size="small" onClick={handleOpen}>
              Add webhook
            </Button>
          </Box>
        )}
      </Stack>

      {webhook && Array.isArray(webhook) && (
        <WebhookEndpoints
          webhooks={webhook}
          deleteHook={deleteWebhook}
          dloading={dloading}
          from={from}
          sendData={handleSubmit}
        />
      )}

      {/* <Card sx={{ width: { xs: '100%' }, padding: '1rem' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Url</TableCell>
                <TableCell>Method</TableCell>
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
                        <Typography as="p" variant="label4">
                          {hook?.method || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction={'row'} alignItems={'center'} gap={2}>
                          {from === 'profile' && (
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
                          )}
                          {!from && (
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
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card> */}

      <MuiDrawer open={open} onClose={handleClose}>
        <ModalHeader title={'Add Webhook'} close={handleClose} />
        <Box mt={5}>
          <AddWebHook reload={setReload} close={handleClose} />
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
      url: '',
      method: ''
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
        url: values?.url,
        method: values?.method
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
        <Typography as="label" className="form-label required">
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
          Method
        </Typography>
        <Select
          size="small"
          name="method"
          value={formik.values.method}
          onChange={formik.handleChange}>
          <MenuItem value="POST">POST</MenuItem>
          <MenuItem value="PUT">PUT</MenuItem>
        </Select>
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
