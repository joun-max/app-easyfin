import { useAuth } from '@/hooks/useAuth';
import Auth from '@/services/api/auth';
import {
  AppBar,
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography
} from '@mui/material';
import Link from 'next/link';
import { Router, useRouter } from 'next/router';
import React, { useEffect, useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import Logo from '@/images/logo.svg';
import {
  rolesApi,
  invitesApi,
  partnerOnboardingList,
  switchAccount
} from '@/services/api/private/index';
import Image from 'next/image';
import Translations from '@/layouts/components/Translations';
import BlankLayout from '@/@core/layouts/BlankLayout';
import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import { StyledBox } from '@/@core/components/styledComponents';

function Companies() {
  const refFramce = useRef(null);
  const { user, setUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [invites, setInvites] = useState([]);
  const [onboardings, setOnboardings] = useState([]);
  const route = useRouter();
  const query = route.query;
  const [anchorElSupport, setAnchorElSupport] = React.useState(null);
  const openSupport = Boolean(anchorElSupport);

  const handleSupportClick = (event) => {
    setAnchorElSupport(event.currentTarget);
  };
  const handleSupportClose = () => {
    setAnchorElSupport(null);
  };

  useEffect(() => {
    preApis();
  }, []);

  const preApis = async () => {
    let token;
    setLoading(true);
    token = JSON.parse(localStorage.getItem('accessToken'));
    if (localStorage.getItem('accessToken')) {
      let rolesList = await rolesApi({ token });
      let inviteLists = await invitesApi({ token });
      let onbordingList = await partnerOnboardingList({ token });
      console.log(rolesList, onbordingList);
      if (rolesList && rolesList.success && rolesList.data.roles.length > 0) {
        setRoles(rolesList.data.roles);
      }

      if (onbordingList && onbordingList.success && onbordingList.data.onboardings.length > 0) {
        setOnboardings(onbordingList.data.onboardings);
      }
      if (inviteLists && inviteLists.success && inviteLists.data.invites.length > 0) {
        setInvites(onbordingList.data.invites);
      }
      setLoading(false);
    } else {
      route.push('/');
      setLoading(false);
    }
  };
  const sendMessageToChild = (item) => {
    // Send a message to the child iframe
    const message = {
      userData: localStorage.getItem('userData'),
      accessToken: localStorage.getItem('accessToken')
    };
    console.log('refFramce', refFramce, message);
    // refFramce.current.contentWindow.postMessage(message, 'http://test.localhost:4000');
    refFramce.current.contentWindow.postMessage(message, `${configs.publicURL}`);
    window.location.href = `${configs.publicURL}/partner/onboarding/${item.profileId}/intro`;
  };

  const switchAccounthandler = async (roleid) => {
    setLoading(true);
    try {
      let res = await switchAccount(roleid);
      if (res && res.success) {
        route.push('/dashboard');
      } else {
        route.push('/');
      }
    } catch (error) {
      console.log(error);
      route.push('/');
    }
  };

  return (
    <>
      <iframe
        ref={(ref) => (refFramce.current = ref)}
        src={`${configs.publicURL}`}
        style={{ display: 'none', width: '100%', height: '450px' }}></iframe>
      <AppBar
        position="static"
        sx={{
          backgroundColor: '#fff',
          boxShadow:
            '0px 2px 4px -1px rgba(0,0,0,0.1), 0px 0px 2px 0px rgba(0,0,0,0.1), 0px 0px 3px 0px rgba(0,0,0,.1)',
          padding: '5px 0 0 0'
        }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: '15px' }}>
            <Box>
              <Link href="/dashboard">
                <Image src={Logo} width={300} height={60} alt="logo" />
              </Link>
            </Box>
            <Box
              marginLeft="auto"
              justifyContent="end"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
              }}>
              <Box
                borderRight={'1px solid #bbb'}
                sx={{ padding: { xs: '0 10px', sm: '0 15px', md: '0 32px' } }}>
                <Typography
                  as="p"
                  color="text.primary"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                  }}
                  onClick={handleSupportClick}
                  aria-controls={openSupport ? 'basic-menu-support' : undefined}
                  aria-haspopup="true"
                  aria-expanded={openSupport ? 'true' : undefined}>
                  <Icon
                    icon="carbon:phone-filled"
                    color="#1C84CA"
                    width={20}
                    style={{ marginRight: '8px' }}
                  />
                  <Typography as="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
                    <Translations text="Support" />
                  </Typography>
                </Typography>

                <Menu
                  id="basic-menu-support"
                  anchorEl={anchorElSupport}
                  open={openSupport}
                  onClose={handleSupportClose}
                  MenuListProps={{
                    'aria-labelledby': 'basic-button'
                  }}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right'
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right'
                  }}>
                  <MenuItem>0987-987-765</MenuItem>
                </Menu>
              </Box>
              <Box sx={{ padding: { xs: '0 10px', sm: '0 15px', md: '0 32px' } }}>
                <Button variant="text" onClick={logout}>
                  Logout
                </Button>
              </Box>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="lg">
        <Box mt={'3rem'}>
          <Typography as="h2" variant="h2" sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
            Welcome{' '}
            {LocalServices.getServices('user') ? LocalServices.getServices('user').name : ''}{' '}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1.2em"
              height="1.2em"
              viewBox="0 0 128 128">
              <path
                fill="#ffca28"
                d="M93.3 60c.2.3.7.1.7-.2c.6-5.4 2.2-20.3 12.8-23.5c3.4-1 6.8 1.4 7.2 4.5c.7 5-5 17.9-4.5 29.7c.1 1.9 3.3 22-5.2 33.9s-28.7 24-48.8 5.6c-10.4-9.5-10.4-13.3-23.3-26.6c-2.6-2.6-13-14-15.8-17.5c-3.7-4.7 2.2-10.9 6.7-7.7c2.1 1.5 20.7 17.1 21.4 17.8c1.4 1.2 3.1-.5 2.1-1.7c-11.4-15-22.4-28.5-25.4-33.7s4.2-10.8 8.4-6.3c2.9 3 24.4 28.1 25.4 29.2s2.7-.3 2.1-1.7c-.7-1.3-18.1-31.6-21.2-38.5c-2.7-6.1 6.3-11.8 10.5-5.5c3.4 5 22.4 36.6 23.1 37.7c.9 1.6 2.9.6 2.1-1.2C71 53 59.3 21 58.4 17.7c-1.6-5.8 6.7-10.6 10.6-4c5.3 9.1 15.8 36.9 24.3 46.3"></path>
              <defs>
                <path
                  id="notoWavingHand0"
                  d="M93.3 60c.2.3.7.1.7-.2c.6-5.4 2.2-20.3 12.8-23.5c3.4-1 6.8 1.4 7.2 4.5c.7 5-5 17.9-4.5 29.7c.1 1.9 3.3 22-5.2 33.9s-28.7 24-48.8 5.6c-10.4-9.5-10.4-13.3-23.3-26.6c-2.6-2.6-13-14-15.8-17.5c-3.7-4.7 2.2-10.9 6.7-7.7c2.1 1.5 20.7 17.1 21.4 17.8c1.4 1.2 3.1-.5 2.1-1.7c-11.4-15-22.4-28.5-25.4-33.7s4.2-10.8 8.4-6.3c2.9 3 24.4 28.1 25.4 29.2s2.7-.3 2.1-1.7c-.7-1.3-18.1-31.6-21.2-38.5c-2.7-6.1 6.3-11.8 10.5-5.5c3.4 5 22.4 36.6 23.1 37.7c.9 1.6 2.9.6 2.1-1.2C71 53 59.3 21 58.4 17.7c-1.6-5.8 6.7-10.6 10.6-4c5.3 9.1 15.8 36.9 24.3 46.3"></path>
              </defs>
              <clipPath id="notoWavingHand1">
                <use href="#notoWavingHand0"></use>
              </clipPath>
              <g fill="#faa700" clipPath="url(#notoWavingHand1)">
                <path d="M91.2 60.2c-12.4 10.1-17.9 24.5-7.7 39.5c.9 1.3 2.8.1 2-1.4c-4.2-7.5-7.3-21 7.2-35.1c1.7.8 3.7-.9 3.8-2.4c1.1-9.4 2.2-17.2 9.2-21.6c2.7-1.7 6.2-.5 6.4 3.6c0 0 2.2.2 3.1.3c.5-2.1 1.5-5.9 1.5-6s-11.8-4.5-11.8-4.5L94.6 42.8zm-20-4.1c1.4-.7 2.6-1.8 2-3.3c-.6-1.6-11.7-31.8-12.4-34.1c-1.4-4.2 2.1-7.5 5.2-6.1c1.7.8 2.5-1.9 1.6-2.3s-3-2.3-7.2-.2c-7.5 3.8-3.1 12.2-1.1 17.1s11.9 28.9 11.9 28.9m-14.5 7.5c1.7-1.2 3-2.2 1.5-4.6c-1-1.6-17.9-32.3-19.6-35.3c-2.5-4.3 2.7-8.1 5.6-5.4c1.3 1.2 3.3-1.4 2.3-2.4s-4.5-3.9-8.9-1s-4.5 6.4-3.9 7.9c.5 1.5 23 40.8 23 40.8m-10 12.3c1.2-1.8 2-2.7.3-5S25.1 42.2 24 40.7c-2.8-3.7 1.3-6.9 3.3-5.8c1.9 1.1 3-2 1.4-2.8s-4.2-1.7-6.6 0s-3.8 5.2-3.4 7.2c.3 2 28 36.6 28 36.6"></path>
                <path d="M92.8 113.6c-16.2 7.7-28.3 1.7-36.1-5.9c-8.9-8.7-13.1-16.7-19-22.1c-2-1.9-17.8-18.7-19.7-21.6c-1.5-2.4 1.5-6.5 4.8-4.2c2.1 1.4 3.1-1.6 1.7-2.4s-4.5-2.5-7.8 0c-3.3 2.4-3.4 6.7-2.6 8.1s49.4 57.2 49.4 57.2l19.8-.5l10.6-6.5z"></path>
              </g>
              <defs>
                <use href="#notoWavingHand0" id="notoWavingHand2"></use>
              </defs>
              <clipPath id="notoWavingHand3">
                <use href="#notoWavingHand2"></use>
              </clipPath>
              <g fill="#b55e19" clipPath="url(#notoWavingHand3)">
                <path d="M111.5 36c.5 1.3 1.1 3.6.5 6.7c-2.3 11.6-6.1 18.4-4.9 30.9c2.2 24-6.2 42.2-35.1 45.8c-2.9.4-2.1 2.6-.6 2.4c.7-.1 21.3-3.8 21.3-3.8s19.1-16.3 19.1-16.5s4.8-62.4 4.8-62.4zm-50-25.5c1.3.2 4.1 1.3 6.1 5.2s11.8 26.4 13.1 28.8s6.6 14.3 10.9 17.9c1.4 1.1 2.1-.8 2.1-.8l.1-3.1L70.6 5.7l-7.7.3zm9.7 45.6c-1.9.9-3.3 1.7-4.7-.5C65.6 54 55.9 37.4 43.7 18c-1-1.5-3.3-2.8-5.1-2.1c-1.8.8-2.2-1.5-1.3-2s6.5-3.6 10.3 2.8s23.6 39.4 23.6 39.4m-14.5 7.5c-1.5 1.1-3 2.5-4.9.2c-1.8-2.2-22.3-26.6-23.5-28.1s-3.7-2.8-5.6-1.6c-1.3.8-2.5-1.6-1.7-2.2s5.3-4.6 8.3-1.2s27.4 32.9 27.4 32.9m-10 12.3c-1.3 1.4-2.7 2.2-4.6.8S23.2 61 22.1 60s-4.3-2.5-6.7-.1c-.9.9-2.5-.6-1.6-1.5c.9-1 5.8-6 9.7-2.7s23.2 20.2 23.2 20.2"></path>
              </g>
              <path
                fill="#b0bec5"
                d="M10.6 81.3c3.1 9.2 7.8 14.9 15.5 20.1c1.4 1 .6 3-1 2.3c-7.2-2.9-15.2-9.3-17.1-22c-.3-1.7 2.1-2 2.6-.4m6-5.5c3.1 9.2 7.8 14.9 15.5 20.1c1.4 1 .6 3-1 2.3c-7.2-2.9-15.2-9.3-17.1-22c-.2-1.7 2.1-2 2.6-.4m76.9-41.2c-2.4-9.4-6.8-15.4-14.1-21c-1.4-1-.4-3 1.2-2.3c7 3.3 14.6 10.3 15.6 23.1c.1 1.7-2.3 1.9-2.7.2m6.5-4.8c-2.4-9.4-6.8-15.4-14.1-21c-1.4-1-.4-3 1.2-2.3c7 3.3 14.6 10.3 15.6 23.1c.1 1.6-2.2 1.8-2.7.2"></path>
            </svg>
            hey,
          </Typography>
          <Typography as="h4" variant="h5" mt={4} sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
            Easyfin welcomes you to the all in one platform for mortgages, insurances and other
            financing needs.
          </Typography>
        </Box>
        <Grid container spacing={4} mt={'2rem'} mb={5} minHeight="80vh">
          <Grid item xs={12} sm={6} md={4}>
            <StyledBox>
              <Link href="/companies/onboarding" style={{ display: 'block' }}>
                <Stack
                  direction="column"
                  justifyContent="center"
                  alignItems="center"
                  color="primary.main"
                  sx={{ minHeight: '280px', gap: '2rem', marginTop: '-2rem' }}>
                  <Box>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="3.5em"
                      height="3.5em"
                      viewBox="0 0 2048 2048">
                      <path
                        fill="currentColor"
                        d="M2048 512v1536H0V512h517q-2-16-3-32t-2-32q0-93 35-174t96-143t142-96T960 0q93 0 174 35t143 96t96 142t35 175q0 16-1 32t-4 32zM960 128q-66 0-124 25t-102 69t-69 102t-25 124t25 124t68 102t102 69t125 25t124-25t101-68t69-102t26-125t-25-124t-69-101t-102-69t-124-26m960 512h-555q-25 52-62 97t-85 77q103 40 186 106t140 152t89 188t31 212v64h-128v-64q0-123-44-228t-121-183t-182-121t-229-44q-111 0-210 38t-176 107t-126 162t-61 205h648l-230-230l91-90l384 384l-384 384l-91-90l230-230H256v-64q0-110 31-211t90-187t141-152t185-107q-98-69-148-175H128v1280h1792z"></path>
                    </svg>
                  </Box>
                  <Box>
                    <Typography as="h5" variant="h4" className="hover-text">
                      Onboarding
                    </Typography>
                  </Box>
                </Stack>
              </Link>
            </StyledBox>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StyledBox>
              <Link href="/companies/pools" style={{ display: 'block' }}>
                <Stack
                  direction="column"
                  justifyContent="center"
                  alignItems="center"
                  color="primary.main"
                  sx={{ minHeight: '280px', gap: '2rem', marginTop: '-2rem' }}>
                  <Box>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="3.6em"
                      height="3.6em"
                      viewBox="0 0 16 16">
                      <path
                        fill="currentColor"
                        d="M8 8.5c-.08 0-.15-.02-.22-.05L1.28 5.2a.5.5 0 0 1 0-.9l6.5-3.25c.14-.07.31-.07.45 0l6.5 3.25a.5.5 0 0 1 0 .9l-6.5 3.25c-.07.04-.15.05-.22.05ZM2.62 4.75L8 7.44l5.38-2.69L8 2.06z"></path>
                      <path
                        fill="currentColor"
                        d="M8 11.75c-.08 0-.15-.02-.22-.05l-6.5-3.25a.5.5 0 0 1 0-.9l3.25-1.62c.25-.12.55-.02.67.22c.12.25.02.55-.22.67L2.62 8L8 10.69L13.38 8l-2.36-1.18a.49.49 0 0 1-.22-.67c.12-.25.42-.35.67-.22l3.25 1.62a.5.5 0 0 1 0 .9l-6.5 3.25c-.07.04-.15.05-.22.05"></path>
                      <path
                        fill="currentColor"
                        d="M8 15c-.08 0-.15-.02-.22-.05l-6.5-3.25a.5.5 0 0 1 0-.9l3.25-1.62c.25-.12.55-.02.67.22c.12.25.02.55-.22.67l-2.36 1.18L8 13.94l5.38-2.69l-2.36-1.18a.49.49 0 0 1-.22-.67c.12-.25.42-.35.67-.22l3.25 1.62a.5.5 0 0 1 0 .9l-6.5 3.25c-.07.04-.15.05-.22.05"></path>
                    </svg>
                  </Box>
                  <Box>
                    <Typography as="h5" variant="h4" className="hover-text">
                      View Pools
                    </Typography>
                  </Box>
                </Stack>
              </Link>
            </StyledBox>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StyledBox>
              <Link href="/companies/invites" style={{ display: 'block' }}>
                <Stack
                  direction="column"
                  justifyContent="center"
                  alignItems="center"
                  color="primary.main"
                  sx={{ minHeight: '280px', gap: '2rem', marginTop: '-2rem' }}>
                  <Box>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="3.7em"
                      height="3.7em"
                      viewBox="0 0 24 24">
                      <g fill="none" fillRule="evenodd">
                        <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                        <path
                          fill="currentColor"
                          d="M17 3a3 3 0 0 1 2.995 2.824L20 6v4.35l.594-.264c.614-.273 1.322.15 1.4.798L22 11v8a2 2 0 0 1-1.85 1.995L20 21H4a2 2 0 0 1-1.995-1.85L2 19v-8c0-.672.675-1.147 1.297-.955l.11.041l.593.264V6a3 3 0 0 1 2.824-2.995L7 3zm3 9.539l-7.188 3.194a2 2 0 0 1-1.624 0L4 12.54V19h16zM17 5H7a1 1 0 0 0-1 1v5.239l6 2.667l6-2.667V6a1 1 0 0 0-1-1m-5 3a1 1 0 0 1 .117 1.993L12 10h-2a1 1 0 0 1-.117-1.993L10 8z"></path>
                      </g>
                    </svg>
                  </Box>
                  <Box>
                    <Typography as="h5" variant="h4" className="hover-text">
                      Invites
                    </Typography>
                  </Box>
                </Stack>
              </Link>
            </StyledBox>
          </Grid>
        </Grid>
        <Backdrop open={loading}>
          <CircularProgress />
        </Backdrop>
      </Container>
    </>
  );
}

Companies.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;
Companies.guestGuard = false;

export default Companies;
