import React, { useState } from 'react';
import { Card, Box, Grid, Stepper, Step, StepLabel, FormControl,MenuItem } from '@mui/material';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Icon } from '@iconify/react';
import { Button, Stack, Typography } from '@mui/material';
import Documnet from '@/views/pages/customers/Documnet';
import Translations from '@/layouts/components/Translations';
import { useRouter } from 'next/router';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

import { countries } from '@/utils/hepler';

const steps = ['Angebotsvorgaben', 'Angebotsvergleich'];

function createData(DATUM, NAME) {
  return { DATUM, NAME };
}

const rows = [
  createData('30.04.2024 09:56', 'Private Krankenversicherung (temporär)'),
  createData('25.04.2024 16:44', 'PKW (nur private Nutzung) (temporär)')
];

function index(props) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [stepForm, setStepForm] = useState(false);
  const [step, setStep] = useState(1);

  const nextStep = () => {
    if (step == 1) {
      router.push('/dashboard/partner/loan-application/65e9b97c187701c6668c7a1b');
    } else {
      setStep((prev) => ++prev);
    }
  };

  return (
    <>
      {!show && (
        <>
          <CustomerLayout id={props.id}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography as="h5" variant="h5">
                Angebote
              </Typography>
              <Button variant="contained" onClick={() => setShow(true)}>
                <Icon icon="ic:round-plus" width={25} />
                Neue Berechnung starten
              </Button>
            </Stack>
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell>DATUM</TableCell>
                    <TableCell>NAME</TableCell>
                    <TableCell>&nbsp;</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow
                      key={row.DATUM}
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">
                        {row.DATUM}
                      </TableCell>
                      <TableCell>{row.NAME}</TableCell>
                      <TableCell>
                        <Icon icon="carbon:close-filled" width={25} color="#f00" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CustomerLayout>
          <Documnet />
        </>
      )}

      {show && (
        <>
          <Card sx={{ marginTop: '2.5rem' }}>
            <Box sx={{ backgroundColor: '#eee', padding: '10px' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography as="h5" variant="h5">
                  Angebote
                </Typography>
                <Button variant="outlined" onClick={()=>setShow(false)}>
                  <Translations text="COMMON.BACK" />
                </Button>
              </Stack>
            </Box>
            {!stepForm && (
              <Grid container spacing={6} mt={10}>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          Real Estate Mortgage
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          {' '}
                          Private Loan{' '}
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          Company Loan{' '}
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          {' '}
                          Power and Gas
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          Health/Travel Insurance{' '}
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box
                    onClick={() => setStepForm(true)}
                    boxShadow={4}
                    sx={(theme) => ({
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        boxShadow: 8,
                        color: '#fff'
                      },
                      cursor: 'pointer',
                      border: `1px solid ${theme.palette.primary.main}`,
                      padding: '12px',
                      minHeight: '80px',
                      borderRadius: '4px'
                    })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography as="h5" variant="h5" sx={{ color: 'inherit' }}>
                          Miscellaneous{' '}
                        </Typography>
                      </Box>
                      <Box color="prmary.main">
                        <Icon icon="ic:outline-real-estate-agent" width={55} />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            )}
            {stepForm && (
              <Box width={'100%'} p={4} mt={10}>
                <Stepper activeStep={1} alternativeLabel>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>
                <Box mt={10}>
                  {step == 1 && (
                    <Grid container spacing={4}>
                      <Grid item xs={12} sm={6}>
                        <Typography as="label">
                          <Translations text="COMMON.ADDRESS.STREET" />
                        </Typography>
                        <FormControl fullWidth>
                          <CsTextField name="street" />
                        </FormControl>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Grid container spacing={4}>
                          <Grid item xs={12} sm={4}>
                            <Typography as="label">
                              <Translations text="COMMON.ADDRESS.ZIP" />
                            </Typography>
                            <FormControl fullWidth>
                              <CsTextField name="zip"  />
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={8}>
                            <Typography as="label">
                              <Translations text="COMMON.ADDRESS.CITY" />
                            </Typography>
                            <FormControl fullWidth>
                              <CsTextField name="city"  />
                            </FormControl>
                          </Grid>
                        </Grid>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography as="label">
                          <Translations text="COMMON.ADDRESS.NATIONALITY" />
                        </Typography>
                        <FormControl fullWidth>
                          <CsSelect className="border_0 c_input" name="personData.nationality">
                            {countries.map((country) => {
                              return (
                                <MenuItem value={country.code} key={country.code}>
                                  {country.label}
                                </MenuItem>
                              );
                            })}
                          </CsSelect>
                        </FormControl>
                      </Grid>
                    </Grid>
                  )}
                  <Box textAlign="right">
                    <Button variant="contained" onClick={nextStep}>
                      Weiter
                    </Button>
                  </Box>
                </Box>
              </Box>
            )}
          </Card>
        </>
      )}
    </>
  );
}

export default index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
