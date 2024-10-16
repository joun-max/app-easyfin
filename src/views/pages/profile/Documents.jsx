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
  CircularProgress
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { saveBasicInfo } from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import Link from 'next/link';
const Documents = ({ profileData, user }) => {
  const [loading, setLoading] = useState(false);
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

  return (
    <AccordianComp id="panel4" header="Dokumente">
      <form onSubmit={formik.handleSubmit}>
        <Box>
          <Grid conatiner spacing={4}>
            <Grid item xs={12}>
              <Typography mt={3}>Gibt es Eintragungen im polizeilichen Führungszeugnis?</Typography>
              <RadioGroup
                row
                value={formik.values.haveCriminalRecord}
                name="haveCriminalRecord"
                onChange={formik.handleChange}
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
                onChange={formik.handleChange}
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
                onChange={formik.handleChange}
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
                Bitte lade deine Schufaauskunft hoch
              </Typography>
              {profileData?.creditScoreDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.creditScoreDoc?.downloadUrl}>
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
                ''
              )}
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Bitte lade dein polizeiliches Führungszeugnis hoch
              </Typography>
              {profileData?.criminalRecordDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.criminalRecordDoc?.downloadUrl}>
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
                ''
              )}
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Bitte lade dein Gewerbezentralregister hoch
              </Typography>
              {profileData?.tradeRegisterDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.tradeRegisterDoc?.downloadUrl}>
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
                ''
              )}
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Bitte lade deinen Personalausweis hoch
              </Typography>
              {profileData?.photoIdDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.photoIdDoc?.downloadUrl}>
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
                ''
              )}
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Bitte lade deine Vermögensschadenhaftpflichtversicherung hoch
              </Typography>
              {profileData?.insuranceDoc?.downloadUrl ? (
                <Link target="_blank" href={profileData?.insuranceDoc?.downloadUrl}>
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
                ''
              )}
            </Grid>
            <Grid item xs={12}>
              <Box textAlign="right">
                <Button variant="contained" type="submit" disabled={loading}>
                  {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                  <Translations text="COMMON.SUBMIT" />
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </form>
    </AccordianComp>
  );
};

export default Documents;
