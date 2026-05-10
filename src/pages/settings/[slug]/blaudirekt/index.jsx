import React, { act, useEffect, useState } from 'react';

import { useFormik } from 'formik';
import {
  Paper,
  Button,
  Stack,
  Typography,
  Box,
  TextField,
  FormControl,
  CircularProgress,
  Grid,
  Card,
  Chip,
  Divider,
  IconButton,
  Alert,
  AlertTitle,
  FormHelperText
} from '@mui/material';
import BlauDirect from '@/images/BD.png';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import Image from 'next/image';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  blaudirektAccountAdd,
  blauDirektAccountList,
  editIntegations,
  removeIntegrationApi,
  ValidateblaudirektJSON
} from '@/services/api/private/Intigrations';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import { Trans, useTranslation } from 'react-i18next';
import { t } from 'i18next';

function Index() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [removeLoading, setRemoveLoading] = useState(false);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [activeIntegration, setActiveIntegration] = useState(null);
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  const getAccounts = async () => {
    try {
      setLoading(true);
      let resa = await blauDirektAccountList();
      if (resa && resa.success) {
        setIntigrationAccounts(resa.data?.integrations || []);
      } else {
        toast.error('Failed to fetch accounts');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  const removeIntegration = async (id) => {
    setRemoveLoading(true);
    try {
      let res = await removeIntegrationApi(id);
      if (res && res.success) {
        let updatedAccounts = intigrationAccounts.filter((acc) => acc._id !== id);
        setIntigrationAccounts(updatedAccounts);
      } else {
        toast.error('Failed to remove account');
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to remove account');
    } finally {
      setRemoveLoading(false);
    }
  };
  const editIntegration = (id) => {
    setActiveIntegration(intigrationAccounts.find((acc) => acc._id === id));
    setAccountModal(true);
  };

  const handleModalClose = () => {
    setActiveIntegration(null);
    setAccountModal(false);
  };

  useEffect(() => {
    getAccounts();
  }, [reload]);

  return (
    <Box>
      <Stack direction={'row'} alignItems={'center'} mb={5}>
        <Stack direction={'row'} alignItems={'center'} gap={3}>
          <Image
            src={BlauDirect}
            width={50}
            height={50}
            alt="icon"
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '3px'
            }}
          />
          <Typography as="h5" variant="h5">
            <Translations text="SETTINGS.BLAUDIREKT_INTEGRATION_ACCOUNT" />
          </Typography>
        </Stack>

        <Box ml="auto">
          <Button variant="outlined" size="small" onClick={() => setAccountModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={15}
              height={15}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M8 1.75a.75.75 0 0 1 .75.75v4.75h4.75a.75.75 0 0 1 0 1.5H8.75v4.75a.75.75 0 0 1-1.5 0V8.75H2.5a.75.75 0 0 1 0-1.5h4.75V2.5A.75.75 0 0 1 8 1.75"
                clipRule="evenodd"></path>
            </svg>{' '}
            <Translations text="SETTINGS.ADD_NEW_ACCOUNT" />
          </Button>
        </Box>
      </Stack>

      {loading ? (
        <Stack
          direction={'column'}
          mt={3}
          justifyContent="center"
          alignItems={'center'}
          height={'40vh'}>
          <CircularProgress />
        </Stack>
      ) : intigrationAccounts.length === 0 ? (
        <Stack
          direction={'column'}
          mt={3}
          justifyContent="center"
          alignItems={'center'}
          height={'40vh'}>
          <Typography textAlign={'center'} variant="h4" as="h4">
            <Translations text="SETTINGS.NO_ACCOUNT_FOUND" />
          </Typography>
        </Stack>
      ) : (
        <Stack direction={'row'} alignItems={'center'} gap={4} flexWrap={'wrap'}>
          {intigrationAccounts.map((account) => (
            <Box key={account.id}>
              <TokenInfo
                id={account?._id}
                data={account.serviceJson}
                name={account?.name}
                remove={removeIntegration}
                edit={editIntegration}
                removeLoading={removeLoading}
              />
            </Box>
          ))}
        </Stack>
      )}

      <MuiDrawer open={accountModal} onClose={handleModalClose}>
        <ModalHeader title={'Blau Direkt'} close={handleModalClose} />
        <BlauDirektForm
          close={handleModalClose}
          setReload={setReload}
          activeIntegration={activeIntegration}
        />
      </MuiDrawer>
      <ToastContainer position="bottom-left" />
    </Box>
  );
}
export default Index;

const BlauDirektForm = ({ close, setReload, activeIntegration }) => {
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [changeJson, setChangeJson] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);
  const formik = useFormik({
    initialValues: {
      name: '',
      json: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.name) {
        errors.name = t('ERRORS.FEILD_REQUIRED');
      }
      if (changeJson || !activeIntegration) {
        if (!values.json) {
          errors.json = t('ERRORS.FEILD_REQUIRED');
        } else {
          try {
            JSON.parse(values.json);
          } catch (e) {
            errors.json = t('ERRORS.INVALID_JSON_FORMAT');
          }
        }
      }

      return errors;
    },
    onSubmit: async (values) => {
      try {
        setLoading(true);
        let parsedJSON = {};
        if (values.json) {
          parsedJSON = JSON.parse(values.json);
          let validate = validateBlauDirektPayload(parsedJSON);

          if (validate.length > 0) {
            setErrors(validate);
            return false;
          }
        }
        const payload = {
          name: values.name,
          keys: {
            ...parsedJSON
          }
        };
        setValidating(true);

        let validateRes;
        if (Object.keys(parsedJSON).length > 0) {
          validateRes = await ValidateblaudirektJSON(parsedJSON);
        }
        if (Object.keys(parsedJSON).length > 0) {
          if (validateRes && validateRes?.success) {
            setValidating(false);
            setSaving(true);
          } else {
            toast.error(t('SETTINGS.VALIDATION_FAILED'));
            return false;
          }
        }

        if (activeIntegration) {
          let res = await editIntegations(activeIntegration?._id, payload);
          if (res && res.success) {
            setReload((prev) => !prev);
            close();
          } else {
            toast.error(t('SETTINGS.FAILED_TO_EDIT'));
          }
          return false;
        }
        if (validateRes && validateRes?.success) {
          setValidating(false);
          setSaving(true);
        } else {
          toast.error(t('SETTINGS.VALIDATION_FAILED'));
          return false;
        }

        let res = await blaudirektAccountAdd(payload);
        if (res && res.success) {
          setReload((prev) => !prev);
          setSaving(false);
          close();
          toast.success(t('SETTINGS.ACOUNT_ADDED_SUCCESSFULLY'));
        } else {
          toast.error(t('SETTINGS.FAILEDTO_ADD_ACOUNT'));
        }
      } catch (error) {
        toast.error(error?.message || 'An error occurred. Please check your JSON and try again.');
      } finally {
        setLoading(false);
        setValidating(false);
        setSaving(false);
      }
    }
  });

  useEffect(() => {
    if (activeIntegration) {
      formik.setFieldValue('name', activeIntegration.name);
    }
  }, [activeIntegration]);

  return (
    <Box mt={5}>
      <form onSubmit={formik.handleSubmit}>
        {/* Integration Name */}
        <FormControl fullWidth margin="normal">
          <Typography as="p" className="form-label">
            <Translations text="SETTINGS.INTEGRATION_NAME" />
          </Typography>
          <TextField
            size="small"
            fullWidth
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.errors.name}
          />
        </FormControl>
        {/* JSON Input */}
        <FormControl fullWidth margin="normal">
          <Stack direction="row" alignItems="center" mb={1} gap={2}>
            <Typography as="p" className="form-label">
              <Translations text="SETTINGS.SERVICE_ACCOUNT_JSON" />
            </Typography>
            <Box>
              {activeIntegration && !changeJson && (
                <IconButton size="small" color="primary" onClick={() => setChangeJson(true)}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
                    viewBox="0 0 24 24">
                    <g
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}>
                      <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                      <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                    </g>
                  </svg>
                </IconButton>
              )}
            </Box>
          </Stack>
          <TextField
            fullWidth
            multiline
            minRows={10}
            maxRows={20}
            label=""
            name="json"
            disabled={activeIntegration && !changeJson}
            value={formik.values.json}
            onChange={formik.handleChange}
            error={formik.touched.json && Boolean(formik.errors.json)}
            helperText={formik.errors.json || t('SETTINGS.PASTE_JSON-HERE')}
            placeholder='{
    "version": "**",
    "id": "**************",
    "issuer": "**************",
    "token_endpoint": "**************",
    "audience": "**************"}'
            sx={{
              '& .MuiInputBase-root.Mui-disabled': {
                backgroundColor: '#f5f5f5', // light grey background
                cursor: 'not-allowed'
              },
              '& .MuiInputBase-input.Mui-disabled': {
                WebkitTextFillColor: '#6b7280', // better disabled text color
                cursor: 'not-allowed'
              },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#e0e0e0'
              }
            }}
          />
        </FormControl>

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mt: 2 }}>
            <AlertTitle sx={{ fontSize: '16px' }}>
              <Translations text="SETTINGS.JSON_VALIDATION_ERROR" />
            </AlertTitle>
            <ul>
              {errors.map((err, index) => {
                return (
                  <FormHelperText error as="li" key={`${err.key}_${index}`}>
                    {err?.message}
                  </FormHelperText>
                );
              })}
            </ul>
          </Alert>
        )}
        <Button fullWidth type="submit" variant="contained" sx={{ mt: 2 }} disabled={loading}>
          {validating ? (
            <Translations text="SETTINGS.VALIDATING" />
          ) : saving ? (
            <Translations text="COMMON.SAVE" />
          ) : (
            <Translations text="COMMON.SUBMIT" />
          )}
          {loading && <CircularProgress size={16} sx={{ ml: 1 }} />}
        </Button>
      </form>
    </Box>
  );
};

