import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  FormLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';

import { useFormik } from 'formik';
import * as Yup from 'yup';
import { EurospaceIntigrationLists, ExportLists } from '@/services/api/private/Intigrations';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { aimportDocument } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';

function ImportDocument({ close, applicationId, reload }) {
  const [exportLists, setExportLists] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

      if (!values.exportListId && !values.integrationId) {
        errors.exportListId = 'Please select an export list or integration';
        errors.integrationId = 'Please select an export list or integration';
      }

      if (values.integrationId && !values.caseId.trim()) {
        errors.caseId = 'Please enter Case ID';
      }

      return errors;
    },

    onSubmit: async (values) => {
      try {
        setSubmitting(true);

        const payload = {};

        if (values.exportListId) {
          payload.exportListId = values.exportListId;
        } else if (values.integrationId) {
          payload.integrationId = values.integrationId;
          payload.caseId = values.caseId.trim();
        }

        const response = await aimportDocument(applicationId, payload);

        if (response?.success) {
          if (response?.data && Array.isArray(response.data) && response.data?.length) {
            toast.success('Dokument erfolgreich abgerufen');
          }
          if (response?.data && Array.isArray(response.data) && response.data?.length === 0) {
            toast.success('Es wurde kein Dokument zum Abrufen gefunden');
          }
          close?.(response);
          reload((prev) => !prev);
        } else {
          toast.error('Dokumente konnten nicht abgerufen werden');
        }
      } catch (error) {
        console.error('Import document failed:', error);
      } finally {
        setSubmitting(false);
      }
    }
  });

  const handleExportChange = (event) => {
    const value = event.target.value;

    formik.setFieldValue('exportListId', value);

    if (value) {
      formik.setFieldValue('integrationId', '');
      formik.setFieldValue('caseId', '');
    }
  };

  const handleIntegrationChange = (event) => {
    const value = event.target.value;

    formik.setFieldValue('integrationId', value);

    if (value) {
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
      <Stack direction={'column'} gap={4} sx={{ height: '100%' }}>
        <ModalHeader title={<Translations text="EASYBAUFI.IMPORT_DOCUMENT" />} close={close} />
        <Box
          sx={{
            p: 3,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
          <Box>
            {/* Export List */}
            <FormControl
              fullWidth
              margin="normal"
              error={Boolean(formik.touched.exportListId) && Boolean(formik.errors.exportListId)}
              disabled={Boolean(formik.values.integrationId)}>
              <FormLabel className="form-label">
                <Translations text="EASYBAUFI.IMPORT_EXPORT_LIST" />
              </FormLabel>

              <Select
                size="small"
                labelId="export-list-label"
                id="exportListId"
                name="exportListId"
                value={formik.values.exportListId}
                label="Export List"
                onChange={handleExportChange}
                onBlur={formik.handleBlur}>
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

            {/* Divider / alternative */}
            <Box
              sx={{
                textAlign: 'center',
                my: 2,
                color: 'text.secondary'
              }}>
              <Translations text="EASYBAUFI.OR" />
            </Box>

            {/* Integration */}
            <FormControl
              fullWidth
              margin="normal"
              disabled={Boolean(formik.values.exportListId)}
              error={Boolean(formik.touched.integrationId) && Boolean(formik.errors.integrationId)}>
              <FormLabel className="form-label">Europace Integration</FormLabel>

              <Select
                size="small"
                name="integrationId"
                value={formik.values.integrationId}
                onChange={handleIntegrationChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="">
                  <>Select Integration</>
                </MenuItem>

                {integrations.map((integration) => (
                  <MenuItem key={integration._id} value={integration._id}>
                    {integration.settings?.label}
                    {integration.settings?.partnerId ? ` (${integration.settings.partnerId})` : ''}
                  </MenuItem>
                ))}
              </Select>

              {formik.touched.integrationId && formik.errors.integrationId && (
                <FormHelperText>{formik.errors.integrationId}</FormHelperText>
              )}
            </FormControl>

            {/* Case ID */}
            <FormControl fullWidth sx={{ marginTop: '8px' }}>
              <FormLabel className="form-label">Case Id</FormLabel>

              <TextField
                size="small"
                fullWidth
                name="caseId"
                value={formik.values.caseId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={Boolean(formik.values.exportListId)}
                error={Boolean(formik.touched.caseId) && Boolean(formik.errors.caseId)}
                helperText={formik.touched.caseId && formik.errors.caseId}
              />
            </FormControl>
          </Box>
          {/* Actions */}
          <Box display="flex" justifyContent="space-between" gap={2} mt={'auto'}>
            <Button type="button" variant="outlined" color='error' onClick={close} disabled={submitting}>
              <Translations text="COMMON.CANCEL" />
            </Button>

            <Button type="submit" variant="contained" disabled={submitting}>
              <Translations text="COMMON.SUBMIT" />
              {submitting && <CircularProgress size={22} />}
            </Button>
          </Box>
        </Box>
      </Stack>
      <ToastContainer position="bottom-left" />
    </form>
  );
}

export default ImportDocument;
