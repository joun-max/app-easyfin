import { useMemo, useRef, useState, useEffect } from 'react';

import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  Divider,
  CircularProgress
} from '@mui/material';

import { UploadFile, Download, Add, Edit, Visibility } from '@mui/icons-material';
import { getPermitRequiredDocuments } from '@/utils/permitDocumentHelpers';
import { uploadPartnerPermitDocument } from '@/services/api/private/profile';

const evidenceGroups = [
  {
    title: 'Person: Inhaber',
    items: [
      {
        id: 'identity', //photoIdDoc
        title: 'Personalausweis (V+R) oder Reisepass',
        required: true
      },
      {
        id: 'registration', // citizanship - personRegistrationCertificatDoc
        title: 'Meldebescheinigung (optional)',
        required: false
      },
      {
        id: 'police', //haveCriminalRecord
        title: 'Polizeiliches Führungszeugnis',
        required: true
      },
      {
        id: 'business-register', //tradeRegister - tradeRegisterDoc
        title: 'Auszug Gewerbezentralregister',
        required: true
      },
      {
        id: 'schufa', //creditScoreDoc
        title: 'SCHUFA-Bonitätsauskunft',
        required: true
      },
      {
        id: 'debt-register', //personDebtRegisterDoc
        title: 'Auskunft Schuldnerverzeichnis (Vollstreckungsgericht, § 882b ZPO) (optional)',
        required: false
      },
      {
        id: 'insolvency', //personInsolvencyDoc
        title: 'Bestätigung Insolvenzgericht / Insolvenzfreiheit (§ 26 Abs. 2 InsO) (optional)',
        required: false
      }
    ]
  },
  {
    title: 'Gewerbe',
    items: [
      {
        id: 'trade-registration', //businessRegistrationDoc
        title: 'Gewerbeanmeldung',
        required: true
      },
      {
        id: 'tax-clearance',
        title: 'Unbedenklichkeitsbescheinigung Finanzamt (optional)',
        required: false
      },
      {
        id: 'social-clearance',
        title: 'Unbedenklichkeitsbescheinigung Sozialversicherung (optional)',
        required: false
      }
    ]
  },
  {
    title: 'Gesellschaft',
    items: [
      {
        id: 'extract-commercial-register',
        title: 'Handelsregisterauszug',
        required: true
      },
      {
        id: 'articles-associates',
        title: 'Gesellschaftsvertrag / Satzung',
        required: true
      },
      {
        id: 'shareholder-list',
        title: 'Aktuelle Gesellschafterliste',
        required: true
      },
      {
        id: 'transparency-register-extract',
        title: 'Transparenzregisterauszug',
        required: true
      },
      {
        id: 'business-info',
        title: 'Creditreform-/Wirtschaftsauskunft',
        required: true
      }
    ]
  },
  {
    title: 'Kooperation & Compliance',
    items: [
      {
        id: 'partner-contract',
        title: 'Kredithaus24 Partnervertrag',
        required: true,
        template: true
      },
      {
        id: 'data-processing',
        title: 'Auftragsverarbeitungsvereinbarung (DSGVO Art. 28)',
        required: true,
        template: true
      },
      {
        id: 'money-laundering',
        title: 'GwG-Risikoanalyse / Geldwäsche-Dokumentation (optional)',
        required: false
      },
      {
        id: 'annex-five',
        title:
          'Anlage 5 – Strukturvereinbarung (Art. 26 DSGVO, gemeinsame Verantwortlichkeit) (optional)',
        required: false,
        template: true
      }
    ]
  }
];

/*
 * These API keys correspond to the document API functions
 * passed through the documentApis prop.
 *
 * Configure an actual save API for each document before
 * enabling its upload.
 */
