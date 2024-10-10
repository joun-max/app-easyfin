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
  Switch
} from '@mui/material';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import EuropaceLogo from '@/images/europace_logo.svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Icon } from '@iconify/react';
import {
  EurospaceAccountAdd,
  EurospaceAccountDelete,
  EurospaceAccountEnvMode,
  EurospaceIntigrationLists
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import EuropaseImport from './import';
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

function EuropaceIntigrations() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const router = useRouter();
  const [envState, setEnvState] = useState({});
  const schema = yup.object({
    name: yup.string().required('Feild is required')
  });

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
      addEuropaceAccount(values);
    }
  });

  const addEuropaceAccount = (value) => {
    setLoading(true);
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

  const removeintigrationAccounts = (id) => {
    setLoading(true);
    EurospaceAccountDelete(id)
      .then((res) => {
        if (res && res.success) {
          setLoading(false);
          const flt = intigrationAccounts.filter((item) => item._id !== id);
          setIntigrationAccounts([...flt]);
        } else {
          setLoading(false);

          toast.error('Account deletion failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
        setLoading(false);
      });
  };

  const handleModeChange = async (e) => {
    let checked = e.target.checked;
    let value = e.target.value;
    console.log(checked);
    setLoading(true);
    try {
      let res = await EurospaceAccountEnvMode(value, { mode: checked });
      if (res && res.success) {
        getEuropaceAccountList();
      } else {
        setLoading(false);
        toast.error('Aktualisierung des Umgebungsmodus fehlgeschlagen');
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
      toast.error('Aktualisierung des Umgebungsmodus fehlgeschlagen');
    }
  };

  return (
    <>
      <Card sx={{ minWidth: '280px', minHeight: '370px', padding: '1rem', margin: '1.5rem 0 0 0' }}>
        <CardHeader
          sx={{ padding: '.31rem 0 1rem' }}
          action={<Chip color="success" label="Active" size="small" sx={{ borderRadius: '5px' }} />}
        />
        <CardContent sx={{ marginTop: '.41rem', padding: 'unset' }}>
          <Image src={EuropaceLogo} width={320} alt="europace logo" />
          <Typography as="p" variant="body1" mt={4}>
            Schnell und einfach soll sie sein, digital, sicher und sofort. Mit deiner
            Finanzierungsberatung wollen Kundinnen und Kunden ihre Lebensträume verwirklichen – und
            gleichzeitig ruhig schlafen. Was sie sich wünschen: eine Finanzierung mit Leichtigkeit.
            Mit der Europace-Technologie navigierst du sie erfolgreich durch den
            Finanzierungsprozess.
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
              }}
              onClick={handleImportOpen}>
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
                          {item?.settings?.label}
                        </Typography>
                      </Grid>
                      {/* {item?.settings?.services?.baufismart && ( */}
                      {/* <Box marginLeft="auto">
                          <Chip
                            color="warning"
                            label="Baufismart"
                            size="small"
                            sx={{ borderRadius: '5px', fontSize: '13px' }}
                          />
                        </Box> */}
                      {/* // )} */}
                      {/* {item?.settings?.services?.kreditsmart && ( */}
                      {/* <Box marginLeft="auto">
                          <Chip
                            color="info"
                            label="Kreditsmart"
                            size="small"
                            sx={{ borderRadius: '5px', fontSize: '13px' }}
                          />
                        </Box> */}
                      {/* )} */}

                      <Grid item xs={2} marginLeft="auto">
                        <Typography as="p" variant="subtitle1">
                          {item?.settings?.partnerId}
                        </Typography>
                      </Grid>
                      <Grid item xs={5}>
                        <Tooltip placement="top" title="Enviroment" arrow>
                          <Stack direction="row" alignItems="center">
                            <Typography
                              as="p"
                              variant="label4"
                              color={item?.settings?.mode === true ? 'secondary' : 'success'}>
                              Test
                            </Typography>
                            <Switch
                              defaultChecked
                              color="success"
                              value={item?._id}
                              checked={item?.settings?.mode}
                              onChange={handleModeChange}
                            />
                            <Typography
                              as="p"
                              variant="label4"
                              color={item?.settings?.mode === false ? 'secondary' : 'success.main'}>
                              Live
                            </Typography>
                          </Stack>
                        </Tooltip>
                      </Grid>
                      <Grid item xs={1} marginLeft="auto">
                        <Icon
                          icon="tabler:trash"
                          color="#F00"
                          style={{ cursor: 'pointer' }}
                          onClick={() => removeintigrationAccounts(item._id)}
                        />
                      </Grid>
                    </Grid>
                  );
                })}
              </>
            )}
          </Box>
        </CardContent>
        <CardActions sx={{ padding: '1rem 0 0 0', justifyContent: 'end' }}>
          <Button
            variant="text"
            sx={{ textTransform: 'initial', padding: '3px !important' }}
            onClick={handleOpen}>
            Add account
          </Button>
        </CardActions>
      </Card>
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
      <Backdrop sx={{ zIndex: '99999' }} open={loading}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer />
    </>
  );
}

export default EuropaceIntigrations;
