import React, { useState, useEffect } from 'react';
import AccordianComp from '@/views/components/AccordianComp';

import {
  Typography,
  Box,
  TextField,
  FormControl,
  Button,
  Grid,
  RadioGroup,
  Radio,
  FormControlLabel,
  MenuItem,
  Select,
  Drawer,
  Stack,
  IconButton,
  CircularProgress
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import {
  saveBasicInfo,
  uploadBaufinexStatus,
  uploadForumStatus
} from '@/services/api/private/profile';
import Banks from './Banks';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

const Provision = ({
  profileData,
  user,
  profileId,
  disabled,
  handleBack,
  handleNext,
  activeStep
}) => {
  const [loading, setLoading] = useState(false);
  const [bankAdd, setBankAdd] = useState(false);
  const [editBank, setEditBank] = useState(null);
  const [editBankIndex, setEditBankIndex] = useState(null);
  const [fileLoader, setFileLoader] = useState(false);
  const [fileLoaderF, setFileLoaderF] = useState(false);
  const [baufixDoc, setBaufixDoc] = useState(null);
  const [forumnDoc, setForumnDoc] = useState(null);
  const handleEditBank = (e, i) => {
    setEditBank(e);
    setEditBankIndex(i);
    setBankAdd(true);
  };

  const handleBankAddClose = () => {
    setBankAdd(false);
    setEditBank(null);
  };

  const handleProivderRemove = (i) => {
    let provider = formik.values?.workingFinAgent.filter((item, index) => i !== index);
    formik.setFieldValue('workingFinAgent', provider);
  };

  const formik = useFormik({
    initialValues: {
      haveProvision: false,
      workingFinAgent: [],
      baufinexStatus: '',
      forumStatus: '',
      ehypStatus: '',
      isInsuranceWorker: '',
      insurencePercent: ''
    },
    onSubmit: (values) => {
      saveProfile(values);
    }
  });
  useEffect(() => {
    if (profileData?.workingFinAgent && profileData?.workingFinAgent.length > 0) {
      formik.setFieldValue('haveProvision', true);
      formik.setFieldValue(
        'workingFinAgent',
        profileData?.workingFinAgent.map((item) => ({
          ...item,
          currentProvisionProof:
            Object.keys(item.currentProvisionProof).length > 0 ? item.currentProvisionProof : null
        }))
      );
    }
    formik.setFieldValue('baufinexStatus', profileData?.baufinexStatus);
    formik.setFieldValue('forumStatus', profileData?.forumStatus);
    formik.setFieldValue('ehypStatus', profileData?.ehypStatus);
    formik.setFieldValue('isInsuranceWorker', Boolean(profileData?.insurencePercent));
    formik.setFieldValue('insurencePercent', profileData?.insurencePercent);
    setBaufixDoc(
      profileData?.baufinexStatusProof?.viewUrl ? profileData?.baufinexStatusProof : null
    );
    setForumnDoc(profileData?.forumStatusProof?.viewUrl ? profileData?.forumStatusProof : null);
  }, [profileData]);

  // Function to add a new financial agent
  const addFinancialAgent = (newAgent) => {
    const currentAgents = formik.values.workingFinAgent;
    formik.setFieldValue('workingFinAgent', [...currentAgents, newAgent]);
    handleBankAddClose();
  };

  // Function to update an existing financial agent by index or id
  const updateFinancialAgent = (updatedAgent, index) => {
    const updatedAgents = formik.values.workingFinAgent.map((agent, i) =>
      i === index ? { ...agent, ...updatedAgent } : agent
    );
    formik.setFieldValue('workingFinAgent', updatedAgents);
    handleBankAddClose();
  };

  const saveProfile = async (values) => {
    try {
      let sentData = {
        onBoardingStep: handleNext ? activeStep : undefined,
        provision: {
          workingFinAgent:
            values?.workingFinAgent &&
            values?.workingFinAgent.map((item) => ({
              ...item,
              currentProvisionProof:
                item?.currentProvisionProof && item?.currentProvisionProof.id
                  ? item?.currentProvisionProof.id
                  : null
            })),
          baufinexStatus: values?.baufinexStatus,
          forumStatus: values?.forumStatus,
          ehypStatus: values?.ehypStatus,
          insurencePercent: values?.insurencePercent
        }
      };
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            if (handleNext) {
              handleNext();
            }
            toast.success('Profile updated successfully');
          } else {
            setLoading(false);
            toast.error('Profile updation failed', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          setLoading(false);

          toast.error('Somthing went wrong', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {}
  };

  const handleForumStatus = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Bitte wählen Sie eine Datei');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'application/pdf'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
      return;
    }

    // Check file size (max 2MB for example)
    const maxSizeInMB = 25;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }
    try {
      setFileLoader(true);
      let key = `media/partner/forumStatusProof/${Date.now().toString()}`;
      let contentType = file?.type;
      let type = 'PARTNER_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: file,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadForumStatus(profileId, {
            name: file.name,
            path: resUrl?.data?.key,
            fileSize: file.size,
            fileType: file?.type
          });
          if (res && res?.success) {
            setForumnDoc(res.data.file);
            toast.success('Erfolgreich hochgeladen ', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setFileLoader(false);
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }

      setFileLoader(false);
    } catch (err) {
      setFileLoader(false);
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Netzwerkfehler, bitte überprüfen Sie Ihre Verbindung', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Zeitüberschreitung der Anfrage', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Generic error
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }

      // Log error details for debugging
      console.error('Error details:', err);
    }
    e.target.value = '';
  };
  const handleBaufinexStatus = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Bitte wählen Sie eine Datei');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'application/pdf'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
      return;
    }

    // Check file size (max 2MB for example)
    const maxSizeInMB = 25;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
      return;
    }
    try {
      setFileLoaderF(true);
      let key = `media/partner/baufinexStatusProof/${Date.now().toString()}`;
      let contentType = file?.type;
      let type = 'PARTNER_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: file,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadBaufinexStatus(profileId, {
            name: file.name,
            path: resUrl?.data?.key,
            fileSize: file.size,
            fileType: file?.type
          });
          if (res && res?.success) {
            setBaufixDoc(res.data.file);
            toast.success('Erfolgreich hochgeladen ', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setFileLoader(false);
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }

      setFileLoaderF(false);
    } catch (err) {
      setFileLoaderF(false);
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Netzwerkfehler, bitte überprüfen Sie Ihre Verbindung', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Zeitüberschreitung der Anfrage', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Generic error
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }

      // Log error details for debugging
      console.error('Error details:', err);
    }
    e.target.value = '';
  };

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        style={formik.values?.haveProvision ? { height: '650px' } : { height: '150px' }}>
        <Box>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Typography as="label" display="block">
                Bist du bereits als Finanzierungsvermittler tätig
              </Typography>
              <RadioGroup
                row
                value={formik.values?.haveProvision}
                name="haveProvision"
                onChange={!disabled ? formik.handleChange : () => {}}
                aria-label="simple-radio-haveProvision">
                <FormControlLabel
                  value={true}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  value={false}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </Grid>
            {formik.values?.haveProvision && (
              <>
                <Grid item xs={12}>
                  <Typography as="label" display="block" mb={5}>
                    Wie hoch sind deine aktuellen Provisionssätze für deine wichtigsten
                    Handelspartner?
                  </Typography>

                  {formik.values?.workingFinAgent?.map((item, index) => {
                    return (
                      <Grid
                        key={`ekA_${index}`}
                        container
                        spacing={4}
                        sx={{
                          // borderBottom: '1px solid #ccc',
                          pb: 4,
                          mb: 5,
                          ml: '-8px',
                          pl: 1,
                          background: '#f1f1f1'
                        }}>
                        <Grid item xs={8} sm={10}>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={3} md={3}>
                              <Typography as="p">Bank</Typography>
                              <Typography as="p" fontWeight={600}>
                                {item?.providerName}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={3} md={3}>
                              <Typography as="p">Wunsch in %</Typography>
                              <Typography as="p" fontWeight={600}>
                                {item?.expectations}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={3} md={3}>
                              <Typography as="p"> Ist-Situation in %</Typography>
                              <Typography as="p" fontWeight={600}>
                                {item?.currentProvision}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={3} md={3}>
                              <Typography as="p"> Provision document</Typography>
                              {item?.currentProvisionProof?.viewUrl ? (
                                <Link
                                  href={item?.currentProvisionProof?.viewUrl}
                                  target="_blank"
                                  rel="noopener noreferrer">
                                  <Button variant="outlined" size="small">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="1.5em"
                                      height="1.5em"
                                      style={{ marginRight: '5px' }}
                                      viewBox="0 0 24 24">
                                      <path
                                        fill="none"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={1.1}
                                        d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                                    </svg>
                                    Datei anzeigen
                                  </Button>
                                </Link>
                              ) : (
                                'Kein Dokument gefunden'
                              )}
                            </Grid>
                          </Grid>
                        </Grid>
                        {!disabled && (
                          <Grid item xs={4} sm={2}>
                            <Stack direction="row" alignItems="center" gap={2}>
                              <IconButton onClick={() => handleEditBank(item, index)}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="1em"
                                  height="1em"
                                  viewBox="0 0 24 24">
                                  <g
                                    fill="none"
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.1}>
                                    <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                                    <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                                  </g>
                                </svg>
                              </IconButton>
                              <IconButton onClick={() => handleProivderRemove(index)}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="1em"
                                  height="1em"
                                  viewBox="0 0 24 24">
                                  <path
                                    fill="none"
                                    stroke="#ff0000"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.1}
                                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                                </svg>
                              </IconButton>
                            </Stack>
                          </Grid>
                        )}
                      </Grid>
                    );
                  })}
                  {!disabled && (
                    <Box>
                      <Button variant="outlined" onClick={() => setBankAdd(true)}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          viewBox="0 0 24 24"
                          style={{ marginRight: '5px' }}>
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}
                            d="M12 5v14m-7-7h14"></path>
                        </svg>
                        Mehr hinzufügen
                      </Button>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Welchen Baufinex Status haben Sie
                  </Typography>
                  <FormControl fullWidth size="small">
                    <CsSelect
                      disabled={disabled}
                      className={disabled ? 'j-disabled' : ''}
                      name="baufinexStatus"
                      onChange={formik.handleChange}
                      value={formik.values?.baufinexStatus}>
                      <MenuItem value="Bronce">Bronce</MenuItem>
                      <MenuItem value="Silver">Silver</MenuItem>
                      <MenuItem value="Gold">Gold</MenuItem>
                      <MenuItem value="Platin">Platin</MenuItem>
                    </CsSelect>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Baufinex Status Bild
                  </Typography>
                  <FormControl size="small">
                    {baufixDoc ? (
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={4}
                        flexWrap="wrap">
                        <Box>
                          <Link target="_blank" href={baufixDoc?.viewUrl} rel="noopener noreferrer">
                            <Button variant="outlined">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1.5em"
                                height="1.5em"
                                style={{ marginRight: '5px' }}
                                viewBox="0 0 24 24">
                                <path
                                  fill="none"
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.1}
                                  d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                              </svg>
                              Datei anzeigen
                            </Button>
                          </Link>
                        </Box>
                        <Box>{fileLoaderF ? <CircularProgress size={20} /> : baufixDoc?.name}</Box>
                        {!disabled && (
                          <Box>
                            <label htmlFor="baufixProof" style={{ cursor: 'pointer' }}>
                              <input
                                type="file"
                                style={{ display: 'none' }}
                                id="baufixProof"
                                onChange={(e) => {
                                  handleBaufinexStatus(e);
                                }}
                              />
                              <Typography
                                sx={(theme) => ({
                                  border: `1px solid ${theme.palette.primary.main}`,
                                  borderRadius: '4px',
                                  padding: '2px 8px',
                                  color: 'primary.main',
                                  '&:hover': {
                                    backgroundColor: theme.palette.primary.light,
                                    color: '#fff'
                                  }
                                })}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="1.2em"
                                  height="1.2em"
                                  viewBox="0 0 24 24"
                                  style={{ marginRight: '5px' }}>
                                  <path
                                    fill="none"
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.1}
                                    d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                                </svg>
                                <Typography as="span" color="inherit">
                                  Auswählen...
                                </Typography>
                              </Typography>
                            </label>
                          </Box>
                        )}
                      </Stack>
                    ) : (
                      !disabled && (
                        <>
                          <label htmlFor="baufixProof" style={{ cursor: 'pointer' }}>
                            <input
                              type="file"
                              style={{ display: 'none' }}
                              id="baufixProof"
                              onChange={(e) => {
                                handleBaufinexStatus(e);
                              }}
                            />
                            <Typography
                              sx={(theme) => ({
                                border: `1px solid ${theme.palette.primary.main}`,
                                borderRadius: '4px',
                                padding: '2px 8px',
                                color: 'primary.main',
                                '&:hover': {
                                  backgroundColor: theme.palette.primary.light,
                                  color: '#fff'
                                }
                              })}>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1.2em"
                                height="1.2em"
                                viewBox="0 0 24 24"
                                style={{ marginRight: '5px' }}>
                                <path
                                  fill="none"
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.1}
                                  d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                              </svg>
                              <Typography as="span" color="inherit">
                                Auswählen...
                              </Typography>
                            </Typography>
                          </label>
                          <Typography as="span" marginRight={5} ml={3} mt={1}>
                            {fileLoader && <CircularProgress size={20} />}
                            {baufixDoc?.name}
                          </Typography>
                        </>
                      )
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Welchen Forum Status haben Sie?
                  </Typography>
                  <FormControl fullWidth>
                    <CsTextField
                      disabled={disabled}
                      size="small"
                      name="forumStatus"
                      value={formik.values.forumStatus}
                      onChange={formik.handleChange}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Forum Status Bild
                  </Typography>
                  <FormControl>
                    {forumnDoc ? (
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={4}
                        flexWrap="wrap">
                        <Box>
                          <Link target="_blank" href={forumnDoc?.viewUrl} rel="noopener noreferrer">
                            <Button variant="outlined">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1.5em"
                                height="1.5em"
                                style={{ marginRight: '5px' }}
                                viewBox="0 0 24 24">
                                <path
                                  fill="none"
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.1}
                                  d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                              </svg>
                              Datei anzeigen
                            </Button>
                          </Link>
                        </Box>
                        <Box>{fileLoader ? <CircularProgress size={20} /> : forumnDoc?.name}</Box>
                        {!disabled && (
                          <Box>
                            <label htmlFor="formStatus" style={{ cursor: 'pointer' }}>
                              <input
                                type="file"
                                style={{ display: 'none' }}
                                id="formStatus"
                                onChange={(e) => {
                                  handleForumStatus(e);
                                }}
                              />
                              <Typography
                                sx={(theme) => ({
                                  border: `1px solid ${theme.palette.primary.main}`,
                                  borderRadius: '4px',
                                  padding: '2px 8px',
                                  color: 'primary.main',
                                  '&:hover': {
                                    backgroundColor: theme.palette.primary.light,
                                    color: '#fff'
                                  }
                                })}>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="1.2em"
                                  height="1.2em"
                                  viewBox="0 0 24 24"
                                  style={{ marginRight: '5px' }}>
                                  <path
                                    fill="none"
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.1}
                                    d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                                </svg>
                                <Typography as="span" color="inherit">
                                  Auswählen...
                                </Typography>
                              </Typography>
                            </label>
                          </Box>
                        )}
                      </Stack>
                    ) : (
                      !disabled && (
                        <>
                          <label htmlFor="forumnProof" style={{ cursor: 'pointer' }}>
                            <input
                              type="file"
                              style={{ display: 'none' }}
                              id="forumnProof"
                              onChange={(e) => {
                                handleForumStatus(e);
                              }}
                            />
                            <Typography
                              sx={(theme) => ({
                                border: `1px solid ${theme.palette.primary.main}`,
                                borderRadius: '4px',
                                padding: '2px 8px',
                                color: 'primary.main',
                                '&:hover': {
                                  backgroundColor: theme.palette.primary.light,
                                  color: '#fff'
                                }
                              })}>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1.2em"
                                height="1.2em"
                                viewBox="0 0 24 24"
                                style={{ marginRight: '5px' }}>
                                <path
                                  fill="none"
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.1}
                                  d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
                              </svg>
                              <Typography as="span" color="inherit">
                                Auswählen...
                              </Typography>
                            </Typography>
                          </label>
                          <Typography as="span" marginRight={5} ml={3} mt={1}>
                            {fileLoader && <CircularProgress size={20} />}
                            {forumnDoc?.name}
                          </Typography>
                        </>
                      )
                    )}
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Welchen Ehyp-Status haben Sie??
                  </Typography>
                  <FormControl fullWidth>
                    <CsTextField
                      disabled={disabled}
                      size="small"
                      name="ehypStatus"
                      value={formik.values.ehypStatus}
                      onChange={formik.handleChange}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <Typography as="label" display="block" mb={2}>
                    Bist du bereits als Versicherungsmakler tätig?
                  </Typography>
                  <FormControl fullWidth>
                    <RadioGroup
                      row
                      value={formik.values?.isInsuranceWorker}
                      name="isInsuranceWorker"
                      onChange={
                        !disabled
                          ? (e) => {
                              formik.setFieldValue('isInsuranceWorker', e.target.value === 'true');
                              if (e.target.value === 'false') {
                                formik.setFieldValue('insurencePercent', '');
                              }
                            }
                          : () => {}
                      }
                      aria-label="simple-radio">
                      <FormControlLabel value={true} control={<Radio />} label="Ja" />
                      <FormControlLabel value={false} control={<Radio />} label="Nein" />
                    </RadioGroup>
                  </FormControl>
                </Grid>

                {formik.values?.isInsuranceWorker && (
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography as="label" display="block" mb={2}>
                      Provisionsvereinbarung in %
                    </Typography>
                    <FormControl fullWidth>
                      <CsTextField
                        disabled={disabled}
                        size="small"
                        name="insurencePercent"
                        value={formik.values?.insurencePercent}
                        onChange={formik.handleChange}
                      />
                    </FormControl>
                  </Grid>
                )}
              </>
            )}
            <Grid item xs={12}>
              <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                {!disabled && (
                  <Box textAlign="right">
                    <Button variant="contained" type="submit" disabled={loading || fileLoader}>
                      {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                      <Translations text="COMMON.SUBMIT" />
                    </Button>
                  </Box>
                )}
                {handleBack && (
                  <Box>
                    <Button variant="outlined" onClick={handleBack} size="medium">
                      <Translations text="COMMON.BACK" />
                    </Button>
                  </Box>
                )}
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </form>
      <Drawer
        anchor="right"
        open={bankAdd}
        onClose={handleBankAddClose}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '80%', sm: 600 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between">
          <Typography as="h4" variant="h4">
            Provision
          </Typography>

          <IconButton size="small" onClick={handleBankAddClose}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1.5em"
              height="1.5em"
              viewBox="0 0 32 32">
              <path
                fill="currentColor"
                d="M16 2C8.2 2 2 8.2 2 16s6.2 14 14 14s14-6.2 14-14S23.8 2 16 2m0 26C9.4 28 4 22.6 4 16S9.4 4 16 4s12 5.4 12 12s-5.4 12-12 12"></path>
              <path
                fill="currentColor"
                d="M21.4 23L16 17.6L10.6 23L9 21.4l5.4-5.4L9 10.6L10.6 9l5.4 5.4L21.4 9l1.6 1.6l-5.4 5.4l5.4 5.4z"></path>
            </svg>
          </IconButton>
        </Stack>

        <Box mt={4}>
          <Banks
            editBank={editBank}
            editIndex={editBankIndex}
            data={formik.values?.workingFinAgent}
            update={updateFinancialAgent}
            saveNew={addFinancialAgent}
            profileId={profileId}
          />
        </Box>
      </Drawer>
    </>
  );
};

export default Provision;
