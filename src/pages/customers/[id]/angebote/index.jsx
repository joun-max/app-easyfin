import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Stack,
  Typography,
  Box,
  Grid,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  IconButton
} from '@mui/material';
import CustomerLayout from '@/views/layouts/CustomerLayout';

import { Icon } from '@iconify/react';
import Documnet from '@/views/pages/customers/Documnet';
import Translations from '@/layouts/components/Translations';
import { useRouter } from 'next/router';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

import { countries, finPurposeTypeMap, formatDate, salutation } from '@/utils/hepler';
import ProjectForm from '@/views/components/forms/ProjectForm';
import { toast, ToastContainer } from 'react-toastify';
import { loanApplications } from '@/services/api/private/Customer';
import Link from 'next/link';
import DialogAlert from '@/views/components/DialogAlert';
import { deleteLoanApp } from '@/services/api/private';

const steps = ['Angebotsvorgaben', 'Angebotsvergleich'];

function createData(DATUM, NAME) {
  return { DATUM, NAME };
}

function index(props) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [stepForm, setStepForm] = useState(false);
  const [step, setStep] = useState(1);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeRow, setActiveRow] = useState(null);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };

  const nextStep = (loanId) => {
    if (step == 1) {
      router.push(`/easybaufi/${loanId}`);
    } else {
      setStep((prev) => ++prev);
    }
  };

  const getLoanApplication = async () => {
    try {
      let res = await loanApplications(props.id);
      if (res && res.success) {
        setRows(res?.data?.applications);
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('failed to get customer applications');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const deleteApp = async (id) => {
    setLoading(true);
    try {
      let res = await deleteLoanApp(id);
      if (res && res.success) {
        setDeleteConfermation(false);
        setLoading(false);
        setRows((prev) => prev.filter((item) => IdTypeEnum.id !== id));
        toast.success('Successfully deleted the loan application');
      } else {
        setLoading(false);

        toast.error('Failed to delete loan application');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error);
    }
  };

  useEffect(() => {
    getLoanApplication();
  }, []);

  return (
    <>
      {!show && (
        <>
          <CustomerLayout id={props.id}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
              <Typography as="h5" variant="h5">
                <Translations text="OFFERS.TITLE" />
              </Typography>
              <Button variant="contained" onClick={() => setShow(true)}>
                <Icon icon="ic:round-plus" width={25} />
                <Translations text="OFFERS.START_NEW_CALCULATION" />
              </Button>
            </Stack>
            <TableContainer component={Paper} sx={{ minHeight: '40vh' }}>
              <Table sx={{ minWidth: 650 }} aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Translations text="OFFERS.START_NEW_CALCULATION" />
                    </TableCell>
                    <TableCell>
                      <Translations text="OFFERS.NAME" />
                    </TableCell>
                    <TableCell>
                      <Translations text="COMMON.PURPOSE" />
                    </TableCell>
                    <TableCell>
                      <Translations text="COMMON.UPDATED_AT" />
                    </TableCell>
                    <TableCell>&nbsp;</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!loading &&
                    rows.map((row) => (
                      <TableRow
                        key={row.id}
                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell component="th" scope="row">
                          <Typography
                            as="p"
                            variant="label2"
                            color={'primary.main'}
                            sx={{ position: 'relative', width: 'fit-content' }}>
                            <Link
                              href={
                                row?.['@type'] === 'REAL_ESTATE'
                                  ? `/easybaufi/${row._id}`
                                  : row?.['@type'] === 'PERSONAL'
                                    ? `/easykredit/${row._id}`
                                    : '#'
                              }
                              target="_blank"
                              rel="noopener noreferrer">
                              {row.caseId}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                style={{ position: 'absolute', top: '-5px', right: '-10px' }}>
                                <path
                                  fill="currentColor"
                                  d="M18 7.05a1 1 0 0 0-1-1L9 6a1 1 0 0 0 0 2h5.56l-8.27 8.29a1 1 0 0 0 0 1.42a1 1 0 0 0 1.42 0L16 9.42V15a1 1 0 0 0 1 1a1 1 0 0 0 1-1Z"
                                />
                              </svg>
                            </Link>
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {salutation(row?.salutation)} {row?.name}
                        </TableCell>
                        <TableCell>
                          {row?.purpose ? finPurposeTypeMap(row?.purpose) : '-'}{' '}
                        </TableCell>
                        <TableCell>{formatDate(row?.updatedAt)}</TableCell>
                        {/* <TableCell>
                          <IconButton>
                            <Icon icon="tabler:trash" color="#f00" style={{ color: '#f00' }} />
                          </IconButton>
                        </TableCell> */}
                      </TableRow>
                    ))}
                  {loading && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Box minHeight={'40vh'}>
                          <Stack
                            direction={'column'}
                            justifyContent={'center'}
                            alignItems={'center'}
                            minHeight={'38vh'}>
                            <CircularProgress />
                          </Stack>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CustomerLayout>
          {/* <Documnet /> */}
        </>
      )}

      {show && (
        <>
          <Card sx={{ marginTop: '2.5rem', padding: '1rem' }}>
            <Box sx={{ backgroundColor: '#eee', padding: '10px' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography as="h5" variant="h5">
                  <Translations text="OFFERS.TITLE" />
                </Typography>
                <Button variant="outlined" onClick={() => setShow(false)}>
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
                          <Translations text="ANGEBOT.REAL_ESTATE_MORTGAGE" />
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
                          <Translations text="ANGEBOT.PRIVATE_LOAN" />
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
                          <Translations text="ANGEBOT.COMPANY_LOAN" />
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
                          <Translations text="ANGEBOT.POWER_AND_GAS" />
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
                          <Translations text="ANGEBOT.HEALTH_TRAVEL_INSURANCE" />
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
                          <Translations text="ANGEBOT.MISCELLANEOUS" />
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
                <Box mt={10}>{step == 1 && <ProjectForm next={nextStep} id={props.id} />}</Box>
              </Box>
            )}
          </Card>
        </>
      )}
      <DialogAlert
        title={<Translations text="OFFERS.DELETE_TITLE" />}
        subtitle={<Translations text="OFFERS.DELETE_SUBTITLE" />}
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={<Translations text="OFFERS.CONTINUE" />}
        action={() => deleteApp(activeRow.id)}
      />
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
