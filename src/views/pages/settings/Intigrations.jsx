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
  TextField
} from '@mui/material';
import Image from 'next/image';
import React, { useState } from 'react';
import EuropaceLogo from '@/images/europace_logo.svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Icon } from '@iconify/react';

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

function Intigrations() {
  const [companies, setCompanies] = useState([]);
  const [accountModal, setAccountModal] = useState(false);

  const schema = yup.object({
    name: yup.string().required('Feild is required')
  });

  const formik = useFormik({
    initialValues: { name: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      console.log('valuesErors', values);
      setCompanies((prev) => [...prev, values]);
      setAccountModal(false);
    }
  });

  const handleOpen = () => {
    setAccountModal(true);
  };
  const handleClose = () => {
    setAccountModal(false);
  };

  const removeCompanies = (name) => {
    const flt = companies.filter((item) => item.name !== name);
    setCompanies([...flt]);
  };

  return (
    <>
      <Typography as="p" color="text.primary" fontSize={'1.125rem'}>
        EasyFin integrations
      </Typography>
      <Typography as="p" color="text.secondary" fontSize={'1rem'} mt={7}>
        Description
      </Typography>

      <Card sx={{ width: '320px', padding: '1rem', margin: '1.5rem 0 0 0' }}>
        <CardHeader
          sx={{ padding: '.31rem 0 1rem' }}
          action={<Chip color="success" label="Active" size="small" sx={{ borderRadius: '5px' }} />}
        />
        <CardContent sx={{ marginTop: '.41rem', padding: 'unset' }}>
          <Image src={EuropaceLogo} width={320} alt="europace logo" />
          <Typography as="p" variant="body1" mt={4}>
            Der Kunde ist sehr wichtig, dem Kunden wird der Kunde folgen. Es ist eine Kreuzigung am
            Ende der Trauer. In den Grenzen des medizinischen Systems gilt die Weisheit von Lacinia,
            Eu Accumsan Massa Tincidunt.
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
            {companies.length > 0 && (
              <>
                {companies.map((item, index) => {
                  return (
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      key={index}
                      mb={3}
                      borderBottom="1px solid #999"
                      pb={3}>
                      <Box>
                        <Typography as="p" variant="label2">
                          {item.name}
                        </Typography>
                      </Box>
                      <Box>
                        <Icon
                          icon="tabler:trash"
                          color="#F00"
                          style={{ cursor: 'pointer' }}
                          onClick={() => removeCompanies(item.name)}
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
            Duis mollis, est non commodo luctus, nisi erat porttitor ligula.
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
    </>
  );
}

export default Intigrations;
