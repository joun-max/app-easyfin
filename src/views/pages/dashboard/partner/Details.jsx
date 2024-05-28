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
  Popover,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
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
import VerifyContent from '@/views/components/VerifyContent';
import CommentBox from '@/views/components/CommentBox';

function Details({ id }) {
  const [loading, setLoading] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [data, setData] = useState({});
  const [activeSection, setActiveSection] = useState('');
  const [activeKey, setActiveKey] = useState(null);
  const [comment, setComment] = useState('');
  const [statusState, setStatusState] = useState({
    basicInfo: {
      isVerified: undefined,
      comment:'',
      items: []
    },
    maklerInfo: {
      isVerified: undefined,
      comment:'',
      items: []
    },
    taxInfo: {
      isVerified: undefined,
      comment:'',
      items: []
    },
    document: {
      isVerified: undefined,
      comment:'',
      items: []
    },
    provision: {
      isVerified: undefined,
      comment:'',
      items: []
    },
    organization: {
      isVerified: undefined,
      comment:'',
      items: []
    }
  });

  const handleSideBarClose = () => {
    setActiveSection('');
    setSideDrawer(false);
  };
  const handleSideBarOpen = (section) => {
    setActiveSection(section);
    setSideDrawer(true);
  };

  const verifyToggler = (key, val) => {
    setStatusState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        isVerified: val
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

  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleCommentAdd = (event, section, item) => {
    setAnchorEl(event.currentTarget);
    setActiveKey([section, item]);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const ided = open ? 'simple-popover' : undefined;

  const saveComments = () => {
    // debugger
    if (comment) {
      let items = statusState[activeKey[0]].items;
      let isKey = items.find((k) => k['key'] === activeKey[1]);
      if (items.length > 0 && isKey) {
        let s = items.find((k) => k['key'] === activeKey[1]);
        s['comment'] = comment;
      } else {
        items.push({
          key: activeKey[1],
          comment: comment,
          isVerified: false
        });
      }
      setStatusState((prevData) => ({
        ...prevData,
        [activeKey[0]]: { ...prevData[activeKey[0]], items: items }
      }));
      handleClose();
    }
  };

  const saveStatus = (section, key, value) => {
    let items = statusState[section].items;
    let isKey = items.find((k) => k['key'] === key);
    if (items.length > 0 && isKey) {
      let s = items.find((k) => k['key'] === key);
      s['isVerified'] = value;
    } else {
      items.push({
        key: key,
        comment: comment,
        isVerified: value
      });
    }

    setStatusState((prevData) => ({
      ...prevData,
      [section]: { ...prevData[section], items: items }
    }));
  };

  const commentHandlerChange = (e) => {
    let val = e.target.value;
    let items = statusState[activeKey[0]].items;
    let isKey = items.find((k) => k['key'] === activeKey[1]);
    if (items.length > 0 && isKey) {
      let s = items.find((k) => k['key'] === activeKey[1]);
      s['comment'] = val;
    } else {
      items.push({
        key: activeKey[1],
        comment: val,
        isVerified: false
      });
    }
    setStatusState((prevData) => ({
      ...prevData,
      [activeKey[0]]: { ...prevData[activeKey[0]], items: items }
    }));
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
                <Typography sx={{ cursor: 'pointer' }} variant="h5">
                  <Translations text="COMMON.BASIC_NFO" />
                </Typography>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                  <IconButton
                    size="small"
                    className="verified"
                    onClick={() => verifyToggler('basicInfo', true)}>
                    <Icon
                      icon="lets-icons:check-fill"
                      width={30}
                      color={statusState.basicInfo.isVerified === true ? '#2fa12f' : ''}
                    />
                  </IconButton>
                  <IconButton
                    size="small"
                    className="not_verified"
                    onClick={() => verifyToggler('basicInfo', false)}>
                    <Icon
                      icon="carbon:close-filled"
                      width={25}
                      color={statusState.basicInfo.isVerified === false ? '#f00' : ''}
                    />
                  </IconButton>
                </Box>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.basicInfo.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="firstName"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.FIRST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.firstName}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="firstName"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'lastName', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'lastName' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'lastName', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'lastName' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.LAST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.lastName}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'lastName' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'lastName');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row', flexBasis: '75px' }}></Box>
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.EMAIL" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.email}
                      </Typography>
                      {/* <Box>
                        <IconButton className="comments" onClick={(e)=>{handleCommentAdd(e,'basicInfo',email)}} size="small">
                          <Icon icon="material-symbols-light:comment-outline" width={25} />
                        </IconButton>
                      </Box> */}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'phone', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'phone' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'phone', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'phone' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.PHONE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.phoneNumber}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'phone' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'phone');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'fax', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'fax' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'fax', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'fax' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        Fax
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.fax}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'fax' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'fax');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'dob', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'dob' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'dob', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'dob' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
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
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'dob' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'dob');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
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
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'houseNo', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'houseNo' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'houseNo', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'houseNo' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.HOUSE_NO" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.building}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'houseNo' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'houseNo');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'street', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'street' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'street', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'street' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STREET" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.street}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'street' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'street');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'city', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'city' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'city', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'city' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.CITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.city}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'city' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'city');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'state', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'state' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'state', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'state' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STATE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.state}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'state' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'state');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                        <IconButton
                          size="small"
                          className="verified"
                          onClick={() => saveStatus('basicInfo', 'country', true)}>
                          <Icon
                            icon="lets-icons:check-fill"
                            width={30}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'country' && k.isVerified === true
                              )
                                ? '#2fa12f'
                                : ''
                            }
                          />
                        </IconButton>
                        <IconButton
                          size="small"
                          className="not_verified"
                          onClick={() => saveStatus('basicInfo', 'country', false)}>
                          <Icon
                            icon="carbon:close-filled"
                            width={25}
                            color={
                              statusState.basicInfo.items.find(
                                (k) => k.key === 'country' && k.isVerified === false
                              )
                                ? '#f00'
                                : ''
                            }
                          />
                        </IconButton>
                      </Box>
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.NATIONALITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.country}
                      </Typography>
                      {statusState.basicInfo.items.find(
                        (i) => i.key === 'country' && i.isVerified === false
                      ) && (
                        <Box>
                          <IconButton
                            className="comments"
                            onClick={(e) => {
                              handleCommentAdd(e, 'basicInfo', 'country');
                            }}
                            size="small">
                            <Icon icon="material-symbols-light:comment-outline" width={25} />
                          </IconButton>
                        </Box>
                      )}
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem' }}>
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography sx={{ cursor: 'pointer' }} variant="h5">
                  Makler information
                </Typography>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                  <IconButton
                    size="small"
                    className="verified"
                    onClick={() => verifyToggler('maklerInfo', true)}>
                    <Icon
                      icon="lets-icons:check-fill"
                      width={30}
                      color={statusState.maklerInfo.isVerified === true ? '#2fa12f' : ''}
                    />
                  </IconButton>
                  <IconButton
                    size="small"
                    className="not_verified"
                    onClick={() => verifyToggler('maklerInfo', false)}>
                    <Icon
                      icon="carbon:close-filled"
                      width={25}
                      color={statusState.maklerInfo.isVerified === false ? '#f00' : ''}
                    />
                  </IconButton>
                </Box>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.maklerInfo.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34cAuthority"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Name der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.approvalAuth34c}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34cAuthority"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34cAuthorityAddress"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Adresse der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.addRegAuth34c}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34cAuthorityAddress"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34ctaxInfo"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Taxinformation
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.taxId34c}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34ctaxInfo"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="vatId"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Umsatzsteuer-lD
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.vatId}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="vatId"
                      />
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34iRegistration"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34i
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.licenceNo34i}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34iRegistration"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34dRegistration"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.licenceNo34d}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34dRegistration"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="ihk34d"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        IHK 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.ihk34d}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="ihk34d"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34fRegistration"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34f
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.licenceNo34f}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34fRegistration"
                      />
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
              <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                <IconButton
                  size="small"
                  className="verified"
                  onClick={() => verifyToggler('taxInfo', true)}>
                  <Icon
                    icon="lets-icons:check-fill"
                    width={30}
                    color={statusState.taxInfo.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('taxInfo', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState.taxInfo.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.taxInfo.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="taxInfo"
                        keyItem="companyForm"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Unternehmensform
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.approvalAcompany_formuth34c}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="taxInfo"
                        keyItem="companyForm"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="taxInfo"
                        keyItem="iban"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        IBAN
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.IBAN}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="taxInfo"
                        keyItem="iban"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="taxInfo"
                        keyItem="recommendationFrom"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Recommendation From
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.referred_from}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="taxInfo"
                        keyItem="recommendationFrom"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="taxInfo"
                        keyItem="Beteiligungen"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Beteiligungen: von und an Versicherungsunternehmen über 10%
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.holding_over_10p}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="taxInfo"
                        keyItem="Beteiligungen"
                      />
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
                  Document
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                <IconButton
                  size="small"
                  className="verified"
                  onClick={() => verifyToggler('document', true)}>
                  <Icon
                    icon="lets-icons:check-fill"
                    width={30}
                    color={statusState.document.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('document', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState.document.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.document.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={12}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="haveGoodCreditScore"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im polizeilichen Führungszeugnis?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveGoodCreditScore}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="haveGoodCreditScore"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="haveCriminalRecord"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im Gewerbezentralregister?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveCriminalRecord}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="haveCriminalRecord"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="haveTradeRegistered"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="haveTradeRegistered"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="creditScoreDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="creditScoreDoc"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="criminalRecordDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="criminalRecordDoc"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="tradeRegisterDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="tradeRegisterDoc"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="photoIdDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="photoIdDoc"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="insuranceDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="document"
                        keyItem="insuranceDoc"
                      />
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
                  onClick={() => verifyToggler('provision')}>
                  Provision
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                <IconButton
                  size="small"
                  className="verified"
                  onClick={() => verifyToggler('provision', true)}>
                  <Icon
                    icon="lets-icons:check-fill"
                    width={30}
                    color={statusState.provision.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('provision', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState.provision.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.provision.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12}>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <VerifyContent
                      section="provision"
                      keyItem="isFinancialAgent"
                      statusState={statusState}
                      saveStatus={saveStatus}
                    />
                    <Typography as="span" fontWeight={600}>
                      <Translations text="Are you already working as a financing agent" /> :
                    </Typography>
                    <Typography as="span" ml={2}>
                      {data.isFinancialAgent === 'true' ? (
                        <Translations text="yes" />
                      ) : (
                        <Translations text="no" />
                      )}
                    </Typography>
                    <CommentBox
                      statusState={statusState}
                      handleCommentAdd={handleCommentAdd}
                      section="provision"
                      keyItem="isFinancialAgent"
                    />
                  </Stack>
                </Grid>

                {data?.workingFinAgent?.length > 0 && (
                  <>
                    <Grid item xs={12}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell as="th">
                              <Typography as="p">Bank</Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p">Wunsch in %</Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p">Ist-Situation in %</Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p">Screenshot</Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data?.workingFinAgent?.map((item, index) => {
                            return (
                              <TableRow key={index}>
                                <TableCell as="td">
                                  <Typography as="p">{item.providerName}</Typography>
                                </TableCell>
                                <TableCell as="td">
                                  <Typography as="p">{item.expectations}</Typography>
                                </TableCell>
                                <TableCell as="td">
                                  <Typography as="p">{item.currentProvision}</Typography>
                                </TableCell>
                                <TableCell as="td">
                                  <Typography as="p">
                                    <Link
                                      href={item?.currentProvisionProof?.viewUrl ?? '#'}
                                      target="_blank">
                                      <Icon icon="tabler:download" width={25} />
                                    </Link>
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          <TableRow></TableRow>
                        </TableBody>
                      </Table>
                    </Grid>
                  </>
                )}

                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="baufinexStatus"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Welchen Baufinex Status haben Sie
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.baufinexStatus}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="baufinexStatus"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="baufinexStatusProof"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="baufinexStatusProof"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="forumStatus"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Welchen Forum Status haben Sie?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.forumStatus}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="forumStatus"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="forumStatusProof"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="forumStatusProof"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="ehypStatus"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Welchen Ehyp-Status haben Sie?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.ehypStatus}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="ehypStatus"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="provision"
                        keyItem="insurencePercent"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'50%'}>
                        Provisionsvereinbarung in %
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.insurencePercent}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="provision"
                        keyItem="insurencePercent"
                      />
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ marginTop: '2rem', marginBottom: '4rem' }}>
       
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography
                  sx={{ cursor: 'pointer' }}
                  variant="h5"
                  onClick={() => verifyToggler('organization')}>
                  Organization
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                <IconButton
                  size="small"
                  className="verified"
                  onClick={() => verifyToggler('organization', true)}>
                  <Icon
                    icon="lets-icons:check-fill"
                    width={30}
                    color={statusState.organization.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('organization', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState.organization.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState.organization.isVerified === false && (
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
                )}
              </Box>
            </Stack>
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="organization"
                        keyItem="partnerPicture"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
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
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="organization"
                        keyItem="partnerPicture"
                      />
                    </Stack>
                    {data.haveCompany && (
                      <>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="orgName"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization name
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgName}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="orgName"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="Website"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Website
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgWebsite}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="Website"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="email"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Email
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.email}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="email"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="phone"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Phone
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.phone}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="phone"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="address"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Address
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.address}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="address"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="orgComNumber"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization chamber number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgComNumber}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="orgComNumber"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="manDirector"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Managing director
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.manDirector}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="manDirector"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="brokerRegNumber"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Broker registration number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.brokerRegNumber}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="brokerRegNumber"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="orgChCommerce"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organisation chamber of commerce
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.orgChCommerce}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="orgChCommerce"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="policylink"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Privacy policy link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.policylink}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="policylink"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="tnclink"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Terms & condition link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data.organization?.tnclink}
                          </Typography>
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="tnclink"
                          />
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <VerifyContent
                            section="organization"
                            keyItem="buildingImage"
                            statusState={statusState}
                            saveStatus={saveStatus}
                          />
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
                          <CommentBox
                            statusState={statusState}
                            handleCommentAdd={handleCommentAdd}
                            section="organization"
                            keyItem="buildingImage"
                          />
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
            <Stack direction="row" alignItems="center" gap={4}>
              <Button variant="outlined" onClick={() => PartnerStatusChange('DECLINE')}>
                Decline
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => PartnerStatusChange('Archive')}>
                Archive
              </Button>
              <Button
                sx={{ marginLeft: 'auto' }}
                variant="contained"
                onClick={() => PartnerStatusChange('APPROVE')}>
                Approve
              </Button>
            </Stack>
          </Card>
        </Box>
      )}
      <Popover
        id={ided}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}>
        <Box p={2}>
          <TextField
            multiline
            rows={4}
            placeholder="Comment"
            value={
              activeKey
                ? statusState?.[activeKey[0]]?.items?.find((k) => k.key === activeKey[1]).comment
                : ''
            }
            onChange={commentHandlerChange}
          />
          <Box mt={1} textAlign="right">
            <Button variant="contained" size="small" onClick={saveComments}>
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>
        </Box>
      </Popover>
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