const documentConfig = {
  identity: {
    keyPrefix: 'media/partner/phtoiddoc',
    apiKey: 'identity'
  },
  registration: {
    keyPrefix: 'media/partner/registration',
    apiKey: 'registration'
  },
  police: {
    keyPrefix: 'media/partner/crrcdoc',
    apiKey: 'police'
  },
  'business-register': {
    keyPrefix: 'media/partner/trdregdoc',
    apiKey: 'businessRegister'
  },
  schufa: {
    keyPrefix: 'media/partner/crscdoc',
    apiKey: 'schufa'
  },
  'debt-register': {
    keyPrefix: 'media/partner/debt-register',
    apiKey: 'debtRegister'
  },
  insolvency: {
    keyPrefix: 'media/partner/insolvency',
    apiKey: 'insolvency'
  },
  'trade-registration': {
    keyPrefix: 'media/partner/businessRegistration',
    apiKey: 'tradeRegistration'
  },
  'tax-clearance': {
    keyPrefix: 'media/partner/insuredoc',
    apiKey: 'taxClearance'
  },
  'social-clearance': {
    keyPrefix: 'media/partner/social-clearance',
    apiKey: 'socialClearance'
  },
  'partner-contract': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'partnerContract'
  },
  'extract-commercial-register': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'extractCommercialRegister'
  },
  'articles-associates': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'articlesAssociates'
  },
  'shareholder-list': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'shareholderList'
  },
  'transparency-register-extract': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'transparencyRegisterExtract'
  },
  'business-info': {
    keyPrefix: 'media/partner/partnercontract',
    apiKey: 'businessInfo'
  },
  'data-processing': {
    keyPrefix: 'media/partner/data-processing',
    apiKey: 'dataProcessing'
  },
  'money-laundering': {
    keyPrefix: 'media/partner/money-laundering',
    apiKey: 'moneyLaundering'
  },
  'annex-five': {
    keyPrefix: 'media/partner/annex-five',
    apiKey: 'annexFive'
  }
};

