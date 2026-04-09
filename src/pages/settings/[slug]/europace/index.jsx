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
  IconButton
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
  EurospaceIntigrationLists
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import EuropaseImport from '@/views/components/Intigrations/europace/import';
import EuropaceImage from '@/images/europace.png';
import { navigator } from '@/utils/hepler';
import { useAuth } from '@/hooks/useAuth';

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

const Europace = () => {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [activeIntegration, setActiveIntegration] = useState(null);
  const { user } = useAuth();

  const router = useRouter();

  const [envState, setEnvState] = useState({});
  const schema = yup.object({
    name: yup.string().required('Feild is required')
  });
  const label = { slotProps: { input: { 'aria-label': 'Demo switch' } } };

  useEffect(() => {
    if (intigrationAccounts.length > 0) {
      intigrationAccounts.map((intigration) => {
        setEnvState((prev) => ({ ...prev, [intigration?.settings?.partnerId]: false }));
      });
    }
  }, [intigrationAccounts]);

  const formik = useFormik({
    initialValues: { name: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      if (activeIntegration) {
        handleIntegreationEdit(values);
      } else {
        addEuropaceAccount(values);
      }
    }
  });

  const addEuropaceAccount = (value) => {
    setBLoading(true);
    EurospaceAccountAdd(value)
      .then((res) => {
        if (res && res.success) {
          let link = res.data.redirectUrl;
          window.location.href = link;

          setAccountModal(false);
          setIntigrationAccounts((prev) => [...prev, value]);
          formik.resetForm();
        } else {
          toast.error('Somthing went wrong', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setAccountModal(false);
      });
  };

  const getEuropaceAccountList = () => {
    setLoading(true);
    setTimeout(() => {
      EurospaceIntigrationLists()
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
    getEuropaceAccountList();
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

  const editHandler = (integration) => {
    setActiveIntegration(integration);
    formik.setFieldValue('name', integration?.settings?.label || '');
    handleOpen();
  };
  const viewHandler = (integration) => {
    router.push(
      `/settings/${router.query.slug}/europace/${integration._id}?name=${integration?.settings?.label || ''}`
    );
  };

  const handleIntegreationEdit = async (values) => {
    try {
      let res = await editIntegations(activeIntegration._id, {
        name: values?.name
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
      console.log(error);
      toast.error('Something went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const removeintigrationAccounts = (id) => {
    setBLoading(true);
    EurospaceAccountDelete(id)
      .then((res) => {
        if (res && res.success) {
          setBLoading(false);
          const flt = intigrationAccounts.filter((item) => item._id !== id);
          setIntigrationAccounts([...flt]);
        } else {
          setBLoading(false);

          toast.error('Account deletion failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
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
        getEuropaceAccountList();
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

  const loginToEuropace = async (data) => {
    try {
      setBLoading(true);
      let res = await EuropaceLogin(data._id);
      if (res && res.success) {
        let otp = res.data.opt;
        if (otp) {
          let url = `https://www.europace2.de/authorize/silent-sign-in?subject=${data?.settings?.partnerId}&otp=${otp}`;

          navigator(url);
        }
        setBLoading(false);
      } else {
        toast.error('Europace login service is unavailable. Please try again');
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
            src={EuropaceImage}
            width={40}
            height={40}
            alt="icon"
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '3px'
            }}
          />
          <Typography as="p" color="text.primary" fontSize={'1.125rem'}>
            Europace integration accounts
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
                    <Grid item xs={12} sm={3} md={4} key={`integrationKey_${index}`}>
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
                              direction="row"
                              alignItems="center"
                              gap={'2px'}
                              sx={{
                                padding: '1.5rem 1.5rem 1rem 1.5rem'
                              }}>
                              <Box>
                                <Typography as="p" variant="h5" sx={{ width: 'fit-content' }}>
                                  {item?.settings?.label}
                                </Typography>
                                {!item?.shared && (
                                  <Typography
                                    as="p"
                                    variant="subtitle1"
                                    sx={{ width: 'fit-content', textAlign: 'right' }}>
                                    ({item?.settings?.partnerId})
                                  </Typography>
                                )}
                              </Box>
                              {console.log(
                                !item?.shared,
                                user?.roleId,
                                user?.roleId === '65ca240bdb63cde73ba4c8af' ||
                                  user?.roleId === '65a7aabe399494fc3edd320c' ||
                                  user?.roleId === '65ca44bbdb63cde73ba4c9f4'
                              )}
                              <Box ml="auto">
                                {!item?.shared &&
                                  (user?.roleId === '65ca240bdb63cde73ba4c8af' ||
                                    user?.roleId === '65a7aabe399494fc3edd320c' ||
                                    user?.roleId === '65ca44bbdb63cde73ba4c9f4') && (
                                    <IconButton size="small" onClick={() => viewHandler(item)}>
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width={20}
                                        height={20}
                                        viewBox="0 0 16 16">
                                        <g
                                          fill="none"
                                          stroke="currentColor"
                                          strokeLinejoin="round"
                                          strokeWidth={0.929}>
                                          <path d="M8 3.895C12.447 3.895 14.5 8 14.5 8s-2.053 4.105-6.5 4.105S1.5 8 1.5 8S3.553 3.895 8 3.895Z"></path>
                                          <path d="M9.94 8a2 2 0 1 1-3.999 0a2 2 0 0 1 4 0Z"></path>
                                        </g>
                                      </svg>
                                    </IconButton>
                                  )}
                                {!item?.shared && (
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
                                )}
                              </Box>
                            </Stack>
                          </Grid>

                          <Grid item xs={12}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                              sx={{
                                padding: '.5rem 1.5rem 1rem 1.5rem'
                              }}>
                              <Typography as="p" variant="label2">
                                Environment
                              </Typography>
                              <Typography
                                as="p"
                                variant="label4"
                                ml="auto"
                                color={item?.settings?.mode === true ? 'secondary' : 'success'}>
                                Test
                              </Typography>
                              <Switch
                                disabled={item?.shared || false}
                                checked={item?.settings?.mode}
                                onChange={(e) => handleModeChange(e, item?._id)}
                                slots={{
                                  root: Root
                                }}
                                {...label}
                              />
                              <Typography
                                as="p"
                                variant="label4"
                                color={
                                  item?.settings?.mode === false || !item?.settings?.mode
                                    ? 'secondary'
                                    : 'success.main'
                                }>
                                Live
                              </Typography>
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
                                <Tooltip
                                  title={`Weiter zur Anmeldung mit ${item?.settings?.label}`}
                                  placement="top">
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    disabled={(item?.shared && !item?.ssoPermission) || false}
                                    onClick={() => loginToEuropace(item)}>
                                    <Icon
                                      icon="uil:external-link-alt"
                                      width="18"
                                      height="18"
                                      style={{ marginRight: '5px', marginTop: '-2px' }}
                                    />
                                    Anmeldung
                                  </Button>
                                </Tooltip>
                              </Box>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disabled={item?.shared || false}
                                onClick={() => removeintigrationAccounts(item._id)}>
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
      <Modal
        open={accountModal}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style}>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Account integration
          </Typography>
          <Typography id="modal-modal-description" as="p" variant="lable1" sx={{ mt: 3 }}>
            Vergib dir einen Namen für deinen hinzuzufügenen Account
          </Typography>
          <form onSubmit={formik.handleSubmit}>
            <Box mt={5}>
              <TextField
                placeholder="name *"
                name="name"
                value={formik.values?.name}
                onChange={formik.handleChange}
                size="small"
                fullWidth
                mt={5}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </Box>
            <Box textAlign="right" mt={5}>
              <Stack direction="row" justifyContent="end" alignItems="center" gap={4}>
                <Button variant="outlined" size="small" onClick={handleClose}>
                  <Translations text="COMMON.CANCEL" />
                </Button>
                <Button variant="contained" size="small" type="submit">
                  <Translations text="COMMON.SAVE" />
                </Button>
              </Stack>
            </Box>
          </form>
        </Box>
      </Modal>
      <Backdrop sx={{ zIndex: '99999' }} open={bloading}>
        <CircularProgress />
      </Backdrop>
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

export default Europace;

const blue = {
  200: '#28C76F',
  500: '#28C76F',
  700: '#28C76F'
};

const grey = {
  50: '#F3F6F9',
  100: '#E5EAF2',
  200: '#DAE2ED',
  300: '#C7D0DD',
  400: '#B0B8C4',
  500: '#9DA8B7',
  600: '#6B7A90',
  700: '#434D5B',
  800: '#303740',
  900: '#1C2025'
};

const Root = styled('span')(
  ({ theme }) => `
  box-sizing: border-box;
  font-size: 0;
  position: relative;
  display: inline-block;
  width: 38px;
  height: 24px;
  margin: 10px;
  cursor: pointer;

  &.${switchClasses.disabled} {
    opacity: 0.4;
    cursor: not-allowed;
  }

  & .${switchClasses.track} {
    box-sizing: border-box;
    background: ${theme.palette.mode === 'dark' ? grey[900] : grey[50]};
    border: 1px solid ${theme.palette.mode === 'dark' ? grey[800] : grey[200]};
    border-radius: 24px;
    display: block;
    height: 100%;
    width: 100%;
    position: absolute;
    transition-property: all;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 120ms;
    box-shadow: inset 0px 1px 1px ${
      theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.05)'
    };
  }

  &:hover .${switchClasses.track} {
    background: ${theme.palette.mode === 'dark' ? grey[800] : grey[100]};
    border-color: ${theme.palette.mode === 'dark' ? grey[600] : grey[300]};
  }

  &.${switchClasses.focusVisible} .${switchClasses.track} {
    box-shadow: 0 0 0 3px ${theme.palette.mode === 'dark' ? blue[700] : blue[200]};
  }

  & .${switchClasses.thumb} {
    box-sizing: border-box;
    border: 1px solid ${theme.palette.mode === 'dark' ? grey[800] : grey[200]};
    display: block;
    width: 16px;
    height: 16px;
    top: 4px;
    left: 4px;
    border-radius: 16px;
    background-color: #FFF;
    position: relative;
    transition-property: all;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 120ms;
    box-shadow: 0px 1px 2px ${
      theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.1)'
    };
  }

  &.${switchClasses.checked} {
    .${switchClasses.thumb} {
      left: 18px;
      background-color: #fff;
      box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .${switchClasses.track} {
      border: none;
      background: ${blue[500]};
    }
  }

  &:hover .${switchClasses.checked} .${switchClasses.track} {
    background: ${blue[700]};
  }

  & .${switchClasses.input} {
    cursor: inherit;
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    opacity: 0;
    z-index: 1;
    margin: 0;
  }
  `
);
