import React, { useEffect, useState } from 'react';
import {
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
  FormControlLabel,
  Card,
  MenuItem,
  Divider,
  Tooltip,
  IconButton,
  Menu,
  Button,
  Checkbox
} from '@mui/material';
import { Icon } from '@iconify/react';
import Applicant1 from '@/views/components/forms/Applicant1';
import Applicant2 from '@/views/components/forms/Applicant2';
import { CsSelectSM } from '@/@core/components/styledComponents';

import ChildrenBlock from '@/views/pages/dashboard/partner/applicant/ChildrenBlock';
import FinancialGroups from '@/views/pages/dashboard/partner/applicant/FinancialGroups';
import FixedFooter from '@/views/includes/FixedFooter';
import PropertyBlock from '@/views/pages/dashboard/partner/applicant/PropertyBolck';
import { useAuth } from '@/hooks/useAuth';
import Immobile from '@/views/pages/dashboard/partner/applicant/Immobile';
import Vorhaban from '@/views/pages/dashboard/partner/applicant/Vorhaban';
import {
  archiveLoanApp,
  deleteLoanApp,
  exportToEuropaceApi,
  fetchOffers,
  savedOffer,
  saveLoanApplicationApi,
  saveOffer,
  showLoanApplicationApi
} from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import diff from '@/utils/diff';

import Translations from '@/layouts/components/Translations';
import BankDetails from '@/views/components/forms/BankDetails';
import Review from '@/views/pages/dashboard/partner/applicant/Review';
import { useRouter } from 'next/router';
import {
  getDiffrenceLoanAppApi,
  replaceExportToEuropaceApi
} from '@/services/api/private/Intigrations';
import AdditionalInformation from '@/views/pages/dashboard/partner/applicant/AdditionalInformation';
import { hasValue, mergeAndShowDifferences, mergeArraysWithDiffrences } from '@/utils/hepler';
import ErrorBoundary from '@/services/ErrorBoundary';
import Link from 'next/link';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';
import SideBarHeader from '@/views/components/SideBarHeader';
import ReAssignAgent from '@/views/components/forms/ReAssignAgent';
import DialogAlert from '@/views/components/DialogAlert';
import StageChange from '@/views/components/forms/StageChange';
import configs from '@/configs/config';
import AdditionInfoNoLiving from '@/views/pages/dashboard/partner/applicant/AdditionInfoNoLiving';
import AdditionlInfoCar from '@/views/pages/dashboard/partner/applicant/AdditionlInfoCar';
import Offers from '@/views/components/offer/Offers';
import { offerData } from '@/data/offer';
import AdditionalInfoMHB from '@/views/pages/dashboard/partner/applicant/AdditionalInfoMHB';
import AdditionalInfoING from '@/views/pages/dashboard/partner/applicant/AdditionalInfoING';
import ImmobileAdditionalInfo from '@/views/components/forms/ImmobileAdditionalInfo';
import SavedOffers from '@/views/components/offer/SavedOffers';
import { AclSubjectEnum } from '@/configs/acl';
import LoanAppMoreInfo from '@/views/pages/dashboard/partner/applicant/LoanAppMoreInfo';
import MuiModal from '@/views/components/molecules/MuiModal';
import ApplicationOffers from '@/views/components/templates/ApplicationOffers';

