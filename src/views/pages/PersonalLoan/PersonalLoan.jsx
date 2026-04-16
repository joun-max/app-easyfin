import { Icon } from '@iconify/react';
import {
  Paper,
  Stack,
  Typography,
  Box,
  Grid,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFormik } from 'formik';
import PersonalInfo from './components/PersonalInfo';
import Employment from './components/Employment';
import Kinder from './components/Kinder';
import FinancialSituation from './components/FinancialSituation';
import Immobile from './components/Immobile/Index';
import Bank from './components/Bank';
import FinancialNeed from './components/FinancialNeed/Index';
import { useRouter } from 'next/router';
import { getEasyCreditLoanApi, saveEasyCreditLoanApi } from '@/services/api/private';
import { toast } from 'react-toastify';
import { financinfNeedEnumName } from '@/utils/LoanAppEnums';
import { trackDiffCredit } from '@/utils/hepler';

import EasyCreditApplicant2 from './EasyCreditApplicant2';
import Translations from '@/layouts/components/Translations';
function PersonalLoan({ setCustomer, customer, setLoanBasicInfo, reload }) {
  const route = useRouter();
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [easyCreditData, setEasyCreditData] = useState(null);
  const [formData, setFormData] = useState(null);
  const { id } = route?.query;
  const [accordian, setAccordian] = useState({
    firstApplicant: true,
    secondApplicant: false,
    financialSituation: false,
    financialNeed: false
  });

  const handleAccordian = (section) => {
    setAccordian((prevState) => ({
      ...prevState,
      [section]: !prevState[section]
    }));
  };

  const initialValues = {
    firstApplicant: {
      // Person
      salutation: '',
      titleProf: false,
      titleDr: false,
      firstName: '',
      lastName: '',
      phonePrivate: '',
      phoneBusiness: '',
      email: '',
      familyStatus: '',
      birthDate: '',
      birthPlace: '',
      birthCountry: 'Deutschland',
      nationality: 'Deutschland',
      taxId: '',

      // Address
      street: '',
      houseNo: '',
      zip: '',
      city: '',
      livingSince: '',
      livingType: '',
      cars: '',
      householdMembers: '',

      // Employment
      employmentType: '',
      jobTitle: '',
      netIncome: '',
      employerName: '',
      industry: '',
      empStreet: '',
      empHouseNo: '',
      empZip: '',
      empCity: '',
      country: '',
      employmentSince: '',
      probation: false,
      employmentStatus: 'UNBEFRISTET',
      employmentUntil: ''
    },
    isSecondApplicant: false,
    secondApplicant: {},
    household: {
      income: {
        spousalMaintenance: [],
        secondaryActivityIncome: [],
        otherIncome: [],
        permanentAdditionalPensions: []
      },
      expense: {
        rentExpenses: [],
        privateHealthInsurances: [],
        otherExpenses: [],
        maintenanceObligations: []
      },
      assets: {
        homeSavingsContracts: [],
        lifeInsurances: []
      },
      liabilities: {
        installmentLoans: [],
        otherLiabilities: [],
        creditCards: [],
        overdrafts: [],
        leasings: []
      },
      children: [],
      immobile: []
    },
    financingRequirement: {}
  };

  const formik = useFormik({
    initialValues: initialValues,
    onSubmit: (values) => {
      saveApplication(values);
    }
  });

  const slideVariants = {
    initial: {
      scaleY: 0,
      opacity: 0,
      transformOrigin: 'top'
    },
    animate: {
      scaleY: 1,
      opacity: 1,
      transition: { duration: 0.25 }
    },
    exit: {
      scaleY: 0,
      opacity: 0,
      transformOrigin: 'top',
      transition: { duration: 0.2 }
    }
  };

  const getApplicationInfo = async () => {
    try {
      if (id) {
        let res = await getEasyCreditLoanApi(id);
        if (res && res.success) {
          setEasyCreditData(res?.data?.application);
          setCustomer(res?.data?.customer);
          setLoanBasicInfo(res?.data?.basicInfo);
          setFormData(res?.data?.application);
        } else {
          toast.error('Failed to get information');
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (formData) {
      let firstApplicant = formData?.firstApplicant;

      formik.setFieldValue('firstApplicant', firstApplicant);
      formik.setFieldValue('household', formData?.household);
      formik.setFieldValue('financingRequirement', formData?.financingRequirement);
      if (formData?.secondApplicant && formData?.secondApplicant?.personalData?.firstName) {
        formik.setFieldValue('secondApplicant', formData?.secondApplicant);
        formik.setFieldValue('isSecondApplicant', true);
      }
    }
  }, [formData]);

  useEffect(() => {
    getApplicationInfo();
  }, [reload]);

  const saveApplication = async (values) => {
    setSaveLoading(true);
    const getChanges = trackDiffCredit(easyCreditData, values);

    try {
      let sentData = {
        data: {
          firstApplicant: getChanges?.firstApplicant ?? undefined,
          secondApplicant: values?.isSecondApplicant
            ? (getChanges?.secondApplicant ?? undefined)
            : {},
          household: getChanges?.household ?? undefined,
          financingRequirement: getChanges?.financingRequirement ?? undefined
        }
      };

      let res = await saveEasyCreditLoanApi(route?.query?.id, sentData);

      if (res && res.success) {
        setEasyCreditData(res?.data?.application);
        toast.success('Application saved successfully');
      } else {
        toast.error('Failed to save application');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSaveLoading(false);
    }
  };

  const removeSecondApplicant = () => {
    formik.setFieldValue('secondApplicant', {});
    formik.setFieldValue('isSecondApplicant', false);
  };

  if (loading) {
    return (
      <Stack direction={'column'} justifyContent={'center'} alignItems={'center'} height={'80vh'}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <form onSubmit={formik.handleSubmit}>
      <Stack
        direction="row"
        className="acc-head"
        mb={3}
        borderRadius={0.5}
        alignItems="center"
        color="#fff"
        p={2}
        sx={{
          backgroundColor: 'primary.main',
          cursor: 'pointer'
        }}
        onClick={() => handleAccordian('firstApplicant')}>
        <Icon
          icon="tabler:chevron-down"
          width={22}
          style={!accordian.firstApplicant ? { rotate: '360deg' } : { rotate: '180deg' }}
        />
        <Typography as="h4" color="inherit" textTransform={'capitalize'}>
          <Translations text="KREDITSMART.PERSONAL_DATA" />{' '}
          {formik.values?.firstApplicant?.personalData?.firstName
            ? `: ${formik.values?.firstApplicant?.personalData?.firstName}`
            : ''}{' '}
          {formik.values?.firstApplicant?.personalData?.lastName
            ? formik.values?.firstApplicant?.personalData?.lastName
            : ''}
        </Typography>
      </Stack>
      {accordian.firstApplicant && (
        <AnimatePresence mode="wait">
          <motion.div
            key="role"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
              overflow: 'hidden'
            }}>
            <Paper sx={{ padding: 2 }}>
              <Box component="form" onSubmit={formik.handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={7}>
                    <PersonalInfo formik={formik} fName="firstApplicant" />
                  </Grid>
                  <Grid item xs={12} md={5}>
                    <Employment formik={formik} fName="firstApplicant" />
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </motion.div>
        </AnimatePresence>
      )}
      {formik.values?.isSecondApplicant ? (
        <>
          <Stack
            direction="row"
            className="acc-head"
            mb={3}
            borderRadius={0.5}
            alignItems="center"
            color="#fff"
            p={2}
            sx={{
              backgroundColor: 'primary.main',
              cursor: 'pointer'
            }}
            onClick={() => handleAccordian('secondApplicant')}>
            <Stack direction="row" alignItems="center" gap={1}>
              <Icon
                icon="tabler:chevron-down"
                width={22}
                style={!accordian.secondApplicant ? { rotate: '360deg' } : { rotate: '180deg' }}
              />
              <Typography as="h4" color="inherit" textTransform={'capitalize'}>
                <Translations text="KREDITSMART.PERSONAL_DATA" />{' '}
                {formik.values?.secondApplicant?.personalData?.firstName
                  ? `: ${formik.values?.secondApplicant?.personalData?.firstName}`
                  : ''}{' '}
                {formik.values?.secondApplicant?.personalData?.lastName
                  ? formik.values?.secondApplicant?.personalData?.lastName
                  : ''}
              </Typography>
            </Stack>
            <Box ml="auto">
              <Button
                variant="contained"
                size="small"
                color="error"
                sx={{ padding: '2px !important' }}
                onClick={removeSecondApplicant}>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#fff"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                </svg>
              </Button>
            </Box>
          </Stack>
          {accordian.secondApplicant && (
            <AnimatePresence mode="wait">
              <motion.div
                key="role"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{
                  overflow: 'hidden'
                }}>
                <Paper sx={{ padding: 2 }}>
                  <Box component="form" onSubmit={formik.handleSubmit}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={7}>
                        <PersonalInfo formik={formik} fName="secondApplicant" />
                      </Grid>
                      <Grid item xs={12} md={5}>
                        <Employment formik={formik} fName="secondApplicant" />
                      </Grid>
                    </Grid>
                  </Box>
                </Paper>
              </motion.div>
            </AnimatePresence>
          )}
        </>
      ) : (
        <Box sx={{ background: '#f5f5f5', p: 3, mb: 3 }}>
          <Typography variant="h6" mb={4}>
            <Translations text="EASYCREDIT.APPLICANT" />
          </Typography>
          <Typography mb={3}>
            {' '}
            <Translations text="EASYCREDIT.SECOND_APPLICANT_NOTE" />
          </Typography>
          <Stack direction={'row'} gap={4}>
            <Box>
              <Button
                variant="contained"
                size="small"
                onClick={() => formik.setFieldValue('isSecondApplicant', true)}>
                <Translations text="EASYCREDIT.CREATE_NEW_CUSTOMER" />
              </Button>
            </Box>
            <Box>
              <Button variant="text" size="small">
                <Translations text="EASYCREDIT.NO_SECOND_APPLICANT" />
              </Button>
            </Box>
          </Stack>
        </Box>
      )}

      {/* Financial situation */}

      <Stack
        direction="row"
        className="acc-head"
        mb={3}
        borderRadius={0.5}
        alignItems="center"
        color="#fff"
        p={2}
        sx={{
          backgroundColor: 'primary.main',
          cursor: 'pointer'
        }}
        onClick={() => handleAccordian('financialSituation')}>
        <Icon
          icon="tabler:chevron-down"
          width={22}
          style={!accordian.financialSituation ? { rotate: '360deg' } : { rotate: '180deg' }}
        />
        <Typography as="h4" color="inherit">
          <Translations text="KREDITSMART.FINANCIAL_SITUATION" />
        </Typography>
      </Stack>
      {accordian?.financialSituation && (
        <AnimatePresence mode="wait">
          <motion.div
            key="role"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
              overflow: 'hidden'
            }}>
            <Paper sx={{ padding: 2, mb: 3 }}>
              <Kinder Mformik={formik} />
              <FinancialSituation formik={formik} />
              <Immobile formik={formik} />
              <Box
                sx={{
                  backgroundColor: '#f5f5f5',
                  p: 2,
                  borderRadius: 0.5
                }}>
                <Stack spacing={1.5}>
                  <Typography fontWeight={600} variant="h6">
                    <Translations text="EASYCREDIT.RETURN_DEBITS" />
                  </Typography>

                  <Typography variant="body1">
                    <Translations text="EASYCREDIT.RETURN_DEBITS_QUESTION" />
                  </Typography>

                  <FormControl sx={{ maxWidth: '300px' }}>
                    <Select size="small">
                      <MenuItem value="0: 0">
                        {' '}
                        <Translations text="EASYCREDIT.NO" />{' '}
                      </MenuItem>
                      <MenuItem value="1: 30">
                        <Translations text="EASYCREDIT.LAST_30_DAYS" />{' '}
                      </MenuItem>
                      <MenuItem value="2: 60">
                        {' '}
                        <Translations text="EASYCREDIT.LAST_60_DAYS" />{' '}
                      </MenuItem>
                      <MenuItem value="3: 90">
                        {' '}
                        <Translations text="EASYCREDIT.LAST_90_DAYS" />{' '}
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
              </Box>

              <Bank formik={formik} />
            </Paper>
          </motion.div>
        </AnimatePresence>
      )}

      {/* FINANCIAL NEED */}
      <Stack
        direction="row"
        className="acc-head"
        mb={3}
        borderRadius={0.5}
        alignItems="center"
        color="#fff"
        p={2}
        sx={{
          backgroundColor: 'primary.main',
          cursor: 'pointer'
        }}
        onClick={() => handleAccordian('financialNeed')}>
        <Icon
          icon="tabler:chevron-down"
          width={22}
          style={!accordian.financialNeed ? { rotate: '360deg' } : { rotate: '180deg' }}
        />
        <Typography as="h4" color="inherit">
          <Translations text="KREDITSMART.FINANCIAL_NEED" />

          {formik.values?.financingRequirement?.financingPurpose ? (
            <>: {financinfNeedEnumName[formik.values?.financingRequirement?.financingPurpose]}</>
          ) : (
            ''
          )}
        </Typography>
      </Stack>
      {accordian?.financialNeed && (
        <AnimatePresence mode="wait">
          <motion.div
            key="role"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
              overflow: 'hidden'
            }}>
            <Paper sx={{ padding: 2, mb: 3 }}>
              <FinancialNeed formik={formik} />
            </Paper>
          </motion.div>
        </AnimatePresence>
      )}

      <Stack
        direction={'row'}
        gap={2}
        mb={5}
        component={Paper}
        elevation={8}
        mt={4}
        sx={{ position: 'sticky', bottom: 0, zIndex: 1, background: '#fff', p: 3 }}>
        <Box ml="auto">
          <Button variant="contained" color="success" type="submit" disabled={saveLoading}>
            {saveLoading ? (
              <CircularProgress size={15} sx={{ marginRight: '8px' }} />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={20}
                height={20}
                viewBox="0 0 512 512"
                style={{ marginRight: '8px' }}>
                <path
                  fill="currentColor"
                  d="m465.94 119.76l-73.7-73.7A47.68 47.68 0 0 0 358.3 32H96a64 64 0 0 0-64 64v320a64 64 0 0 0 64 64h320a64 64 0 0 0 64-64V153.7a47.68 47.68 0 0 0-14.06-33.94M120 112h176a8 8 0 0 1 8 8v48a8 8 0 0 1-8 8H120a8 8 0 0 1-8-8v-48a8 8 0 0 1 8-8m139.75 319.91a80 80 0 1 1 76.16-76.16a80.06 80.06 0 0 1-76.16 76.16"></path>
                <circle cx={256} cy={352} r={48} fill="currentColor"></circle>
              </svg>
            )}

            <Translations text="COMMON.SAVE" />
          </Button>
        </Box>
      </Stack>
    </form>
  );
}

export default PersonalLoan;
