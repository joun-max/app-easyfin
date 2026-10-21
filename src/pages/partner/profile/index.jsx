import { useEffect, useMemo, useState } from 'react';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { getPermitRequiredDocuments } from '@/utils/permitDocumentHelpers';
import { focusOnboardingTarget } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Tabs,
  Tab,
  Button,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Chip,
  Divider,
  IconButton,
  Grid,
  LinearProgress,
  CircularProgress
} from '@mui/material';

import {
  Close,
  Add,
  DeleteOutline,
  Check,
  AccountCircleOutlined,
  InfoOutlined,
  RouteOutlined
} from '@mui/icons-material';

import NachweiseTab from '@/views/pages/partnerOnboarding/profile/NachweiseTab';
import WeiterbildungTab from '@/views/pages/partnerOnboarding/profile/WeiterbildungTab';
import ProfileTab from '@/views/pages/partnerOnboarding/profile/ProfileTab';
import { useAuth } from '@/hooks/useAuth';
import { toast, ToastContainer } from 'react-toastify';
import {
  annexFiveDocApi,
  articlesAssociatesDocApi,
  businessInfoDocApi,
  dataProcessingDocApi,
  extractCommercialRegisterDocApi,
  getPartnerProfile,
  moneyLaunderingDocApi,
  partnerContractDocApi,
  personDebtRegisterDocApi,
  personInsolvencyDocApi,
  shareholderListDocApi,
  socialClearanceDocApi,
  taxClearanceDocApi,
  transparencyRegisterExtractDocApi,
  uploadBusinessRegistrationDoc,
  uploadCreditScore,
  uploadInsuranceDoc,
  uploadpersonRegistrationCertificatDoc,
  uploadPhotoIdDoc,
  uploadPoliceCertificate,
  uploadTradeRegisterDoc
} from '@/services/api/private/profile';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { identity } from 'lodash';
import PermitsTab from '@/views/pages/partnerOnboarding/profile/PermitsTab';

const profileTabs = [
  'Vermittlerprofil',
  'Nachweise',
  'Erlaubnisse',
  'Weiterbildung'
  // 'Provision',
  // 'Abrechnungen',
];

// const requirements = [
//   { label: 'Rechtsform', target: 'legalForm' },
//   { label: 'Geburtsdatum', target: 'birthDate' },
//   { label: 'Telefon', target: 'phone' },
//   { label: 'Anschrift', target: 'officeAddress' },
//   { label: 'Ausweisart', target: 'documentType' },
//   { label: 'Steuer-ID', target: 'taxIdentificationNo' },
//   { label: 'IBAN', target: 'iban' },
//   { label: 'Vertragstyp', target: 'contractType' },
//   { label: 'Social-Media-Profil (mind. eines)', target: 'socialMedia' },
//   { label: 'Personalausweis (V+R) oder Reisepass', target: 'identityDocuments' },
//   { label: 'Polizeiliches Führungszeugnis', target: 'policeCertificate' },
//   { label: 'Auszug Gewerbezentralregister', target: 'businessRegister' },
//   { label: 'SCHUFA-Bonitätsauskunft', target: 'schufa' },
//   { label: 'Gewerbeanmeldung', target: 'businessRegistration' },
//   { label: 'Kredithaus24 Partnervertrag', target: 'partnerContract' },
//   { label: 'Auftragsverarbeitungsvereinbarung (DSGVO Art. 28)', target: 'dataProcessingAgreement' }
// ];

const profileRequirements = [
  { label: 'Rechtsform', target: 'legalForm', tab: 0 },
  { label: 'Geburtsdatum', target: 'birthDate', tab: 0 },
  { label: 'Telefon', target: 'phone', tab: 0 },
  { label: 'Anschrift', target: 'officeAddress', tab: 0 },
  { label: 'Ausweisart', target: 'documentType', tab: 0 },
  { label: 'Steuer-ID', target: 'taxIdentificationNo', tab: 0 },
  { label: 'IBAN', target: 'iban', tab: 0 },
  { label: 'Vertragstyp', target: 'contractType', tab: 0 },
  { label: 'Social-Media-Profil (mind. eines)', target: 'socialMedia', tab: 0 }
];