export default function NachweiseTab({
  editMode = true,
  profileId,
  profileData,
  generateSignedUrl,
  uploadViaSignedUrl,
  documentApis = {},
  toast,
  maxSizeInMB = 25,
  existingDocuments = {},
  onReload,
  highlightedIds = [
    'police',
    'business-register',
    'schufa',
    'trade-registration',
    'extract-commercial-register',
    'articles-associates',
    'shareholder-list',
    'transparency-register-extract',
    'business-info',
    'partner-contract',
    'data-processing'
  ]
}) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState({
    creditScore: {
      loading: false,
      file: null
    },
    policeCertificate: {
      loading: false,
      file: null
    },
    insurance: {
      loading: false,
      file: null
    },
    personId: {
      loading: false,
      file: null
    },
    proof34iDoc: {
      loading: false,
      file: null
    },
    businessRegistrationDoc: {
      loading: false,
      file: null
    },
    centralBusiness: {
      loading: false,
      file: null
    }
  });
  const [permitDocuments, setPermitDocuments] = useState([]);
  const inputRef = useRef(null);
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/pdf'];
  // const maxSizeInMB = 25;

  const handleClick = () => {
    // Reset input value to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const [evidence, setEvidence] = useState(() => {
    const initial = {};

    Object.entries(existingDocuments).forEach(([id, doc]) => {
      console.log('existingDocument', id, doc);
      if (doc && Object.keys(doc).length) {
        initial[id] = {
          ...doc,
          status: doc.status || 'uploaded',
          loading: false
        };
      } else {
        initial[id] = {
          ...doc,
          loading: false
        };
      }
    });

    return initial;
  });

  useEffect(() => {
    setEvidence(() => {
      const initial = {};

      Object.entries(existingDocuments).forEach(([id, doc]) => {
        console.log('existingDocument', id, doc);
        if (doc && Object.keys(doc).length) {
          initial[id] = {
            ...doc,
            status: doc.status || 'uploaded',
            loading: false
          };
        } else {
          initial[id] = {
            ...doc,
            loading: false
          };
        }
      });

      return initial;
    });
  }, [profileData]);

  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

  const updateEvidence = (id, changes) => {
    setEvidence((previous) => ({
      ...previous,
      [id]: {
        ...(previous[id] || {}),
        ...changes
      }
    }));
  };

  const getAllPermitDocuments = (permits = []) => {
    return permits
      .filter((permit) => permit?.active !== false)
      .flatMap((permit) => getPermitRequiredDocuments(permit?.permitKey))
      .map((document) => ({
        ...document,
        loading: false,
        uploaded: false,
        file: null,
        downloadUrl:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)
            ?.viewUrl || null,
        name:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.name ||
          '',
        fileType:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)
            ?.fileType || '',
        path:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.path ||
          ''
      }));
  };
  useEffect(() => {
    const documents = getAllPermitDocuments(profileData?.permits);

    setPermitDocuments(documents);
  }, [profileData?.permits]);

  const groupedDocuments = useMemo(() => {
    return Object.values(
      permitDocuments.reduce((groups, document) => {
        const groupKey = document.group;

        if (!groups[groupKey]) {
          groups[groupKey] = {
            group: groupKey,
            groupLabel: document.groupLabel,
            documents: []
          };
        }

        groups[groupKey].documents.push(document);

        return groups;
      }, {})
    );
  }, [permitDocuments]);

  const handlePermitDocumentUpload = async (e, document) => {
    const file = e?.target?.files?.[0];

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      if (file.size > maxSizeInBytes) {
        toast.error(`File size exceeds ${maxSizeInMB} MB.`);
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid file type. Only JPEG, PNG, JPG, WEBP and PDF files are allowed.');
        return;
      }

      // Set loading + selected file immediately
      updatePermitDocument(document.key, {
        loading: true,
        file
      });

      const key = `media/partner/permit/${profileId}/${document.key}/${Date.now()}`;

      const contentType = file.type;

      const type = 'PERMITS_DOCUMENT';

      const resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (!resUrl || !resUrl.success || !resUrl.data) {
        toast.error('Failed to get AWS signed URL');
        return;
      }

      const upload = await uploadViaSignedUrl({
        file,
        contentType,
        url: resUrl.data.signedUrl
      });

      if (!upload || upload.status !== 200) {
        toast.error('Failed to upload document');
        return;
      }

      const response = await uploadPartnerPermitDocument(profileId, {
        documentKey: document.key,
        name: file.name,
        path: resUrl.data.key,
        fileSize: file.size,
        fileType: file.type
      });

      if (response?.success) {
        updatePermitDocument(document.key, {
          loading: false,
          uploaded: true,
          file,
          downloadUrl: response?.data?.file?.viewUrl || '',
          name: file.name,
          fileType: file.type,
          path: resUrl.data.key
        });

        toast.success(`${document.label} uploaded successfully`);
      } else {
        toast.error(response?.message || 'Failed to save document');
      }
    } catch (error) {
      console.error('Permit document upload error:', error);

      toast.error(error?.message || 'Failed to upload document');
    } finally {
      updatePermitDocument(document.key, {
        loading: false
      });

      if (e?.target) {
        e.target.value = '';
      }
    }
  };
  const updatePermitDocument = (key, changes) => {
    setPermitDocuments((prev) =>
      prev.map((document) =>
        document.key === key
          ? {
              ...document,
              ...changes
            }
          : document
      )
    );
  };

  const handleUpload = async (id, file) => {
    if (!file) return;

    const config = documentConfig[id];
    const saveApi = config && documentApis[config.apiKey];

    if (!profileId) {
      toast?.error('Partnerprofil-ID fehlt.');
      return;
    }

    if (
      !config ||
      typeof saveApi !== 'function' ||
      typeof generateSignedUrl !== 'function' ||
      typeof uploadViaSignedUrl !== 'function'
    ) {
      toast?.error('Für diesen Dokumenttyp ist keine Upload-API konfiguriert.');
      return;
    }

    if (file.size > maxSizeInBytes) {
      toast?.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      toast?.error('Nur PDF-, JPEG- und PNG-Dateien sind zulässig.');
      return;
    }

    updateEvidence(id, {
      loading: true,
      status: 'uploading',
      name: file.name,
      error: ''
    });

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');

      const key = `${config.keyPrefix}/` + `${Date.now()}-${safeName}`;

      const contentType = file.type;

      const signedResponse = await generateSignedUrl({
        key,
        contentType,
        type: 'PARTNER_DOCUMENT'
      });

      if (
        !signedResponse?.success ||
        !signedResponse?.data?.signedUrl ||
        !signedResponse?.data?.key
      ) {
        throw new Error('AWS-Signatur-URL konnte nicht erstellt werden.');
      }

      const uploadResponse = await uploadViaSignedUrl({
        file,
        contentType,
        url: signedResponse.data.signedUrl
      });

      if (!uploadResponse || uploadResponse.status < 200 || uploadResponse.status >= 300) {
        throw new Error('Datei konnte nicht hochgeladen werden.');
      }

      const saveResponse = await saveApi(profileId, {
        name: file.name,
        path: signedResponse.data.key,
        fileSize: file.size,
        fileType: file.type
      });

      if (!saveResponse?.success) {
        throw new Error(saveResponse?.message || 'Dokument konnte nicht gespeichert werden.');
      }

      const savedFile = saveResponse?.data?.file || {};

      updateEvidence(id, {
        status: 'uploaded',
        loading: false,
        name: file.name,
        path: signedResponse.data.key,
        fileSize: file.size,
        fileType: file.type,
        downloadUrl: savedFile.downloadUrl || savedFile.viewUrl || '',
        uploadedAt: new Date().toISOString(),
        error: ''
      });

      toast?.success('Dokument erfolgreich hochgeladen.');

      await onReload?.();
    } catch (error) {
      updateEvidence(id, {
        status: 'missing',
        loading: false,
        error: error?.message || 'Upload fehlgeschlagen.'
      });

      toast?.error(error?.message || 'Dokument konnte nicht hochgeladen werden.');
    } finally {
      setEvidence((previous) => ({
        ...previous,
        [id]: {
          ...(previous[id] || {}),
          loading: false
        }
      }));
    }
  };

  const handleMarkEvidence = (item) => {
    const current = evidence[item.id];
    const isMarked = current?.status === 'marked';

    updateEvidence(item.id, {
      status: isMarked ? 'missing' : 'marked',
      note: isMarked ? '' : 'Vom Bearbeiter vermerkt',
      markedAt: isMarked ? null : new Date().toISOString()
    });
  };

  const handleOpenDocument = (doc) => {
    if (doc?.downloadUrl) {
      window.open(doc.downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    toast?.error('Keine Vorschau-URL für dieses Dokument vorhanden.');
  };

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff' }}>
     
      {evidenceGroups.map((group) => (
        <EvidenceSection key={group.title} title={group.title}>
          {group.items.map((item, index) => (
            <Box
              key={item.id}
              id={`onboarding-evidence-${item.id}`}
              tabIndex={-1}
              sx={{
                scrollMarginTop: '100px',
                outline: 'none'
              }}>
              <EvidenceRow
                editMode={editMode}
                item={item}
                evidence={evidence[item.id]}
                highlighted={highlightedIds.includes(item.id)}
                onUpload={(file) => handleUpload(item.id, file)}
                onMark={() => handleMarkEvidence(item)}
                onPreview={() => handleOpenDocument(evidence[item.id])}
              />

              {index < group.items.length - 1 && <Divider sx={{ borderColor: '#e0e0e0' }} />}
            </Box>
          ))}
        </EvidenceSection>
      ))}

      <Box>
        {permitDocuments && groupedDocuments?.length > 0 && (
          <Box mt={1}>
            {groupedDocuments.map((group) => (
              <EvidenceSection key={group.group} title={group.groupLabel}>
                {group.documents.map((document, index) => (
                  <Box
                    key={document.key}
                    id={`onboarding-permit-${document.key}`}
                    tabIndex={-1}
                    sx={{
                      scrollMarginTop: '100px',
                      outline: 'none'
                    }}>
                    <PermitDocumentRow
                      editMode={editMode}
                      document={document}
                      onUpload={(event) => handlePermitDocumentUpload(event, document)}
                      onPreview={() => handleOpenDocument(document)}
                    />

                    {index < group.documents.length - 1 && (
                      <Divider sx={{ borderColor: '#e0e0e0' }} />
                    )}
                  </Box>
                ))}
              </EvidenceSection>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export function EvidenceSection({ title, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        bgcolor: '#fff',
        borderRadius: 1,
        border: '1px solid #f0f0f0',
        boxShadow: '0 1px 5px rgba(0,0,0,0.04)',
        p: 1.25,
        mb: 1
      }}>
      <Typography fontSize={13} fontWeight={700} sx={{ mb: 1 }}>
        {title}
      </Typography>

      <Stack spacing={0}>{children}</Stack>
    </Paper>
  );
}

function EvidenceRow({
  item,
  evidence = {},
  highlighted = false,
  onUpload,
  onMark,
  onPreview,
  editMode
}) {
  const inputRef = useRef(null);

  const isUploaded = evidence.status === 'uploaded';
  const isMarked = evidence.status === 'marked';
  const isLoading = evidence.loading || evidence.status === 'uploading';

  const statusLabel = isUploaded ? 'Vorhanden' : 'Fehlt';

  const formatDate = (date) => {
    if (!date) return '';

    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  };

  const noteText = isUploaded
    ? `vermerkt am ${
        formatDate(evidence.uploadedAt || evidence.createdAt) || formatDate(new Date())
      }${evidence.name ? ` · ${evidence.name}` : ''}`
    : isMarked
      ? evidence.note || 'Vom Bearbeiter vermerkt'
      : 'kein Vermerk';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.6,
        minHeight: 48,
        borderLeft: highlighted ? '3px solid #eaaa00' : '3px solid transparent',
        borderRadius: 0.5,
        bgcolor: highlighted && !isUploaded ? '#fffbec' : '#fff',
        transition: 'background-color 0.2s ease',
        flexWrap: { xs: 'wrap', md: 'nowrap' }
      }}>
      {/* Status pill */}
      <Box
        sx={{
          width: 104,
          flex: '0 0 104px'
        }}>
        <Chip
          label={statusLabel}
          size="small"
          variant={isUploaded ? 'filled' : 'outlined'}
          sx={{
            width: '100%',
            height: 25,
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 600,
            bgcolor: isUploaded ? '#20c779' : 'transparent',
            color: isUploaded ? '#fff' : '#111',
            borderColor: isUploaded ? '#20c779' : '#c5c5c5',
            '& .MuiChip-label': {
              px: 1
            }
          }}
        />
      </Box>

      {/* Document title and note */}
      <Box
        sx={{
          flex: '1 1 auto',
          minWidth: 160,
          overflow: 'hidden'
        }}>
        <Typography
          sx={{
            fontSize: 14,
            lineHeight: 1.35,
            fontWeight: 400,
            color: '#111',
            overflowWrap: 'anywhere'
          }}>
          {item.title}
        </Typography>

        <Typography
          sx={{
            fontSize: 14,
            lineHeight: 1.3,
            color: '#999',
            overflowWrap: 'anywhere'
          }}>
          {isLoading ? 'Dokument wird hochgeladen …' : noteText}
        </Typography>

        {evidence.error && (
          <Typography sx={{ fontSize: 11, color: 'error.main', mt: 0.25 }}>
            {evidence.error}
          </Typography>
        )}
      </Box>

      {/* Actions */}
      <Stack
        direction="row"
        spacing={0.75}
        alignItems="center"
        justifyContent="flex-end"
        sx={{
          flex: '0 0 auto',
          ml: { xs: 0, md: 1 },
          width: { xs: '100%', md: 'auto' },
          flexWrap: 'wrap'
        }}>
        {isLoading ? (
          <Button
            size="small"
            variant="outlined"
            disabled
            startIcon={<CircularProgress size={13} />}
            sx={actionButtonSx}>
            Upload läuft
          </Button>
        ) : (
          <>
            {isUploaded && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Visibility />}
                onClick={onPreview}
                sx={actionButtonSx}>
                Vorschau
              </Button>
            )}

            <input
              ref={inputRef}
              type="file"
              hidden
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) {
                  onUpload(file);
                }

                event.target.value = '';
              }}
            />
            {editMode && (

              <Button
              size="small"
              variant="outlined"
              startIcon={<UploadFile />}
              onClick={() => inputRef.current?.click()}
              sx={actionButtonSx}>
              {isUploaded ? 'Datei ersetzen' : 'Hochladen'}
            </Button>
              )}
            {/* 
            <Button
              size="small"
              variant="contained"
              startIcon={isMarked ? <Edit /> : <Add />}
              onClick={onMark}
              sx={{
                ...actionButtonSx,
                bgcolor: '#1686d9',
                color: '#fff',
                borderColor: '#1686d9',
                boxShadow: '0 2px 4px rgba(0,0,0,0.12)',
                '&:hover': {
                  bgcolor: '#0874c5',
                  borderColor: '#0874c5'
                }
              }}>
              {isMarked ? 'Vermerk ändern' : 'Nachweis vermerken'}
            </Button> */}
          </>
        )}
      </Stack>
    </Box>
  );
}

