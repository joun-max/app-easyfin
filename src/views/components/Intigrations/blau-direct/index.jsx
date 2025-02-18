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
  Tooltip,
  Grid
} from '@mui/material';
import { styled } from '@mui/system';
import { Switch, switchClasses } from '@mui/base/Switch';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import BlauDirect from '@/images/BlauDirekt.png';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Icon } from '@iconify/react';
import {
  EurospaceAccountAdd,
  EurospaceAccountDelete,
  EurospaceIntigrationLists
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useRouter } from 'next/router';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 4
};

function BlauDirectIntigrations() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([
    {
      settings: {
        label: 'kredithaus24',
        partnerId: '1OA71H'
      }
    }
  ]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const router = useRouter();
  const schema = yup.object({
    name: yup.string().required('Feild is required')
  });
  const label = { slotProps: { input: { 'aria-label': 'Demo switch' } } };

  const formik = useFormik({
    initialValues: { name: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      setIntigrationAccounts(values);
      //   addEuropaceAccount(values);
    }
  });

  //   const addEuropaceAccount = (value) => {
  //     setLoading(true);
  //     EurospaceAccountAdd(value)
  //       .then((res) => {
  //         if (res && res.success) {
  //           setIntigrationAccounts((prev) => [...prev, value]);
  //           setAccountModal(false);
  //           formik.resetForm();
  //           let link = res.data.redirectUrl;
  //           window.location.href = link;
  //         } else {
  //           toast.error('Somthing went wrong', {
  //             position: toast.POSITION.BOTTOM_LEFT
  //           });
  //         }
  //       })
  //       .catch(() => console.log('CATCH ERROR'));
  //   };

  //   const getEuropaceAccountList = () => {
  //     setLoading(true);
  //     setTimeout(() => {
  //       EurospaceIntigrationLists()
  //         .then((res) => {
  //           if (res && res.success) {
  //             setLoading(false);
  //             setIntigrationAccounts(res.data?.integrations);
  //             console.log('EURPPASE ACCOUNTS LISTS');
  //           }
  //         })
  //         .catch(() => {
  //           console.log('CATCH ERRORS');
  //           setLoading(false);
  //         });
  //     }, 500);
  //   };

  //   useEffect(() => {
  //     getEuropaceAccountList();
  //   }, [reload]);

  const handleOpen = () => {
    setAccountModal(true);
  };
  const handleClose = () => {
    setAccountModal(false);
  };

  //   const removeintigrationAccounts = (id) => {
  //     setLoading(true);
  //     EurospaceAccountDelete(id)
  //       .then((res) => {
  //         if (res & res.success) {
  //           const flt = intigrationAccounts.filter((item) => item._id !== id);
  //           setIntigrationAccounts([...flt]);
  //         } else {
  //           setLoading(false);

  //           toast.error('Account deletion failed', {
  //             position: toast.POSITION.BOTTOM_LEFT
  //           });
  //         }
  //       })
  //       .catch(() => {
  //         toast.error('Somthing went wrong', {
  //           position: toast.POSITION.BOTTOM_LEFT
  //         });
  //         setLoading(false);
  //       });
  //   };

  return (
    <>
      <Card sx={{ minWidth: '280px', minHeight: '370px', padding: '1rem', margin: '1.5rem 0 0 0' }}>
        <CardHeader
          sx={{ padding: '.31rem 0 1rem' }}
          action={<Chip color="success" label="Active" size="small" sx={{ borderRadius: '5px' }} />}
        />
        <CardContent sx={{ marginTop: '.41rem', padding: 'unset' }}>
          <Image src={BlauDirect} width={320} alt="europace logo" />
          <Typography as="p" variant="body1" mt={4}>
            Vereinfachung im Versicherungs- und Investmentbereich treibt uns seit mehr als zwanzig
            Jahren an. Profitables Wachstum und hohe Kundenzufriedenheit sind das Resultat unserer
            Technologie. Wir helfen dir, deinen Betrieb zu digitalisieren und deine Prozesse zu
            optimieren.
          </Typography>
          <Stack direction="row" alignItems="center" gap={4} mt={4} mb={5}>
            <Button
              variant="contained"
              size="small"
              sx={{
                padding: '2px !important',
                fontSize: '11px',
                textTransform: 'initial',
                backgroundColor: 'text.secondary'
              }}>
              Import
            </Button>
            <Button
              variant="contained"
              size="small"
              sx={{
                padding: '2px !important',
                fontSize: '11px',
                textTransform: 'initial',
                backgroundColor: 'text.secondary'
              }}>
              Export
            </Button>
          </Stack>

          <Box>
            {intigrationAccounts.length > 0 && (
              <>
                {intigrationAccounts.map((item, index) => {
                  return (
                    <Grid
                      container
                      alignItems="center"
                      direction="row"
                      key={index}
                      mb={3}
                      borderBottom="1px solid #999"
                      pb={3}>
                      <Grid item xs={4}>
                        <Typography as="p" variant="label2">
                          <Icon
                            icon="lets-icons:check-fill"
                            width="28"
                            height="28"
                            style={{ color: 'rgb(40 199 111)', verticalAlign: 'middle' }}
                          />
                          {item?.settings?.label}
                        </Typography>
                      </Grid>

                      <Grid item xs={2} marginLeft="auto">
                        <Typography as="p" variant="subtitle1">
                          {item?.settings?.partnerId}
                        </Typography>
                      </Grid>
                      <Grid item xs={5}>
                        <Tooltip placement="top-start" title="Environment" arrow>
                          <Stack direction="row" alignItems="center">
                            <Typography
                              as="p"
                              variant="label4"
                              color={item?.settings?.mode === true ? 'secondary' : 'success'}>
                              Test
                            </Typography>
                            {/* <Switch
                              color="success"
                              value={item?._id}
                              checked={item?.settings?.mode}
                              onChange={handleModeChange}
                            /> */}
                            <Switch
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
                        </Tooltip>
                      </Grid>
                      <Grid item xs={1} marginLeft="auto">
                        <Icon icon="tabler:trash" color="#ccc" style={{ cursor: 'pointer' }} />
                      </Grid>
                    </Grid>
                  );
                })}
              </>
            )}
          </Box>
        </CardContent>
        {/* <CardActions sx={{ padding: '1rem 0 0 0', justifyContent: 'end' }}>
          <Button
            variant="text"
            sx={{ textTransform: 'initial', padding: '3px !important' }}
            onClick={handleOpen}>
            Add account
          </Button>
        </CardActions> */}
      </Card>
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
                  Cancle
                </Button>
                <Button variant="contained" size="small" type="submit">
                  Save
                </Button>
              </Stack>
            </Box>
          </form>
        </Box>
      </Modal>
      <Backdrop sx={{ zIndex: '99999' }} open={loading}>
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
}

export default BlauDirectIntigrations;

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
