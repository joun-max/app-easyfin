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
  
  function RequestAcceptDetails({ id }) {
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
               
              </Stack>
              <CardContent>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={6}>
                    <Stack gap={3}>
                      <Stack direction="row" alignItems={'center'} gap={4}>
                       
                        <Typography as="p" fontWeight={600} flexBasis={'110px'}>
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
                        
                        <Typography as="p" fontWeight={600} flexBasis={'110px'}>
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
                        
                        <Typography as="p" fontWeight={600} flexBasis={'110px'}>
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
                        
                        <Typography as="p" fontWeight={600} flexBasis={'110px'}>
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
                  <Typography sx={{ cursor: 'pointer' }} variant="h5">
                    Makler information
                  </Typography>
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
              
              <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
                <Box>
                  <Typography
                    sx={{ cursor: 'pointer' }}
                    variant="h5"
                    onClick={() => verifyToggler('taxInfo')}>
                    Document
                  </Typography>
                </Box>
               
              </Stack>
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
           
              <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
                <Box>
                  <Typography
                    sx={{ cursor: 'pointer' }}
                    variant="h5"
                    onClick={() => verifyToggler('provision')}>
                    Provision
                  </Typography>
                </Box>
               
               
              </Stack>
              <CardContent>
                <Grid container spacing={4}>
                  <Grid item xs={12}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                     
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
                          Welchen Ehyp-Status haben Sie?
                        </Typography>
                        <Typography as="p" fontWeight={600}>
                          :
                        </Typography>
                        <Typography as="p" fontWeight={500}>
                          {data.ehypStatus}
                        </Typography>
                      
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
            <Stack direction="row" alignItems="center" gap="10px" padding="20px 25px">
              <Box>
                <Typography
                  sx={{ cursor: 'pointer' }}
                  variant="h5"
                  onClick={() => verifyToggler('organization')}>
                  Organization
                </Typography>
              </Box>
              
             
            </Stack>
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
  
            
          </Box>
        )}

  
        <Backdrop open={loading}>
          <CircularProgress />
        </Backdrop>
      </>
    );
  }
  
  export default RequestAcceptDetails;
  