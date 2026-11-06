import React, { useEffect, useMemo, useState } from 'react';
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
import NoRecord from '@/images/NoRecord.jpg';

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
import ZusatzangabenKlassik from '@/views/pages/dashboard/partner/applicant/ZusatzangabenKlassik';
import { hasValue, mergeAndShowDifferences, mergeArraysWithDiffrences } from '@/utils/hepler';
import { ChildRegEnum } from '@/utils/LoanAppEnums';
import ErrorBoundary from '@/services/ErrorBoundary';
import Link from 'next/link';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';
// import ExportToProhyp from '@/views/components/forms/ExportToProhyp';
import SideBarHeader from '@/views/components/SideBarHeader';
import ReAssignAgent from '@/views/components/forms/ReAssignAgent';
import DialogAlert from '@/views/components/DialogAlert';
import StageChange from '@/views/components/forms/StageChange';
import configs from '@/configs/config';
import Offers from '@/views/components/offer/Offers';
import { offerData } from '@/data/offer';
import ImmobileAdditionalInfo from '@/views/components/forms/ImmobileAdditionalInfo';
import SavedOffers from '@/views/components/offer/SavedOffers';
import { AclSubjectEnum } from '@/configs/acl';
import LoanAppMoreInfo from '@/views/pages/dashboard/partner/applicant/LoanAppMoreInfo';
import VollstaendigkeitKachel from '@/views/components/VollstaendigkeitKachel';
import { profileIdsAusFall, stosseVermoegensLaufAn } from '@/moduleNativ/kunden/vermoegenAnstoss';
import MuiModal from '@/views/components/molecules/MuiModal';
import ApplicationOffers from '@/views/components/templates/ApplicationOffers';
// Kontext für den Pro-Angebotszweig: Haushaltszahlen speisen den
// Lebensphasen-Block des Angebotsdetails, der AT1-Kontakt den Angebotsversand.
import { liesPfad } from '../../../pro/native/feldWerkzeuge';
import { at1Kontakt } from '../../../pro/native/module/dokumente-abschluss/signaturLink';
import {
  atName,
  haushalteBilanzDaten
} from '../../../pro/native/module/dokumente-abschluss/selbstauskunftDaten';
import LoanAppTextInfo from '@/views/pages/dashboard/partner/applicant/LoanAppTextInfo';
import ApplicationRoles from '@/views/pages/dashboard/partner/applicant/ApplicationRoles';
import Image from 'next/image';
import Ep2EventLogs from '@/views/components/templates/Ep2EventLogs';
import Ep2SprungMenue from '@/views/components/templates/Ep2SprungMenue';
import FallDropZone from '@/views/components/easydocs/FallDropZone';
import { aktenKnopfSx, aktenToggleSx } from '@/views/components/templates/aktenLeisteStil';
// Angebote als EIN Abschnitt am Seitenende — in jedem Reiter, Klassisch und Pro
// (Martin 01.10.2026: „in allen reitern unten immer rechenbar und anzeigbar").
import AngeboteAbschnitt from '../../../pro/native/module/angebote/AngeboteAbschnitt';
import {
  ANGEBOTE_START_OFFEN,
  erstelleAbrufWarteschlange,
  speicherLage
} from '../../../pro/native/module/angebote/angeboteAbschnittLogik';
/**
 * Absprung — Knopf in der Aktenleiste, der aus der Fallakte in ein
 * verknüpftes Modul führt (EasyDocs, Antragsarena). Gespiegelter Pfeil zum
 * EasyDocs-Pendant: dort zurück (links), hier hin (rechts).
 */
// Einheitliche Aktenleisten-Form (Martin 01.10.2026: „diese ansicht
// einheitlicher designen"): MUI outlined in Primärblau, Tabler-Icon links,
// 34 px hoch, 14 px — gleiche Form wie EP2-Menü und Angebote-Sprung.
function Absprung({ href, titel, icon, children }) {
  return (
    <Tooltip arrow placement="top" title={titel}>
      <Button
        component={Link}
        href={href}
        variant="outlined"
        startIcon={<Icon icon={icon} width={18} />}
        sx={aktenKnopfSx}>
        {children}
      </Button>
    </Tooltip>
  );
}

// ── Klassisch/Pro-Umschalter (nur in der Fallakte, nicht in der Übersicht) ──
import { Chip, ToggleButton, ToggleButtonGroup } from '@mui/material';
import ProAkteNativ from '../../../pro/native/ProAkteNativ';
import AbschlussMenue from '../../../pro/native/module/dokumente-abschluss/AbschlussMenue';
import SignaturModal from '../../../pro/native/module/dokumente-abschluss/SignaturModal';
import SeitenPanel from '../../../pro/native/SeitenPanel';
import FallChat from '../../../pro/native/module/fallchat/FallChat';
import { MarkierungProvider } from '../../../pro/native/markierung';
// EINE vollständige Selbstauskunft für Klassik- und Pro-Einstiege (01.10.2026).
import { druckeSelbstauskunft } from '../../../pro/native/module/dokumente-abschluss/selbstauskunftDrucken';

