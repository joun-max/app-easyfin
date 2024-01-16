import React, { useEffect, useState } from 'react';
import {
  Container,
  Tab,
  Tabs,
  Box,
  Typography,
  Grid,
  Stack,
  CircularProgress,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel
} from '@mui/material';
import { Icon } from '@iconify/react';
import Applicant1 from '@/views/components/forms/Applicant1';
import Applicant2 from '@/views/components/forms/Applicant2';
import ChildrenBlock from '@/views/pages/dashboard/partner/applicant/ChildrenBlock';
import FinancialGroups from '@/views/pages/dashboard/partner/applicant/FinancialGroups';
import FixedFooter from '@/views/includes/FixedFooter';
import PropertyBlock from '@/views/pages/dashboard/partner/applicant/PropertyBolck';
import { useAuth } from '@/hooks/useAuth';
import Immobile from '@/views/pages/dashboard/partner/applicant/Immobile';
import Vorhaban from '@/views/pages/dashboard/partner/applicant/Vorhaban';
import { saveLoanApplicationApi, showLoanApplicationApi } from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import diff from '@/utils/diff';
import { getChangedValues } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';

function LoanApplication({ id }) {
  const [submitForms, setSubmitForms] = useState(false);

  const { applicantData, setApplicantData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isChild, setIsChild] = useState(false);
  const [childNumber, setChildNumber] = useState({});
  const [tabValue, setTabValue] = React.useState(0);

  useEffect(() => {
    getApplicationData();
  }, []);

  const getApplicationData = () => {
    setLoading(true);
    showLoanApplicationApi(id)
      .then((res) => {
        if (res && res.success) {
          localStorage.setItem('applicationData', JSON.stringify(res.data.application));
          console.log('asd', res.data.application);
          setApplicantData(res.data.application);
          setChildren(res.data.application);
          setTimeout(() => {
            setLoading(false);
          }, 1500);
        } else {
          setLoading(false);

          toast.error('Somthing went wrong', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoading(false);

        toast.error('Somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  // function to add child to sate from server
  const setChildren = (data) => {
    if (data.households?.['0'].childCapture?.children) {
      console.log('lkj', data.households?.['0'].childCapture?.children);
      data.households?.['0'].childCapture?.children.map((child, index) => {
        setIsChild(true);
        const childs = {
          [index]: child
        };
        setChildNumber((prev) => ({ ...prev, ...childs }));
      });
    }
  };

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
    setChildNumber(() => ({ ...filterChild }));
  };

  const clearChild = () => {
    setChildNumber({});
    setIsChild(false);
  };
  const addIsChild = () => {
    setIsChild(true);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSave = () => {
    setSubmitForms(true);
    // if (tabValue !== 2) {
    //   setTabValue((prev) => prev + 1);
    // }
  };

  const collectData = (type, values) => {
    if (type === 'firstApplicant') {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          applicants: {
            ...household.applicants,
            firstApplicant: values
          }
        }))
      }));
    }

    if (isChild) {
      let isValide = Object.values(childNumber).map((child, index) => {
        console.log('!child.name', !child.name);
        if (!child.name) {
          setChildNumber((prevState) => ({
            ...prevState,
            [index]: {
              ...childNumber[index],
              error: { name: { required: true, message: 'Feild is required' } }
            }
          }));
          setSubmitForms(false);
          return true;
        } else {
          setChildNumber((prevState) => ({
            ...prevState,
            [index]: { ...childNumber[index], error: {} }
          }));
          return false;
        }
      });

      if (isValide[0]) return;

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          childCapture: {
            '@type': 'VORHANDENE_KINDER',
            children: Object.values(childNumber)
          }
        }))
      }));
    } else {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          childCapture: {
            '@type': 'KEINE_KINDER'
          }
        }))
      }));
    }
  };

  const changeExpReactEstate = (e) => {
    let val = e.target.value;
    setApplicantData((prevData) => ({
      ...prevData,
      households: prevData.households.map((household) => ({
        ...household,
        expRealEstateFin: val
      }))
    }));
  };

  useEffect(() => {
    if (submitForms) {
      let perConf = JSON.parse(localStorage.getItem('applicationData'));
      // var changesData = diff(applicantData, perConf);
      var changesData = diff(perConf, applicantData);
      // var changesData1 = getChangedValues(applicantData, perConf);
    }

    console.log('changesData', applicantData, changesData);
    if (submitForms && Object.keys(changesData).length > 0) {
      setLoading(true);
      setSubmitForms(false);
      saveLoanApplicationApi(id, changesData)
        .then((res) => {
          localStorage.setItem('applicationData', JSON.stringify(res.data.application));
          setLoading(false);
          setSubmitForms(false);
        })
        .catch((err) => {
          setLoading(false);
          setSubmitForms(false);
        });
    } else {
      setLoading(false);
      setSubmitForms(false);
    }
  }, [applicantData]);

  const cancel = () => {
    if (tabValue !== 0) {
      setTabValue((prev) => prev - 1);
    }
  };

  return (
    <Box sx={{ width: '100%', marginBottom: '1.5rem' }}>
      {console.log('submitForms', submitForms)}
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
      {console.log('LOADING.........', loading)}
      {!loading && Object.keys(applicantData).length > 0 && (
        <>
          <CustomTabPanel value={tabValue} index={0}>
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
                <Applicant1
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                {/* <Applicant2  
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                  /> */}
              </Grid>
              <Grid item xs={12}>
                <ChildrenBlock
                  child={childNumber}
                  addChildren={addChildren}
                  setChildValue={setChildValue}
                  removeChild={removeChild}
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                  isChild={isChild}
                  setIsChild={clearChild}
                  addIsChild={addIsChild}
                />
              </Grid>
              <Grid item xs={12}>
                <Box mt={2}>
                  <Typography as="h4" fontSize={'15px'}>
                    <span style={{ fontWeight: 600 }}>
                      <Translations text="HOUSEHOLD.EXPERIENCE" />:
                    </span>
                    <Typography as="span">
                      <Translations text="HOUSEHOLD.HAVE_ANY_APPLICANT_ALREADY_FINANCED" />
                    </Typography>
                  </Typography>
                </Box>
                <Box className="bg_main">
                  <FormControl>
                    <RadioGroup
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      value={applicantData?.households?.['0']?.expRealEstateFin}
                      onChange={changeExpReactEstate}>
                      <FormControlLabel
                        value={true}
                        control={<Radio />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        value={false}
                        control={<Radio />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box mt={2}>
                  <Typography as="h4" fontSize={'15px'}>
                    <span style={{ fontWeight: 600 }}>
                      <Translations text="HOUSEHOLD.ASSETS_INCOME_EXPENCE_LIABILITIES" />:
                    </span>
                  </Typography>
                  <Box>
                    <FinancialGroups />
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box mt={2}>
                  <PropertyBlock
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                    collectData={collectData}
                  />
                </Box>
              </Grid>
            </Grid>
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
                <Immobile
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                />
              </Box>
            </Box>
          </CustomTabPanel>
          <CustomTabPanel value={tabValue} index={2}>
            <Box>
              <Box>
                <Vorhaban
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                />
              </Box>
            </Box>
          </CustomTabPanel>
          <FixedFooter cancel={cancel} save={handleSave} />
        </>
      )}

      {loading && (
        <Stack justifyContent="center" alignItems="center" sx={{ minHeight: '50vh' }}>
          <CircularProgress />
        </Stack>
      )}

      <ToastContainer />
    </Box>
  );
}

export default LoanApplication;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}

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
