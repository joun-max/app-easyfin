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

import moment from '@/utils/momentWithLocale';

import { PartnerStatusApi, showPartnerApi } from '@/services/api/private';
import { Backdrop, CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import Swal from 'sweetalert2';
import Translations from '@/layouts/components/Translations';
import CommentOnPartnerDetails from '@/views/components/CommentOnPartnerDetails';
import VerifyContent from '@/views/components/VerifyContent';
import CommentBox from '@/views/components/CommentBox';
import DialogAlert from '@/views/components/DialogAlert';
import { useAuth } from '@/hooks/useAuth';
import { countries, getCountryName } from '@/utils/hepler';
// keys = DECLINE,APPROVE,REVISION
function Details({ id }) {
  const { getRole, user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [data, setData] = useState({});
  const [userRoledata, setUserRoleData] = useState({});
  const [activeSection, setActiveSection] = useState('');
  const [activeKey, setActiveKey] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState(false);
  const [isApproveDisabled, setIsApproveDisabled] = useState(false);
  const [isRevisedDisabled, setIsRevisedDisabled] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [reviewAlert, setReviewAlert] = React.useState(false);
  const [deleteAlert, setDeleteAlert] = React.useState(false);
  const [approvAlert, setApproveAlert] = React.useState(false);
  const [revisionAlert, setRevisionAlert] = React.useState(false);
  const [revisionSectionKey, setRevisionSectionKey] = useState('');

  const handleAlertOpen = (key) => {
    if (key === 'DECLINE') {
      setDeleteAlert(true);
    }
    if (key === 'REVISION') {
      setReviewAlert(true);
    }
    if (key === 'APPROVE') {
      setApproveAlert(true);
    }
  };
  const handleAlertClose = (key) => {
    if (key === 'DECLINE') {
      setDeleteAlert(false);
    }
    if (key === 'REVISION') {
      setReviewAlert(false);
    }
    if (key === 'APPROVE') {
      setApproveAlert(false);
    }
  };
  const [statusState, setStatusState] = useState({
    basicInfo: {
      isVerified: undefined,
      comment: '',
      items: []
    },
    maklerInfo: {
      isVerified: undefined,
      comment: '',
      items: []
    },
    taxInfo: {
      isVerified: undefined,
      comment: '',
      items: []
    },
    document: {
      isVerified: undefined,
      comment: '',
      items: []
    },
    provision: {
      isVerified: undefined,
      comment: '',
      items: []
    },
    organization: {
      isVerified: undefined,
      comment: '',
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

  useEffect(() => {
    approveButtonDisableHandler();
  }, [statusState]);

  const approveButtonDisableHandler = () => {
    let s;

    for (const property in statusState) {
      if (statusState[property].hasOwnProperty('isVerified')) {
        const element = statusState[property]['isVerified'];
        if (element === false) {
          s = true;
          break;
        } else {
          s = false;
        }
      }
    }

    if (s) setIsApproveDisabled(true);
    if (!s) setIsApproveDisabled(false);
  };

  const finalSubmitComment = () => {
    setStatusState((prev) => ({
      ...prev,
      [revisionSectionKey]: {
        ...prev[revisionSectionKey],
        isVerified: true,
        items: []
      }
    }));
    setRevisionAlert(false);
  };

  // Parent section verification and comment adding function
  const verifyToggler = (key, val) => {
    if (val === true) {
      setRevisionAlert(val);
    } else {
      setRevisionAlert(false);
      setStatusState((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          isVerified: false
        }
      }));
    }
    setRevisionSectionKey(key);
  };

  useEffect(() => {
    getDetails();
  }, [id]);

  const getDetails = () => {
    setLoading(true);
    showPartnerApi(id)
      .then((res) => {
        setLoading(false);
        if (res && res.success) {
          setData({ ...res.data.partner });
          setUserRoleData({ ...res.data.userRole });
          setStatusState({ ...res.data.partner.review });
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

  // Status update to database for partners api call function
  const PartnerStatusChange = (status) => {
    setLoading(true);
    if (status === 'DECLINE') {
      handleAlertClose('DECLINE');
      try {
        PartnerStatusApi(id, { status: 'DECLINE' }).then((res) => {
          if (res && res.success) {
            toast.success('You have successfully declined the partner request');
            router.push('/partner/list');
          } else {
            setLoading(false);
            toast.error('Failed to declined the partner request');
          }
        });
      } catch (error) {
        setLoading(false);
        toast.error('Somthing went wrong');
      }
    } else if (status === 'APPROVE') {
      handleAlertClose('APPROVE');

      try {
        PartnerStatusApi(id, { status: 'APPROVE' }).then((res) => {
          if (res && res.success) {
            toast.success('Applicantion successfully approved');
            router.push('/partner/list');
          } else {
            setLoading(false);
            toast.error('Applicantion failed to approved');
          }
        });
      } catch (error) {
        setLoading(false);
        toast.error('Somthing went wrong');
      }
    } else if (status === 'REVISION') {
      handleAlertClose('REVISION');

      try {
        PartnerStatusApi(id, { status: 'REVISION', review: statusState }).then((res) => {
          if (res && res.success) {
            toast.success('Applicantion sent for revision');
            router.push('/partner/request');
          } else {
            setLoading(false);
            toast.error('Revision operation failed');
          }
        });
      } catch (error) {
        setLoading(false);
        toast.error('Somthing went wrong');
      }
    }
  };

  const handleCommentAdd = (event, section, item) => {
    setAnchorEl(event.currentTarget);
    setActiveKey([section, item]);
  };

  // Comment box close handler function
  const handleClose = () => {
    setAnchorEl(null);
    setActiveKey(null);
    setComment('');
    setError(false);
  };

  const open = Boolean(anchorEl);
  const ided = open ? 'simple-popover' : undefined;

  // single item comment adding to state funtion
  const saveComments = () => {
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
    } else {
      let items = statusState[activeKey[0]].items;
      let isKey = items.find((k) => k['key'] === activeKey[1]);
      if (items.length > 0 && isKey) {
        let s = items.find((k) => k['key'] === activeKey[1]);
        if (s['comment']) {
          handleClose();
        } else {
          setError(true);
        }
      }
    }
  };

  // Parent section comment adding to state function
  const saveParentComment = (section, comment) => {
    setStatusState((prevState) => ({
      ...prevState,
      [section]: {
        ...prevState[section],
        comment,
        isVerified: false
      }
    }));
    setActiveSection('');
    handleSideBarClose();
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

  // input comment value handler
  const commentHandlerChange = (e) => {
    let val = e.target.value;
    setComment(val);
  };

  return (
    <>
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
                      color={statusState?.basicInfo?.isVerified === true ? '#2fa12f' : ''}
                    />
                  </IconButton>
                  <IconButton
                    size="small"
                    className="not_verified"
                    onClick={() => verifyToggler('basicInfo', false)}>
                    <Icon
                      icon="carbon:close-filled"
                      width={25}
                      color={statusState?.basicInfo?.isVerified === false ? '#f00' : ''}
                    />
                  </IconButton>
                </Box>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.basicInfo?.isVerified === false && (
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
                      <VerifyContent
                        section="basicInfo"
                        keyItem="lastName"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.LAST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.lastName}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="lastName"
                      />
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
                      <VerifyContent
                        section="basicInfo"
                        keyItem="phone"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.PHONE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.phoneNumber}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="phone"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="fax"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        Fax
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.fax}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="fax"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="dob"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'110px'}>
                        <Translations text="COMMON.DOB" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {/* <Tooltip title="DD/MM/YYYY" placement="top"> */}
                        {moment(data.dob).format('DD.MM.YYYY')}
                        {/* </Tooltip> */}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="dob"
                      />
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
                      <VerifyContent
                        section="basicInfo"
                        keyItem="houseNo"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.HOUSE_NO" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.building}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="houseNo"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="street"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STREET" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.street}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="street"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="city"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.CITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.city}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="city"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="zipCode"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.ZIP" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.zipCode}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="zipCode"
                      />
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="state"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.STATE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.state}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="state"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="basicInfo"
                        keyItem="country"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'150px'}>
                        <Translations text="COMMON.ADDRESS.NATIONALITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.country ? getCountryName(data?.address?.country, 3) : ''}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="basicInfo"
                        keyItem="country"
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
                <Typography sx={{ cursor: 'pointer' }} variant="h5">
                  <Translations text="REQUEST_DETAILS.BROKER_INFORMATION" />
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
                      color={statusState?.maklerInfo?.isVerified === true ? '#2fa12f' : ''}
                    />
                  </IconButton>
                  <IconButton
                    size="small"
                    className="not_verified"
                    onClick={() => verifyToggler('maklerInfo', false)}>
                    <Icon
                      icon="carbon:close-filled"
                      width={25}
                      color={statusState?.maklerInfo?.isVerified === false ? '#f00' : ''}
                    />
                  </IconButton>
                </Box>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.maklerInfo?.isVerified === false && (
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
                        <Translations text="REQUEST_DETAILS.AUTHORITY_NAME_34C" />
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
                        <Translations text="REQUEST_DETAILS.AUTHORITY_ADDRESS_34C" />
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
                        <Translations text="REQUEST_DETAILS.TAX_NUMBER" />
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
                        <Translations text="REQUEST_DETAILS.VAT_ID" />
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
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="maklerInfo"
                        keyItem="34fRegistration"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        <Translations text="REQUEST_DETAILS.LICENSE_NUMBER_34F" />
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
                        <Translations text="REQUEST_DETAILS.LICENSE_NUMBER_34I" />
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
                        keyItem="34iIhk"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        <Translations text="REQUEST_DETAILS.SUPERVISORY_AUTHORITY_34I_SHORT" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.addRegAuth34i}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="34iIhk"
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
                        <Translations text="REQUEST_DETAILS.LICENSE_NUMBER_34D" />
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
                        <Translations text="REQUEST_DETAILS.IHK_34D_SHORT" />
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
                        keyItem="ihk34f"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        <Translations text="REQUEST_DETAILS.SUPERVISORY_AUTHORITY_34F_SHORT" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.addRegAuth34f}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="maklerInfo"
                        keyItem="ihk34f"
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
                  <Translations text="REQUEST_DETAILS.TAX_INFORMATION" />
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
                    color={statusState?.taxInfo?.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('taxInfo', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState?.taxInfo?.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.taxInfo?.isVerified === false && (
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
                        <Translations text="REQUEST_DETAILS.COMPANY_FORM" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.company_form}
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
                        <Translations text="REQUEST_DETAILS.IBAN" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.iban}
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
                        <Translations text="REQUEST_DETAILS.RECOMMENDATION_FROM" />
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
                        <Translations text="REQUEST_DETAILS.SHAREHOLDING_INFO" />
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
                  onClick={() => verifyToggler('document')}>
                  <Translations text="REQUEST_DETAILS.DOCUMENTS" />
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
                    color={statusState?.document?.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('document', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState?.document?.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.document?.isVerified === false && (
                  <IconButton size="small" onClick={() => handleSideBarOpen('document')}>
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
                        <Translations text="REQUEST_DETAILS.CRIMINAL_RECORD_ENTRY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveCriminalRecord ? (
                          <Translations text="COMMON.YES" />
                        ) : (
                          <Translations text="COMMON.NO" />
                        )}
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
                        <Translations text="REQUEST_DETAILS.TRADE_REGISTER_ENTRY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveTradeRegistered ? (
                          <Translations text="COMMON.YES" />
                        ) : (
                          <Translations text="COMMON.NO" />
                        )}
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
                        <Translations text="REQUEST_DETAILS.FINANCIAL_STATUS_CONFIRMATION" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.haveGoodCreditScore ? (
                          <Translations text="COMMON.YES" />
                        ) : (
                          <Translations text="COMMON.NO" />
                        )}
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
                        <Translations text="REQUEST_DETAILS.SCHUFA_REPORT" />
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
                              <Link
                                href={data.creditScoreDoc?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                        <Translations text="REQUEST_DETAILS.POLICE_CERTIFICATE" />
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
                                target="_blank"
                                rel="noopener noreferrer">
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
                        <Translations text="REQUEST_DETAILS.INVOICE" />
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
                                target="_blank"
                                rel="noopener noreferrer">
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
                        <Translations text="REQUEST_DETAILS.PERSONAL_ID" />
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
                              <Link
                                href={data.photoIdDoc?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                        <Translations text="REQUEST_DETAILS.LIABILITY_INSURANCE" />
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
                              <Link
                                href={data.insuranceDoc?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="proof34iDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        <Translations text="REQUEST_DETAILS.REGISTRATION_CERTIFICATE_34I" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.proof34iDoc?.id && (
                          <Tooltip title={data.proof34iDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.proof34iDoc?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
                                {data.proof34iDoc?.name}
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
                        keyItem="proof34iDoc"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="document"
                        keyItem="businessRegistrationDoc"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        <Translations text="REQUEST_DETAILS.BUSINESS_REGISTRATION" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data.businessRegistrationDoc?.id && (
                          <Tooltip title={data.businessRegistrationDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data.businessRegistrationDoc?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
                                {data.businessRegistrationDoc?.name}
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
                        keyItem="businessRegistrationDoc"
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
                  <Translations text="PROVISION.COMMISSION" />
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
                    color={statusState?.provision?.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('provision', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState?.provision?.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.provision?.isVerified === false && (
                  <IconButton size="small" onClick={() => handleSideBarOpen('provision')}>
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
                      <Translations text="PROVISION.WORKING_AS_AGENT" /> :
                    </Typography>
                    <Typography as="span" ml={2}>
                      {data.isFinancialAgent === 'true' ? (
                        <Translations text="PROVISION.YES" />
                      ) : (
                        <Translations text="PROVISION.NO" />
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
                              <Typography as="p"><Translations text="PROVISION.BANK" /></Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p"> <Translations text="PROVISION.DESIRED_COMMISSION" /></Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p"><Translations text="PROVISION.CURRENT_COMMISSION" /></Typography>
                            </TableCell>
                            <TableCell as="th">
                              <Typography as="p"> <Translations text="PROVISION.SCREENSHOT" /></Typography>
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
                                      target="_blank"
                                      rel="noopener noreferrer">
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
                       <Translations text="PROVISION.BAUFINEX_STATUS" />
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
                       <Translations text="PROVISION.STATUS_IMAGE" />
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
                                href={data.baufinexStatusProof?.viewUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                        <Translations text="PROVISION.FORUM_STATUS" />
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
                        <Translations text="PROVISION.STATUS_IMAGE" />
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
                                href={data.forumStatusProof?.viewUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                       <Translations text="PROVISION.EHYP_STATUS" />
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
                        <Translations text="PROVISION.COMMISSION_AGREEMENT" />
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
                  Organisation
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
                    color={statusState?.organization?.isVerified === true ? '#2fa12f' : ''}
                  />
                </IconButton>
                <IconButton
                  size="small"
                  className="not_verified"
                  onClick={() => verifyToggler('organization', false)}>
                  <Icon
                    icon="carbon:close-filled"
                    width={25}
                    color={statusState?.organization?.isVerified === false ? '#f00' : ''}
                  />
                </IconButton>
              </Box>
              <Box marginLeft="auto" height={48}>
                {statusState?.organization?.isVerified === false && (
                  <IconButton size="small" onClick={() => handleSideBarOpen('organization')}>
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
                      <Typography as="p" fontWeight={600} flexBasis={'32%'}>
                        <Translations text="REQUEST_DETAILS.ORGANIZATION.PROFILE_PICTURE" />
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
                              <Link
                                href={data.partnerPicture?.downloadUrl ?? '/'}
                                target="_blank"
                                rel="noopener noreferrer">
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
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="organization"
                        keyItem="impressumLink"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'32%'}>
                       <Translations text="REQUEST_DETAILS.ORGANIZATION.IMPRINT_LINK" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.impressumLink}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="organization"
                        keyItem="impressumLink"
                      />
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <VerifyContent
                        section="organization"
                        keyItem="impressum"
                        statusState={statusState}
                        saveStatus={saveStatus}
                      />
                      <Typography as="p" fontWeight={600} flexBasis={'32%'}>
                        <Translations text="REQUEST_DETAILS.ORGANIZATION.IMPRINT" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data.impressum.substring(0, 150)}
                      </Typography>
                      <CommentBox
                        statusState={statusState}
                        handleCommentAdd={handleCommentAdd}
                        section="organization"
                        keyItem="impressum"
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.ORGANIZATION_NAME" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.WEBSITE" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.EMAIL" />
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
                           <Translations text="REQUEST_DETAILS.ORGANIZATION.PHONE" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.ADDRESS_FULL" />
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
                          <Translations text="REQUEST_DETAILS.ORGANIZATION.CHAMBER_NUMBER" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.MANAGING_DIRECTOR" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.BROKER_REGISTRATION_NUMBER" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.CHAMBER_OF_COMMERCE" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.PRIVACY_POLICY_LINK" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.TERMS_CONDITIONS_LINK" />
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
                            <Translations text="REQUEST_DETAILS.ORGANIZATION.OFFICE_PHOTO" />
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Box>
                            {data?.organization?.buildingImage?.id && (
                              <Tooltip title={data?.organization?.buildingImage?.name}>
                                <Typography
                                  as="span"
                                  sx={{
                                    maxWidth: '150px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}>
                                  <Link
                                    href={data?.organization?.buildingImage?.viewUrl ?? '/'}
                                    target="_blank">
                                    {data?.organization?.buildingImage?.name}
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
              position: 'sticky',
              bottom: 0,
              padding: '1rem'
            }}>
            <Stack direction="row" alignItems="center" gap={4}>
              <Button variant="contained" color="error" onClick={() => handleAlertOpen('DECLINE')}>
                <Translations text="REQUEST_DETAILS.ORGANIZATION.DECLINE" />
              </Button>
              <Button variant="outlined" color="error">
                <Translations text="REQUEST_DETAILS.ORGANIZATION.ARCHIVE" />
              </Button>
              <Button
                color="warning"
                sx={{ marginLeft: 'auto' }}
                variant="outlined"
                onClick={() => handleAlertOpen('REVISION')}>
                <Translations text="REQUEST_DETAILS.ORGANIZATION.REVISION" />
              </Button>
              <Button
                disabled={isApproveDisabled}
                color="success"
                variant="contained"
                onClick={() => handleAlertOpen('APPROVE')}>
                  <Translations text="REQUEST_DETAILS.ORGANIZATION.APPROVE" />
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
        <Box p={4}>
          <TextField
            multiline
            rows={4}
            sx={{ width: '350px' }}
            placeholder="Comment"
            value={
              comment
                ? comment
                : activeKey
                  ? statusState?.[activeKey[0]]?.items?.find((k) => k.key === activeKey[1]).comment
                  : ''
            }
            error={error}
            onChange={commentHandlerChange}
          />
          {error && (
            <Typography color="error.main" sx={{ fontSize: '13px' }} mt={1}>
              Comment is required
            </Typography>
          )}
          <Box
            mt={1}
            sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
            <Button variant="outlined" color="error" size="small" onClick={handleClose}>
              <Translations text="COMMON.CANCEL" />
            </Button>
            <Button variant="contained" size="small" onClick={saveComments}>
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>
        </Box>
      </Popover>
      {/* Review approve dialog */}
      <DialogAlert
        title="Sind Sie sicher, dass Sie diesen Abschnitt überprüfen möchten?"
        subtitle="Alle Kommentare werden nach Überprüfung entfernt."
        close={() => verifyToggler('', false)}
        open={revisionAlert}
        action={() => finalSubmitComment(revisionSectionKey)}
      />
      {/* DECLINE alert */}
      <DialogAlert
        title="Sind Sie sicher, dass Sie das ablehnen wollen?"
        subtitle="Dieser Vorgang ist irreversibel, Sie können ihn nach dem Löschvorgang nicht mehr rückgängig machen."
        close={() => handleAlertClose('DECLINE')}
        open={deleteAlert}
        action={() => PartnerStatusChange('DECLINE')}
      />
      {/* APPROVE alert */}

      {user?.roleId === userRoledata?.parentId ? (
        <DialogAlert
          title="Sind Sie sicher, dass Sie das genehmigen wollen?"
          subtitle={
            getRole() === 'OWNER'
              ? 'Mit dieser Aktion wird der Partner zu diesem System erstellt.'
              : 'Das Unternehmen wird benachrichtigt, um den Partner weiter zu genehmigen, danach wird der Partner aktiv.'
          }
          close={() => handleAlertClose('APPROVE')}
          open={approvAlert}
          action={() => PartnerStatusChange('APPROVE')}
        />
      ) : userRoledata?.approvedByPartner === false ? (
        <DialogAlert
          title="Partner haben es nicht genehmigt."
          subtitle="Dies ist ein Unterpartner. Benötigt zuerst die Zustimmung des Partners, um es zu genehmigen"
          close={() => handleAlertClose('APPROVE')}
          open={approvAlert}
          // action={() => {}}
        />
      ) : (
        <DialogAlert
          title="Sind Sie sicher, dass Sie das genehmigen wollen?"
          subtitle={
            getRole() === 'OWNER'
              ? 'Mit dieser Aktion wird der Partner zu diesem System erstellt.'
              : 'Das Unternehmen wird benachrichtigt, um den Partner weiter zu genehmigen, danach wird der Partner aktiv.'
          }
          close={() => handleAlertClose('APPROVE')}
          open={approvAlert}
          action={() => PartnerStatusChange('APPROVE')}
        />
      )}

      {/* REVISION alert */}
      <DialogAlert
        title="Sind Sie sicher, dass Sie weitermachen wollen?"
        subtitle="Mit dieser Aktion wird der Antrag zur Überarbeitung weitergeleitet."
        close={() => handleAlertClose('REVISION')}
        open={reviewAlert}
        action={() => PartnerStatusChange('REVISION')}
      />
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
              saveComment={saveParentComment}
              close={handleSideBarClose}
            />
          )}
        </Box>
      </Drawer>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
    </>
  );
}

export default Details;