function LoanApplication({ id }) {
  // ── Klassisch/Pro-Ansicht dieses Falls ────────────────────────────────────
  // 'pro' bettet easyhypo über den Auto-Einstieg /easybaufi/easyfin/<nummer>
  // ein: existiert dort noch kein Fall, übernimmt easyhypo den Vorgang
  // AUTOMATISCH (fall-auto + idempotenter import-commit) — kein manueller
  // Import nötig. Die Vorgangsnummer kommt aus loanBasicInfo.caseId.
  const [ansicht, setAnsicht] = useState('klassisch');
  // Ziel eines Ansichtswechsels bei ungespeicherten Änderungen: erst speichern,
  // DANN wechseln (Martin 18.08.: „der letzte Änderungseintrag gilt" — der
  // Toggle unmountete die Formulare vor dem 1,5-s-Autosave und verlor damit
  // frische Eingaben; gleiches Muster wie wechselBereich in ProAkteNativ).
  const [ansichtZiel, setAnsichtZiel] = useState(null);

  // ── Verlauf (Undo/Redo) — Phase 0 der Nativ-Migration ─────────────────────
  // Jeder erfolgreiche Speicherstand wird als Schnappschuss gemerkt;
  // Rückgängig/Wiederholen stellt einen Stand wieder her (die Formulare
  // werden über `epoche` neu aufgebaut) und speichert ihn direkt.
  const verlaufRef = React.useRef({ stapel: [], pos: -1 });
  const autosavePauseRef = React.useRef(false);
  const [verlaufStand, setVerlaufStand] = useState({ pos: -1, laenge: 0 });
  const [epoche, setEpoche] = useState(0);

  const merkeSchnappschuss = (app) => {
    if (!app) return;
    const v = verlaufRef.current;
    const json = JSON.stringify(app);
    if (v.stapel[v.pos] === json) return;
    v.stapel = v.stapel.slice(0, v.pos + 1);
    v.stapel.push(json);
    if (v.stapel.length > 50) v.stapel.shift();
    v.pos = v.stapel.length - 1;
    setVerlaufStand({ pos: v.pos, laenge: v.stapel.length });
  };

  const [accordian, setAccordian] = useState({
    household: true,
    banking: true,
    offers: true,
    additional: true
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

  // ── Direktsprung aus dem Dashboard: ?ansicht=pro&bereich=auszahlung ────────
  // Der Aftersales-Hinweis auf dem Dashboard (Auftrag Martin 17.08.26) führt
  // nicht nur „in den Fall", sondern in den BEREICH. Dafür muss die Seite die
  // Pro-Ansicht selbst einschalten — sie startet sonst in Klassisch, wo es den
  // Aftersales-Reiter gar nicht gibt.
  //
  // Warum ein Effekt und kein Anfangswert von useState: `router.query` ist beim
  // ersten Rendern noch leer und füllt sich erst mit `router.isReady`. Und warum
  // nur EINMAL (Wächter `ansichtAusAdresse`): sonst würde die Adresse den
  // Umschalter Klassisch/Pro dauerhaft überstimmen.
  const ansichtAusAdresse = React.useRef(false);
  useEffect(() => {
    if (ansichtAusAdresse.current || !route.isReady) return;
    ansichtAusAdresse.current = true;
    if (route.query?.ansicht === 'pro') setAnsicht('pro');
  }, [route.isReady, route.query?.ansicht]);

  /** Bereich, in dem die Pro-Akte aufspringen soll (leer = Standardreiter). */
  const startBereich = route.isReady ? String(route.query?.bereich ?? '') : '';
  // Dialog, der im Zielbereich direkt aufgehen soll (?aktion=objektunterlagen).
  // Gegenstueck: die Beschaffungswege der Dokumentbeschaffung im Antragsturbo
  // (moduleNativ/antragsturbo/beschaffungsWege.js) springen so ohne Zwischenklick
  // in die Notarbestellung.
  const startAktion = route.isReady ? String(route.query?.aktion ?? '') : '';
  // Angebote-Abschnitt am Seitenende (Martin 01.10.2026: „in allen reitern
  // unten immer rechenbar und anzeigbar"): EIN Abschnitt außerhalb der Reiter,
  // mit festem Schlüssel in Klassisch UND Pro gerendert — Reiter- und
  // Ansichtswechsel bauen ihn nicht neu auf. Einklappbar, Startzustand zu;
  // einmal geöffnet bleibt der Inhalt montiert (Pools, Abruf, Filter).
  // Vorher (19.08.2026) immer offen und nur in Klassisch unter jedem Reiter.
  const [offerModal, setOfferModal] = useState(ANGEBOTE_START_OFFEN);
  const [eventLogModal, setEventLogModal] = useState(false);
  // Sprung-Knopf „Angebote" in der Aktenleiste: aufklappen + hinscrollen.
  const handleOfferModalOpen = () => {
    setOfferModal(true);
    setTimeout(() => {
      document
        .getElementById('angebote-inline')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  };
  const handleEventLogModalOpen = () => setEventLogModal(true);
  const handleEventLogModalClose = () => setEventLogModal(false);
  const [reload, setReload] = useState(false);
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
  const [h2Loeschen, setH2Loeschen] = useState(false);
  const [accordianH2, setAccordianH2] = useState({
    household: true,
    additional: false,
    banking: false
  });
  const [tabValue, setTabValue] = React.useState(0);
  const [diffrenceData, setDiffrenceData] = useState(null);
  const [caseId, setCaseId] = useState(null);
  const [isExport, setIsExport] = useState(false);
  const [anchorElAtion, setAnchorElAction] = React.useState(null);
  const actionOpen = Boolean(anchorElAtion);
  const [exportDrawer, setExportDrawer] = useState(false);
  const [prohypDrawer, setProhypDrawer] = useState(false);
  const [agentSwitch, setAgentSwitch] = useState(false);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const [reassignAgent, setReassignAgent] = useState(false);
  const [stageChange, setStageChange] = useState(false);
  // Online-Selbstauskunft zur Signatur (Fall-Menü Klassik + Pro-Kebab, 01.10.2026)
  const [saSignatur, setSaSignatur] = useState(false);
  const [LoanCustmerId, setLoanCustomerId] = useState(null);
  const [loanBasicInfo, setLoanBasicInfo] = useState({});
  const [notes, setNotes] = useState(null);
  const [appError, setAppError] = useState({});

  // Angebotszweig (Pro): dieselbe Ableitung wie im Abschlusspanel, damit das
  // Angebots-Detailmodal die Belastungsquoten auf den echten Haushaltszahlen
  // rechnet statt auf seinen Standardannahmen — und der Angebotsversand den
  // ersten Antragsteller adressiert (AT1 = höheres Einkommen).
  const proAngebotsKontext = useMemo(() => {
    const bilanz = haushalteBilanzDaten(applicantData)?.[0]?.bilanz;
    const at1 = 'households.0.applicants.firstApplicant';

    return {
      haushalt: {
        nettoeinkommen: Math.round((bilanz?.einnahmen ?? 0) - (bilanz?.mietSum ?? 0)) || 0,
        miete: Math.round(bilanz?.mietSum ?? 0),
        sonstigeRaten: Math.round(bilanz?.schuldendienst ?? 0),
        lhk: Number(liesPfad(applicantData, 'proAnalyse.lebenshaltung')) || 0
      },
      kunde: {
        name: atName(applicantData, at1),
        email: at1Kontakt(applicantData).email
      }
    };
  }, [applicantData]);

  // Rückgängig/Wiederholen: gemerkten Speicherstand wiederherstellen und
  // direkt persistieren (ohne dabei einen neuen Schnappschuss anzulegen).
  const springeImVerlauf = (delta) => {
    const v = verlaufRef.current;
    const ziel = v.pos + delta;
    if (ziel < 0 || ziel >= v.stapel.length) return;
    v.pos = ziel;
    setVerlaufStand({ pos: v.pos, laenge: v.stapel.length });
    const wiederhergestellt = JSON.parse(v.stapel[ziel]);
    setApplicantData(wiederhergestellt);
    setFormDirty(false);
    setEpoche((e) => e + 1);
    setSaving(true);
    saveLoanApplicationApi(id, wiederhergestellt)
      .then((res) => {
        if (!res?.success) {
          toast.error('Stand konnte nicht gespeichert werden');

          return;
        }
        // Vermögensstand der Fallkunden nachziehen (entprellt, fire-and-forget).
        stosseVermoegensLaufAn(profileIdsAusFall(wiederhergestellt, LoanCustmerId), {
          anlass: 'fall'
        });
      })
      .catch(() => toast.error('Stand konnte nicht gespeichert werden'))
      .finally(() => setSaving(false));
  };

  // ── Autosave (Klassisch UND Pro nativ): meldet ein Formular „dirty",
  // wird nach kurzer Tipp-Pause automatisch über die bestehende
  // Speicherpipeline gesichert. Nach einem Speicherfehler pausiert das
  // Autosave bis zur nächsten inhaltlichen Änderung (kein Toast-Dauerfeuer). 1208870374072094 447658
  useEffect(() => {
    if (!formDirty || saving || autosavePauseRef.current) return undefined;
    const t = setTimeout(() => handleSave(), 1500);
    return () => clearTimeout(t);
  }, [formDirty, saving]);

  // Neue inhaltliche Änderung hebt eine Autosave-Pause (nach Fehler) auf.
  useEffect(() => {
    if (!submitForms && !saving) autosavePauseRef.current = false;
  }, [applicantData]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Angebotsabruf auf dem gespeicherten Stand ────────────────────────────
  // „Aktualisieren" im Angebote-Abschnitt rechnet serverseitig auf der
  // gespeicherten Akte. Ungesicherte Eingaben des aktiven Reiters laufen
  // deshalb vorher durch DIESELBE Pipeline wie Reiterwechsel und Autosave
  // (handleSave → submitForms → collectData → saveLoanApplicationApi); der
  // Abruf wartet darauf. Scheitert das Speichern, unterbleibt der Abruf.
  const abrufWarteschlange = React.useRef(null);
  if (!abrufWarteschlange.current) abrufWarteschlange.current = erstelleAbrufWarteschlange();
  const speicherStandRef = React.useRef({});
  speicherStandRef.current = { formDirty, saving, submitForms };
  useEffect(() => {
    abrufWarteschlange.current.melde(speicherLage({ formDirty, saving, submitForms }));
  }, [formDirty, saving, submitForms]);

  const sichereVorAngebotsabruf = () => {
    const lage = speicherLage(speicherStandRef.current);
    if (lage === 'gesichert') return Promise.resolve(true);

    return new Promise((freigabe) => {
      let erledigt = false;
      const einmal = (ok) => {
        if (erledigt) return;
        erledigt = true;
        clearTimeout(notbremse);
        if (!ok)
          toast.error(
            'Änderungen konnten nicht gespeichert werden — Angebote wurden nicht neu berechnet.'
          );
        freigabe(ok);
      };
      // Notbremse: der Knopf darf nie dauerhaft hängen.
      const notbremse = setTimeout(() => einmal(false), 30000);
      abrufWarteschlange.current.anmelden(einmal);
      // Nur anstoßen, wenn nicht schon gespeichert wird (auch nach einem
      // Speicherfehler mit pausiertem Autosave — der Klick ist ein neuer Versuch).
      if (lage === 'ungesichert') handleSave();
    });
  };

  // Aufgeschobener Ansichtswechsel: sobald gespeichert ist, umschalten.
  // Scheitert der Save (formDirty bleibt true, Autosave pausiert), bleibt die
  // Ansicht stehen — nichts geht verloren.
  useEffect(() => {
    if (ansichtZiel && !formDirty && !saving && !submitForms) {
      setAnsicht(ansichtZiel);
      setAnsichtZiel(null);
    }
  }, [ansichtZiel, formDirty, saving, submitForms]);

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
            merkeSchnappschuss(res.data.application);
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

  const collectData = (type, values, hhIdx = 0) => {
    if (type === 'firstApplicant') {
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household, hhMapIdx) =>
          hhMapIdx !== hhIdx
            ? household
            : {
                ...household,
                applicants: {
                  ...household.applicants,
                  firstApplicant: values
                }
              }
        )
      }));
    }
    if (type === 'secondApplicant') {
      if (values?.personData?.person?.firstName) {
        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household, hhMapIdx) =>
            hhMapIdx !== hhIdx
              ? household
              : {
                  ...household,
                  applicants: {
                    ...household.applicants,
                    secondApplicant: values
                  }
                }
          )
        }));
      } else {
        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household, hhMapIdx) =>
            hhMapIdx !== hhIdx
              ? household
              : {
                  ...household,
                  applicants: {
                    ...household.applicants,
                    secondApplicant: null
                  }
                }
          )
        }));
      }
    }

    if (type === 'children') {
      // EP2-Diskriminator wie in ChildrenBlock.jsx: leere Liste = KEINE_KINDER
      // (EP2-Soll src/server/konditionen/musterfall.js:138), sonst
      // VORHANDENE_KINDER. Werte aus ChildRegEnum (loanAppKataloge.js:101-104).
      const childCapture = values?.length
        ? {
            '@type': ChildRegEnum.VORHANDENE_KINDER,
            children: removeKeys(values, ['isDifferent', 'isNew', 'thirdPartyData'])
          }
        : { '@type': ChildRegEnum.KEINE_KINDER };
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household, hhMapIdx) =>
          hhMapIdx !== hhIdx
            ? household
            : {
                ...household,
                childCapture
              }
        )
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

  const changeExpReactEstate = (e, hhIdx = 0) => {
    // EP2 erwartet hier einen BOOLEAN (Soll: musterfall.js:137
    // `expRealEstateFin: true`). Die MUI-RadioGroup gibt über das DOM immer den
    // String 'true'/'false' zurück — roh geschrieben landete bisher ein String
    // in households[].expRealEstateFin. Die Pro-Seite castet bereits
    // (ProAkteNativ.jsx:273); Klassik zieht nach. Datenpfad unverändert.
    let val = e.target.value === true || e.target.value === 'true';
    setApplicantData((prevData) => ({
      ...prevData,
      households: prevData.households.map((household, hhMapIdx) =>
        hhMapIdx !== hhIdx ? household : { ...household, expRealEstateFin: val }
      )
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
            localStorage.setItem('applicationData', JSON.stringify(res.data.application));
            merkeSchnappschuss(res.data.application);
            // Martin 30.09.2026: Vermögen „nach vollständiger Dateneingabe immer
            // automatisch ermitteln" — entprellt (Autosave ~1,5 s), blockiert nie.
            stosseVermoegensLaufAn(
              profileIdsAusFall(res.data?.application ?? changesData, LoanCustmerId),
              { anlass: 'fall' }
            );
            autosavePauseRef.current = false;
            setSaving(false);
            setSubmitForms(false);
            if (goToTab !== undefined) {
              setTabValue(goToTab);
            }
            setFormDirty(false);
          } else {
            // localStorage.setItem('applicationData', JSON.stringify(res.data.application));
            autosavePauseRef.current = true;
            setSaving(false);
            setSubmitForms(false);
            toast.error('Failed to save the changed data. Please try again');
          }
        })
        .catch(() => {
          autosavePauseRef.current = true;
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
      toast.error(error?.message || String(error));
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
      toast.error(error?.message || String(error));
    }
  };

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
        {/* EP2-Sprungmenü: den Fall im Europace-Account der jeweiligen Plakette
            öffnen (Martin 10.09.2026, „dropdownmenü ordner neben Easydocs"). Je
            Export eine Zeile, Silent-Sign-In je Integration; ohne Export führt
            das Menü in den Export-Dialog. */}
        <Ep2SprungMenue
          fallId={id}
          onExportieren={() => setExportDrawer(true)}
          exportListePfad={`/easybaufi/${id}/export/list`}
        />
        {/* Absprünge (Martins Begriff, 12.09.2026): Quicklinks aus der Akte in
            die verknüpften Module. EasyDocs = Gegenstück zum „EasyBaufi-Fall"-
            Button im EasyDocs-Header (06.08.2026); Antragsarena = Antragsturbo-
            Modul mit Arena-Check zu diesem Fall (12.09.2026). Stehen in der
            Aktenleiste, damit sie in Klassisch UND Pro sichtbar sind; gleiche
            Fall-Id, daher kein Lookup nötig. */}
        <Absprung
          href={`/easydocs/${id}`}
          icon="tabler:files"
          titel="Absprung zur verknüpften Unterlagenliste in EasyDocs">
          EasyDocs
        </Absprung>
        {/* <Absprung
          href={`/pro/antragsturbo?caseId=${id}`}
          icon="tabler:swords"
          titel="Absprung in die Antragsarena: Antragsreife, Varianten und Arena-Check zu diesem Fall">
          Antragsarena
        </Absprung> */}
        {/* Sprung zum Angebote-Abschnitt am Seitenende (klappt ihn auf). */}
        <Tooltip arrow placement="top" title="Zu den Angeboten am Seitenende springen">
          <Button
            variant="outlined"
            onClick={handleOfferModalOpen}
            startIcon={<Icon icon="tabler:report-money" width={18} />}
            sx={aktenKnopfSx}>
            Angebote
          </Button>
        </Tooltip>
        {/* Ansicht Klassisch/Pro — der frühere zusätzliche „Pro"-Chip im
            Pro-Knopf war reine Beschriftung (keine Lizenzlogik) und doppelte
            das Wort; er entfällt. */}
        <ToggleButtonGroup
          value={ansicht}
          exclusive
          onChange={(_e, neu) => {
            if (neu !== 'klassisch' && neu !== 'pro') return;
            if (formDirty || saving) {
              // Ungespeichertes erst durch die normale Pipeline bringen —
              // der Wechsel folgt im Effect, sobald gesichert ist.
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

  // ── Angebote-Abschnitt (Seitenende, jeder Reiter, Klassisch UND Pro) ──────
  // Fester `key`: beide Returns unten sind unverschlüsselte Fragmente, React
  // gleicht ihre Kinder über den Schlüssel ab — der Abschnitt (und mit ihm
  // ApplicationOffers samt Pools, Abruf und Filtern) bleibt beim Reiter- UND
  // beim Ansichtswechsel montiert. Datenpfade/API-Aufrufe unverändert.
  const angeboteAbschnitt = (
    <AngeboteAbschnitt
      key="angebote-abschnitt"
      offen={offerModal}
      onUmschalten={() => setOfferModal((o) => !o)}
      gespeichert={Array.isArray(ep2SavedOffers) ? ep2SavedOffers.flat().length : 0}>
      <ErrorBoundary>
        <ApplicationOffers
          id={id}
          ep2SavedOffers={ep2SavedOffers}
          ep2SavedFilteredOffers={ep2SavedFilteredOffers}
          setEp2SavedFilteredOffers={setEp2SavedFilteredOffers}
          setEp2SavedOffers={setEp2SavedOffers}
          vorAbruf={sichereVorAngebotsabruf}
          pro={{
            fallNummer: loanBasicInfo?.applicationNumber || id,
            darlehensSumme: Number(loanBasicInfo?.loanAmount) || 0,
            caseId: id,
            haushalt: proAngebotsKontext.haushalt,
            kunde: proAngebotsKontext.kunde,
            // volle Falldaten für die Signaturstrecke des
            // Versanddialogs (Selbstauskunft per SMS)
            daten: applicantData
          }}
        />
      </ErrorBoundary>
    </AngeboteAbschnitt>
  );

  // ── Pro-Ansicht: NATIVE Vollfelder-Akte (kein iframe, Phase 1) ────────────
  // Gleiche Datenbasis (applicantData) und Speicherpipeline wie Klassisch —
  // identische Fall-ID, kein Import, kein Sync.
  // Pro erst mit geladener Akte — dieselbe Bedingung wie der Klassik-Inhalt
  // (Z. „!loading && Object.keys(applicantData).length > 0"). Vorher rannte
  // ProAkteNativ mit applicantData = {} an, und ChildrenBlock schrieb beim
  // Einhängen in eine leere Akte → Absturz oberhalb der ErrorBoundary
  // (Wettlauf zwischen API-Antwort und dem 500-ms-Ladetimer, 30.09.2026).
  // Solange nichts geladen ist, zeigt der Klassik-Rahmen seinen Lade-Spinner.

  // Dateien auf den Fall ziehen → EasyDocs-Eingangskorb (Martin 30.09.2026),
  // samt Meldungs-Container. In BEIDEN Returns gerendert — vorher hing die
  // Zone nur am Klassik-Return, im Pro-Zweig mountete sie nie (02.10.2026).
  const fallAblage = (
    <>
      <FallDropZone
        modul="baufi"
        fallId={id}
        fallNummer={loanBasicInfo?.applicationNumber || loanBasicInfo?.caseId || id}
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

  if (ansicht === 'pro' && Object.keys(applicantData ?? {}).length > 0) {
    return (
      <>
        {aktenLeiste}
        {fallAblage}

        {/* Drawer/Dialoge der Menü-Aktionen — im Pro-Return eigens gerendert,
            weil der Klassik-Zweig (wo sie sonst leben) hier nie mountet. */}
        <MuiDrawer open={exportDrawer} onClose={() => setExportDrawer(false)}>
          <ExportToEuropace
            application={{
              id,
              caseId: loanBasicInfo?.caseId,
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
        {/* <MuiDrawer open={prohypDrawer} onClose={() => setProhypDrawer(false)}>
          <SideBarHeader title="Export zu Prohyp" close={() => setProhypDrawer(false)} />
          <ExportToProhyp
            application={{ id, caseId: loanBasicInfo?.caseId }}
            close={() => setProhypDrawer(false)}
          />
        </MuiDrawer> */}
        <MuiDrawer open={stageChange} onClose={() => setStageChange(false)}>
          <SideBarHeader title="Status ändern" close={() => setStageChange(false)} />
          <StageChange
            application={{ id: id, stage: loanBasicInfo?.stage }}
            close={() => setStageChange(false)}
            reload={setReload}
          />
        </MuiDrawer>
        <DialogAlert
          title="Sind Sie sicher, dass Sie dies löschen wollen?"
          description={
            'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
          }
          open={deleteConfermation}
          close={() => handleOpenDeleteConfirmation(false)}
          primaryBtnText={'WEITER'}
          action={() => deleteApp(id)}
        />
        <MarkierungProvider>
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
                startBereich={startBereich}
                startAktion={startAktion}
                aktionsMenue={
                  /* Vollständige Übernahme des Klassik-Kebabs (Martin 06.08.2026:
                   „das aktionsmenü vollständig aus der Klassik ansicht
                   übernehmen und oben neben vollständigkeit immer anzeigen").
                   Gleiche Handler wie Klassik; Ereignisse/Signatur & Co. sind
                   Pro-eigene Wege über den Reiter „Dokumente & Abschluss". */
                  <AbschlussMenue
                    onExportEuropace={() => setExportDrawer(true)}
                    onExportProhyp={() => setProhypDrawer(true)}
                    onExportListe={() => route.push(`/easybaufi/${id}/export/list`)}
                    onStageWechsel={() => setStageChange(true)}
                    onSelbstauskunft={() => {
                      // Fenster SOFORT öffnen (Popup-Blocker), wie im Klassik-Eintrag.
                      const fenster = window.open('about:blank', '_blank');
                      druckeSelbstauskunft({
                        daten: applicantData,
                        loanBasicInfo,
                        caseId: id,
                        fenster
                      });
                    }}
                    onSelbstauskunftSignatur={() => setSaSignatur(true)}
                    onUnterlagenliste={() => window.open(`/easydocs/${id}`, '_blank', 'noopener')}
                    onArchivieren={() => archiveApp(id)}
                    onLoeschen={() => handleOpenDeleteConfirmation(true)}
                  />
                }
              />
            </Grid>
            {/* Rechte Übersichts-Spalte (Vorgangsnummer, Rollen, Notizen) —
              wie im Original der Pro-Akte */}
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
                <FallChat
                  fallId={id}
                  fallnummer={String(loanBasicInfo?.caseId ?? '')}
                  gemerkteAngebote={ep2SavedOffers ?? []}
                />
                <SeitenPanel
                  fallId={id}
                  ep2Angebote={ep2SavedOffers ?? ep2Offers}
                  gemerkteAngebote={ep2SavedOffers}
                />
                <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} setReload={setReload} />
                <LoanAppTextInfo loanAppId={id} data={loanBasicInfo?.note} setNotes={setNotes} />
              </Box>
            </Grid>
          </Grid>
        </MarkierungProvider>
        {/* Angebote am Seitenende — in jedem Pro-Reiter (vorher nur Vorhaben). */}
        {angeboteAbschnitt}
      </>
    );
  }

  // Classic version
  return (
    <>
      {aktenLeiste}
      <Grid container spacing={4} key={`klassisch-${epoche}`}>
        <Grid item xs={12} sm={12} md={12} lg={9} xl={9}>
          <Box sx={{ width: '100%', marginBottom: '1.5rem' }}>
            <Box
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                position: 'sticky',
                top: '0',
                zIndex: 1,
                background: 'var(--ef-karte)',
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
                  {/* Prohyp/eHyp — zweiter Baufi-Weg neben EP2. Die Fachdaten
                      zieht die Route aus der Pro-Akte (Martin 06.08.2026:
                      „easybaufi pro zu matchen"), nicht aus dieser Ansicht. */}
                  {/* <MenuItem
                    onClick={(e) => {
                      setProhypDrawer(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="carbon:document-export" style={{ marginRight: '8px' }} /> Export zu
                    Prohyp
                  </MenuItem> */}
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
                    Status ändern
                  </MenuItem>
                  {/* Neue Suite-Selbstauskunft im KH24-Design — ersetzt den
                      Backend-Endpunkt generate-pdf (dessen geteilte output.pdf
                      bei Parallel-Abrufen den Server crashte, 29.07.). Seit
                      01.10.2026 die VOLLSTÄNDIGE Fassung mit allen Pro-Angaben,
                      Vermögensaufstellung und Grafiken (selbstauskunftVoll.js). */}
                  <MenuItem
                    onClick={(e) => {
                      // Fenster MUSS in der User-Geste geöffnet werden (Popup-Blocker).
                      const fenster = window.open('', '_blank', 'width=1000,height=1100');
                      druckeSelbstauskunft({
                        daten: applicantData,
                        loanBasicInfo,
                        caseId: id,
                        fenster
                      });
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="teenyicons:pdf-outline" style={{ marginRight: '8px' }} />
                    Neue Selbstauskunft
                  </MenuItem>
                  {/* Online-Selbstauskunft zur Signatur (01.10.2026): PDF serverseitig,
                      Unterschrift per Link (SignaturModal), Ablage in EasyDocs. */}
                  <MenuItem
                    onClick={(e) => {
                      setSaSignatur(true);
                      handleActionClose(id, e);
                    }}>
                    <Icon icon="tabler:signature" style={{ marginRight: '8px' }} />
                    Online-Selbstauskunft zur Signatur
                  </MenuItem>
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
                    {/* „1. Haushalt"-Karte (Martin 18.08.2026: „das muss nach
                        der Bankverbindung erscheinen, alles andere vorher ist
                        ein Haushalt") — der beschriftete Rahmen umfasst den
                        KOMPLETTEN Haushalt inkl. Zusatzangaben und
                        Bankverbindung; die weiteren Haushalte folgen darunter. */}
                    <Box
                      sx={{
                        backgroundColor: 'var(--ef-karte)',
                        border: '1px solid var(--ef-rahmen-stark)',
                        borderRadius: '6px',
                        padding: '10px 20px 14px',
                        marginTop: '10px',
                        // Clippt die Negativraender der inneren Grid-Container —
                        // ohne das ueberdeckten Item-Hintergruende die linke
                        // Rahmenlinie und die Hinweisbox lief in die Ueberbreite
                        // (Martin 18.08.: Grafikproblem Umrandung/Hinweisfeld).
                        overflow: 'hidden'
                      }}>
                      <Typography
                        sx={{
                          display: 'inline-block',
                          mb: 1.5,
                          px: 1,
                          fontSize: 12,
                          fontWeight: 800,
                          lineHeight: '20px',
                          color: 'var(--ef-text-leise)',
                          backgroundColor: 'var(--ef-flaeche-stark)',
                          borderRadius: '3px'
                        }}>
                        1. Haushalt
                      </Typography>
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
                        </Grid>
                      </Box>
                    </Box>
                    <Box>
                      {/* Zusatzangaben als EIGENES Klappmodul wie im
                          2. Haushalt (Martin 18.08.2026: "klassik bitte auch
                          die module identisch gestalten") - vorher steckten
                          die fuenf Sektionen IM Haushalt-Modul. */}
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
                            additional: !prevState.additional
                          }))
                        }>
                        <Icon
                          icon="tabler:chevron-down"
                          width={22}
                          style={
                            !accordian.additional ? { rotate: '360deg' } : { rotate: '180deg' }
                          }
                        />
                        <Typography as="h4" color="inherit">
                          <Translations text="ADDITIONAL_INFORMATION" />
                        </Typography>
                      </Stack>
                      <Box sx={accordian.additional ? { display: 'block' } : { display: 'none' }}>
                        {/* Zusatzangaben 1:1 wie EP2 (Martin 02.09.2026):
                            eine Zeile je Bank/Bankgruppe, Felder nach der
                            Europace Kundenangaben-API — ersetzt die fünf
                            Einzelsektionen ING/Ausweis/MHB/KFZ/LHK. */}
                        <ErrorBoundary>
                          <ZusatzangabenKlassik
                            submitForms={submitForms}
                            setSubmitForms={setSubmitForms}
                            haushaltIndex={0}
                          />
                        </ErrorBoundary>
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
                  </Box>
                  {/* 2. Haushalt in KLASSIK-Optik (Martin 18.08.2026: „der Haushalt2
                      muss jeweils die darstellung von klassisch haben …
                      ebenso wie Zusatzangaben … auch wieder als Modul
                      einklappbar mit separatem Modul Bankverbindung") —
                      VOLLSTAENDIGE Spiegelung der Haushalt-1-Strecke, alle
                      Module auf households[1] parametrisiert. */}
                  {applicantData?.households?.[1] ? (
                    <Box
                      sx={{
                        backgroundColor: 'var(--ef-karte)',
                        border: '1px solid var(--ef-rahmen-stark)',
                        borderRadius: '6px',
                        padding: '10px 20px 14px',
                        marginTop: '24px',
                        overflow: 'hidden'
                      }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography
                          sx={{
                            display: 'inline-block',
                            mb: 1.5,
                            px: 1,
                            fontSize: 12,
                            fontWeight: 800,
                            lineHeight: '20px',
                            color: 'var(--ef-text-leise)',
                            backgroundColor: 'var(--ef-flaeche-stark)',
                            borderRadius: '3px'
                          }}>
                          2. Haushalt
                        </Typography>
                        <Button
                          size="small"
                          color="error"
                          sx={{ textTransform: 'none' }}
                          onClick={() => setH2Loeschen(true)}>
                          2. Haushalt entfernen
                        </Button>
                      </Stack>

                      {/* Modul Haushalt (einklappbar wie in Haushalt 1) */}
                      <Stack
                        direction="row"
                        className="acc-head"
                        mb={3}
                        borderRadius={0.5}
                        alignItems="center"
                        color="#fff"
                        p={2}
                        sx={{ backgroundColor: 'primary.main', cursor: 'pointer' }}
                        onClick={() =>
                          setAccordianH2((prev) => ({ ...prev, household: !prev.household }))
                        }>
                        <Icon
                          icon="tabler:chevron-down"
                          width={22}
                          style={
                            !accordianH2.household ? { rotate: '360deg' } : { rotate: '180deg' }
                          }
                        />
                        <Typography as="h4" color="inherit">
                          <Translations text="HOUSEHOLD.HOUSEHOLD" />
                        </Typography>
                      </Stack>
                      <Box sx={accordianH2.household ? { display: 'block' } : { display: 'none' }}>
                        <Grid container columnSpacing={2} rowSpacing={2}>
                          <Grid item xs={12} sm={6}>
                            <ErrorBoundary>
                              <Applicant1
                                submitForms={submitForms}
                                setSubmitForms={setSubmitForms}
                                collectData={collectData}
                                LoanCustmerId={LoanCustmerId}
                                haushaltIndex={1}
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
                                haushaltIndex={1}
                              />
                            </ErrorBoundary>
                          </Grid>
                          <Grid item xs={12}>
                            <ErrorBoundary>
                              <ChildrenBlock
                                collectData={collectData}
                                submitForms={submitForms}
                                setSubmitForms={setSubmitForms}
                                haushaltIndex={1}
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
                                    value={applicantData?.households?.[1]?.expRealEstateFin}
                                    onChange={(e) => changeExpReactEstate(e, 1)}>
                                    <FormControlLabel
                                      sx={{ fontSize: '14px' }}
                                      value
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
                            <Box>
                              <ErrorBoundary>
                                <FinancialGroups haushaltIndex={1} />
                              </ErrorBoundary>
                            </Box>
                          </Grid>
                          <Grid item xs={12}>
                            <Box mt={4}>
                              <ErrorBoundary>
                                <PropertyBlock
                                  submitForms={submitForms}
                                  setSubmitForms={setSubmitForms}
                                  collectData={collectData}
                                  haushaltIndex={1}
                                />
                              </ErrorBoundary>
                            </Box>
                          </Grid>
                        </Grid>
                      </Box>

                      {/* Modul Zusatzangaben (2. Haushalt) */}
                      <Stack
                        direction="row"
                        className="acc-head"
                        mb={3}
                        mt={3}
                        borderRadius={0.5}
                        alignItems="center"
                        color="#fff"
                        p={2}
                        sx={{ backgroundColor: 'primary.main', cursor: 'pointer' }}
                        onClick={() =>
                          setAccordianH2((prev) => ({ ...prev, additional: !prev.additional }))
                        }>
                        <Icon
                          icon="tabler:chevron-down"
                          width={22}
                          style={
                            !accordianH2.additional ? { rotate: '360deg' } : { rotate: '180deg' }
                          }
                        />
                        <Typography as="h4" color="inherit">
                          <Translations text="ADDITIONAL_INFORMATION" />
                        </Typography>
                      </Stack>
                      <Box sx={accordianH2.additional ? { display: 'block' } : { display: 'none' }}>
                        {/* Gleiche EP2-Zeilen wie in Haushalt 1, auf
                            households[1] parametrisiert (die alten Sektionen
                            schrieben trotz haushaltIndex nach households[0]). */}
                        <ErrorBoundary>
                          <ZusatzangabenKlassik
                            submitForms={submitForms}
                            setSubmitForms={setSubmitForms}
                            haushaltIndex={1}
                          />
                        </ErrorBoundary>
                      </Box>

                      {/* Modul Bankverbindung (2. Haushalt, separat) */}
                      <Stack
                        direction="row"
                        className="acc-head"
                        mb={3}
                        mt={3}
                        borderRadius={0.5}
                        alignItems="center"
                        color="#fff"
                        p={2}
                        sx={{ backgroundColor: 'primary.main', cursor: 'pointer' }}
                        onClick={() =>
                          setAccordianH2((prev) => ({ ...prev, banking: !prev.banking }))
                        }>
                        <Icon
                          icon="tabler:chevron-down"
                          width={22}
                          style={!accordianH2.banking ? { rotate: '360deg' } : { rotate: '180deg' }}
                        />
                        <Typography as="h4" color="inherit">
                          <Translations text="BANK_DETAILS" />
                        </Typography>
                      </Stack>
                      <Box sx={accordianH2.banking ? { display: 'block' } : { display: 'none' }}>
                        <ErrorBoundary>
                          <BankDetails
                            submitForms={submitForms}
                            setSubmitForms={setSubmitForms}
                            haushaltIndex={1}
                          />
                        </ErrorBoundary>
                      </Box>
                    </Box>
                  ) : (
                    <Box mt={3}>
                      <Button
                        variant="outlined"
                        size="small"
                        sx={{ textTransform: 'none' }}
                        startIcon={<Icon icon="tabler:home-plus" width={16} />}
                        onClick={() =>
                          setApplicantData((prev) => ({
                            ...prev,
                            households: [...(prev.households ?? []), { applicants: {} }]
                          }))
                        }>
                        2. Haushalt erfassen (EP2: genau 2 Antragsteller je Haushalt)
                      </Button>
                    </Box>
                  )}
                  <MuiModal
                    open={h2Loeschen}
                    close={() => setH2Loeschen(false)}
                    title="2. Haushalt entfernen">
                    <Typography mb={3}>
                      Den kompletten 2. Haushalt mit beiden Antragstellern aus dem Fall entfernen?
                    </Typography>
                    <Stack direction="row" gap={2} justifyContent="flex-end">
                      <Button size="small" onClick={() => setH2Loeschen(false)}>
                        Abbrechen
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="error"
                        onClick={() => {
                          setApplicantData((prev) => ({
                            ...prev,
                            households: (prev.households ?? []).slice(0, 1)
                          }));
                          setH2Loeschen(false);
                        }}>
                        Entfernen
                      </Button>
                    </Stack>
                  </MuiModal>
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
                  {/* autoSpeichern: die Seite speichert 1,5 s nach der letzten
                      Eingabe selbst (handleSave-Timer weiter oben), der
                      Speichern-Knopf war damit überflüssig. Bei aktiver
                      Integration bleibt er als „Speichern & Export" stehen. */}
                  <FixedFooter
                    cancel={cancel}
                    save={handleSave}
                    saving={saving}
                    caseId={caseid}
                    integration={integrationid}
                    autoSpeichern
                  />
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
                  </Stack>
                </ErrorBoundary>

                {/* Angebote: eigener Abschnitt am Seitenende (angeboteAbschnitt),
                    in jedem Reiter sichtbar — Sprung-Knopf „Angebote" in der Aktenleiste. */}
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
                background: 'var(--ef-karte)',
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
            {/* Spaltenkopf (Design 01.10.2026): ruhige Überschrift auf der
                Seitenfläche statt weißem Balken mit unsichtbarem Platzhalter-Knopf. */}
            <Typography
              component="h4"
              sx={{
                py: 1.25,
                mb: 0.5,
                px: 0.5,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '.06em',
                textTransform: 'uppercase',
                color: 'var(--ef-text-leise)',
                background: 'var(--ef-flaeche)'
              }}>
              <Translations text="MORE_INFO" />
            </Typography>
            {/* Haushaltsvollständigkeit auch in KLASSIK (Martin 18.08.2026) —
                gleiche Rechenquelle wie das Pro-SeitenPanel. */}
            <VollstaendigkeitKachel gemerkteAngebote={ep2SavedOffers} />
            <LoanAppMoreInfo loanAppId={id} data={loanBasicInfo} setReload={setReload} />

            <LoanAppTextInfo loanAppId={id} data={loanBasicInfo?.note} setNotes={setNotes} />
          </Box>
        </Grid>
      </Grid>

      {/* Angebote am Seitenende — derselbe Abschnitt (gleicher Schlüssel) wie in
          Pro, damit der Ansichtswechsel ihn nicht neu aufbaut (01.10.2026). */}
      {angeboteAbschnitt}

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
            caseId: loanBasicInfo?.caseId,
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

      {/* <MuiDrawer open={prohypDrawer} onClose={() => setProhypDrawer(false)}>
        <SideBarHeader title="Export zu Prohyp" close={() => setProhypDrawer(false)} />
     
        <ExportToProhyp
          application={{ id, caseId: loanBasicInfo?.caseId }}
          close={() => setProhypDrawer(false)}
        />
      </MuiDrawer> */}

      <MuiDrawer open={reassignAgent} onClose={() => setReassignAgent(false)}>
        <SideBarHeader title="Bearbeiter neu zuordnen" close={() => setReassignAgent(false)} />
        {/* <ReAssignAgent
          application={activeRow}
          close={() => setReassignAgent(false)}
          reload={setReload}
          partners={partners}
        /> */}
      </MuiDrawer>

      {/* Status ändern — die aktuelle Stage muss mitgegeben werden, sonst kann
          der Wechsler den Backend-Guard SAME_STAGE (HTTP 400) nicht vorwegnehmen
          und zeigt keinen Ist-Zustand an. */}
      <MuiDrawer open={stageChange} onClose={() => setStageChange(false)}>
        <SideBarHeader title="Status ändern" close={() => setStageChange(false)} />
        <StageChange
          application={{ id: id, stage: loanBasicInfo?.stage }}
          close={() => setStageChange(false)}
          reload={setReload}
        />
      </MuiDrawer>

      {/* Online-Selbstauskunft zur Signatur — derselbe SignaturModal wie im
          Pro-Abschluss, Dokument fest „Selbstauskunft", Erzeugung serverseitig. */}
      <SignaturModal
        offen={saSignatur}
        onSchliessen={() => setSaSignatur(false)}
        daten={applicantData}
        caseId={id}
        ep2Nr={loanBasicInfo?.caseId}
        dokumentVorwahl="Selbstauskunft"
        kanalVorwahl="sms"
        onlineSelbstauskunft
      />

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

      {fallAblage}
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