function validateBlauDirektPayload(body) {
  const requiredFields = [
    'issuer',
    'token_endpoint',
    'audience',
    'grant_type',
    'sub',
    'scope',
    'jwk',
    'client_id',
    'client_secret',
    'create_at',
    'expires_at',
    'broker',
    'client'
  ];

  const errors = [];

  const addError = (field, message) => {
    errors.push({ field, message });
  };

  requiredFields.forEach((field) => {
    if (body[field] === undefined || body[field] === null) {
      addError(field, `${field} ${t('SETTINGS.IS_REQUIRED')}`);
    }
  });

  if (body.scope && !Array.isArray(body.scope)) {
    addError('scope', t('SETTINGS.SCOPE_MUST_ARRAY'));
  }

  const jwkFields = ['kid', 'kty', 'crv', 'd', 'x', 'y'];
  if (body.jwk) {
    jwkFields.forEach((f) => {
      if (!body.jwk[f]) {
        addError(`jwk.${f}`, `jwk.${f} ${t('SETTINGS.IS_REQUIRED')}`);
      }
    });
  }

  const brokerFields = ['id', 'parent_id', 'root_id', 'is_root'];
  if (body.broker) {
    brokerFields.forEach((f) => {
      if (body.broker[f] === undefined) {
        addError(`broker.${f}`, `broker.${f} ${t('SETTINGS.IS_REQUIRED')}`);
      }
    });
  }

  if (!body.client?.id) {
    addError('client.id', `client.id ${t('SETTINGS.IS_REQUIRED')}`);
  }

  if (body.create_at && isNaN(Date.parse(body.create_at))) {
    addError('create_at', t('SETTINGS.CREATE_AT_VALID'));
  }

  if (body.expires_at && isNaN(Date.parse(body.expires_at))) {
    addError('expires_at', t('SETTINGS.EXPIRE_AT_VALID'));
  }

  return errors;
}

