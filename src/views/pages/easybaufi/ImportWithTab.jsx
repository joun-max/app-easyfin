import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  FormLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tabs,
  Tab
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { EurospaceIntigrationLists, ExportLists } from '@/services/api/private/Intigrations';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { aimportDocument } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';

function ImportDocumentWithTab({ close, applicationId, reload }) {
  const [exportLists, setExportLists] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 0 = Export List
  // 1 = Europace Integration
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [exportResponse, integrationResponse] = await Promise.all([
          ExportLists(applicationId),
          EurospaceIntigrationLists()
        ]);

        setExportLists(exportResponse?.data || []);
        setIntegrations(integrationResponse?.data?.integrations || []);
      } catch (error) {
        console.error('Failed to load import data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (applicationId) {
      fetchData();
    }
  }, [applicationId]);

  const formik = useFormik({
    initialValues: {
      exportListId: '',
      integrationId: '',
      caseId: ''
    },

    validate: (values) => {
      const errors = {};

      if (activeTab === 0) {
        // Export List validation
        if (!values.exportListId) {
          errors.exportListId = 'Please select an export list';
        }
      }

      if (activeTab === 1) {
        // Europace Integration validation
        if (!values.integrationId) {
          errors.integrationId = 'Please select an integration';
        }

        if (!values.caseId?.trim()) {
          errors.caseId = 'Please enter Case ID';
        }
      }

      return errors;
    },

    onSubmit: async (values) => {
      try {
        setSubmitting(true);

        const payload = {};

        if (activeTab === 0) {
          payload.exportListId = values.exportListId;
        }

        if (activeTab === 1) {
          payload.integrationId = values.integrationId;
          payload.caseId = values.caseId.trim();
        }

        const response = await aimportDocument(applicationId, payload);

        if (response?.success) {
          if (Array.isArray(response?.data) && response.data.length) {
            toast.success('Dokument erfolgreich abgerufen');
          }

          if (Array.isArray(response?.data) && response.data.length === 0) {
            toast.success('Es wurde kein Dokument zum Abrufen gefunden');
          }

          close?.(response);
          reload((prev) => !prev);
        } else {
          toast.error('Dokumente konnten nicht abgerufen werden');
        }
      } catch (error) {
        console.error('Import document failed:', error);
        toast.error('Dokumente konnten nicht abgerufen werden');
      } finally {
        setSubmitting(false);
      }
    }
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);

    // Clear validation when switching tabs
    formik.setTouched({});

    // Optional: clear values from the inactive import type
    if (newValue === 0) {
      formik.setFieldValue('integrationId', '');
      formik.setFieldValue('caseId', '');
    } else {
      formik.setFieldValue('exportListId', '');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <CircularProgress />
      </Box>
    );
  }

  const hasExportLists = exportLists.length > 0;

  return (
    <form onSubmit={formik.handleSubmit} style={{ height: '100%' }}>
      <Stack direction="column" gap={4} sx={{ height: '100%' }}>
        <ModalHeader title={<Translations text="EASYBAUFI.IMPORT_DOCUMENT" />} close={close} />

        <Box
          sx={{
            px: 3,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
              <Tab label="Export List" />
              <Tab label="Europace Integration" />
            </Tabs>
          </Box>

          {/* Tab Content */}
          <Box sx={{ pt: 3 }}>
            {/* =========================
                EXPORT LIST TAB
            ========================== */}
            {activeTab === 0 && (
              <FormControl
                fullWidth
                error={Boolean(formik.touched.exportListId) && Boolean(formik.errors.exportListId)}>
                <FormLabel className="form-label">
                  <Translations text="EASYBAUFI.IMPORT_EXPORT_LIST" />
                </FormLabel>

                <Select
                  size="small"
                  id="exportListId"
                  name="exportListId"
                  value={formik.values.exportListId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  displayEmpty>
                  <MenuItem value="">
                    <em>Select Export List</em>
                  </MenuItem>

                  {hasExportLists &&
                    exportLists.map((item) => (
                      <MenuItem key={item._id} value={item._id}>
                        {item.caseId}
                      </MenuItem>
                    ))}
                </Select>

                {formik.touched.exportListId && formik.errors.exportListId && (
                  <FormHelperText>{formik.errors.exportListId}</FormHelperText>
                )}
              </FormControl>
            )}

            {/* =========================
                EUROPACE INTEGRATION TAB
            ========================== */}
            {activeTab === 1 && (
              <Stack spacing={2}>
                {/* Integration */}
                <FormControl
                  fullWidth
                  error={
                    Boolean(formik.touched.integrationId) && Boolean(formik.errors.integrationId)
                  }>
                  <FormLabel className="form-label">Europace Integration</FormLabel>

                  <Select
                    size="small"
                    name="integrationId"
                    value={formik.values.integrationId}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    displayEmpty>
                    <MenuItem value="">
                      <em>Select Integration</em>
                    </MenuItem>

                    {integrations.map((integration) => (
                      <MenuItem key={integration._id} value={integration._id}>
                        {integration.settings?.label}

                        {integration.settings?.partnerId
                          ? ` (${integration.settings.partnerId})`
                          : ''}
                      </MenuItem>
                    ))}
                  </Select>

                  {formik.touched.integrationId && formik.errors.integrationId && (
                    <FormHelperText>{formik.errors.integrationId}</FormHelperText>
                  )}
                </FormControl>

                {/* Case ID */}
                <FormControl
                  fullWidth
                  error={Boolean(formik.touched.caseId) && Boolean(formik.errors.caseId)}>
                  <FormLabel className="form-label">Case ID</FormLabel>

                  <TextField
                    size="small"
                    fullWidth
                    name="caseId"
                    value={formik.values.caseId}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={Boolean(formik.touched.caseId) && Boolean(formik.errors.caseId)}
                    helperText={formik.touched.caseId && formik.errors.caseId}
                  />
                </FormControl>
              </Stack>
            )}
          </Box>

          {/* Actions */}
          <Box display="flex" justifyContent="space-between" gap={2} mt="auto" pt={3}>
            <Button
              type="button"
              variant="outlined"
              color="error"
              onClick={close}
              disabled={submitting}>
              <Translations text="COMMON.CANCEL" />
            </Button>

            <Button type="submit" variant="contained" disabled={submitting}>
              <Translations text="COMMON.SUBMIT" />

              {submitting && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
            </Button>
          </Box>
        </Box>
      </Stack>

      <ToastContainer position="bottom-left" />
    </form>
  );
}

export default ImportDocumentWithTab;
