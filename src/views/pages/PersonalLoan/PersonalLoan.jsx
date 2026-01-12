import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { Paper, Stack, Typography, Box, Grid, Button } from '@mui/material';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFormik } from 'formik';
import PersonalInfo from './components/PersonalInfo';
import Employment from './components/Employment';
import Kinder from './components/Kinder';

function PersonalLoan() {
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
    firstApplicatn: {
      // Person
      gender: '',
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
    secondApplicant: {}
  };

  const formik = useFormik({
    initialValues,
    onSubmit: (values) => {
      console.log(values);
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

  return (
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
        onClick={() => handleAccordian('firstApplicant')}>
        <Icon
          icon="tabler:chevron-down"
          width={22}
          style={!accordian.firstApplicant ? { rotate: '360deg' } : { rotate: '180deg' }}
        />
        <Typography as="h4" color="inherit">
          <Translations text="KREDITSMART.PERSONAL_DATA" />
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
                    <PersonalInfo formik={formik} />
                  </Grid>
                  <Grid item xs={12} md={5}>
                    <Employment formik={formik} />
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </motion.div>
        </AnimatePresence>
      )}
      {formik.values.isSecondApplicant ? (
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
            <Icon
              icon="tabler:chevron-down"
              width={22}
              style={!accordian.firstApplicant ? { rotate: '360deg' } : { rotate: '180deg' }}
            />
            <Typography as="h4" color="inherit">
              <Translations text="KREDITSMART.PERSONAL_DATA" />
            </Typography>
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
                        <PersonalInfo formik={formik} />
                      </Grid>
                      <Grid item xs={12} md={5}>
                        <Employment formik={formik} />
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
            Antragsteller
          </Typography>
          <Typography mb={3}>Gibt es einen zweiten Antragsteller?</Typography>
          <Stack direction={'row'} gap={4}>
            <Box>
              <Button
                variant="contained"
                size="small"
                onClick={() => formik.setFieldValue('isSecondApplicant', true)}>
                Antragsteller 2 erfassen
              </Button>
            </Box>
            <Box>
              <Button variant="text" size="small">
                Kein zweiter Antragsteller vorhanden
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
              <Kinder />
            </Paper>
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}

export default PersonalLoan;
