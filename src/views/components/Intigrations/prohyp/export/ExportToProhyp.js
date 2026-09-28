'use client';

import React, { useEffect, useState } from 'react';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {
  Stack,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  CircularProgress,
  FormLabel,
  Typography
} from '@mui/material';

import ModalHeader from '@/views/components/molecules/ModalHeader';
import { ProhypIntigrationLists, exportToProhyp } from '@/services/api/private/Intigrations';
import { toast } from 'react-toastify';
import { exportDataProhypApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';

function ExportToProhyp({ application, close, seriveType = 'BAUFI_SMART' }) {
  return (
    <Stack direction="column" height="100vh" gap={3}>
      {/* Header */}
      <Box>
        <ModalHeader title={<Translations text="EASYBAUFI.EXPORT_TO_PROHYP" />} close={close} />
      </Box>

      {/* Form */}
      <Box height={'100%'}>
        <ProhypExportForm application={application} seriveType={seriveType} onCancel={close} />
      </Box>
    </Stack>
  );
}

export default ExportToProhyp;

/**
 * Prohyp Export Form
 */
const ProhypExportForm = ({ application, seriveType, onCancel }) => {
  const [integrations, setIntegrations] = useState([]);
  const [loadingIntegrations, setLoadingIntegrations] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportRes, setExportedRes] = useState(null);

  // Selected integration ID
  const [access, setAccess] = useState('');

  const [applicationType, setApplicationType] = useState('BAUFI');

  const [advisorCode, setAdvisorCode] = useState('');

  const [isTestApplication, setIsTestApplication] = useState(false);

  /**
   * Get Prohyp integration accounts
   */
  const getProhypAccountList = async () => {
    try {
      setLoadingIntegrations(true);

      const res = await ProhypIntigrationLists();

      if (res?.success) {
        const integrationList = res?.data?.integrations || [];

        setIntegrations(integrationList);

        // Select first account by default
        if (integrationList.length > 0) {
          setAccess(integrationList[0]._id);
        }
      } else {
        toast.error('Failed to get integration accounts');
      }
    } catch (error) {
      console.error('Failed to get Prohyp integrations:', error);

      toast.error('Failed to get integration accounts');
    } finally {
      setLoadingIntegrations(false);
    }
  };

  /**
   * Load integrations when component mounts
   */
  useEffect(() => {
    getProhypAccountList();
  }, []);

  /**
   * Export application to Prohyp
   */
  const handleExport = async () => {
    if (!access) {
      toast.error('Please select an eHyp account');
      return;
    }

    try {
      setExportLoading(true);

      const payload = {
        applicationId: application?._id,

        integrationId: access,

        applicationType,

        advisorCode: advisorCode?.trim() || null,

        isTestApplication,

        serviceType: seriveType
      };

      const res = await exportDataProhypApi(application?._id, payload);

      if (res?.success) {
        setExportedRes(res?.data);
        toast.success(
          isTestApplication ? 'Testvorgang successfully created' : 'Vorgang successfully created'
        );
      } else {
        toast.error(res?.message || 'Failed to create Prohyp Vorgang');
      }
    } catch (error) {
      console.error('Prohyp export error:', error);

      toast.error(error?.response?.data?.message || 'Failed to create Prohyp Vorgang');
    } finally {
      setExportLoading(false);
    }
  };

  /**
   * Get selected integration
   */
  const selectedIntegration = integrations.find((item) => item._id === access);

  if (exportRes && !exportLoading) {
    return (
      <ProhypExportResult
        caseNumber={exportRes?.mortgageIntentId}
        easyFinReference={exportRes?.caseId}
        persons={exportRes?.persons}
        properties={exportRes?.estates}
        assignment={exportRes?.location}
        isTestApplication={isTestApplication}
        close={onCancel}
      />
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        px: 2,
        py: 1,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
      <Box>
        {/* Description */}
        {/* <Typography
        sx={{
          fontSize: 16,
          fontWeight: 600,
          color: '#777',
          lineHeight: 1.05,
          mb: 2
        }}>
        Fall {application?.caseNumber || application?._id} wird als Vorgang bei Prohyp/eHyp
        angelegt.
        <br />
        Antragsteller, Kinder und Objekte kommen aus der Pro-Akte – dort
        <br />
        liegen Haushalt, Güterstand und Beschäftigung, die eHyp verlangt.
      </Typography> */}

        {/* eHyp Zugang */}
        <FormControl
          fullWidth
          size="small"
          sx={{ mb: 3 }}
          disabled={loadingIntegrations || integrations.length === 0}>
          <FormLabel className="form-label">eHyp-Zugang</FormLabel>

          <Select
            value={access}
            onChange={(e) => setAccess(e.target.value)}
            renderValue={(selected) => {
              const integration = integrations.find((item) => item._id === selected);

              if (!integration) {
                return 'eHyp-Zugang';
              }

              return `${integration.name} · ${
                integration.environment === 'dev' ? 'entwicklung' : 'produktion'
              } · Firma ${integration.firmId}`;
            }}>
            {loadingIntegrations ? (
              <MenuItem disabled>
                <CircularProgress size={18} sx={{ mr: 1 }} />
                Lade eHyp-Zugänge...
              </MenuItem>
            ) : integrations.length === 0 ? (
              <MenuItem disabled>Keine eHyp-Zugänge gefunden</MenuItem>
            ) : (
              integrations.map((integration) => (
                <MenuItem key={integration._id} value={integration._id}>
                  {integration.name} ·{' '}
                  {integration.environment === 'dev' ? 'entwicklung' : 'produktion'} · Firma{' '}
                  {integration.firmId}
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        {/* Application Type + Advisor */}
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            alignItems: 'flex-start'
          }}>
          {/* Application Type */}
          <FormControl size="small" sx={{ flex: 1 }}>
            <FormLabel className="form-label">Vorgangsart</FormLabel>

            <Select value={applicationType} onChange={(e) => setApplicationType(e.target.value)}>
              <MenuItem value="BAUFI">Baufinanzierung</MenuItem>

              <MenuItem value="BAUSPAR">Bausparen</MenuItem>
            </Select>
          </FormControl>

          {/* Advisor Code */}
          <Box sx={{ flex: 1 }}>
            <FormControl size="small" sx={{ flex: 1 }} fullWidth>
              <FormLabel className="form-label">Beraterkennung</FormLabel>
              <TextField
                fullWidth
                size="small"
                label="SR..."
                value={advisorCode}
                onChange={(e) => setAdvisorCode(e.target.value)}
              />

              <Typography
                sx={{
                  fontSize: 12,
                  color: '#888',
                  lineHeight: 1.35,
                  mt: 0.5
                }}>
                Leer = wird automatisch über deine E-Mail
                <br />
                ermittelt; ohne Treffer vermeide
                <br />
                Verortung.
              </Typography>
            </FormControl>
          </Box>
        </Box>

        {/* Test Application */}
        <Box
          sx={{
            borderRadius: 1,
            minHeight: 66,
            display: 'flex',
            alignItems: 'center',
            mt: 2,
            mb: 2
          }}>
          <Switch
            checked={isTestApplication}
            onChange={(e) => setIsTestApplication(e.target.checked)}
            size="small"
            sx={{
              mr: 1,
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: '#1976d2'
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: '#1976d2'
              }
            }}
          />

          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 600,
              color: '#444'
            }}>
            Als Testvorgang markieren (Standard: echter Vorgang)
          </Typography>
        </Box>
      </Box>
      {/* Buttons */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} mt={'auto'}>
        {/* Cancel */}

        {/* Export */}
        <Button
          variant="contained"
          onClick={handleExport}
          disabled={loadingIntegrations || exportLoading || !access}>
          {exportLoading ? (
            <CircularProgress size={20} sx={{ color: '#fff' }} />
          ) : isTestApplication ? (
            'Testvorgang anlegen'
          ) : (
            'Vorgang bei Prohyp anlegen'
          )}
        </Button>
        <Button variant="outlined" color="error" onClick={onCancel}>
          Abbrechen
        </Button>
      </Stack>
    </Box>
  );
};

