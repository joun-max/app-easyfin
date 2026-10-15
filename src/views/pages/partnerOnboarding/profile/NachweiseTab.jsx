import { useRef, useState } from 'react';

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
  profileId,
  generateSignedUrl,
  uploadViaSignedUrl,
  documentApis = {},
  toast,
  maxSizeInMB = 10,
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
      }else{
        initial[id] = {
          ...doc,
          loading: false
        };
      }
    });

    return initial;
  });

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
            <Box key={item.id}>
              <EvidenceRow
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

function EvidenceRow({ item, evidence = {}, highlighted = false, onUpload, onMark, onPreview }) {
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

            <Button
              size="small"
              variant="outlined"
              startIcon={<UploadFile />}
              onClick={() => inputRef.current?.click()}
              sx={actionButtonSx}>
              {isUploaded ? 'Datei ersetzen' : 'Hochladen'}
            </Button>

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
            </Button>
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