const actionButtonSx = {
  minHeight: 28,
  px: 1.25,
  py: 0.25,
  borderRadius: 0.75,
  fontSize: 12,
  fontWeight: 500,
  textTransform: 'none',
  whiteSpace: 'nowrap',
  boxShadow: 'none',
  '& .MuiButton-startIcon': {
    mr: 0.75,
    '& > *:nth-of-type(1)': {
      fontSize: 15
    }
  }
};

function PermitDocumentRow({ document, onUpload, onPreview, editMode }) {
  const inputRef = useRef(null);

  const isUploaded = Boolean(document.uploaded) || Boolean(document.downloadUrl);

  const isLoading = Boolean(document.loading);

  const formatDate = (date) => {
    if (!date) return '';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '';

    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(parsedDate);
  };

  const noteText = isUploaded
    ? `vermerkt am ${
        formatDate(document.uploadedAt) || formatDate(new Date())
      }${document.name ? ` · ${document.name}` : ''}`
    : 'kein Vermerk';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.6,
        minHeight: 48,
        borderLeft: '3px solid transparent',
        borderRadius: 0.5,
        bgcolor: '#fff',
        transition: 'background-color 0.2s ease',
        flexWrap: { xs: 'wrap', md: 'nowrap' }
      }}>
      {/* Status: same design as EvidenceRow */}
      <Box
        sx={{
          width: 104,
          flex: '0 0 104px'
        }}>
        <Chip
          label={isUploaded ? 'Vorhanden' : 'Fehlt'}
          size="small"
          variant={isUploaded ? 'filled' : 'outlined'}
          sx={{
            width: '100%',
            height: 25,
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 600,
            bgcolor: isUploaded ? '#20c779' : 'transparent',
            color: isUploaded ? '#fff' : '#111',
            borderColor: isUploaded ? '#20c779' : '#c5c5c5',
            '& .MuiChip-label': {
              px: 1
            }
          }}
        />
      </Box>

      {/* Document title and metadata */}
      <Box
        sx={{
          flex: '1 1 auto',
          minWidth: 160,
          overflow: 'hidden'
        }}>
        <Typography
          sx={{
            fontSize: 14,
            lineHeight: 1.35,
            fontWeight: 400,
            color: '#111',
            overflowWrap: 'anywhere'
          }}>
          {document.label}
        </Typography>

        <Typography
          sx={{
            fontSize: 14,
            lineHeight: 1.3,
            color: '#999',
            overflowWrap: 'anywhere'
          }}>
          {isLoading ? 'Dokument wird hochgeladen …' : noteText}
        </Typography>
      </Box>

      {/* Actions: same button styling as EvidenceRow */}
      <Stack
        direction="row"
        spacing={0.75}
        alignItems="center"
        justifyContent="flex-end"
        sx={{
          flex: '0 0 auto',
          ml: { xs: 0, md: 1 },
          width: { xs: '100%', md: 'auto' },
          flexWrap: 'wrap'
        }}>
        {isLoading ? (
          <Button
            size="small"
            variant="outlined"
            disabled
            startIcon={<CircularProgress size={13} />}
            sx={actionButtonSx}>
            Upload läuft
          </Button>
        ) : (
          <>
            {isUploaded && document.downloadUrl && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Visibility />}
                onClick={onPreview}
                sx={actionButtonSx}>
                Vorschau
              </Button>
            )}

            <input
              ref={inputRef}
              type="file"
              hidden
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(event) => {
                if (event.target.files?.[0]) {
                  onUpload(event);
                } else {
                  event.target.value = '';
                }
              }}
            />
            {editMode && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<UploadFile />}
                onClick={() => inputRef.current?.click()}
                sx={actionButtonSx}>
                {isUploaded ? 'Datei ersetzen' : 'Hochladen'}
              </Button>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
