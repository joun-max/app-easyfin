import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  Stack,
  Typography,
  Modal,
  Box,
  TextField,
  Backdrop,
  CircularProgress,
  Grid,
  Tooltip,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  FormHelperText
} from '@mui/material';
import { styled } from '@mui/system';
import { Switch, switchClasses } from '@mui/base/Switch';

import Image from 'next/image';
import React, { useEffect, useState } from 'react';
// import EuropaceLogo from '@/images/europace_new.png';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Icon } from '@iconify/react';
import {
  editIntegations,
  EuropaceLogin,
  EurospaceAccountAdd,
  EurospaceAccountDelete,
  EurospaceAccountEnvMode,
  EurospaceIntigrationLists,
  PC24AccountAdd,
  PC24IntigrationLists,
  PC24SilentSignin,
  proCheck24AccountDelete,
  ProhypAccountAdd,
  proHypAccountDelete,
  ProhypIntigrationLists
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import EuropaseImport from '@/views/components/Intigrations/europace/import';
import ProhypImage from '@/images/prohyp.svg';
import AlertDialog from '@/views/components/AlertDialog';
import { navigatorCheck } from '@/utils/hepler';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 5
};
const style1 = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '60%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 5
};

const Prohyp = () => {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteAlert, setDeleteAlert] = useState(false);
  const router = useRouter();
  const [envState, setEnvState] = useState({});
  const [toRemove, setToRemove] = useState(null);
  const [activeIntegration, setActiveIntegration] = useState(null);
  const schema = yup.object({
    name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    clientId: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    clientSecret: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    apiKey: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const schem2a = yup.object({
    name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  //   const label = { slotProps: { input: { 'aria-label': 'Demo switch' } } };

  const formik = useFormik({
    initialValues: activeIntegration
      ? { name: '' }
      : { name: '', clientId: '', clientSecret: '', apiKey: '' },
    validationSchema: activeIntegration ? schem2a : schema,
    onSubmit: (values) => {
      if (activeIntegration) {
        handleIntegreationEdit(values);
      } else {
        addProhypAccount(values);
      }
    }
  });

  const openDeleteAlert = (integration) => {
    setToRemove(integration);
    setDeleteAlert(true);
  };
  const closeDeleteAlert = (contact) => {
    setToRemove(null);
    setDeleteAlert(false);
  };

  const editHandler = (integration) => {
    setActiveIntegration(integration);
    formik.setFieldValue('name', integration?.name || '');
    handleOpen();
  };

  const handleIntegreationEdit = async (values) => {
    try {
      let res = await editIntegations(activeIntegration._id, {
        name: values?.name,
        ssoType: values?.ssoType,
        ssoValue: values?.ssoValue
      });
      if (res && res.success) {
        handleClose();
        setReload((prev) => !prev);
      } else {
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    } catch (error) {
      toast.error('Something went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const addProhypAccount = (value) => {
    setBLoading(true);
    ProhypAccountAdd({
      name: value?.name,
      clientId: value?.clientId,
      clientSecret: value?.clientSecret,
      apiKey: value?.apiKey
    })
      .then((res) => {
        if (res && res.success) {
          setBLoading(false);
          setAccountModal(false);

          setIntigrationAccounts((prev) => [
            ...prev,
            {
              name: res.data?.name,
              _id: res.data?._id
            }
          ]);
          formik.resetForm();
        } else {
          setBLoading(false);
          if (res && !res.success && res?.response?.data?.error) {
            toast.error(res?.response?.data?.error?.message, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            toast.error('Somthing went wrong', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        }
      })
      .catch((error) => {
        setBLoading(false);
        toast.error(error, {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setAccountModal(false);
      });
  };

  const getproHypAccountList = () => {
    setLoading(true);
    setTimeout(() => {
      ProhypIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            setIntigrationAccounts(res.data?.integrations);
          }
        })
        .catch(() => {
          console.log('CATCH ERRORS');
          setLoading(false);
        });
    }, 500);
  };

  useEffect(() => {
    getproHypAccountList();
  }, [reload]);

  const handleOpen = () => {
    setAccountModal(true);
  };
  const handleClose = () => {
    setAccountModal(false);
  };

  const handleImportOpen = () => {
    setImportOpen(true);
  };
  const handleImportClose = () => {
    setImportOpen(false);
  };

  const removeintigrationAccounts = () => {
    setBLoading(true);
    proHypAccountDelete(toRemove?._id)
      .then((res) => {
        if (res && res.success) {
          setBLoading(false);
          closeDeleteAlert();
          const flt = intigrationAccounts.filter((item) => item._id !== toRemove?._id);
          setIntigrationAccounts([...flt]);
        } else {
          setBLoading(false);

          toast.error('Account deletion failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch((error) => {
        console.log(error);
        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setBLoading(false);
      });
  };

  const handleModeChange = async (e, value) => {
    let checked = e.target.checked;
    setBLoading(true);
    try {
      let res = await EurospaceAccountEnvMode(value, { mode: checked });
      if (res && res.success) {
        setBLoading(false);
        getproHypAccountList();
      } else {
        setBLoading(false);
        toast.error('Aktualisierung des Umgebungsmodus fehlgeschlagen');
      }
    } catch (error) {
      console.error(error);
      setBLoading(false);
      toast.error('Aktualisierung des Umgebungsmodus fehlgeschlagen');
    }
  };

  const loginToPC24 = async (data) => {
    try {
      setBLoading(true);
      let res = await PC24SilentSignin(data._id);
      if (res && res.success) {
        let url = res.data.url;

        if (url) {
          navigatorCheck(url);
        } else {
          toast.error(
            'Der Procheck24-Anmeldeservice ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.'
          );
        }

        setBLoading(false);
      } else {
        toast.error(
          'Der Procheck24-Anmeldeservice ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.'
        );
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBLoading(false);
    }
  };
  return (
    <>
      <Stack direction={'row'} alignItems={'center'}>
        <Stack direction={'row'} alignItems={'center'} gap={3}>
          <Image
            src={ProhypImage}
            width={80}
            height={40}
            alt="icon"
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '3px'
            }}
          />
          <Typography as="p" color="text.primary" fontSize={'1.125rem'}>
            Prohyp integration accounts
          </Typography>
        </Stack>

        <Box ml="auto">
          <Button variant="outlined" size="small" onClick={() => setAccountModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={15}
              height={15}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M8 1.75a.75.75 0 0 1 .75.75v4.75h4.75a.75.75 0 0 1 0 1.5H8.75v4.75a.75.75 0 0 1-1.5 0V8.75H2.5a.75.75 0 0 1 0-1.5h4.75V2.5A.75.75 0 0 1 8 1.75"
                clipRule="evenodd"></path>
            </svg>{' '}
            Add new account
          </Button>
        </Box>
      </Stack>

      <Box mt={10}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <CircularProgress />
          </Box>
        )}
        {!loading && (
          <Box>
            {intigrationAccounts.length > 0 && (
              <Grid container spacing={5}>
                {intigrationAccounts.map((item, index) => {
                  return (
                    <Grid item xs={12} sm={3} md={4} key={`integration_pc24_${index}`}>
                      <Box position={'relative'}>
                        {item?.shared && <Box className="ribbon">Company</Box>}
                        <Grid
                          container
                          alignItems="center"
                          direction="row"
                          key={index}
                          sx={{
                            boxShadow: 5,
                            '&:hover': {
                              boxShadow: 12
                            }
                          }}>
                          <Grid item xs={12}>
                            <Stack
                              direction="column"
                              alignItems="start"
                              gap={'2px'}
                              sx={{
                                padding: '1.5rem 1.5rem 1rem 1.5rem'
                              }}>
                              <Box
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '10px',
                                  width: '100%'
                                }}>
                                <Typography as="p" variant="h5" sx={{ width: 'fit-content' }}>
                                  {item?.name}
                                </Typography>
                                <IconButton size="small" onClick={() => editHandler(item)}>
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
                                      <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                                      <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                                    </g>
                                  </svg>
                                </IconButton>
                              </Box>
                            </Stack>
                          </Grid>

                          <Grid item xs={12}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent={'space-between'}
                              gap={2}
                              sx={{
                                padding: '1.2rem',
                                borderTop: '1px solid #dddddd'
                              }}>
                              <Box>
                                {/* <Tooltip
                                  title={`Weiter zur Anmeldung mit ${item?.settings?.label}`}
                                  placement="top">
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    disabled={(item?.shared && !item?.ssoPermission) || false}
                                    onClick={() => loginToPC24(item)}>
                                    <Icon
                                      icon="uil:external-link-alt"
                                      width="18"
                                      height="18"
                                      style={{ marginRight: '5px', marginTop: '-2px' }}
                                    />
                                    Anmeldung
                                  </Button>
                                </Tooltip> */}
                              </Box>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disabled={item?.shared || false}
                                onClick={() => openDeleteAlert(item)}>
                                <Icon icon="tabler:trash" style={{ marginRight: '8px' }} />
                                Löschen
                              </Button>
                            </Stack>
                          </Grid>
                        </Grid>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        )}
      </Box>
      <Modal
        open={importOpen}
        onClose={handleImportClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style1}>
          <EuropaseImport close={handleImportClose} integrations={intigrationAccounts} />
        </Box>
      </Modal>
      <MuiDrawer
        open={accountModal}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <ModalHeader title={'Account integration'} close={handleClose} />
        <Typography id="modal-modal-title" variant="h6" component="h2"></Typography>
        <Typography id="modal-modal-description" as="p" variant="lable1" sx={{ mt: 3 }}>
          Vergib dir einen Namen für deinen hinzuzufügenen Account
        </Typography>
        <form onSubmit={formik.handleSubmit}>
          <Box mt={5}>
            <FormControl size="small" fullWidth>
              <Typography as="p" className="form-label required">
                Account Name
              </Typography>
              <TextField
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                size="small"
                fullWidth
                mt={5}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </FormControl>
          </Box>
          {!activeIntegration && (
            <>
              <Box mt={3}>
                <FormControl size="small" fullWidth>
                  <Typography as="p" className="form-label required">
                    Api key
                  </Typography>
                  <TextField
                    size="small"
                    name="apiKey"
                    value={formik.values.apiKey}
                    onChange={formik.handleChange}
                    error={formik.touched.apiKey && Boolean(formik.errors.apiKey)}
                  />
                  <FormHelperText error>
                    {formik.touched.apiKey && formik.errors.apiKey}
                  </FormHelperText>
                </FormControl>
              </Box>
              <Box mt={3}>
                <FormControl size="small" fullWidth>
                  <Typography as="p" className="form-label required">
                    Client Id
                  </Typography>

                  <TextField
                    placeholder="Clint Id*"
                    name="clientId"
                    value={formik.values.clientId}
                    onChange={formik.handleChange}
                    size="small"
                    fullWidth
                    error={formik.touched.clientId && Boolean(formik.errors.clientId)}
                    helperText={formik.touched.clientId && formik.errors.clientId}
                  />
                </FormControl>
              </Box>
              <Box mt={3}>
                <FormControl size="small" fullWidth>
                  <Typography as="p" className="form-label required">
                    Client secrect
                  </Typography>

                  <TextField
                    placeholder="Clint Id*"
                    name="clientSecret"
                    value={formik.values.clientSecret}
                    onChange={formik.handleChange}
                    size="small"
                    fullWidth
                    error={formik.touched.clientSecret && Boolean(formik.errors.clientSecret)}
                    helperText={formik.touched.clientSecret && formik.errors.clientSecret}
                  />
                </FormControl>
              </Box>
            </>
          )}

          <Box textAlign="right" mt={10}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={4}>
              <Button variant="contained" size="" type="submit" disabled={bloading}>
                <Translations text="COMMON.SAVE" />{' '}
                {bloading && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
              </Button>
              <Button variant="outlined" size="" onClick={handleClose}>
                <Translations text="COMMON.CANCEL" />
              </Button>
            </Stack>
          </Box>
        </form>
      </MuiDrawer>

      <AlertDialog
        save={removeintigrationAccounts}
        open={deleteAlert}
        close={closeDeleteAlert}
        title="Sind Sie sicher, dass Sie löschen wollen?"
        content="Einmal gelöscht, können Sie dies nicht mehr rückgängig machen. Möchten Sie fortfahren?"
      />
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </>
  );
};

export default Prohyp;