const ProhypExportResult = ({
  caseNumber = '101184431',
  easyFinReference = '102397',
  persons = 1,
  properties = 1,
  assignment = 'COMPANY',
  isTestApplication,
  close
}) => {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 500
      }}>
      {/* Success / Test case message */}
      {isTestApplication && (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              backgroundColor: '#fff0df',
              borderRadius: 1,
              px: 1.5,
              py: 1.25,
              mb: 1.5
            }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                border: '1px solid #ff8a24',
                borderRadius: 0.75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
              <WarningAmberOutlinedIcon
                sx={{
                  fontSize: 19,
                  color: '#ff8a24'
                }}
              />
            </Box>

            <Typography
              sx={{
                fontSize: 15,
                fontWeight: 600,
                color: '#ff8a24'
              }}>
              <Translations text="EASYBAUFI.TEST_CASE_CREATED" />
            </Typography>
          </Box>
        </>
      )}
      {!isTestApplication && (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              backgroundColor: 'rgba(40, 199, 111, 0.16)',
              borderRadius: 1,
              px: 1.5,
              py: 1.25,
              mb: 1.5
            }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                border: '1px solid rgba(40, 199, 111, 0.16)',
                borderRadius: 0.75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
              <WarningAmberOutlinedIcon
                sx={{
                  fontSize: 19,
                  color: 'rgb(40, 199, 111)'
                }}
              />
            </Box>

            <Typography
              sx={{
                fontSize: 15,
                fontWeight: 600,
                color: 'rgb(40, 199, 111)'
              }}>
              <Translations text="EASYBAUFI.ACTUAL_CASE_CREATED" />
            </Typography>
          </Box>
        </>
      )}

      {/* Result details */}
      <Stack
        spacing={0.25}
        sx={{
          mb: 1.5
        }}>
        <ResultRow label={<Translations text="EASYBAUFI.EHYp_CASE_NUMBER" />} value={caseNumber} />

        <ResultRow
          label={<Translations text="EASYBAUFI.EASYFIN_REFERENCE" />}
          value={easyFinReference}
        />

        <ResultRow
          label={<Translations text="EASYBAUFI.SUBMITTED_DATA" />}
          value={
            `${persons} ` +
            `${persons === 1 ? 'Person' : 'Personen'}, ` +
            `${properties} ` +
            `${properties === 1 ? 'Objekt' : 'Objekte'}`
          }
        />

        <ResultRow label={<Translations text="EASYBAUFI.ASSIGNMENT" />} value={assignment} />
      </Stack>

      <Stack direction={'row'} alignItems={'flex-end'}>
        <Button variant="contained" sx={{ marginTop: '16px' }} onClick={close}>
          <Translations text="EASYBAUFI.CLOSE" />
        </Button>
      </Stack>
    </Box>
  );
};

const ResultRow = ({ label, value }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2
      }}>
      <Typography
        component="div"
        sx={{
          fontSize: 16,
          fontWeight: 600,
          color: '#888',
          lineHeight: 1.3
        }}>
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 16,
          fontWeight: 600,
          color: '#333',
          textAlign: 'right',
          lineHeight: 1.3
        }}>
        {value}
      </Typography>
    </Box>
  );
};