function TokenInfo({ id, data, name, remove, removeLoading, edit }) {
  const [showAll, setShowAll] = useState(false);

  const visibleScopes = showAll ? data.scope : data.scope.slice(0, 2);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        width: 400,
        height: '260px'
      }}>
      <Stack
        spacing={2}
        sx={{
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: 'inherit',
          p: 2.5
        }}>
        {/* Header */}
        <Box>
          <Stack
            direction={'row'}
            justifyContent="space-between"
            alignItems="center"
            sx={{ marginBottom: '.75rem !important' }}>
            <Typography fontWeight={600} fontSize={16}>
              {name}
            </Typography>
            <Stack direction={'row'} justifyContent="space-between" alignItems="center">
              <IconButton color="primary" onClick={() => edit(id)}>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}>
                    <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                    <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                  </g>
                </svg>
              </IconButton>
              <IconButton color="error" onClick={() => remove(id)} disabled={removeLoading}>
                {removeLoading ? (
                  <CircularProgress size={14} />
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
                    viewBox="0 0 24 24">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                  </svg>
                )}
              </IconButton>
            </Stack>
          </Stack>

          {/* Version */}
          <Stack direction="row" justifyContent="space-between" mb={3}>
            <Typography color="text.secondary" variant="label2">
              Version
            </Typography>
            <Chip label={data.version} size="small" />
          </Stack>

          {/* Sub */}
          <Stack direction="row" justifyContent="space-between" mb={3}>
            <Typography color="text.secondary" variant="label2">
              Broker id
            </Typography>
            <Typography fontWeight={500}>{data?.broker?.id}</Typography>
          </Stack>

          {/* Scope */}
          <Box>
            <Typography color="text.secondary" mb={1} variant="label2">
              Scope
            </Typography>

            <Stack direction="row" flexWrap="wrap" gap={1}>
              {visibleScopes.map((item, i) => (
                <Chip key={i} label={item} size="small" variant="outlined" />
              ))}
            </Stack>

            {data.scope.length > 2 && (
              <Button
                size="small"
                onClick={() => setShowAll(!showAll)}
                sx={{ textTransform: 'none', mt: 1 }}>
                {showAll ? 'Show Less' : 'Show More'}
              </Button>
            )}
          </Box>
        </Box>
        <Box>
          <Divider sx={{ borderColor: '#9f9e9e' }} />

          {/* Expiry */}
          <Stack direction="row" justifyContent="space-between">
            <Typography color="text.secondary" variant="label2">
              Expires
            </Typography>
            <Typography fontWeight={500} variant="label4">
              {new Date(data.expires_at).toLocaleString()}
            </Typography>
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}