const evidenceRequirements = [
  { label: 'Personalausweis (V+R) oder Reisepass', id: 'identity' },
  { label: 'Polizeiliches Führungszeugnis', id: 'police' },
  { label: 'Auszug Gewerbezentralregister', id: 'business-register' },
  { label: 'SCHUFA-Bonitätsauskunft', id: 'schufa' },

  { label: 'Gewerbeanmeldung', id: 'trade-registration' },

  { label: 'Handelsregisterauszug', id: 'extract-commercial-register' },
  { label: 'Gesellschaftsvertrag / Satzung', id: 'articles-associates' },
  { label: 'Aktuelle Gesellschafterliste', id: 'shareholder-list' },
  {
    label: 'Transparenzregisterauszug',
    id: 'transparency-register-extract'
  },
  { label: 'Creditreform-/Wirtschaftsauskunft', id: 'business-info' },
  { label: 'Kredithaus24 Partnervertrag', id: 'partner-contract' },
  {
    label: 'Auftragsverarbeitungsvereinbarung (DSGVO Art. 28)',
    id: 'data-processing'
  }
].map((item) => ({
  label: item.label,
  target: `onboarding-evidence-${item.id}`,
  tab: 1
}));

export default function ParnerProfile() {
  const [activeTab, setActiveTab] = useState(0);
  const [showBanner, setShowBanner] = useState(true);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [profileData, setProfileData] = useState([]);
  const [profileId, setProfileId] = useState(null);
  const [pendingTarget, setPendingTarget] = useState(null);
  const [reload, setReload] = useState(false);
  const requirements = useMemo(() => {
    const permitRequirements = [
      ...new Map(
        (profileData?.permits || [])
          .filter((permit) => permit?.active !== false)
          .flatMap((permit) => getPermitRequiredDocuments(permit?.permitKey))
          .filter((document) => document?.key)
          .map((document) => [document.key, document])
      ).values()
    ].map((document) => ({
      label: document.label,
      target: `onboarding-permit-${document.key}`,
      tab: 1
    }));

    return [...profileRequirements, ...evidenceRequirements, ...permitRequirements];
  }, [profileData?.permits]);

  const handleRequirementNavigate = (requirement) => {
    setActiveTab(requirement.tab);
    setPendingTarget(requirement.target);
  };

  // Focus only after the destination tab has rendered.
  useEffect(() => {
    if (!pendingTarget) return undefined;

    const timer = setTimeout(() => {
      focusOnboardingTarget(pendingTarget);
      setPendingTarget(null);
    }, 0);

    return () => clearTimeout(timer);
  }, [activeTab, pendingTarget]);

  const hasValue = (value) => {
    if (value == null || value === '') return false;

    if (typeof value === 'string') {
      return value.trim().length > 0;
    }

    if (Array.isArray(value)) {
      return value.some(hasValue);
    }

    if (typeof value === 'object') {
      return Object.values(value).some(hasValue);
    }

    // false and 0 can be valid values; do not treat them as missing.
    return true;
  };

  const hasUploadedDocument = (document) => {
    if (!document || typeof document !== 'object') return false;

    return Boolean(
      document.id ||
      document.mediaId ||
      document.name ||
      document.downloadUrl ||
      document.viewUrl ||
      document.path
    );
  };

  const evidenceDocumentFields = {
    identity: 'photoIdDoc',
    registration: 'personRegistrationCertificatDoc',
    police: 'criminalRecordDoc',
    'business-register': 'tradeRegisterDoc',
    schufa: 'creditScoreDoc',
    'debt-register': 'personDebtRegisterDoc',
    insolvency: 'personInsolvencyDoc',
    'trade-registration': 'businessRegistrationDoc',
    'tax-clearance': 'taxClearanceDoc',
    'social-clearance': 'socialClearanceDoc',
    'extract-commercial-register': 'extractCommercialRegisterDoc',
    'articles-associates': 'articlesAssociatesDoc',
    'shareholder-list': 'shareholderListDoc',
    'transparency-register-extract': 'transparencyRegisterExtractDoc',
    'business-info': 'businessInfoDoc',
    'partner-contract': 'partnerContractDoc',
    'data-processing': 'dataProcessingDoc',
    'money-laundering': 'moneyLaunderingDoc',
    'annex-five': 'annexFiveDoc'
  };

  const isRequirementComplete = (requirement, profileData) => {
    if (requirement.tab === 0) {
      switch (requirement.target) {
        case 'legalForm':
          return hasValue(profileData?.legalForm);

        case 'birthDate':
          return hasValue(profileData?.dob);

        case 'phone':
          return hasValue(profileData?.phoneNumber);

        case 'officeAddress':
          return hasValue(profileData?.officeAddress);

        case 'documentType':
          return hasValue(profileData?.idType);

        case 'taxIdentificationNo':
          return hasValue(profileData?.taxIdentificationNo);

        case 'iban':
          return hasValue(profileData?.iban);

        case 'contractType':
          return hasValue(profileData?.contractType);

        case 'socialMedia':
          return hasValue(profileData?.socialMedia);

        default:
          return false;
      }
    }

    if (requirement.tab === 1) {
      const evidenceId = requirement.target.replace('onboarding-evidence-', '');

      const apiField = evidenceDocumentFields[evidenceId];

      return apiField ? hasUploadedDocument(profileData?.[apiField]) : false;
    }

    if (requirement.tab === 1) {
      const documentKey = requirement.target.replace('onboarding-permit-', '');

      return (profileData?.permitsDocuments || []).some(
        (document) => document?.documentKey === documentKey && hasUploadedDocument(document)
      );
    }

    return false;
  };

  const pendingRequirements = useMemo(() => {
    return requirements.filter((requirement) => !isRequirementComplete(requirement, profileData));
  }, [requirements, profileData]);

  const getData = async () => {
    try {
      let roleId = user.roleId;

      let res = await getPartnerProfile(roleId);
      if (res && res.success) {
        setProfileData(res.data.partner);
        setProfileId(res.data.profileId);
        setLoading(false);
      } else {
        setError(true);
      }
    } catch (error) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [reload]);

  return (
    <Box sx={{ bgcolor: '#f5f7f9', minHeight: '100vh' }}>
      {loading && !error && (
        <Stack direction={'column'} height={'50vh'} justifyContent={'center'} alignItems={'center'}>
          <CircularProgress />
        </Stack>
      )}
      {!loading && !error && (
        <>
          {/* {console.log('POROFIIFLLL', profileData)} */}
          <ProfileHeader />
          <Paper>
            <Paper elevation={1} square sx={{ borderBottom: '1px solid #e0e0e0' }}>
              <Tabs
                value={activeTab}
                onChange={(_, value) => setActiveTab(value)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  minHeight: 38,
                  px: 1,
                  bgcolor: '#fff',
                  '& .MuiTab-root': {
                    minHeight: 38,
                    fontSize: 14,
                    textTransform: 'none',
                    minWidth: 85
                  }
                }}>
                {profileTabs.map((tab) => (
                  <Tab key={tab} label={tab} />
                ))}
              </Tabs>
            </Paper>

            <Box sx={{ p: { xs: 3, md: 6 } }}>
              {
                showBanner && pendingRequirements.length > 0 && (
                  <OnboardingBanner
                    onClose={() => setShowBanner(false)}
                    requirements={pendingRequirements}
                    onNavigate={handleRequirementNavigate}
                    currentStep={1}
                    completedCount={requirements.length - pendingRequirements.length}
                  />
                )
                // <OnboardingBanner onClose={() => setShowBanner(false)} />
              }

              <ProfileSummary profileData={profileData} />
              {activeTab === 0 && <ProfileTab roleId={user?.roleId} profileData={profileData} />}
              {activeTab === 1 && (
                <NachweiseTab
                  roleId={user?.roleId}
                  profileData={profileData}
                  profileId={profileId}
                  generateSignedUrl={generateSignedUrl}
                  uploadViaSignedUrl={uploadViaSignedUrl}
                  documentApis={{
                    identity: uploadPhotoIdDoc,
                    registration: uploadpersonRegistrationCertificatDoc,
                    police: uploadPoliceCertificate,
                    businessRegister: uploadTradeRegisterDoc,
                    schufa: uploadCreditScore,
                    tradeRegistration: uploadBusinessRegistrationDoc,
                    insolvency: personInsolvencyDocApi,
                    debtRegister: personDebtRegisterDocApi,
                    taxClearance: taxClearanceDocApi,
                    socialClearance: socialClearanceDocApi,
                    partnerContract: partnerContractDocApi,
                    extractCommercialRegister: extractCommercialRegisterDocApi,
                    articlesAssociates: articlesAssociatesDocApi,
                    shareholderList: shareholderListDocApi,
                    transparencyRegisterExtract: transparencyRegisterExtractDocApi,
                    businessInfo: businessInfoDocApi,
                    dataProcessing: dataProcessingDocApi,
                    moneyLaundering: moneyLaunderingDocApi,
                    annexFive: annexFiveDocApi

                    // Add the actual save APIs for the remaining documents.
                  }}
                  toast={toast}
                  existingDocuments={{
                    identity: profileData?.photoIdDoc,
                    registration: profileData?.personRegistrationCertificatDoc,
                    police: profileData?.criminalRecordDoc,
                    'business-register': profileData?.tradeRegisterDoc,
                    schufa: profileData?.creditScoreDoc,
                    'debt-register': profileData?.personDebtRegisterDoc,
                    insolvency: profileData?.personInsolvencyDoc,
                    'trade-registration': profileData?.businessRegistrationDoc,
                    'tax-clearance': profileData?.taxClearanceDoc,
                    'social-clearance': profileData?.socialClearanceDoc,
                    'extract-commercial-register': profileData?.extractCommercialRegisterDoc,
                    'articles-associates': profileData?.articlesAssociatesDoc,
                    'shareholder-list': profileData?.shareholderListDoc,
                    'transparency-register-extract': profileData?.transparencyRegisterExtractDoc,
                    'business-info': profileData?.businessInfoDoc,
                    'partner-contract': profileData?.partnerContractDoc,
                    'data-processing': profileData?.dataProcessingDoc,
                    'money-laundering': profileData?.moneyLaunderingDoc,
                    'annex-five': profileData?.annexFiveDoc
                  }}
                />
              )}
              {activeTab === 2 && (
                <PermitsTab
                  roleId={user?.roleId}
                  profileId={profileId}
                  profileData={profileData}
                  getProfileData={setReload}
                />
              )}
              {activeTab === 3 && (
                <WeiterbildungTab
                  roleId={user?.roleId}
                  profileData={profileData}
                  getProfileData={setReload}
                  profileId={profileId}
                />
              )}
            </Box>
          </Paper>
        </>
      )}

      <ToastContainer position="bottom-left" />
    </Box>
  );
}

