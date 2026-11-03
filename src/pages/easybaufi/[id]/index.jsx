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
  Checkbox,
  Paper,
  Chip,
  ToggleButtonGroup,
  ToggleButton
} from '@mui/material';
import { Icon } from '@iconify/react';
import Applicant1 from '@/views/components/forms/Applicant1';
import Applicant2 from '@/views/components/forms/Applicant2';
import { CsSelectSM } from '@/@core/components/styledComponents';
import NoRecord from '@/images/NoRecord.jpg';
import { aktenKnopfSx, aktenToggleSx } from '@/views/components/templates/aktenLeisteStil';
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
  getCaseDocumentEP2Api,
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
import LoanAppTextInfo from '@/views/pages/dashboard/partner/applicant/LoanAppTextInfo';
import ApplicationRoles from '@/views/pages/dashboard/partner/applicant/ApplicationRoles';
import Image from 'next/image';
import Ep2EventLogs from '@/views/components/templates/Ep2EventLogs';
import CaseDocuments from '@/views/pages/easybaufi/documents';
import ImportDocument from '@/views/pages/easybaufi/ImportDocument';
import ImportDocumentWithTab from '@/views/pages/easybaufi/ImportWithTab';
import Completeness from '@/views/components/Completeness';
import { FieldHighlightProvider } from '@/pro/native/fieldHighlightProvider';
import ProAkteNativ from '@/pro/native/ProAkteNativ';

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
  const [eventLogModal, setEventLogModal] = useState(false);
  const handleOfferModalOpen = () => setOfferModal(true);
  const handleOfferModalClose = () => setOfferModal(false);
  const handleEventLogModalOpen = () => setEventLogModal(true);
  const handleEventLogModalClose = () => setEventLogModal(false);
  const [reload, setReload] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [docLoading, setDocLoading] = useState(true);
  const {
    applicantData,
    setApplicantData,
    formDirty,
    setFormDirty,
    importData,
    setImportData,
    submitForms,
    setSubmitForms,
    setCaseDocTabReload,
    caseDocTabReload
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
  const [notes, setNotes] = useState(null);
  const [appError, setAppError] = useState({});
  const [openDocumentFetch, setOpenDocumentFetch] = useState(false);

  // Verion toggler
  const [ansicht, setAnsicht] = useState('klassisch');
  const [ansichtZiel, setAnsichtZiel] = useState(null);
  const verlaufRef = React.useRef({ stapel: [], pos: -1 });
  const autosavePauseRef = React.useRef(false);
  const [verlaufStand, setVerlaufStand] = useState({ pos: -1, laenge: 0 });
  const [epoche, setEpoche] = useState(0);

  useEffect(() => {
    if (!formDirty || saving || autosavePauseRef.current) return undefined;
    const t = setTimeout(() => handleSave(), 1500);
    return () => clearTimeout(t);
  }, [formDirty, saving]);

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
  }, [reload]);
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
    try {
      setLoading(true);
      setApplicantData({});
      showLoanApplicationApi(id)
        .then((res) => {
          if (res && res.success) {
            // localStorage.setItem('applicationData', JSON.stringify(res.data.application));
            setLoanCustomerId(res?.data?.customerId);
            setApplicantData(res.data.application);
            setLoanBasicInfo(res.data.basicInfo);
            setisOfferSaved(res?.data?.isOfferSaved ?? false);
            setChildren(res.data.application);
          } else {
            if (res && !res.success && res?.data?.error?.code) {
              if (res?.data?.error?.code === 'INVALID_ID') {
                setAppError({ message: 'INVALID_ID' });
              }
              if (res?.data?.error?.code === 'NOT_FOUND') {
                setAppError({ message: 'NOT_FOUND' });
              }
              if (res?.data?.error?.code === 'PERMISSION_DENIED') {
                setAppError({ message: 'PERMISSION_DENIED' });
              }
            }
            if (res?.error?.code === 'NOT_FOUND') {
              setAppError(true);
            }

            toast.error('Somthing went wrong', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          toast.error(err, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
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
      var changesData = applicantData;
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
                    route.push('/easybaufi');
                  } else {
                    toast.error('Failed to export');
                  }
                  setIsExport(false);
                })
                .catch((err) => toast.error('Failed to export'));
            }
            // localStorage.setItem('applicationData', JSON.stringify(res.data.application));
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
        route.push('/easybaufi');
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
        route.push('/easybaufi');
      } else {
        toast.error('Failed to archive loan application');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const getDocuments = async (id) => {
    setDocLoading(true);
    try {
      const res = await getCaseDocumentEP2Api(id);

      if (res?.success) {
        setDocuments(res?.data?.data?.documents || []);
      } else {
        setError(true);
      }
    } catch (error) {
      console.log('ERROR', error);
    } finally {
      setDocLoading(false);
    }
  };

  useEffect(() => {
    getDocuments(id);
  }, [caseDocTabReload]);

  if (loading) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center">
        <CircularProgress />
      </Stack>
    );
  }

  if (!loading && appError?.message) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
        <Box>
          <Image src={NoRecord} alt="no-record" width="200" height="200" />
        </Box>
        <Box>
          <Typography variant="h6">
            <Translations text="APPLICANT_FORM.INVALID_ID_PAGE" />
          </Typography>
          {appError?.message === 'PERMISSION_DENIED' && (
            <Typography variant="h6">
              <Translations text="APPLICANT_FORM.PERMISSION_ERROR" />
            </Typography>
          )}
        </Box>
      </Stack>
    );
  }

  // ── Aktenleiste: Undo/Redo + Speicherstatus + Klassisch/Pro-Umschalter ────
  const aktenLeiste = (
    <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 3 }}>
      <Tooltip title="Rückgängig (letzter Speicherstand)">
        <span>
          <IconButton
            size="small"
            disabled={verlaufStand.pos <= 0}
            onClick={() => springeImVerlauf(-1)}>
            <Icon icon="tabler:arrow-back-up" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Wiederholen">
        <span>
          <IconButton
            size="small"
            disabled={verlaufStand.pos >= verlaufStand.laenge - 1}
            onClick={() => springeImVerlauf(1)}>
            <Icon icon="tabler:arrow-forward-up" />
          </IconButton>
        </span>
      </Tooltip>
      <Chip
        size="small"
        variant="outlined"
        color={saving ? 'info' : formDirty ? 'warning' : 'success'}
        label={saving ? 'Speichert…' : formDirty ? 'Änderungen…' : 'Gespeichert'}
      />
      {/* Aktionsgruppe rechts (Martin 01.10.2026: „diese ansicht einheitlicher
          designen"): alle Knöpfe gleiche Form (aktenLeisteStil), gap 8 px,
          rechtsbündig, auf schmalen Breiten umbrechend. */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        flexWrap="wrap"
        gap="8px"
        ml="auto">
        {/* <Ep2SprungMenue
          fallId={id}
          onExportieren={() => setExportDrawer(true)}
          exportListePfad={`/easybaufi/${id}/export/list`}
        />
        
        <Absprung
          href={`/easydocs/${id}`}
          icon="tabler:files"
          titel="Absprung zur verknüpften Unterlagenliste in EasyDocs">
          EasyDocs
        </Absprung>
        <Absprung
          href={`/pro/antragsturbo?caseId=${id}`}
          icon="tabler:swords"
          titel="Absprung in die Antragsarena: Antragsreife, Varianten und Arena-Check zu diesem Fall">
          Antragsarena
        </Absprung>
        
        <Tooltip arrow placement="top" title="Zu den Angeboten am Seitenende springen">
          <Button
            variant="outlined"
            onClick={handleOfferModalOpen}
            startIcon={<Icon icon="tabler:report-money" width={18} />}
            sx={aktenKnopfSx}>
            Angebote
          </Button>
        </Tooltip> */}

        <ToggleButtonGroup
          value={ansicht}
          exclusive
          onChange={(_e, neu) => {
            if (neu !== 'klassisch' && neu !== 'pro') return;
            if (formDirty || saving) {
              setAnsichtZiel(neu);
              if (!saving) handleSave();
            } else {
              setAnsicht(neu);
            }
          }}
          size="small"
          color="primary"
          aria-label="Fall-Ansicht">
          <ToggleButton value="klassisch" sx={aktenToggleSx}>
            Klassisch
          </ToggleButton>
          <ToggleButton value="pro" sx={aktenToggleSx}>
            Pro
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    </Stack>
  );
  const fallAblage = (
    <>
      {/* <FallDropZone
         modul="baufi"
         fallId={id}
         fallNummer={loanBasicInfo?.applicationNumber || loanBasicInfo?.caseId || id}
       /> */}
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

  if (ansicht === 'pro' && Object.keys(applicantData ?? {}).length > 0) {
    return (
      <>
        {aktenLeiste}
        {fallAblage}

        {/* Drawer/Dialoge der Menü-Aktionen — im Pro-Return eigens gerendert,
            weil der Klassik-Zweig (wo sie sonst leben) hier nie mountet. */}

        <FieldHighlightProvider>
          <Grid container spacing={4} key={`pro-${epoche}`}>
            <Grid item xs={12} lg={9} xl={9}>
              <ProAkteNativ
                collectData={collectData}
                submitForms={submitForms}
                setSubmitForms={setSubmitForms}
                saving={saving}
                fallId={id}
                ep2Nr={loanBasicInfo?.caseId}
                ep2Angebote={ep2SavedOffers ?? ep2Offers}
                // startBereich={startBereich}
                // startAktion={startAktion}
              />
            </Grid>

            <Grid item xs={12} lg={3} xl={3} sx={{ display: { xs: 'none', lg: 'block' } }}>
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                  maxHeight: '100vh',
                  overflowY: 'auto'
                }}>
                {/* Vollständigkeitsanalyse + EP2-Rückmeldung + KI-Kreditvotum */}
                {/* Bibi-Fallchat: gefuehrte Vervollstaendigung, Felder blau markiert (Martin 06.09.2026) */}
                {/* <FallChat
                  fallId={id}
                  fallnummer={String(loanBasicInfo?.caseId ?? '')}
                  gemerkteAngebote={ep2SavedOffers ?? []}
                />
                <SeitenPanel
                  fallId={id}
                  ep2Angebote={ep2SavedOffers ?? ep2Offers}
                  gemerkteAngebote={ep2SavedOffers}
                /> */}
                <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} setReload={setReload} />
                <LoanAppTextInfo loanAppId={id} data={loanBasicInfo?.note} setNotes={setNotes} />
              </Box>
            </Grid>
          </Grid>
        </FieldHighlightProvider>
      </>
    );
  }

  return (
    <>
      {aktenLeiste}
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
                  <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    aria-label="basic tabs example"
                    sx={{ minHeight: '41px', borderBottom: 'unset !important' }}>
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
                    {documents && Array.isArray(documents) && documents.length > 0 && (
                      <Tab
                        label={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.TITLE" />}
                        icon={
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1em"
                            height="1em"
                            viewBox="0 0 32 32">
                            <path d="M0 0h32v32H0z" fill="none" />
                            <path
                              fill="currentColor"
                              d="m25.7 9.3l-7-7c-.2-.2-.4-.3-.7-.3H8c-1.1 0-2 .9-2 2v24c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V10c0-.3-.1-.5-.3-.7M18 4.4l5.6 5.6H18zM24 28H8V4h8v6c0 1.1.9 2 2 2h6z"
                            />
                            <path fill="currentColor" d="M10 22h12v2H10zm0-6h12v2H10z" />
                          </svg>
                        }
                        iconPosition="start"
                        {...a11yProps(3)}
                        sx={{
                          padding: {
                            xs: '0.375rem .325rem',
                            sm: '0.375rem .625rem',
                            md: "'0.375rem 1.25rem'"
                          }
                        }}
                      />
                    )}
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
                    <Icon icon="carbon:document-export" style={{ marginRight: '8px' }} /> Export to
                    europace
                  </MenuItem>
                  <Link href={`/easybaufi/${id}/export/list`} style={{ display: 'block' }}>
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
                      Export List
                    </MenuItem>
                  </Link>
                  <MenuItem
                    onClick={(e) => {
                      setStageChange(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="icon-park-outline:switch" style={{ marginRight: '8px' }} />
                    Stage change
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
                      Neue Selbstauskunft
                    </MenuItem>
                  </Link>
                  <Link
                    href={`/easydocs/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'block' }}>
                    <MenuItem
                      onClick={(e) => {
                        handleActionClose(id, e);
                      }}>
                      <Icon icon="fluent-mdl2:clipboard-list" style={{ marginRight: '8px' }} />{' '}
                      Unterlagenliste
                    </MenuItem>
                  </Link>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      archiveApp(id);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="tabler:archive" style={{ marginRight: '8px' }} /> Archive
                  </MenuItem>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      handleOpenDeleteConfirmation(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="tabler:trash" style={{ marginRight: '8px' }} /> Delete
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
                            {/* <Typography as="h4" fontSize={'15px'}>
                              <span style={{ fontWeight: 600 }}>
                                <Translations text="HOUSEHOLD.ASSETS_INCOME_EXPENCE_LIABILITIES" />:
                              </span>
                            </Typography> */}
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
                <CustomTabPanel value={tabValue} index={3}>
                  <CaseDocuments />
                </CustomTabPanel>
                <ErrorBoundary>
                  {tabValue < 3 && (
                    <FixedFooter
                      cancel={cancel}
                      save={handleSave}
                      saving={saving}
                      caseId={caseid}
                      integration={integrationid}
                    />
                  )}

                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                    my={'1.8rem'}>
                    <Button variant="contained" onClick={handleEventLogModalOpen}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={18}
                        height={18}
                        viewBox="0 0 24 24"
                        style={{ marginRight: '10px' }}>
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="M21 19v1H3v-1l2-2v-6c0-3.1 2.03-5.83 5-6.71V4a2 2 0 0 1 2-2a2 2 0 0 1 2 2v.29c2.97.88 5 3.61 5 6.71v6zm-7 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2"
                        />
                      </svg>
                      Ereignisse
                    </Button>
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
                      Aktualisieren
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
        </Grid>
        <Grid
          item
          xs={12}
          lg={3}
          xl={3}
          justifySelf={'end'}
          margin="0 auto"
          sx={{ display: { xs: 'none', sm: 'none', md: 'none', lg: 'block' } }}>
          <Box sx={{ position: 'sticky', top: 0, zIndex: 1 }}>
            <Stack
              direction={'row'}
              gap={2}
              alignItems={'center'}
              // mb={1}
              sx={{ py: 1, mb: 1, background: '#fff' }}>
              <Typography as="h4" variant="h6" pl={2}>
                <Translations text="MORE_INFO" />
              </Typography>
              <Box ml="auto">
                <IconButton sx={{ opacity: 0 }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={25}
                    height={25}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M14 18a2 2 0 1 1-4 0a2 2 0 0 1 4 0m0-6a2 2 0 1 1-4 0a2 2 0 0 1 4 0m-2-4a2 2 0 1 0 0-4a2 2 0 0 0 0 4"></path>
                  </svg>
                </IconButton>
              </Box>
            </Stack>
            <Paper>
              <Completeness gemerkteAngebote={ep2SavedOffers} />
            </Paper>
            <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} setReload={setReload} />

            <LoanAppTextInfo loanAppId={id} data={loanBasicInfo?.note} setNotes={setNotes} />

            <Box>
              <Button
                fullWidth
                variant="contained"
                sx={{ padding: '0.6rem' }}
                onClick={() => setOpenDocumentFetch(true)}>
                <Translations text="EASYBAUFI.IMPORT_DOCUMENT" />
              </Button>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <MuiDrawer open={openDocumentFetch}>
        {/* <ImportDocument
          close={() => setOpenDocumentFetch(false)}
          applicationId={id}
          reload={setReload}
        /> */}
        <ImportDocumentWithTab close={() => setOpenDocumentFetch(false)} applicationId={id} />
      </MuiDrawer>

      <MuiModal
        open={offerModal}
        close={handleOfferModalClose}
        title={'Angebote'}
        styleProps={{ minHeight: '95vh', width: { xs: '100%', sm: '90%' } }}>
        <ErrorBoundary>
          <ApplicationOffers
            id={id}
            ep2SavedOffers={ep2SavedOffers}
            ep2SavedFilteredOffers={ep2SavedFilteredOffers}
            setEp2SavedFilteredOffers={setEp2SavedFilteredOffers}
            setEp2SavedOffers={setEp2SavedOffers}
          />
        </ErrorBoundary>
      </MuiModal>

      <MuiModal
        open={eventLogModal}
        close={handleEventLogModalClose}
        title={'Ereignisse'}
        styleProps={{ minHeight: '95vh', width: { xs: '100%', sm: '90%' } }}>
        <ErrorBoundary>
          <Ep2EventLogs id={id} />
        </ErrorBoundary>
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
