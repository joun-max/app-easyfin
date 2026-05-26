import Translations from '@/layouts/components/Translations';
import { easyCreditListApi, loanApplicationShortApi } from '@/services/api/private';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import BottomScrollListener from 'react-bottom-scroll-listener';
import InfiniteScroll from 'react-infinite-scroll-component';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  Popper,
  Radio,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { color } from 'framer-motion';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba';
import { finPurposeTypeMap } from '@/utils/hepler';
import { useTranslation } from 'react-i18next';

function Easydocs() {
  const [activeSerive, setActiveService] = useState('easybaufi');
  const [step, setStep] = useState(1);
  const [sideDrawer, setSideDrawer] = useState(true);

  const openSideDrawer = () => {
    setSideDrawer(true);
  };
  const closeSideDrawer = () => {
    setSideDrawer(false);
  };

  const handleSeriveSelection = (s) => {
    setActiveService(s);
    openSideDrawer();
  };

  const handleStep = (t) => {
    setStep(t);
  };
  return (
    <>
      <Typography as="h2" variant="h4">
        EasyDocs
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '40vh'
        }}>
        <Services selection={handleSeriveSelection} />
      </Box>

      <MuiDrawer open={sideDrawer} onClose={closeSideDrawer}>
        <ModalHeader title={activeSerive} close={closeSideDrawer} />
        <ActiveService service={activeSerive} back={() => setStep(1)} />
      </MuiDrawer>

      <ToastContainer position="bottom-left" />
    </>
  );
}

export default Easydocs;

const ActiveService = ({ service, back }) => {
  if (service === 'easybaufi') {
    return <EasyBaufi back={back} />;
  }
  if (service === 'easycredit') {
    return <EasyCredit back={back} />;
  }
  return null;
};

const Services = ({ selection }) => {
  return (
    <>
      <Typography as="h6" variant="h5" mt={5} mb={8}>
        Select a resource
      </Typography>
      <Stack
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 10,
          width: { xs: '100%', sm: 'initial' }
        }}>
        <Box
          component={Card}
          padding={5}
          sx={(theme) => ({
            width: { xs: '90%', sm: '20vw' },
            margin: 'auto',
            color: theme.palette.primary.main,
            cursor: 'pointer',
            transition: '.3s ease-in-out',
            '&:hover': {
              background: theme.palette.primary.light,
              color: '#fff',
              boxShadow: '0 0 28px 0px #919191'
            }
          })}
          onClick={() => selection('easybaufi')}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 4
            }}>
            <svg xmlns="http://www.w3.org/2000/svg" width={60} height={60} viewBox="0 0 24 24">
              <g
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}>
                <path d="M14 9.846c-1-.923-3.667-1.23-3.667.616S14 11.385 14 13.23s-3 1.846-4 .615m2 .857V16m0-6.887V8M2 8l9.732-4.866a.6.6 0 0 1 .536 0L22 8"></path>
                <path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"></path>
              </g>
            </svg>
            <Typography as="h5" variant="h5" color={'inherit'}>
              <Translations text="MENU.LOAN_APPLICATION" />
            </Typography>
          </Box>
        </Box>
        {/* <Box
          component={Card}
          padding={5}
          sx={(theme) => ({
            width: { xs: '90%', sm: '20vw' },
            margin: 'auto',
            color: theme.palette.primary.main,
            cursor: 'pointer',
            transition: '.3s ease-in-out',
            '&:hover': {
              background: theme.palette.primary.light,
              color: '#fff',
              boxShadow: '0 0 28px 0px #919191'
            }
          })}
          onClick={() => selection('easycredit')}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 4
            }}>
            <svg xmlns="http://www.w3.org/2000/svg" width={60} height={60} viewBox="0 0 32 32">
              <g fill="currentColor">
                <path d="M15.84 19.345h.07c1.5.04 2.7 1.26 2.7 2.76c0 1.28-.87 2.35-2.05 2.67v1.12c0 .4-.32.72-.72.72s-.72-.32-.72-.72v-1.12a2.77 2.77 0 0 1-2.05-2.67c0-.4.32-.72.72-.72s.72.32.72.72c0 .74.59 1.33 1.32 1.33s1.33-.6 1.33-1.33s-.6-1.33-1.33-1.33h-.07a2.765 2.765 0 0 1-2.69-2.76c0-1.28.87-2.35 2.05-2.67v-1.12c0-.4.32-.72.72-.72s.72.32.72.72v1.12c1.18.32 2.05 1.39 2.05 2.67c0 .4-.32.72-.72.72s-.72-.32-.72-.72c0-.73-.6-1.33-1.33-1.33s-1.33.6-1.33 1.33s.6 1.33 1.33 1.33"></path>
                <path d="m10.532 5.1l2.786 3.26l-.301.336C7.283 9.982 3 15.103 3 21.225c0 5.382 4.368 9.75 9.75 9.75h6.17c5.382 0 9.75-4.367 9.75-9.749c.01-6.123-4.273-11.244-10.007-12.53a1.1 1.1 0 0 0-.11-.615l2.37-2.713l.153-.236a1.956 1.956 0 0 0-2.892-2.423l-.843-1a2.02 2.02 0 0 0-3.008-.005l-.883.986a1.96 1.96 0 0 0-2.918 2.41m3.799 1.385l-1.696-1.96a1.98 1.98 0 0 0 2.365-.5l.8-1.038l.888 1.052a1.97 1.97 0 0 0 2.3.513L17.3 6.485zM5 21.225c0-5.988 4.852-10.84 10.84-10.84s10.84 4.852 10.83 10.838v.002a7.753 7.753 0 0 1-7.75 7.75h-6.17A7.753 7.753 0 0 1 5 21.225"></path>
              </g>
            </svg>
            <Typography as="h5" variant="h5" color={'inherit'}>
              <Translations text="MENU.PERSONAL_LOAN" />
            </Typography>
          </Box>
        </Box> */}
      </Stack>
    </>
  );
};