function ProfileHeader() {
  return (
    <Box sx={{ px: 1, pt: 0.75, pb: 2 }}>
      <Typography fontSize={18} fontWeight={700}>
        Mein Vermittlerprofil
      </Typography>
      <Typography fontSize={15} color="text.secondary">
        Stammdaten, Nachweise, Weiterbildung und Provision des eigenen Kontos – dieselben Angaben,
        die die Vollständigkeitsanzeige des Dashboards zählt.
      </Typography>
    </Box>
  );
}

function OnboardingBanner({
  onClose,
  requirements = [],
  onNavigate,
  currentStep = 1,
  completedCount = 2
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const navigateTo = (index) => {
    const requirement = requirements[index];
    if (!requirement) return;

    setActiveIndex(index);
    onNavigate?.(requirement);
  };

  const totalRequirements = requirements.length;

  const handleBack = () => {
    if (activeIndex > 0) navigateTo(activeIndex - 1);
  };

  const handleNext = () => {
    if (activeIndex < totalRequirements - 1) {
      navigateTo(activeIndex + 1);
    }
  };

  return (
    <Paper
      elevation={2}
      sx={{
        bgcolor: '#087caf',
        color: '#fff',
        p: 1.5,
        mb: 2,
        borderRadius: 1
      }}>
      <Stack direction="row" alignItems="flex-start" spacing={1}>
        <RouteOutlinedIcon sx={{ color: '#ffdc45', mt: 0.25 }} />
        <Box flex={1} minWidth={0}>
          <Typography fontSize={15} fontWeight={700} color="#fff">
            Geführte Einrichtung · Punkt {activeIndex + 1} von {requirements.length}
            {/* {' · '} */}
            {/* {completedCount}/{requirements.length} erfüllt */}
          </Typography>

          <Typography fontSize={14} sx={{ mb: 1 }} color="#fff">
            Jetzt ausfüllen: {requirements[activeIndex]?.label || ''}
          </Typography>

          <Stack direction="row" flexWrap="wrap" gap={1}>
            {requirements.map((item, index) => (
              <Chip
                key={item.target}
                label={item.label}
                size="small"
                onClick={() => navigateTo(index)}
                sx={{
                  height: 'auto',
                  minHeight: 24,
                  borderRadius: 0.75,
                  cursor: 'pointer',
                  bgcolor: index === activeIndex ? '#ffce35' : '#2992bf',
                  color: index === activeIndex ? '#222' : '#fff',
                  fontWeight: index === activeIndex ? 600 : 400,
                  fontSize: 13,
                  '& .MuiChip-label': {
                    px: 1.25,
                    py: 0.5,
                    whiteSpace: 'normal'
                  },
                  '&:hover': {
                    bgcolor: index === activeIndex ? '#f5bd1a' : '#147da9'
                  }
                }}
              />
            ))}
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="outlined"
            disabled={activeIndex === 0}
            onClick={handleBack}
            sx={{
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.7)',
              fontSize: 14,
              minWidth: 75,
              flexShrink: 0,
              '&:hover': {
                borderColor: '#fff',
                bgcolor: 'rgba(255,255,255,0.1)'
              },
              '&.Mui-disabled': {
                color: 'rgba(255,255,255,0.4)',
                borderColor: 'rgba(255,255,255,0.2)'
              }
            }}>
            Zurück
          </Button>

          <Button
            size="small"
            variant="contained"
            disabled={activeIndex === requirements.length - 1}
            onClick={handleNext}
            sx={{
              bgcolor: '#ffce35',
              color: '#222',
              fontSize: 14,
              minWidth: 75,
              flexShrink: 0,
              '&:hover': {
                bgcolor: '#f5bd1a'
              },
              '&.Mui-disabled': {
                bgcolor: 'rgba(255,206,53,0.4)',
                color: 'rgba(0,0,0,0.4)'
              }
            }}>
            Weiter
          </Button>
        </Stack>

        <IconButton size="small" onClick={onClose} sx={{ color: '#fff' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>
    </Paper>
  );
}
const legalForms = {
  '': '— nicht erfasst —',
  heading_natural: 'Natürliche Person',
  natuerlich: 'Natürliche Person',
  einzelunternehmen: 'Einzelunternehmen (e.K.)',
  heading_capital: 'Kapitalgesellschaften',
  gmbh: 'GmbH',
  ug: 'UG (haftungsbeschränkt)',
  ag: 'AG',
  se: 'SE (Societas Europaea)',
  heading_partnership: 'Personengesellschaften',
  gbr: 'GbR',
  ohg: 'OHG',
  kg: 'KG',
  partg: 'PartG (Partnerschaftsgesellschaft)',
  partg_mbb: 'PartG mbB',
  heading_mixed: 'Mischformen',
  gmbh_co_kg: 'GmbH & Co. KG',
  ug_co_kg: 'UG & Co. KG',
  ag_co_kg: 'AG & Co. KG',
  gmbh_co_ohg: 'GmbH & Co. OHG'
};
function ProfileSummary({ profileData }) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 2,
        mb: 5,
        flexWrap: 'wrap'
      }}>
      <Box>
        <Typography fontSize={17} fontWeight={700}>
          {profileData?.name_firm}
        </Typography>
        <Typography fontSize={15} color="text.secondary">
          {profileData?.legalForm ? legalForms[profileData?.legalForm] : '– nicht erfasst –'}{' '}
          angelegt am {moment(profileData?.contractCreatedAt).format('DD.MM.YYYY')}
        </Typography>

        <Stack direction="row" flexWrap="wrap" gap={1.5} mt={2}>
          <Chip
            icon={<AccountCircleOutlined />}
            label="Untervermittler (Broker)"
            size="small"
            variant="outlined"
            color="primary"
            sx={{ height: 25, fontSize: 13 }}
          />
          <Chip
            label="Freigabe offen"
            size="small"
            sx={{
              height: 25,
              bgcolor: '#ff9938',
              color: '#fff',
              fontSize: 13
            }}
          />
          {/* <Chip
            label="keine Erlaubnis erfasst"
            size="small"
            variant="outlined"
            sx={{ height: 25, fontSize: 13, borderColor: '#ff9938' }}
          />
          <Chip
            label="7 Pflichtnachweise offen"
            size="small"
            variant="outlined"
            sx={{
              height: 25,
              fontSize: 13,
              color: '#ff8b40',
              borderColor: '#ffb37d'
            }}
          /> */}
        </Stack>
      </Box>

      {/* <Box sx={{ width: 145, textAlign: 'right' }}>
        <Typography color="error" fontSize={22} fontWeight={600}>
          11 %
        </Typography>
        <Typography fontSize={15} color="text.secondary">
          2 / 18 Anforderungen erfüllt
        </Typography>
        <LinearProgress
          variant="determinate"
          value={11}
          color="error"
          sx={{ height: 6, borderRadius: 2 }}
        />
      </Box> */}
    </Box>
  );
}
