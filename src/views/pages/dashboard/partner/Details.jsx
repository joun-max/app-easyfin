import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Drawer,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import moment from 'moment';

import { PartnerStatusApi, showPartnerApi } from '@/services/api/private';
import { Backdrop, CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import Swal from 'sweetalert2';
import Translations from '@/layouts/components/Translations';
import CommentOnPartnerDetails from '@/views/components/CommentOnPartnerDetails';

function Details({ id }) {
  const [loading, setLoading] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [data, setData] = useState({});
  const [activeSection, setActiveSection] = useState('');
  const [statusState, setStatusState] = useState({
    basicInfo: {
      isVerified: false,
      items: [{
        key:'',
        
      }]
    },
    maklerInfo: {
      isVerified: false,
      items: []
    },
    taxInfo: {
      isVerified: false,
      items: []
    },
  });

  const handleSideBarClose = () => {
    setActiveSection('')
    setSideDrawer(false);
  };
  const handleSideBarOpen = (section) => {
    setActiveSection(section);
    setSideDrawer(true);
  };

  const verifyToggler = (key) => {
    setStatusState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        isVerified: !prev[key].isVerified
      }
    }));
  };

  useEffect(() => {
    getDetails();
  }, [id]);

  const getDetails = () => {
    toast.error('Email is not registered with us.', {
      position: toast.POSITION.BOTTOM_RIGHT
    });

    setLoading(true);
    showPartnerApi(id)
      .then((res) => {
        setLoading(false);
        if (res && res.success) {
          setData({ ...res.data.partner });
        } else {
          toast.error('Data fetch failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoading(false);
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const PartnerStatusChange = (status) => {
    setLoading(true);
    if (status === 'DECLINE') {
      Swal.fire({
        title: 'Are you sure, you want to decline this company request?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, decline it!'
      }).then((result) => {
        if (result.isConfirmed) {
          PartnerStatusApi(id, { status: 'DECLINE' })
            .then((res) => {
              if (res && res.success) {
                Swal.fire({
                  title: 'Company Declined',
                  text: 'You have successfully declined the partner request',
                  icon: 'success'
                });
              } else {
                setLoading(false);
                Swal.fire({
                  title: 'Error',
                  text: 'Somthing went wrong',
                  icon: 'error'
                });
              }
            })
            .catch(() => {
              setLoading(false);
              Swal.fire({
                title: 'Error',
                text: 'Somthing went wrong',
                icon: 'error'
              });
            });
        } else {
          setLoading(false);
        }
      });
    } else {
      Swal.fire({
        title: 'Are you sure, you want to approve this partner request?',
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, approve it!'
      }).then((result) => {
        if (result.isConfirmed) {
          PartnerStatusApi(id, { status: 'APPROVE' })
            .then((res) => {
              if (res && res.success) {
                setLoading(false);
                Swal.fire({
                  title: 'Company Approved',
                  text: 'You have successfully approved the compartnerpany',
                  icon: 'success'
                });
              } else {
                setLoading(false);
                Swal.fire({
                  title: 'Error',
                  text: 'Somthing went wrong',
                  icon: 'error'
                });
              }
            })
            .catch((err) => {
              setLoading(false);
              Swal.fire({
                title: 'Error',
                text: 'Somthing went wrong',
                icon: 'error'
              });
            });
        } else {
          setLoading(false);
        }
      });
    }
  };

  return (
    <>
      {console.log(statusState)}
      {!loading && Object.keys(data).length > 0 && (
        <Box position="relative">
          <Card sx={{ background: 'transparent', boxShadow: 'unset' }}>
            <Stack direction="row" alignItems="center" gap="5px" mb={4}>
              <Typography variant="h4">
                <Translations text="COMMON.AGENT_INFO" />
              </Typography>
              <Typography variant="h4">
                {data.firstName} {data.lastName}
              </Typography>
            </Stack>
          </Card>

          <Card>
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography
                  sx={{ cursor: 'pointer' }}
                  variant="h5"
                  onClick={() => verifyToggler('basicInfo')}>
                  <Translations text="COMMON.BASIC_NFO" />
                </Typography>
              </Box>
              <Box>
                {statusState.basicInfo.isVerified ? (
                  <IconButton size="small" onClick={() => verifyToggler('basicInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 48 48">
                      <defs>
                        <mask id="ipSCheckOne0">
                          <g fill="none" strokeLinejoin="round" strokeWidth={4.2}>
                            <path
                              fill="#fff"
                              stroke="#fff"
                              d="M24 44a19.937 19.937 0 0 0 14.142-5.858A19.937 19.937 0 0 0 44 24a19.938 19.938 0 0 0-5.858-14.142A19.937 19.937 0 0 0 24 4A19.938 19.938 0 0 0 9.858 9.858A19.938 19.938 0 0 0 4 24a19.937 19.937 0 0 0 5.858 14.142A19.938 19.938 0 0 0 24 44Z"></path>
                            <path stroke="#000" strokeLinecap="round" d="m16 24l6 6l12-12"></path>
                          </g>
                        </mask>
                      </defs>
                      <path fill="#72bb5d" d="M0 0h48v48H0z" mask="url(#ipSCheckOne0)"></path>
                    </svg>
                  </IconButton>
                ) : (
                  <IconButton size="small" onClick={() => verifyToggler('basicInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M3 12a9 9 0 1 1 18 0a9 9 0 0 1-18 0"></path>
                    </svg>
                  </IconButton>
                )}
              </Box>
              <Box marginLeft="auto">
                <IconButton size="small" onClick={() => handleSideBarOpen('basicInfo')}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={48}
                    height={48}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M6.5 13.5h11v-1h-11zm0-3h11v-1h-11zm0-3h11v-1h-11zM21 20.077L17.923 17H4.616q-.691 0-1.154-.462T3 15.385V4.615q0-.69.463-1.153T4.615 3h14.77q.69 0 1.152.462T21 4.615zM4.616 16H18.35L20 17.644V4.616q0-.231-.192-.424T19.385 4H4.615q-.23 0-.423.192T4 4.615v10.77q0 .23.192.423t.423.192M4 16V4z"></path>
                  </svg>
                </IconButton>
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.FIRST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.firstName}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.LAST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.lastName}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.EMAIL" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.email}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.PHONE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.phoneNumber}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        Fax
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.fax}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.DOB" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        <Tooltip title="DD/MM/YYYY" placement="top">
                          {moment(data.dob).format('DD/MM/YYYY')}
                        </Tooltip>
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography as="h6" variant="body2" mb={2}>
                    <Translations text="COMMON.ADDRESS.ADDRESS" />
                  </Typography>
                  <Divider sx={{ borderColor: '#000' }} />
                  <Stack gap={3} mt={2}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.HOUSE_NO" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.building}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STREET" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.street}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.CITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.city}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STATE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.state}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.NATIONALITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.country}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem' }}>
          
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography
                  sx={{ cursor: 'pointer' }}
                  variant="h5"
                  onClick={() => verifyToggler('maklerInfo')}>
                  Makler information
                </Typography>
              </Box>
              <Box>
                {statusState.basicInfo.isVerified ? (
                  <IconButton size="small" onClick={() => verifyToggler('maklerInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 48 48">
                      <defs>
                        <mask id="ipSCheckOne0">
                          <g fill="none" strokeLinejoin="round" strokeWidth={4.2}>
                            <path
                              fill="#fff"
                              stroke="#fff"
                              d="M24 44a19.937 19.937 0 0 0 14.142-5.858A19.937 19.937 0 0 0 44 24a19.938 19.938 0 0 0-5.858-14.142A19.937 19.937 0 0 0 24 4A19.938 19.938 0 0 0 9.858 9.858A19.938 19.938 0 0 0 4 24a19.937 19.937 0 0 0 5.858 14.142A19.938 19.938 0 0 0 24 44Z"></path>
                            <path stroke="#000" strokeLinecap="round" d="m16 24l6 6l12-12"></path>
                          </g>
                        </mask>
                      </defs>
                      <path fill="#72bb5d" d="M0 0h48v48H0z" mask="url(#ipSCheckOne0)"></path>
                    </svg>
                  </IconButton>
                ) : (
                  <IconButton size="small" onClick={() => verifyToggler('maklerInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M3 12a9 9 0 1 1 18 0a9 9 0 0 1-18 0"></path>
                    </svg>
                  </IconButton>
                )}
              </Box>
              <Box marginLeft="auto">
                <IconButton size="small" onClick={() => handleSideBarOpen('maklerInfo')}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={48}
                    height={48}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M6.5 13.5h11v-1h-11zm0-3h11v-1h-11zm0-3h11v-1h-11zM21 20.077L17.923 17H4.616q-.691 0-1.154-.462T3 15.385V4.615q0-.69.463-1.153T4.615 3h14.77q.69 0 1.152.462T21 4.615zM4.616 16H18.35L20 17.644V4.616q0-.231-.192-.424T19.385 4H4.615q-.23 0-.423.192T4 4.615v10.77q0 .23.192.423t.423.192M4 16V4z"></path>
                  </svg>
                </IconButton>
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Name der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.approvalAuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Adresse der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.addRegAuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Taxinformation
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.taxId34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Umsatzsteuer-lD
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.vatId}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34i
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.licenceNo34i}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.licenceNo34d}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        IHK 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.ihk34d}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34f
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.licenceNo34f}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem' }}>
           
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography
                  sx={{ cursor: 'pointer' }}
                  variant="h5"
                  onClick={() => verifyToggler('taxInfo')}>
                 steuerinformation
                </Typography>
              </Box>
              <Box>
                {statusState.basicInfo.isVerified ? (
                  <IconButton size="small" onClick={() => verifyToggler('taxInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 48 48">
                      <defs>
                        <mask id="ipSCheckOne0">
                          <g fill="none" strokeLinejoin="round" strokeWidth={4.2}>
                            <path
                              fill="#fff"
                              stroke="#fff"
                              d="M24 44a19.937 19.937 0 0 0 14.142-5.858A19.937 19.937 0 0 0 44 24a19.938 19.938 0 0 0-5.858-14.142A19.937 19.937 0 0 0 24 4A19.938 19.938 0 0 0 9.858 9.858A19.938 19.938 0 0 0 4 24a19.937 19.937 0 0 0 5.858 14.142A19.938 19.938 0 0 0 24 44Z"></path>
                            <path stroke="#000" strokeLinecap="round" d="m16 24l6 6l12-12"></path>
                          </g>
                        </mask>
                      </defs>
                      <path fill="#72bb5d" d="M0 0h48v48H0z" mask="url(#ipSCheckOne0)"></path>
                    </svg>
                  </IconButton>
                ) : (
                  <IconButton size="small" onClick={() => verifyToggler('taxInfo')}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="2em"
                      height="2em"
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M3 12a9 9 0 1 1 18 0a9 9 0 0 1-18 0"></path>
                    </svg>
                  </IconButton>
                )}
              </Box>
              <Box marginLeft="auto">
                <IconButton size="small" onClick={() => handleSideBarOpen('taxInfo')}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={48}
                    height={48}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M6.5 13.5h11v-1h-11zm0-3h11v-1h-11zm0-3h11v-1h-11zM21 20.077L17.923 17H4.616q-.691 0-1.154-.462T3 15.385V4.615q0-.69.463-1.153T4.615 3h14.77q.69 0 1.152.462T21 4.615zM4.616 16H18.35L20 17.644V4.616q0-.231-.192-.424T19.385 4H4.615q-.23 0-.423.192T4 4.615v10.77q0 .23.192.423t.423.192M4 16V4z"></path>
                  </svg>
                </IconButton>
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Unternehmensform
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.approvalAcompany_formuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        IBAN
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.IBAN}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Recommendation From
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.referred_from}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Beteiligungen: von und an Versicherungsunternehmen über 10%
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.holding_over_10p}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Document" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={12}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im polizeilichen Führungszeugnis?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveGoodCreditScore}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im Gewerbezentralregister?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveCriminalRecord}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Lebst du in geordneten Vermögensverhältnissen und hast eine positive
                        Schufaauskunft?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveTradeRegistered}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Schufa report
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.creditScoreDoc?.id && (
                          <Tooltip title={data.creditScoreDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data.creditScoreDoc?.downloadUrl ?? '/'} target="_blank">
                                {data.creditScoreDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Polizeiliches Führungszeugnis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.criminalRecordDoc?.id && (
                          <Tooltip title={data.criminalRecordDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.criminalRecordDoc?.downloadUrl ?? '/'}
                                target="_blank">
                                {data.criminalRecordDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Rechnung/Quittung
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.tradeRegisterDoc?.id && (
                          <Tooltip title={data.tradeRegisterDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.tradeRegisterDoc?.downloadUrl ?? '/'}
                                target="_blank">
                                {data.tradeRegisterDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Personalausweis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.photoIdDoc?.id && (
                          <Tooltip title={data.photoIdDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data.photoIdDoc?.downloadUrl ?? '/'} target="_blank">
                                {data.photoIdDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Personalausweis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.photoIdDoc?.id && (
                          <Tooltip title={data.photoIdDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data.photoIdDoc?.downloadUrl ?? '/'} target="_blank">
                                {data.photoIdDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Vermögensschadenhaftpflichtversicherung
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.insuranceDoc?.id && (
                          <Tooltip title={data.insuranceDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data.insuranceDoc?.downloadUrl ?? '/'} target="_blank">
                                {data.insuranceDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Provision" />
            <CardContent>
              <Grid container spacing={4}>
                {!!data.workingFinAgent.length && (
                  <Grid item xs={12} sm={6}>
                    {data.workingFinAgent.map((item, index) => {
                      return (
                        <Stack gap={3} key={index}>
                          <Stack direction="row" alignItems={'center'} gap={4}>
                            <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                              Bank
                            </Typography>
                            <Typography as="p" fontWeight={600}>
                              :
                            </Typography>
                            <Typography as="p" fontWeight={500}>
                              {item.providerName}
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems={'center'} gap={4}>
                            <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                              Wunsch in %
                            </Typography>
                            <Typography as="p" fontWeight={600}>
                              :
                            </Typography>
                            <Typography as="p" fontWeight={500}>
                              {item.currentProvision}
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems={'center'} gap={4}>
                            <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                              Istsituation in %
                            </Typography>
                            <Typography as="p" fontWeight={600}>
                              :
                            </Typography>
                            <Typography as="p" fontWeight={500}>
                              {item.expectations}
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems={'center'} gap={4}>
                            <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                              Provision document
                            </Typography>
                            <Typography as="p" fontWeight={600}>
                              :
                            </Typography>
                            <Box>
                              {item.currentProvisionProof?.id && (
                                <Tooltip title={item.currentProvisionProof?.name}>
                                  <Typography
                                    as="span"
                                    sx={{
                                      maxWidth: '150px',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis'
                                    }}>
                                    <Link
                                      href={item.currentProvisionProof?.downloadUrl ?? '/'}
                                      target="_blank">
                                      {item.currentProvisionProof?.name}
                                      <Icon icon="tabler:download" />
                                    </Link>
                                  </Typography>
                                </Tooltip>
                              )}
                            </Box>
                          </Stack>
                        </Stack>
                      );
                    })}
                  </Grid>
                )}

                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Welchen Baufinex Status haben Sie
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.baufinexStatus}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Status Bild
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.baufinexStatusProof?.id && (
                          <Tooltip title={data.baufinexStatusProof?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.baufinexStatusProof?.downloadUrl ?? '/'}
                                target="_blank">
                                {data.baufinexStatusProof?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Welchen Forum Status haben Sie?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.forumStatus}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Status Bild
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.forumStatusProof?.id && (
                          <Tooltip title={data.forumStatusProof?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.forumStatusProof?.downloadUrl ?? '/'}
                                target="_blank">
                                {data.forumStatusProof?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Provisionsvereinbarung in %
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.insurencePercent}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem', marginBottom: '4rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Organization" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'130px'}>
                        Profile picture
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.partnerPicture?.id && (
                          <Tooltip title={data.partnerPicture?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data.partnerPicture?.downloadUrl ?? '/'} target="_blank">
                                {data.partnerPicture?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                    {data.haveCompany && (
                      <>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization name
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgName}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Website
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgWebsite}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Email
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.email}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Phone
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.phone}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Address
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.address}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization chamber number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgComNumber}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Managing director
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.manDirector}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Broker registration number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.brokerRegNumber}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organisation chamber of commerce
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgChCommerce}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Privacy policy link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.policylink}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Terms & condition link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.tnclink}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Büroaußenaufnahme
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Box>
                            {data.buildingImage?.id && (
                              <Tooltip title={data.buildingImage?.name}>
                                <Typography
                                  as="span"
                                  sx={{
                                    maxWidth: '150px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}>
                                  <Link
                                    href={data.buildingImage?.downloadUrl ?? '/'}
                                    target="_blank">
                                    {data.buildingImage?.name}
                                    <Icon icon="tabler:download" />
                                  </Link>
                                </Typography>
                              </Tooltip>
                            )}
                          </Box>
                        </Stack>
                      </>
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card
            sx={{
              position: 'fixed',
              bottom: 0,
              right: '22px',
              padding: '1rem',
              width: { xs: '94%', sm: '94%', md: '96%', lg: '77%' }
            }}>
            <Stack direction="row" justifyContent="space-between">
              <Button variant="outlined" onClick={() => PartnerStatusChange('DECLINE')}>
                Decline
              </Button>
              <Button variant="contained" onClick={() => PartnerStatusChange('APPROVE')}>
                Approve
              </Button>
            </Stack>
          </Card>
        </Box>
      )}

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={handleSideBarClose}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Add comments</Typography>
          <IconButton size="small" onClick={handleSideBarClose}>
            <Icon icon="carbon:close" width={25} />
          </IconButton>
        </Stack>
        <Box mt={4}>
          {activeSection && (
             <CommentOnPartnerDetails
             details={activeSection ? statusState[activeSection] : undefined}
             partnerId={id}
             activeSection={activeSection}
           />
          )}
         
        </Box>
      </Drawer>

      <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop>
    </>
  );
}

export default Details;