const EasyBaufi = ({ back }) => {
  const [loading, setLoading] = useState(false);
  const [loadMore, setLoadMore] = useState(false);
  const [easyBaufiData, setEasyBaufiData] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedCase, setSelectedCase] = useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [totalDoc, setTotaldoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const { t } = useTranslation();
  const handlePopover = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };
  const router = useRouter();
  const open = Boolean(anchorEl);
  const id = open ? 'simple-popper' : undefined;

  const getApplications = async (p) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      let res = await loanApplicationShortApi(p, searchTerm, {});

      if (res && res.success) {
        if (res?.data?.applications?.docs.length === 0) {
          setHasMore(false);
          return;
        }
        setEasyBaufiData((prev) => [...prev, ...res?.data?.applications?.docs]);
        // setTotaldoc(res?.data?.applications?.totalDocs);
      } else {
        toast.error('Failed to fetch application data');
      }
    } catch (error) {
      console.log(error);

      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      setLoading(false);
      setLoadMore(false);
    }
  };
  const getApplicationsSearch = async (p) => {
    setLoading(true);
    try {
      let res = await loanApplicationShortApi(p, searchTerm, {});

      if (res && res.success) {
        if (res?.data?.applications?.docs.length === 0) {
          setHasMore(false);
          return;
        }
        setEasyBaufiData(res?.data?.applications?.docs);
        // setTotaldoc(res?.data?.applications?.totalDocs);
      } else {
        toast.error('Failed to fetch application data');
      }
    } catch (error) {
      console.log(error);

      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      setLoading(false);
      setLoadMore(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (!searchTerm || searchTerm.trim() === '') {
        getApplicationsSearch(1);
        return;
      }

      //  Only search when length >= 3
      if (searchTerm.trim().length >= 3) {
        getApplicationsSearch(1);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  useEffect(() => {
    getApplications(page);
  }, []);

  const handleLoadMore = () => {
    let p = page;
    setPage(p + 1);
    getApplications(p + 1);
  };

  const handleSelection = (id) => {
    router.push(`/easydocs/${id}`);
  };

  return (
    <>
      <Box
        position={'relative'}
        sx={{ width: { xs: '100%', sm: '100%', md: '100%' }, alignSelf: 'flex-start' }}>
        <Box
          sx={{
            border: '1px solid #c1c1c1',
            borderRadius: '3px',
            cursor: 'pointer',
            p: 2,
            '&:hover': {
              borderColor: '#1A83CB'
            }
          }}>
          {!selectedCase ? (
            <Stack
              direction={'row'}
              justifyContent={'space-between'}
              alignItems={'center'}
              onClick={handlePopover}>
              <Typography as="p">
                <Translations text="COMMON.SELECT" />
              </Typography>
              <Box>
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24">
                  <path fill="#6f6f6f" d="M1 3h22L12 22"></path>
                </svg>
              </Box>
            </Stack>
          ) : (
            <CaseDetails />
          )}

          <Popper
            id={id}
            open={open}
            anchorEl={anchorEl}
            placement="bottom-start"
            disablePortal
            sx={{ width: { xs: '98%', sm: '98%', md: '98%' }, zIndex: 1111 }}>
            <Box
              sx={{
                mt: '10px',
                ml: '-8px',
                borderRadius: '3px',
                bgcolor: 'background.paper',
                boxShadow: '0 6px 12px 0 #d7d7d7'
              }}>
              <Stack id="scrollableDiv" direction={'column'} height={'65vh'}>
                <Box padding="10px" sx={{ boxShadow: '0 0 8px 0 #d7d7d7' }}>
                  <TextField
                    size="small"
                    placeholder={t('EASY_DOCS.PLACEHOLDER')}
                    fullWidth
                    value={searchTerm || ''}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    helperText={
                      searchTerm && searchTerm.length > 0 && searchTerm.length < 3
                        ? 'Type at least 3 characters'
                        : ''
                    }
                  />
                </Box>
                {console.log('easyBaufiData', easyBaufiData)}
                <Box
                  sx={{ height: '100%', overflow: 'auto', padding: '10px', marginBottom: '1rem' }}>
                  <InfiniteScroll
                    dataLength={
                      easyBaufiData && Array.isArray(easyBaufiData) && easyBaufiData.length
                    }
                    next={handleLoadMore}
                    hasMore={hasMore}
                    loader={
                      <Stack
                        direction={'roe'}
                        justifyContent={'center'}
                        alignItems={'center'}
                        p={2}>
                        <CircularProgress size={16} />
                      </Stack>
                    }
                    scrollableTarget="scrollableDiv">
                    {easyBaufiData && Array.isArray(easyBaufiData) && easyBaufiData.length > 0 ? (
                      <>
                        {easyBaufiData.map((item, index) => {
                          return (
                            <Box
                              key={item?._id}
                              onClick={() => handleSelection(item?._id)}
                              sx={{
                                border: '2px solid #e7e7e7',
                                borderRadius: 2,
                                cursor: 'pointer',
                                my: 2,
                                p: 3,
                                '&:hover': {
                                  borderWidth: '2px',
                                  borderColor: '#1A83CB'
                                }
                              }}>
                              <CaseDetails data={item} />
                            </Box>
                          );
                        })}
                      </>
                    ) : null}
                  </InfiniteScroll>
                </Box>
                <Box mt="auto" alignSelf={'center'}>
                  {/* {loading && <CircularProgress size={16} />} */}
                </Box>
                {/* <BottomScrollListener onBottom={handleLoadMore} /> */}
              </Stack>
            </Box>
          </Popper>
        </Box>
      </Box>
    </>
  );
};

const EasyCredit = ({ back }) => {
  const [loading, setLoading] = useState(false);
  const [loadMore, setLoadMore] = useState(false);
  const [easyBaufiData, setEasyBaufiData] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedCase, setSelectedCase] = useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [hasMore, setHasMore] = useState(true);
  const { t } = useTranslation();

  const handlePopover = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };
  const router = useRouter();
  const open = Boolean(anchorEl);
  const id = open ? 'simple-popper' : undefined;

  const getApplications = async (p) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      let res = await easyCreditListApi(p, searchTerm, {});

      if (res && res.success) {
        if (res?.data?.applications?.docs.length === 0) {
          setHasMore(false);
          return;
        }
        setEasyBaufiData(res?.data?.applications?.docs);
      } else {
        toast.error('Failed to fetch application data');
      }
    } catch (error) {
      console.log(error);

      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      setLoading(false);
      setLoadMore(false);
    }
  };

  const getApplicationsSearch = async (p) => {
    setLoading(true);
    try {
      let res = await easyCreditListApi(p, searchTerm, {});

      if (res && res.success) {
        if (res?.data?.applications?.docs.length === 0) {
          setHasMore(false);
          return;
        }
        setEasyBaufiData(res?.data?.applications?.docs);
        // setTotaldoc(res?.data?.applications?.totalDocs);
      } else {
        toast.error('Failed to fetch application data');
      }
    } catch (error) {
      console.log(error);

      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      setLoading(false);
      setLoadMore(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (!searchTerm || searchTerm.trim() === '') {
        getApplicationsSearch(1);
        return;
      }

      //  Only search when length >= 3
      if (searchTerm.trim().length >= 3) {
        getApplicationsSearch(1);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleLoadMore = () => {
    let p = page;
    setPage(p + 1);
    getApplications(p + 1);
  };

  useEffect(() => {
    getApplications(page);
  }, []);

  const handleSelection = (id) => {
    router.push(`/easydocs/${id}`);
  };

  return (
    <>
      <Box
        position={'relative'}
        sx={{ width: { xs: '100%', sm: '100%', md: '100%' }, alignSelf: 'flex-start' }}>
        <Box
          sx={{
            border: '1px solid #c1c1c1',
            borderRadius: '3px',
            cursor: 'pointer',
            p: 2,
            '&:hover': {
              borderColor: '#1A83CB'
            }
          }}>
          {!selectedCase ? (
            <Stack
              direction={'row'}
              justifyContent={'space-between'}
              alignItems={'center'}
              onClick={handlePopover}>
              <Typography as="p">
                <Translations text="COMMON.SELECT" />
              </Typography>
              <Box>
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24">
                  <path fill="#6f6f6f" d="M1 3h22L12 22"></path>
                </svg>
              </Box>
            </Stack>
          ) : (
            <CaseDetails />
          )}

          <Popper
            id={id}
            open={open}
            anchorEl={anchorEl}
            placement="bottom-start"
            disablePortal
            sx={{ width: { xs: '98%', sm: '98%', md: '98%' }, zIndex: 1111 }}>
            <Box
              sx={{
                mt: '10px',
                ml: '-8px',
                borderRadius: '3px',
                bgcolor: 'background.paper',
                boxShadow: '0 6px 12px 0 #d7d7d7'
              }}>
              <Stack id="scrollableDCredit" direction={'column'} height={'65vh'}>
                <Box padding="10px" sx={{ boxShadow: '0 0 8px 0 #d7d7d7' }}>
                  <TextField
                    size="small"
                    placeholder={t('EASY_DOCS.PLACEHOLDER')}
                    fullWidth
                    value={searchTerm || ''}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    helperText={
                      searchTerm && searchTerm.length > 0 && searchTerm.length < 3
                        ? 'Type at least 3 characters'
                        : ''
                    }
                  />
                </Box>
                <Box
                  sx={{ height: '100%', overflow: 'auto', padding: '10px', marginBottom: '1rem' }}>
                  <InfiniteScroll
                    dataLength={
                      easyBaufiData && Array.isArray(easyBaufiData) && easyBaufiData.length
                    }
                    next={handleLoadMore}
                    hasMore={hasMore}
                    loader={
                      <Stack
                        direction={'roe'}
                        justifyContent={'center'}
                        alignItems={'center'}
                        p={2}>
                        <CircularProgress size={16} />
                      </Stack>
                    }
                    scrollableTarget="scrollableDCredit">
                    {easyBaufiData && Array.isArray(easyBaufiData) && easyBaufiData.length > 0 ? (
                      <>
                        {easyBaufiData.map((item, index) => {
                          return (
                            <Box
                              key={item?._id}
                              onClick={() => handleSelection(item?._id)}
                              p={2}
                              sx={{
                                border: '2px solid #e7e7e7',
                                borderRadius: 2,
                                cursor: 'pointer',
                                my: 2,
                                p: 4,
                                '&:hover': {
                                  borderWidth: '2px',
                                  borderColor: '#1A83CB'
                                }
                              }}>
                              <CaseDetails data={item} />
                            </Box>
                          );
                        })}
                      </>
                    ) : null}
                  </InfiniteScroll>
                </Box>
              </Stack>
            </Box>
          </Popper>
        </Box>
      </Box>
    </>
  );
};

const CaseDetails = ({ data }) => {
  return (
    <>
      <Box mb={2}>
        <Stack direction={'row'} gap={2} alignItems={'center'}>
          <Typography as="p" variant="body2" mb={1} color={'primary'}>
            {data?.caseId}
          </Typography>
          <Typography color={'primary'} as="p">
            -
          </Typography>
          <Typography as="p" variant="body2" color={'primary'}>
            {data?.firstName} {data?.lastName}
          </Typography>
        </Stack>
      </Box>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
        <Box>
          <Typography as="p" variant="label4" mb={1}>
            <Translations text="COMMON.PURPOSE" />
          </Typography>
          <Typography as="p" variant="label2">
            {data?.purpose ? finPurposeTypeMap(data?.purpose) : ''}
          </Typography>
        </Box>
        {/* <Box>
          <Typography as="p" variant="label4" mb={1}>
            Amount
          </Typography>
          <Typography as="p" variant="label2">
            900.000
          </Typography>
        </Box> */}
        <Box>
          <Typography as="p" variant="label4" mb={1}>
            <Translations text="APPLICANT_FORM.ADVISOR" />
          </Typography>
          <Typography as="p" variant="label2">
            {data?.advisorFirstName} {data?.advisorLastName}
          </Typography>
        </Box>
      </Stack>
    </>
  );
};
