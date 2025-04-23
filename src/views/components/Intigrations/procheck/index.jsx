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
  CircularProgress
} from '@mui/material';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import Procheck from '@/images/PROCHECK24.png';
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
import IntigrationBox from '../IntigrationBox';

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

function ProcheckIntigrations() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const router = useRouter();
  const schema = yup.object({
    name: yup.string().required('Feild is required')
  });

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
      <IntigrationBox
        intigrationImage={Procheck}
        active={false}
        intigrationTitle="PROCHECK24"
        intigrationContent="PROCHECK24 bietet als eigenständiges Unternehmen die Vergleichsrechner von CHECK24 im
            B2B-Umfeld an."
        link="/settings/integrations/procheck24"
      />
      {/* <Card sx={{ minWidth: '280px', minHeight: '370px', padding: '1rem', margin: '1.5rem 0 0 0' }}>
        <CardHeader
          sx={{ padding: '.31rem 0 1rem' }}
          action={<Chip color="success" label="Active" size="small" sx={{ borderRadius: '5px' }} />}
        />
        <CardContent sx={{ marginTop: '.41rem', padding: 'unset' }}>
          <Image src={Procheck} width={320} alt="europace logo" />
          <Typography as="p" variant="body1" mt={4}>
            PROCHECK24 bietet als eigenständiges Unternehmen die Vergleichsrechner von CHECK24 im
            B2B-Umfeld an. Mit über 80.000 Vertriebspartnern sind wir die größte Plattform rund um
            das Thema Haushaltsoptimierung.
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
                    <Stack
                      direction="row"
                      // justifyContent="space-between"
                      gap={2}
                      alignItems="center"
                      key={index}
                      mb={3}
                      flexWrap="wrap"
                      borderBottom="1px solid #999"
                      pb={3}>
                      <Box>
                        <Typography as="p" variant="label2">
                          {item?.settings?.label}
                        </Typography>
                      </Box>
                      {item?.settings?.services?.baufismart && (
                        <Box marginLeft="auto">
                          <Chip
                            color="warning"
                            label="Baufismart"
                            size="small"
                            sx={{ borderRadius: '5px', fontSize: '13px' }}
                          />
                        </Box>
                      )}
                      {item?.settings?.services?.kreditsmart && (
                        <Box marginLeft="auto">
                          <Chip
                            color="info"
                            label="Kreditsmart"
                            size="small"
                            sx={{ borderRadius: '5px', fontSize: '13px' }}
                          />
                        </Box>
                      )}

                      <Box marginLeft="auto">
                        <Typography as="p" variant="subtitle1">
                          {item?.settings?.partnerId}
                        </Typography>
                      </Box>
                      <Box marginLeft="auto">
                        <Icon
                          icon="tabler:trash"
                          color="#F00"
                          style={{ cursor: 'pointer' }}
                          onClick={() => removeintigrationAccounts(item._id)}
                        />
                      </Box>
                    </Stack>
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
      </Card> */}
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

export default ProcheckIntigrations;
