import React, { useState, useEffect, useRef } from 'react';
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
  CircularProgress,
  Stack,
  Divider
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import {
  saveBasicInfo,
  uploadCreditScore,
  uploadInsuranceDoc,
  uploadPhotoIdDoc,
  uploadPoliceCertificate,
  uploadTradeRegisterDoc
} from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import Link from 'next/link';
import e from 'cors';
const Documents = ({ profileData, user, disabled, profileId, setReload }) => {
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
    centralBusiness: {
      loading: false,
      file: null
    }
  });
  const inputRef = useRef(null);
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  const maxSizeInMB = 2;
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

  const handleClick = () => {
    // Reset input value to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };
  const formik = useFormik({
    initialValues: {
      haveGoodCreditScore: true,
      haveCriminalRecord: true,
      haveTradeRegistered: false
    },
    onSubmit: (values) => {
      saveProfile(values);
    }
  });
  useEffect(() => {
    formik.setFieldValue('haveGoodCreditScore', profileData?.haveGoodCreditScore);
    formik.setFieldValue('haveCriminalRecord', profileData?.haveCriminalRecord);
    formik.setFieldValue('haveTradeRegistered', profileData?.haveTradeRegistered);
  }, [profileData]);

  const saveProfile = async (values) => {
    try {
      let sentData = {
        document: {
          haveGoodCreditScore: values?.haveGoodCreditScore,
          haveCriminalRecord: values?.haveCriminalRecord,
          haveTradeRegistered: values?.haveTradeRegistered
        }
      };
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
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

  const saveCreditscoreFile = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          creditScore: { ...prev?.creditScore, loading: true, file: file }
        }));
        let formData = new FormData();
        formData.append('creditScoreDoc', file);
        let res = await uploadCreditScore(profileId, formData);

        if (res && res.success) {
          setReload((prev) => !prev);
          toast.success('Schufaauskunft Hochgeladen');
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message);
          } else {
            toast.error('Schufaauskunft kann nicht hochgeladen werden');
          }
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        creditScore: { ...prev?.creditScore, loading: false, file: '' }
      }));
    }
  };

  const savePoliceCertificate = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          policeCertificate: { ...prev?.policeCertificate, loading: true, file: file }
        }));
        let formData = new FormData();
        formData.append('criminalRecordDoc', file);
        let res = await uploadPoliceCertificate(profileId, formData);

        if (res && res.success) {
          setReload((prev) => !prev);
          toast.success('Polizeiliches Führungszeugnis Hochgeladen');
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message);
          } else {
            toast.error('Polizeiliches Führungszeugnis kann nicht hochgeladen werden');
          }
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        policeCertificate: { ...prev?.policeCertificate, loading: false, file: '' }
      }));
    }
  };
  const saveCentralBusiness = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          centralBusiness: { ...prev?.centralBusiness, loading: true, file: file }
        }));
        let formData = new FormData();
        formData.append('tradeRegisterDoc', file);
        let res = await uploadTradeRegisterDoc(profileId, formData);

        if (res && res.success) {
          setReload((prev) => !prev);
          toast.success('Gewerbezentralregister Hochgeladen');
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message);
          } else {
            toast.error('Gewerbezentralregister kann nicht hochgeladen werden');
          }
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        centralBusiness: { ...prev?.centralBusiness, loading: false, file: '' }
      }));
    }
  };
  const savePersonId = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          personId: { ...prev?.personId, loading: true, file: file }
        }));
        let formData = new FormData();
        formData.append('photoIdDoc', file);
        let res = await uploadPhotoIdDoc(profileId, formData);

        if (res && res.success) {
          setReload((prev) => !prev);
          toast.success('Personalausweis Hochgeladen');
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message);
          } else {
            toast.error('Personalausweis kann nicht hochgeladen werden');
          }
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        personId: { ...prev?.personId, loading: false, file: '' }
      }));
    }
  };
  const saveInsurance = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          insurance: { ...prev?.insurance, loading: true, file: file }
        }));
        let formData = new FormData();
        formData.append('insuranceDoc', file);
        let res = await uploadInsuranceDoc(profileId, formData);

        if (res && res.success) {
          setReload((prev) => !prev);
          toast.success('Vermögensschadenhaftpflichtversicherung Hochgeladen');
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message);
          } else {
            toast.error('Vermögensschadenhaftpflichtversicherung kann nicht hochgeladen werden');
          }
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        insurance: { ...prev?.insurance, loading: false, file: '' }
      }));
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Box>
        <Grid conatiner spacing={4}>
          <Grid item xs={12}>
            <Typography mt={3}>Gibt es Eintragungen im polizeilichen Führungszeugnis?</Typography>
            <RadioGroup
              row
              value={formik.values.haveCriminalRecord}
              name="haveCriminalRecord"
              onChange={!disabled ? formik.handleChange : () => {}}
              aria-label="simple-radio-haveCriminalRecord">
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
          <Grid item xs={12}>
            <Typography mt={3}>Gibt es Eintragungen im Gewerbezentralregister?</Typography>
            <RadioGroup
              row
              value={formik.values.haveTradeRegistered}
              name="haveTradeRegistered"
              onChange={!disabled ? formik.handleChange : () => {}}
              aria-label="simple-radio-haveTradeRegistered">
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
          <Grid item xs={12}>
            <Typography mt={3}>
              Lebst du in geordneten Vermögensverhältnissen und hast eine positive Schufaauskunft
            </Typography>
            <RadioGroup
              row
              value={formik.values.haveGoodCreditScore}
              name="haveGoodCreditScore"
              onChange={!disabled ? formik.handleChange : () => {}}
              aria-label="simple-radio-haveGoodCreditScore">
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
          <Grid item xs={6} mb={3}>
            <Typography as="p" mb={2}>
              Schufaauskunft
            </Typography>
            <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
              {profileData?.creditScoreDoc?.downloadUrl && (
                <Box>
                  <Link target="_blank" href={profileData?.creditScoreDoc?.downloadUrl}>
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
              )}
              <Box>
                <Stack direction="row" alignItems={'center'} gap={4}>
                  <Box>
                    <label htmlFor="creditScore-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={handleClick}
                        disabled={uploading?.creditScore?.loading}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 32 32">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                        </svg>
                        Hochladen{' '}
                        {uploading?.creditScore?.loading && (
                          <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                        )}
                      </Button>
                    </label>
                    <input
                      disabled={uploading?.creditScore?.loading}
                      type="file"
                      accept="image/jpg,image/png,image/jpeg,image/webp"
                      onChange={saveCreditscoreFile}
                      id="creditScore-upload"
                      style={{ display: 'none' }}
                      ref={inputRef}
                    />
                  </Box>
                  <Typography as="p">
                    {uploading?.creditScore?.loading &&
                      uploading?.creditScore?.file &&
                      uploading?.creditScore?.file.name}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
          </Grid>
          <Grid item xs={6} mb={3}>
            <Typography as="p" mb={2}>
              Polizeiliches Führungszeugnis
            </Typography>
            <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
              {profileData?.criminalRecordDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.criminalRecordDoc?.downloadUrl}>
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
              ) : (
                ''
              )}
              <Box>
                <Stack direction="row" alignItems={'center'} gap={4}>
                  <Box>
                    <label htmlFor="policeCertificate-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={handleClick}
                        disabled={uploading?.policeCertificate?.loading}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 32 32">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                        </svg>
                        Hochladen{' '}
                        {uploading?.policeCertificate?.loading && (
                          <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                        )}
                      </Button>
                    </label>
                    <input
                      disabled={uploading?.policeCertificate?.loading}
                      type="file"
                      accept="image/jpg,image/png,image/jpeg,image/webp"
                      onChange={savePoliceCertificate}
                      id="policeCertificate-upload"
                      style={{ display: 'none' }}
                      ref={inputRef}
                    />
                  </Box>
                  <Typography as="p">
                    {uploading?.policeCertificate?.loading &&
                      uploading?.policeCertificate?.file &&
                      uploading?.policeCertificate?.file.name}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
          </Grid>
          <Grid item xs={6} mb={3}>
            <Typography as="p" mb={2}>
              Gewerbezentralregister
            </Typography>
            <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
              {profileData?.tradeRegisterDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.tradeRegisterDoc?.downloadUrl}>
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
              ) : (
                ''
              )}

              <Box>
                <Stack direction="row" alignItems={'center'} gap={4}>
                  <Box>
                    <label htmlFor="centralBusiness-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={handleClick}
                        disabled={uploading?.centralBusiness?.loading}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 32 32">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                        </svg>
                        Hochladen{' '}
                        {uploading?.centralBusiness?.loading && (
                          <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                        )}
                      </Button>
                    </label>
                    <input
                      disabled={uploading?.centralBusiness?.loading}
                      type="file"
                      accept="image/jpg,image/png,image/jpeg,image/webp"
                      onChange={saveCentralBusiness}
                      id="centralBusiness-upload"
                      style={{ display: 'none' }}
                      ref={inputRef}
                    />
                  </Box>
                  <Typography as="p">
                    {uploading?.centralBusiness?.loading &&
                      uploading?.centralBusiness?.file &&
                      uploading?.centralBusiness?.file.name}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
          </Grid>
          <Grid item xs={6} mb={3}>
            <Typography as="p" mb={2}>
              Personalausweis
            </Typography>
            <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
              {profileData?.photoIdDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.photoIdDoc?.downloadUrl}>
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
              ) : (
                ''
              )}
              <Box>
                <Stack direction="row" alignItems={'center'} gap={4}>
                  <Box>
                    <label htmlFor="personId-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={handleClick}
                        disabled={uploading?.personId?.loading}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 32 32">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                        </svg>
                        Hochladen{' '}
                        {uploading?.personId?.loading && (
                          <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                        )}
                      </Button>
                    </label>
                    <input
                      disabled={uploading?.personId?.loading}
                      type="file"
                      accept="image/jpg,image/png,image/jpeg,image/webp"
                      onChange={savePersonId}
                      id="personId-upload"
                      style={{ display: 'none' }}
                      ref={inputRef}
                    />
                  </Box>
                  <Typography as="p">
                    {uploading?.personId?.loading &&
                      uploading?.personId?.file &&
                      uploading?.personId?.file.name}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
          </Grid>
          <Grid item xs={6} mb={3}>
            <Typography as="p" mb={2}>
              Vermögensschadenhaftpflichtversicherung
            </Typography>
            <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
              {profileData?.insuranceDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.insuranceDoc?.downloadUrl}>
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
              ) : (
                ''
              )}
              <Box>
                <Stack direction="row" alignItems={'center'} gap={4}>
                  <Box>
                    <label htmlFor="insurance-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={handleClick}
                        disabled={uploading?.insurance?.loading}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 32 32">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                        </svg>
                        Hochladen{' '}
                        {uploading?.insurance?.loading && (
                          <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                        )}
                      </Button>
                    </label>
                    <input
                      disabled={uploading?.insurance?.loading}
                      type="file"
                      accept="image/jpg,image/png,image/jpeg,image/webp"
                      onChange={saveInsurance}
                      id="insurance-upload"
                      style={{ display: 'none' }}
                      ref={inputRef}
                    />
                  </Box>
                  <Typography as="p">
                    {uploading?.insurance?.loading &&
                      uploading?.insurance?.file &&
                      uploading?.insurance?.file.name}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Grid>
          {!disabled && (
            <Grid item xs={12}>
              <Box textAlign="right">
                <Button variant="contained" type="submit" disabled={loading}>
                  {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                  <Translations text="COMMON.SUBMIT" />
                </Button>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
    </form>
  );
};

export default Documents;
