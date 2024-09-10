import { useAuth } from '@/hooks/useAuth';
import Auth from '@/services/api/auth';
import {
  AppBar,
  Backdrop,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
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

function Companies() {
  const refFramce = useRef(null);
  const { user, setUser } = useAuth();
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
    JSON.parse(localStorage.getItem('accessToken'));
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

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userData');
    route.push('/');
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
        <Box></Box>
        <Grid container spacing={4} mt={'2rem'} mb={5} minHeight="80vh">
          <Grid item xs={12}>
            {query?.onboarding === 'saved' && (
              <Box
                sx={{
                  width: { xs: '100%', sm: '80%', md: '60%' },
                  backgroundColor: '#dbeddb',
                  borderRadius: '4px'
                }}
                p={4}
                m={'auto'}>
                <Typography as="h4" variant="h4" textAlign="center">
                  Onboarding process in complete. your profile is in review mode.
                </Typography>
              </Box>
            )}
          </Grid>
          <Grid
            item
            xs={12}
            sm={6}
            sx={{ borderRight: '1px solid #222', borderBottom: '1px solid #222' }}>
            <Typography as="h2" variant="h2">
              Onboardings
            </Typography>

            <Table>
              <TableHead>
                <TableRow>
                  <TableCell as="th">S No.</TableCell>
                  <TableCell as="th">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {onboardings.length > 0 && (
                  <>
                    {onboardings.map((item, index) => {
                      return (
                        <TableRow key={index}>
                          <TableCell as="td">{index + 1}</TableCell>
                          <TableCell as="td">
                            <Button variant="contained" onClick={() => sendMessageToChild(item)}>
                              Start Onboarding
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </>
                )}
                {onboardings.length === 0 && (
                  <TableRow>
                    <TableCell as="td" colSpan={2}>
                      <Typography as="p" textAlign={'center'}>
                        No onboardings
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Grid>
          <Grid item xs={12} sm={6} sx={{ borderBottom: '1px solid #222' }}>
            <Typography as="h2" variant="h2">
              Roles
            </Typography>

            <Table>
              <TableHead>
                <TableRow>
                  <TableCell as="th">S No.</TableCell>
                  <TableCell as="th">Role</TableCell>
                  <TableCell as="th">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roles.length > 0 && (
                  <>
                    {roles.map((item, index) => {
                      return (
                        <TableRow key={index}>
                          <TableCell as="td">{index + 1}</TableCell>
                          <TableCell as="td">{item.role}</TableCell>
                          <TableCell as="td">
                            {item.active && (
                              <Button
                                variant="contained"
                                onClick={() => switchAccounthandler(item.id)}>
                                start
                              </Button>
                            )}

                            {!item.active && <Chip color="error" label="In-active" />}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </>
                )}
                {roles.length === 0 && (
                  <TableRow>
                    <TableCell as="td" colSpan={2}>
                      <Typography as="p" textAlign={'center'}>
                        No roles
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Grid>
          <Grid item xs={12} sm={6} sx={{ borderRight: '1px solid #222' }}>
            <Typography as="h2" variant="h2">
              Invites
            </Typography>

            <Table>
              <TableHead>
                <TableRow>
                  <TableCell as="th">S No.</TableCell>
                  <TableCell as="th">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invites.length > 0 && (
                  <>
                    {invites.map((item, index) => {
                      return (
                        <TableRow key={index}>
                          <TableCell as="td">{index + 1}</TableCell>
                          <TableCell as="td">
                            {item.accepted && <Chip size="small" label="Accpted" color="success" />}
                            {item.declined && <Chip size="small" label="Declined" color="error" />}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </>
                )}
                {invites.length === 0 && (
                  <TableRow>
                    <TableCell as="td" colSpan={2}>
                      <Typography as="p" textAlign={'center'}>
                        No Invites
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Grid>
          <Grid item xs={12} sm={6}></Grid>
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