function LoanApplication({ id }) {
  const [accordian, setAccordian] = useState({
    household: true,
    banking: true,
    offers: true
  });
  const [saving, setSaving] = useState(false);
  const [isOfferSaved, setisOfferSaved] = useState(false);
  const [ep2Offers, setEp2Offers] = useState([]);
  const [ep2FilteredOffers, setEp2FilteredOffers] = useState([]);
  const [ep2SavedOffers, setEp2SavedOffers] = useState([]);
  const [ep2SavedFilteredOffers, setEp2SavedFilteredOffers] = useState([]);
  const [pools, setPools] = useState([]);
  const [goToTab, setGoToTab] = useState(undefined);
  const route = useRouter();
  const { caseid, integrationid } = route.query;
  const [offerModal, setOfferModal] = useState(false);
  const handleOfferModalOpen = () => setOfferModal(true);
  const handleOfferModalClose = () => setOfferModal(false);
  const {
    applicantData,
    setApplicantData,
    formDirty,
    setFormDirty,
    importData,
    setImportData,
    submitForms,
    setSubmitForms
  } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isChild, setIsChild] = useState(false);
  const [offerLoading, setOfferLoading] = useState(false);
  const [childNumber, setChildNumber] = useState({});
  const [tabValue, setTabValue] = React.useState(0);
  const [diffrenceData, setDiffrenceData] = useState(null);
  const [caseId, setCaseId] = useState(null);
  const [isExport, setIsExport] = useState(false);
  const [anchorElAtion, setAnchorElAction] = React.useState(null);
  const actionOpen = Boolean(anchorElAtion);
  const [exportDrawer, setExportDrawer] = useState(false);
  const [agentSwitch, setAgentSwitch] = useState(false);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const [reassignAgent, setReassignAgent] = useState(false);
  const [stageChange, setStageChange] = useState(false);
  const [LoanCustmerId, setLoanCustomerId] = useState(null);
  const [loanBasicInfo, setLoanBasicInfo] = useState({});

  const filterOffers = (e, value, caseId) => {
    if (e.target.checked) {
      if (ep2SavedOffers) {
        let filetr = ep2SavedOffers.filter((offer) => offer.pool?.caseId === caseId);

        setEp2SavedFilteredOffers((prev) => [...prev, ...filetr]);
      } else {
        let filetr = ep2Offers.filter((offers) => offers.pool?.caseId === caseId);
        setEp2FilteredOffers((prev) => [...prev, ...filetr]);
      }
    } else {
      if (ep2SavedOffers) {
        let filetr = ep2SavedFilteredOffers.filter((offer) => offer.pool?.caseId !== caseId);

        setEp2SavedFilteredOffers(filetr);
      } else {
        let filetr = ep2FilteredOffers.filter((offers) => offers.pool?.caseId !== caseId);
        setEp2FilteredOffers(filetr);
      }
    }
  };

  const handleActionClick = (event) => {
    setAnchorElAction(event.currentTarget);
  };
  const handleActionClose = () => {
    setAnchorElAction(null);
  };
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };

  useEffect(() => {
    getApplicationData();
    if (caseid && integrationid) {
      getDiffrence();
    }
  }, []);
  const selectOffer = async (row) => {
    let offerLinkArray = row?._links?._self?.href.split('/');
    let offerNo = offerLinkArray[offerLinkArray.length - 1];
    let sentData = {
      resultId: row?.ergebnislisteId,
      offerNumber: offerNo,
      integrationId: row?.pool?.id,
      importExportId: row?.pool?.importExportId,
      id: applicationId
    };

    await saveOffer(sentData);
  };

  const getOffers = async () => {
    setOfferLoading(true);
    try {
      let offers = await fetchOffers(id);
      if (offers && offers.success) {
        setEp2SavedFilteredOffers(null);
        setEp2SavedOffers(null);
        //gemerktesAngebot
        setEp2Offers(offers.data.offers);
        setEp2FilteredOffers(offers.data.offers);
        setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        toast.error('Angebote konnten nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOfferLoading(false);
    }
  };
  const getSavedOffers = async () => {
    // setOfferLoading(true);
    try {
      let offers = await savedOffer(id);
      if (offers && offers.success) {
        setEp2SavedOffers(offers.data.offers);
        setEp2SavedFilteredOffers(offers.data.offers);
        setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        // toast.error('Das Abrufen gespeicherter Angebote ist fehlgeschlagen');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOfferLoading(false);
    }
  };

  const getDiffrence = () => {
    getDiffrenceLoanAppApi(id, {
      integration: integrationid,
      caseid: caseid
    })
      .then((res) => {
        if (res && res.success) {
          setDiffrenceData(res.data.diffrence);
          setImportData(res.data.importData);
          setChildren(applicantData, res.data.importData);
          setCaseId(caseid);
        }
      })
      .catch((error) => console.log('diff api error', error));
  };

  const getApplicationData = () => {
    setLoading(true);
    showLoanApplicationApi(id)
      .then((res) => {
        if (res && res.success) {
          // localStorage.setItem('applicationData', JSON.stringify(res.data.application));
          setLoanCustomerId(res?.data?.customerId);
          setApplicantData(res.data.application);
          setLoanBasicInfo(res.data.basicInfo);
          setisOfferSaved(res?.data?.isOfferSaved ?? false);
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
      .catch((err) => {
        setLoading(false);

        toast.error(err, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  // function to add child to sate from server
  const setChildren = (data, importD) => {
    if (caseid && integrationid) {
      let serverData = data.households?.['0'].childCapture?.children ?? [];
      let thirdPartyData = importD.households?.['0'].childCapture?.children ?? [];

      let mergeData = mergeAndShowDifferences(serverData, thirdPartyData);

      mergeData.map((child, index) => {
        setIsChild(true);
        const childs = {
          [index]: child
        };
        setChildNumber((prev) => ({ ...prev, ...childs }));
      });
    } else {
      if (data.households?.['0'].childCapture?.children) {
        data.households?.['0'].childCapture?.children.map((child, index) => {
          setIsChild(true);
          const childs = {
            [index]: child
          };
          setChildNumber((prev) => ({ ...prev, ...childs }));
        });
      }
    }
  };

  const addChildren = (item, i) => {
    setChildNumber((prevState) => ({ ...prevState, [i]: item }));
  };

  const setChildValue = (e, i, key) => {
    let val = e;
    setChildNumber((prevState) => ({
      ...prevState,
      [i]: {
        ...childNumber[i],
        [key]: val,
        maintenance: val == 'false' ? null : key === 'maintenance' ? val : undefined
      }
    }));
  };

  const removeChild = (i) => {
    let filterChild = childNumber;
    delete filterChild[i];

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
    if (formDirty) {
      handleSave();
      setGoToTab(newValue);
    } else {
      setTabValue(newValue);
      setGoToTab(newValue);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Smoothly scrolls to the top
    // setTabValue(newValue);
  };

  const handleSave = (fromBTn = false) => {
    if (fromBTn) setIsExport(true);
    setSaving(true);
    setSubmitForms(true);
  };
  // const removeKeys = (obj, keysToRemove) => {
  //   return Object.fromEntries(Object.entries(obj).filter(([key]) => !keysToRemove.includes(key)));
  // };

  const removeKeys = (arr, keysToRemove) => {
    return arr.map((obj) =>
      Object.fromEntries(Object.entries(obj).filter(([key]) => !keysToRemove.includes(key)))
    );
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
    if (type === 'secondApplicant') {
      if (values?.personData?.person?.firstName) {
        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household) => ({
            ...household,
            applicants: {
              ...household.applicants,
              secondApplicant: values
            }
          }))
        }));
      } else {
        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household) => ({
            ...household,
            applicants: {
              ...household.applicants,
              secondApplicant: null
            }
          }))
        }));
      }
    }

    if (type === 'children') {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          childCapture: {
            '@type': 'VORHANDENE_KINDER',
            children: removeKeys(values, ['isDifferent', 'isNew', 'thirdPartyData'])
          }
        }))
      }));
    }
    // if (isChild) {
    //   let isValide = Object.values(childNumber).map((child, index) => {
    //     if (!child.name) {
    //       setChildNumber((prevState) => ({
    //         ...prevState,
    //         [index]: {
    //           ...childNumber[index],
    //           error: { name: { required: true, message: 'Feild is required' } }
    //         }
    //       }));
    //       setSubmitForms(false);
    //       return true;
    //     } else {
    //       setChildNumber((prevState) => ({
    //         ...prevState,
    //         [index]: { ...childNumber[index], error: {} }
    //       }));
    //       return false;
    //     }
    //   });

    //   if (isValide[0]) setSaving(false);
    //   if (isValide[0]) return;

    //   setApplicantData((prevState) => ({
    //     ...prevState,
    //     households: prevState.households.map((household) => ({
    //       ...household,
    //       childCapture: {
    //         '@type': 'VORHANDENE_KINDER',
    //         children: Object.values(childNumber)
    //       }
    //     }))
    //   }));
    // } else {
    //   setApplicantData((prevState) => ({
    //     ...prevState,
    //     households: prevState.households.map((household) => ({
    //       ...household,
    //       childCapture: {
    //         '@type': 'KEINE_KINDER'
    //       }
    //     }))
    //   }));
    // }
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
    // if (isOfferSaved) {
    getSavedOffers();
    // }
  }, [isOfferSaved]);

  useEffect(() => {
    if (submitForms) {
      let perConf = JSON.parse(localStorage.getItem('applicationData'));
      // var changesData = diff(applicantData, perConf);
      // var changesData = diff(perConf, applicantData);
      var changesData = applicantData;
      // var changesData1 = getChangedValues(applicantData, perConf);
    }

    if (submitForms && Object.keys(changesData).length > 0) {
      setSaving(true);
      setSubmitForms(false);

      saveLoanApplicationApi(id, changesData)
        .then((res) => {
          if (res.success) {
            if (caseid && integrationid && isExport) {
              let sentData = {
                service: 'BAUFI_SMART',
                integration: integrationid,
                caseId: caseid
              };
              replaceExportToEuropaceApi(id, sentData)
                .then((res) => {
                  if (res && res.success) {
                    route.push('/partner/applicants');
                  } else {
                    toast.error('Failed to export');
                  }
                  setIsExport(false);
                })
                .catch((err) => toast.error('Failed to export'));
            }
            localStorage.setItem('applicationData', JSON.stringify(res.data.application));
            setSaving(false);
            setSubmitForms(false);
            if (goToTab !== undefined) {
              setTabValue(goToTab);
            }
            setFormDirty(false);
          } else {
            // localStorage.setItem('applicationData', JSON.stringify(res.data.application));
            setSaving(false);
            setSubmitForms(false);
            toast.error('Failed to save the changed data. Please try again');
          }
        })
        .catch(() => {
          setSaving(false);
          setSubmitForms(false);
          toast.error('Failed to save the changed data. Please try again');
        });
      // setLoading(false);
      setSubmitForms(false);
    }
  }, [applicantData]);

  const cancel = () => {
    window.location.reload();
  };

  const loanTypeHandler = (e) => {
    let val = e.target.value;
    setApplicantData((prev) => ({
      ...prev,
      financeRequirement: {
        ...prev.financeRequirement,
        finPurpose: {
          ...prev?.financeRequirement?.finPurpose,
          '@type': val
        }
      }
    }));
  };

  const deleteApp = async (id) => {
    setLoading(true);
    try {
      let res = await deleteLoanApp(id);
      if (res && res.success) {
        setDeleteConfermation(false);
        setLoading(false);
        toast.success('Successfully deleted the loan application');
        route.push('/partner/applicants');
      } else {
        setLoading(false);

        toast.error('Failed to delete loan application');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error);
    }
  };

  const archiveApp = async (id) => {
    setLoading(true);
    try {
      let res = await archiveLoanApp(id);
      if (res && res.success) {
        setLoading(false);
        toast.success('Successfully archive the loan application');
        route.push('/partner/applicants');
      } else {
        toast.error('Failed to archive loan application');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={12} md={12} lg={9} xl={9}>
          <Box sx={{ width: '100%', marginBottom: '1.5rem' }}>
            <Box
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                position: 'sticky',
                top: '0',
                zIndex: 1,
                background: '#fff',
                display: 'flex',
                flexDirection: 'row'
              }}>
              <Box>
                <ErrorBoundary>
                  <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
                    <Tab
                      label={<Translations text="APPLICANT" />}
                      icon={<Icon icon="carbon:user" />}
                      iconPosition="start"
                      {...a11yProps(0)}
                      sx={{
                        padding: {
                          xs: '0.375rem .325rem',
                          sm: '0.375rem .625rem',
                          md: "'0.375rem 1.25rem'"
                        }
                      }}
                    />
                    <Tab
                      label={<Translations text="REAL_ESTATE_TAB" />}
                      icon={<Icon icon="carbon:home" />}
                      iconPosition="start"
                      {...a11yProps(1)}
                      sx={{
                        padding: {
                          xs: '0.375rem .325rem',
                          sm: '0.375rem .625rem',
                          md: "'0.375rem 1.25rem'"
                        }
                      }}
                    />
                    <Tab
                      label={<Translations text="PLAN" />}
                      icon={<Icon icon="mdi:home-clock-outline" />}
                      iconPosition="start"
                      {...a11yProps(2)}
                      sx={{
                        padding: {
                          xs: '0.375rem .325rem',
                          sm: '0.375rem .625rem',
                          md: "'0.375rem 1.25rem'"
                        }
                      }}
                    />
                  </Tabs>
                </ErrorBoundary>
              </Box>
              <Box ml="auto">
                <IconButton id="basic-button" onClick={(e) => handleActionClick(e)}>
                  <Icon icon="bi:three-dots-vertical" />
                </IconButton>
                <Menu
                  anchorEl={anchorElAtion}
                  open={Boolean(actionOpen)}
                  onClose={(e) => handleActionClose(id, e)}
                  MenuListProps={{
                    'aria-labelledby': 'basic-button'
                  }}>
                  <MenuItem
                    onClick={(e) => {
                      setExportDrawer(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="carbon:document-export" style={{ marginRight: '8px' }} />
                    <Translations text="LOAN_APPLICATION.EXPORT_TO_EUROPACE" />
                  </MenuItem>
                  <Link
                    href={`/partner/loan-application/${id}/export/list`}
                    style={{ display: 'block' }}>
                    <MenuItem
                      onClick={(e) => {
                        handleActionClose(id, e);
                      }}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.2em"
                        height="1.2em"
                        viewBox="0 0 24 24"
                        style={{ marginRight: '8px' }}>
                        <g
                          fill="none"
                          stroke="black"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 5h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 5h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.1s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 10h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.3s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 10h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.4s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 15h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.6s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 15h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.7s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 20h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.9s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 20h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="1s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                        </g>
                      </svg>{' '}
                      <Translations text="LOAN_APPLICATION.EXPORT_LIST" />
                    </MenuItem>
                  </Link>
                  <MenuItem
                    onClick={(e) => {
                      setStageChange(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="icon-park-outline:switch" style={{ marginRight: '8px' }} />
                    <Translations text="LOAN_APPLICATION.STAGE_CHANGE" />
                  </MenuItem>
                  <Link
                    style={{ display: 'block' }}
                    href={`${configs.api}/customers/${id}/generate-pdf`}
                    target="_blank"
                    rel="noopener noreferrer">
                    <MenuItem
                      onClick={(e) => {
                        handleActionClose(id, e);
                      }}>
                      <Icon icon="teenyicons:pdf-outline" style={{ marginRight: '8px' }} />
                      <Translations text="LOAN_APPLICATION.NEW_SELF_DISCLOSURE" />
                    </MenuItem>
                  </Link>
                  <Link
                    href={`/manage/documents/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'block' }}>
                    <MenuItem
                      onClick={(e) => {
                        handleActionClose(id, e);
                      }}>
                      <Icon icon="fluent-mdl2:clipboard-list" style={{ marginRight: '8px' }} />{' '}
                      <Translations text="LOAN_APPLICATION.DOCUMENT_LIST" />
                    </MenuItem>
                  </Link>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      archiveApp(id);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="tabler:archive" style={{ marginRight: '8px' }} />{' '}
                    <Translations text="LOAN_APPLICATION.ARCHIVE" />
                  </MenuItem>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      handleOpenDeleteConfirmation(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="tabler:trash" style={{ marginRight: '8px' }} />{' '}
                    <Translations text="LOAN_APPLICATION.DELETE" />
                  </MenuItem>
                </Menu>
              </Box>
            </Box>
            {/* <Typography>sdsdsd</Typography> */}
            {!loading && Object.keys(applicantData).length > 0 ? (
              <>
                <CustomTabPanel value={tabValue} index={0}>
                  <Box>
                    <Box>
                      <ErrorBoundary>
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
                          onClick={() =>
                            setAccordian((prevState) => ({
                              ...prevState,
                              household: !prevState.household
                            }))
                          }>
                          <Icon
                            icon="tabler:chevron-down"
                            width={22}
                            style={
                              !accordian.household ? { rotate: '360deg' } : { rotate: '180deg' }
                            }
                          />
                          <Typography as="h4" color="inherit">
                            <Translations text="HOUSEHOLD.HOUSEHOLD" />
                          </Typography>
                        </Stack>
                      </ErrorBoundary>
                    </Box>
                    <Box sx={accordian.household ? { display: 'block' } : { display: 'none' }}>
                      <Grid container columnSpacing={2} rowSpacing={2}>
                        <Grid item xs={12} sm={6}>
                          <ErrorBoundary>
                            <Applicant1
                              submitForms={submitForms}
                              setSubmitForms={setSubmitForms}
                              collectData={collectData}
                              LoanCustmerId={LoanCustmerId}
                            />
                          </ErrorBoundary>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <ErrorBoundary>
                            <Applicant2
                              submitForms={submitForms}
                              setSubmitForms={setSubmitForms}
                              collectData={collectData}
                              LoanCustmerId={LoanCustmerId}
                            />
                          </ErrorBoundary>
                        </Grid>
                        <Grid item xs={12}>
                          <ErrorBoundary>
                            <ChildrenBlock
                              collectData={collectData}
                              submitForms={submitForms}
                              setSubmitForms={setSubmitForms}
                            />
                          </ErrorBoundary>
                        </Grid>
                        <Grid item xs={12}>
                          <Box mt={2}>
                            <Typography as="h4" fontSize={'15px'}>
                              <span style={{ fontWeight: 600 }}>
                                <Translations text="HOUSEHOLD.EXPERIENCE" />:
                              </span>
                              <Typography as="span" ml={2}>
                                <Translations text="HOUSEHOLD.HAVE_ANY_APPLICANT_ALREADY_FINANCED" />
                              </Typography>
                            </Typography>
                          </Box>
                          <Box className="bg_main">
                            <ErrorBoundary>
                              <FormControl>
                                <RadioGroup
                                  row
                                  aria-labelledby="demo-row-radio-buttons-group-label"
                                  value={applicantData?.households?.['0']?.expRealEstateFin}
                                  onChange={changeExpReactEstate}>
                                  <FormControlLabel
                                    sx={{ fontSize: '14px' }}
                                    value={true}
                                    control={<Radio />}
                                    label={<Translations text="COMMON.YES" />}
                                  />
                                  <FormControlLabel
                                    sx={{ fontSize: '14px' }}
                                    value={false}
                                    control={<Radio />}
                                    label={<Translations text="COMMON.NO" />}
                                  />
                                </RadioGroup>
                              </FormControl>
                            </ErrorBoundary>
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
                              <ErrorBoundary>
                                <FinancialGroups />
                              </ErrorBoundary>
                            </Box>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box mt={4}>
                            <ErrorBoundary>
                              <PropertyBlock
                                submitForms={submitForms}
                                setSubmitForms={setSubmitForms}
                                collectData={collectData}
                              />
                            </ErrorBoundary>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box mt={2}>
                            <Typography as="h4" fontSize={'15px'} fontWeight={600} mb={4}>
                              <Translations text="ADDITIONAL_INFORMATION" />
                            </Typography>
                            <Box>
                              <ErrorBoundary>
                                <Box bgcolor={'#fff'} mb={3}>
                                  <AdditionalInfoING
                                    submitForms={submitForms}
                                    setSubmitForms={setSubmitForms}
                                  />
                                </Box>
                              </ErrorBoundary>
                              <ErrorBoundary>
                                <Box bgcolor={'#fff'} mb={3}>
                                  <AdditionalInformation
                                    submitForms={submitForms}
                                    setSubmitForms={setSubmitForms}
                                  />
                                </Box>
                              </ErrorBoundary>
                              <ErrorBoundary>
                                <Box bgcolor={'#fff'} mb={3}>
                                  <AdditionalInfoMHB
                                    submitForms={submitForms}
                                    setSubmitForms={setSubmitForms}
                                  />
                                </Box>
                              </ErrorBoundary>
                              <ErrorBoundary>
                                <Box bgcolor={'#fff'} mb={3}>
                                  <AdditionlInfoCar
                                    submitForms={submitForms}
                                    setSubmitForms={setSubmitForms}
                                  />
                                </Box>
                              </ErrorBoundary>
                              <ErrorBoundary>
                                <Box bgcolor={'#fff'} mb={3}>
                                  <AdditionInfoNoLiving
                                    submitForms={submitForms}
                                    setSubmitForms={setSubmitForms}
                                  />
                                </Box>
                              </ErrorBoundary>
                            </Box>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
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
                      }}
                      onClick={() =>
                        setAccordian((prevState) => ({
                          ...prevState,
                          banking: !prevState.banking
                        }))
                      }>
                      <Icon
                        icon="tabler:chevron-down"
                        width={22}
                        style={!accordian.banking ? { rotate: '360deg' } : { rotate: '180deg' }}
                      />
                      <Typography as="h4" color="inherit">
                        <Translations text="BANK_DETAILS" />
                      </Typography>
                    </Stack>
                    <Box sx={accordian.banking ? { display: 'block' } : { display: 'none' }}>
                      <ErrorBoundary>
                        <BankDetails submitForms={submitForms} setSubmitForms={setSubmitForms} />
                      </ErrorBoundary>
                    </Box>
                  </Box>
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
                        <Translations text="PROPERTY_OBJECT_DATA" />
                      </Typography>
                    </Stack>
                    <Box className="bg_main">
                      <Typography as="label" variant="label1" mb={1}>
                        <Translations text="PLAN_OBJECT_DATA.WHAT_WILL_BE_LOAN_USED_FOR" />
                      </Typography>
                      <FormControl sx={{ minWidth: '300px' }}>
                        <CsSelectSM
                          className="border_0"
                          value={applicantData?.financeRequirement?.finPurpose?.['@type']}
                          onChange={loanTypeHandler}>
                          <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
                          </MenuItem>
                          <MenuItem value="KAUF">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
                          </MenuItem>
                          <MenuItem value="NEUBAU">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
                          </MenuItem>
                          <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
                          </MenuItem>
                          <MenuItem value="ANSCHLUSSFINANZIERUNG">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
                          </MenuItem>
                          <MenuItem value="KAPITALBESCHAFFUNG">
                            <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
                          </MenuItem>
                        </CsSelectSM>
                      </FormControl>
                    </Box>
                    <Divider sx={{ margin: '12px 0' }} />
                    <Box>
                      <Immobile
                        submitForms={submitForms}
                        setSubmitForms={setSubmitForms}
                        collectData={collectData}
                      />
                    </Box>
                  </Box>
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
                        <Translations text="REAL_ESTATE.ADDITIONAL_INFORMATION.ADDITIONAL_INFORMATION" />
                      </Typography>
                    </Stack>
                    <Box className="">
                      <ImmobileAdditionalInfo
                        submitForms={submitForms}
                        setSubmitForms={setSubmitForms}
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

                <ErrorBoundary>
                  <FixedFooter
                    cancel={cancel}
                    save={handleSave}
                    saving={saving}
                    caseId={caseid}
                    integration={integrationid}
                  />
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'flex-end'}
                    my={'1.8rem'}>
                    <Button
                      variant="contained"
                      //  onClick={getOffers}
                      onClick={handleOfferModalOpen}>
                      {offerLoading ? (
                        <CircularProgress
                          size={18}
                          style={{ marginRight: '10px' }}
                          sx={{ color: '#fff' }}
                        />
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={18}
                          height={18}
                          viewBox="0 0 24 24"
                          style={{ marginRight: '10px' }}>
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="m15.167 1l.598 1.118c.404.755.606 1.133.472 1.295c-.133.162-.573.031-1.454-.23A9.8 9.8 0 0 0 12 2.78c-5.247 0-9.5 4.128-9.5 9.22a8.97 8.97 0 0 0 1.27 4.61M8.834 23l-.598-1.118c-.404-.756-.606-1.134-.472-1.295c.133-.162.573-.032 1.454.23c.88.261 1.815.402 2.783.402c5.247 0 9.5-4.128 9.5-9.22a8.97 8.97 0 0 0-1.27-4.609"></path>
                        </svg>
                      )}
                      <Translations text="EASYBAUFI.UPDATE" />
                    </Button>
                  </Stack>
                </ErrorBoundary>
              </>
            ) : (
              <Stack
                direction="column"
                sx={{ height: '80vh' }}
                justifyContent={'center'}
                alignItems="center">
                <CircularProgress />
              </Stack>
            )}
            <Box
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                position: 'sticky',
                top: '0',
                zIndex: 1,
                background: '#fff',
                marginTop: '1rem'
              }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
                <Tab
                  label={<Translations text="APPLICANT" />}
                  icon={<Icon icon="carbon:user" />}
                  iconPosition="start"
                  {...a11yProps(0)}
                />
                <Tab
                  label={<Translations text="REAL_ESTATE_TAB" />}
                  icon={<Icon icon="carbon:home" />}
                  iconPosition="start"
                  {...a11yProps(1)}
                />
                <Tab
                  label={<Translations text="PLAN" />}
                  icon={<Icon icon="mdi:home-clock-outline" />}
                  iconPosition="start"
                  {...a11yProps(2)}
                />
              </Tabs>
            </Box>
          </Box>
          {/* {((ep2Offers && Array.isArray(ep2Offers) && ep2Offers.length > 0) ||
            (ep2SavedOffers && Array.isArray(ep2SavedOffers) && ep2SavedOffers.length > 0)) && (
            <Box mt={4}>
              <Stack direction={'row'} justifyContent={'flex-end'} alignItems={'center'}>
                <Box ml={'auto'}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    {pools.map((pool) => {
                      return (
                        <FormControlLabel
                          key={pool?._id}
                          control={
                            <Checkbox
                              defaultChecked
                              onChange={(e) => filterOffers(e, pool?._id, pool?.caseId)}
                              value={pool?._id}
                            />
                          }
                          label={
                            <>
                              <Typography as="p" variant="label2">
                                {pool?.settings?.label}
                                <sub style={{ fontSize: '11px' }}>({pool?.caseId})</sub>
                              </Typography>
                            </>
                          }
                        />
                      );
                    })}
                  </Stack>
                </Box>
              </Stack>
              <Stack
                direction="row"
                gap={2}
                mb={4}
                alignItems="center"
                color="#fff"
                p={2}
                borderRadius={0.5}
                sx={{ backgroundColor: 'primary.main', cursor: 'pointer' }}>
                <Box
                  sx={{ display: 'flex', flexDirection: 'row', cursor: 'pointer', flex: '1' }}
                  onClick={() =>
                    setAccordian((prevState) => ({
                      ...prevState,
                      offers: !prevState.offers
                    }))
                  }>
                  <Box>
                    <Icon
                      icon="tabler:chevron-down"
                      width={22}
                      style={!accordian.offers ? { rotate: '360deg' } : { rotate: '180deg' }}
                    />
                  </Box>
                  <Box>Angebote</Box>
                </Box>
              </Stack>
              <Box sx={accordian.offers ? { display: 'block' } : { display: 'none' }}>
                {ep2SavedOffers ? (
                  <SavedOffers
                    offers={ep2SavedFilteredOffers}
                    setEp2SavedFilteredOffers={setEp2SavedFilteredOffers}
                    setEp2SavedOffers={setEp2SavedOffers}
                    applicationId={id}
                  />
                ) : (
                  <Offers
                    offers={ep2FilteredOffers}
                    setEp2FilteredOffers={setEp2FilteredOffers}
                    setEp2Offers={setEp2Offers}
                    applicationId={id}
                    isOfferSaved={isOfferSaved}
                  />
                )}
              </Box>
            </Box>
          )} */}
        </Grid>
        <Grid
          item
          xs={12}
          lg={3}
          xl={3}
          justifySelf={'end'}
          margin="0 auto"
          sx={{ display: { xs: 'none', sm: 'none', md: 'none', lg: 'block' } }}>
          <Typography as="h4" variant="h6">
            <Translations text="MORE_INFO" />
          </Typography>
          <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} />
          {/* {hasValue(diffrenceData) && diffrenceData && caseId && (
            <Box
              as={Card}
              boxShadow={4}
              padding={4}
              sx={{
                marginBottom: '2rem',
                position: { sm: 'relative', md: 'sticky' },
                top: 0,
                minHeight: '500px',
                maxHeight: '80vh',
                boxShadow: 'rgba(47, 43, 61, 0.1) 0px 4px 18px 0px',

                marginTop: '2rem',
                zIndex: 1,
                maxWidth: '300px'
              }}>
              <Typography as="h4" variant="h4" textAlign="center" mb={5}>
                Europace data{' '}
                <Tooltip position={'top'} title="Europace data diffrence">
                  <Icon icon="akar-icons:question" width="1rem" />
                </Tooltip>
              </Typography>

              <Review data={diffrenceData} />
            </Box>
          )} */}
          {/* {true && (
            <Box
              as={Card}
              boxShadow={4}
              padding={4}
              sx={{
                marginBottom: '2rem',
                position: { sm: 'relative', md: 'sticky' },
                // top: !hasValue(diffrenceData) && !diffrenceData ? 0 : 500,
                top: 0,
                minHeight: '500px',
                boxShadow: 'rgba(47, 43, 61, 0.1) 0px 4px 18px 0px',

                marginTop: '2rem',
                zIndex: 1,
                maxWidth: '300px'
              }}>
              <Box textAlign="center">
                <Icon
                  icon="ri:customer-service-2-line"
                  width={80}
                  style={{ marginBottom: '1rem' }}
                />
              </Box>
              <Typography as="h4" variant="h4" fontWeight={600} textAlign={'center'} mb={'1.5rem'}>
                <Translations text={'Note'} />
              </Typography>
              <Box>
                <ul style={{ listStyle: 'circle' }}>
                  <li style={{ listStyle: 'circle', marginBottom: '1rem' }}>
                    <Typography as="p">
                      <Translations text="side_li_one" />
                    </Typography>
                  </li>
                  <li style={{ listStyle: 'circle' }}>
                    <Typography as="p">
                      <Translations text="side_li_two" />
                    </Typography>
                  </li>
                </ul>
              </Box>
            </Box>
          )} */}
        </Grid>
      </Grid>
      {/* <Box
        sx={{
          position: { xs: 'fixed', sm: 'fixed', md: 'none' },
          top: '150px',
          right: 0,
          width: '38px'
        }}>
        <Button
          variant="contained"
          sx={{
            padding: '5px 0',
            minWidth: '40px',
            writingMode: 'sideways-rl',
            textOrientation: 'upright'
          }}>
          <Translations text="MORE_INFO" />
        </Button>
      </Box> */}

      <MuiModal
        open={offerModal}
        close={handleOfferModalClose}
        title={'Angebote'}
        styleProps={{ minHeight: '95vh', width: { xs: '100%', sm: '90%' } }}>
        <ApplicationOffers
          id={id}
          ep2SavedOffers={ep2SavedOffers}
          ep2SavedFilteredOffers={ep2SavedFilteredOffers}
          setEp2SavedFilteredOffers={setEp2SavedFilteredOffers}
          setEp2SavedOffers={setEp2SavedOffers}
        />
      </MuiModal>

      <MuiDrawer open={exportDrawer} onClose={() => setExportDrawer(false)}>
        <ExportToEuropace
          application={{
            id: id,
            email: applicantData?.households?.[0]?.applicants?.firstApplicant?.contactInfo?.email,
            firstName:
              applicantData?.households?.[0]?.applicants?.firstApplicant?.personData?.person
                ?.firstName,
            secondName:
              applicantData?.households?.[0]?.applicants?.firstApplicant?.personData?.person
                ?.lastName
          }}
          close={() => setExportDrawer(false)}
        />
      </MuiDrawer>

      <MuiDrawer open={reassignAgent} onClose={() => setReassignAgent(false)}>
        <SideBarHeader title="Bearbeiter neu zuordnen" close={() => setReassignAgent(false)} />
        {/* <ReAssignAgent
          application={activeRow}
          close={() => setReassignAgent(false)}
          reload={setReload}
          partners={partners}
        /> */}
      </MuiDrawer>

      {/* Stage change  */}
      <MuiDrawer open={stageChange} onClose={() => setStageChange(false)}>
        <SideBarHeader title="Stage change" close={() => setStageChange(false)} />
        <StageChange application={{ id: id }} close={() => setStageChange(false)} />
      </MuiDrawer>

      <DialogAlert
        title="Sind Sie sicher, dass Sie dies löschen wollen?"
        subtitle={
          'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
        }
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={'WEITER'}
        action={() => deleteApp(id)}
      />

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

LoanApplication.acl = { action: 'manage', subject: AclSubjectEnum.LOAN_APPLICATIONS };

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
