import React, { useEffect, useState } from 'react';
import { Container, Tab, Tabs, Box, Typography, Grid, Stack } from '@mui/material';
import { Icon } from '@iconify/react';
import Applicant1 from '@/views/components/forms/Applicant1';
import Applicant2 from '@/views/components/forms/Applicant2';
import ChildrenBlock from '@/views/pages/dashboard/partner/applicant/ChildrenBlock';
import FinancialGroups from '@/views/pages/dashboard/partner/applicant/FinancialGroups';
import FixedFooter from '@/views/includes/FixedFooter';
import PropertyBlock from '@/views/pages/dashboard/partner/applicant/PropertyBolck';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import Immobile from '@/views/pages/dashboard/partner/applicant/Immobile';
import Vorhaban from '@/views/pages/dashboard/partner/applicant/Vorhaban';

function LoanApplication() {
  const { applicantData, setApplicantData } = useAuth();

  const [childNumber, setChildNumber] = useState({});
  const [tabValue, setTabValue] = React.useState(0);
  const initialState = {
    salutation: '',
    firstName: '',
    lastName: '',
    telephone: {
      code: '',
      number: ''
    },
    email: '',
    dob: '',
    birthPlace: '',
    contactOptions: '',
    street: '',
    no: '',
    zipCode: '',
    city: '',
    residenceSince: '',
    maritalStatus: '',
    natinality: '',
    taxId: '',
    typeOfEmployement: '',
    netIncome: '',
    profession: '',
    salariesPerYear: '',
    employer: '',
    isEmployerInGermany: '',
    employedSince: '',
    isProbation: '',
    employmentStatus: '',
    startOfRetirement: '',
    statutoryPension: '',
    privateRent: '',
    otherIncome: '',
    socialSecurityNumber: '',
    incomePreviousYear: '',
    incomeActYear: '',
    activeSince: '',
    jobTitle: '',
    company: ''
  };
  const formObject = {
    applicant1: initialState,
    applicant2: initialState
  };
  const Schema = yup.object({
    applicant1: yup.object({
      salutation: yup.string().required('Field is required'),
      firstName: yup.string().required('Field is required'),
      lastName: yup.string().required('Field is required'),
      email: yup.string().required('Field is required'),
      typeOfEmployement: yup.string().required('Field is required')
    })
  });
  const formik = useFormik({
    initialValues: formObject,
    validationSchema: Schema,
    onSubmit: (values) => {
      console.log('valuesErors', values);
      // setApplicantData({
      //   ...applicantData,
      //   houseHold: {
      //     ...applicantData.houseHold,
      //     ["applicant1"]: { ...values },
      //   },
      // });
    }
  });

  const addChildren = (item, i) => {
    setChildNumber((prevState) => ({ ...prevState, [i]: item }));
  };

  const setChildValue = (e, i, key) => {
    let val = e.target.value;

    setChildNumber((prevState) => ({
      ...prevState,
      [i]: { ...childNumber[i], [key]: val }
    }));
  };

  const removeChild = (i) => {
    let filterChild = childNumber;
    delete filterChild[i];
    console.log(filterChild);
    setChildNumber((prevState) => ({ ...filterChild }));
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSave = () => {
    if (tabValue !== 2) {
      setTabValue((prev) => prev + 1);
    }
  };

  const cancel = () => {
    if (tabValue !== 0) {
      setTabValue((prev) => prev - 1);
    }
  };

  return (
    <Box sx={{ width: '100%', marginBottom: '1.5rem' }}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          position: 'sticky',
          top: '0',
          zIndex: 1,
          background: '#fff'
        }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
          <Tab
            label="Antragsteller"
            icon={<Icon icon="carbon:user" />}
            iconPosition="start"
            {...a11yProps(0)}
          />
          <Tab
            label="Immobilie"
            icon={<Icon icon="carbon:home" />}
            iconPosition="start"
            {...a11yProps(1)}
          />
          <Tab
            label="Vorhaben"
            icon={<Icon icon="mdi:home-clock-outline" />}
            iconPosition="start"
            {...a11yProps(2)}
          />
        </Tabs>
      </Box>
      <CustomTabPanel value={tabValue} index={0}>
        <form onSubmit={formik.handleSubmit} style={{ position: 'relative' }}>
          <Grid container columnSpacing={2} rowSpacing={2}>
            <Grid item xs={12}>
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
                }}>
                <Icon icon="tabler:chevron-down" width={22} />
                <Typography as="h4" color="inherit">
                  Household
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Applicant1 formik={formik} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Applicant2 formik={formik} />
            </Grid>
            <Grid item xs={12}>
              <ChildrenBlock
                child={childNumber}
                addChildren={addChildren}
                setChildValue={setChildValue}
                removeChild={removeChild}
              />
            </Grid>
            <Grid item xs={12}>
              <Box mt={2}>
                <Typography as="h4" fontSize={'15px'}>
                  <span style={{ fontWeight: 600 }}>Experience:</span>
                  <Typography as="span">
                    Has any of the applicant already financed a property?
                  </Typography>
                </Typography>
              </Box>
              <Box className="bg_main">
                <span>
                  <input type="radio" value="yes" name="employmentStatus" id="Experienceyes" />
                  <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="Experienceyes">
                    Yes
                  </label>
                </span>
                <span style={{ marginLeft: '25px' }}>
                  <input type="radio" value="no" name="employmentStatus" id="ExperienceNO" />
                  <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="ExperienceNO">
                    No
                  </label>
                </span>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box mt={2}>
                <Typography as="h4" fontSize={'15px'}>
                  <span style={{ fontWeight: 600 }}>Assets,income,expences,liabilities:</span>
                </Typography>
                <Box>
                  <FinancialGroups />
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box mt={2}>
                <PropertyBlock />
              </Box>
            </Grid>
          </Grid>
        </form>
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={1}>
        <Box>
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
            }}>
            <Icon icon="tabler:chevron-down" width={22} />
            <Typography as="h4" color="inherit">
              Immobilie object data
            </Typography>
          </Stack>
          <Box>
            <Immobile />
          </Box>
        </Box>
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={2}>
        <Box>
          <Box>
            <Vorhaban />
          </Box>
        </Box>
      </CustomTabPanel>
      <FixedFooter cancel={cancel} save={handleSave} />
    </Box>
  );
}

export default LoanApplication;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}
