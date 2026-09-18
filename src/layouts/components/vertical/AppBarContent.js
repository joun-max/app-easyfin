import { CsTextField } from '@/@core/components/styledComponents';
import {
  Button,
  FormControl,
  Box,
  Typography,
  IconButton,
  SwipeableDrawer,
  Tooltip,
  Drawer,
  Stack
} from '@mui/material';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';
import useMediaQuery from '@mui/material/useMediaQuery';

// ** Components
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import { logoutImpersonate, switchUser, validateToken } from '@/services/api/private';
import { useRouter } from 'next/router';
import ShortCuts from '@/@core/layouts/components/shared-components/ShortCuts';
import Page from '@/views/pages/activity/Page';
import ErrorBoundary from '@/services/ErrorBoundary';
import { authChannel } from '@/utils/authChannel';
import { useTranslation } from 'react-i18next';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import { usePathname } from 'next/navigation';

const AppBarContent = (props) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { impersonated, setLoading, loading, setImpersonated, setUser, recentActivity } = useAuth();
  const [searchBaropen, setSearchBarOpen] = useState(false);
  const [activityEl, setActivityEl] = useState(false);
  const poperRef = useRef(null);
  const { i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;
  const hiddenDmd = useMediaQuery((theme) => theme.breakpoints.down('md'));

  const handleClick = (event) => {
    setActivityEl(true);
  };

  // Close drawer after route changes
  useEffect(() => {
    setActivityEl(false);
  }, [pathname]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else if (document.exitFullscreen) {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  // Listen for fullscreen changes (ESC key or browser exit)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const switchBack = async () => {
    setLoading(true);

    try {
      let logoutImper = await logoutImpersonate();
      if (logoutImper && logoutImper.success) {
        let validate = await validateToken();
        if (validate && validate.success) {
          const validatedUser = validate.data.user;

          const finalUser = {
            ...validatedUser,
            role: validatedUser?.roleData?.role || 'PARTNER'
          };

          if (validatedUser?.roleData?.preferedLanguage) {
            i18n.changeLanguage(validatedUser.roleData.preferedLanguage.toLowerCase());
          }

          setUser(finalUser);
          localStorage.setItem('userData', JSON.stringify(finalUser));
          localStorage.removeItem('impersonated');
          setImpersonated(false);
          router.push('/dashboard');
        }
      } else {
        toast.error('Failed to switch back to main account');
      }

      // let res = await switchUser(ownerData.roleId, ownerData.id);
      // if (res && res.success) {
      //   localStorage.setItem('userData', JSON.stringify(res.data.user));

      //   setImpersonated(false);
      //   setUser({
      //     ...res.data.user,
      //     role: res?.data?.user?.roleData?.role || 'CUSTOMER'
      //   });
      //   // TAB SWITCH CONTROLL
      //   authChannel.postMessage({
      //     type: 'AUTH_CHANGED'
      //   });
      //   router.push('/dashboard');
      //   setTimeout(() => {
      //     router.reload();
      //   }, 1500);
      // } else {
      //   setLoading(false);
      //   toast.error('Failed to switch account');
      // }
    } catch (error) {
      console.log(error);
      setLoading(false);

      toast.error('Failed to switch account');
    } finally {
      setLoading(false);
    }
  };
  const toggleDrawer = (open) => (event) => {
    if (event && event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setSearchBarOpen(open);
  };

  return (
    <>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: ''
        }}>
        <Box className="actions-left" sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
          {hidden ? (
            <IconButton color="inherit" sx={{ ml: -2.75 }} onClick={toggleNavVisibility}>
              <Icon fontSize="1.5rem" icon="tabler:menu-2" />
            </IconButton>
          ) : null}
        </Box>

        <Box>
          {hiddenDmd ? (
            <Button
              onClick={toggleDrawer(true)}
              sx={{ height: '38px', width: '30px', padding: '0px !important', fontSize: 'initial' }}
              variant="outlined"
              size="small"
              color="inherit">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 24 24">
                <path
                  fill="none"
                  stroke="black"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.1}
                  d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0m18 11l-6-6"></path>
              </svg>
            </Button>
          ) : (
            <FormControl fullWidth sx={{ minWidth: '300px' }}>
              <CsTextField placeholder="Suchen" />
            </FormControl>
          )}
        </Box>
        <Box marginLeft={'1.2rem'}>
          <Link href="/customers/new">
            <Button
              variant="contained"
              size="small"
              sx={{ height: '38px', fontWeight: 400, fontSize: '17px' }}>
              <Icon icon="tabler:plus" width={25} />
            </Button>
          </Link>
        </Box>

        <Box
          className="actions-right"
          sx={{ display: 'flex', alignItems: 'center', marginLeft: 'auto', gap: '1vw' }}>
          {impersonated && (
            <IconButton size="small" onClick={switchBack}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 24 24">
                <path
                  fill="black"
                  d="m16 8.41l-4.5-4.5L4.41 11H6v8h3v-6h5v6h3v-8h1.59L17 9.41V6h-1zM2 12l9.5-9.5L15 6V5h3v4l3 3h-3v8h-5v-6h-3v6H5v-8z"></path>
              </svg>
            </IconButton>
          )}

          <LanguageDropdown settings={settings} saveSettings={saveSettings} />
          <Tooltip
            title={!isFullscreen ? 'Full screen' : 'Exist full screen'}
            placement="top"
            sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <IconButton onClick={toggleFullscreen}>
              {!isFullscreen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M8 3v2H4v4H2V3zM2 21v-6h2v4h4v2zm20 0h-6v-2h4v-4h2zm0-12h-2V5h-4V3h6z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M18 7h4v2h-6V3h2zM8 9H2V7h4V3h2zm10 8v4h-2v-6h6v2zM8 15v6H6v-4H2v-2z"></path>
                </svg>
              )}
            </IconButton>
          </Tooltip>
          <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <ShortCuts settings={settings} />
          </Box>
          <Tooltip title="Activity" placement="top">
            <IconButton onClick={handleClick}>
              <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  color="currentColor">
                  <path d="M4.318 19.682C3 18.364 3 16.242 3 12s0-6.364 1.318-7.682S7.758 3 12 3s6.364 0 7.682 1.318S21 7.758 21 12s0 6.364-1.318 7.682S16.242 21 12 21s-6.364 0-7.682-1.318"></path>
                  <path d="M6 12h2.5l2-4l3 8l2-4H18"></path>
                </g>
              </svg>
            </IconButton>
          </Tooltip>
          <UserDropdown settings={settings} toggleFullscreen={toggleFullscreen} />
        </Box>
      </Box>
      <MuiDrawer
        anchor="right"
        open={activityEl}
        onClose={() => setActivityEl(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '90%', sm: 450 },
            padding: '1rem .71rem 2rem 1rem'
          }
        }}>
        <ErrorBoundary>
          <Stack direction="row" justifyContent="space-between" mb={8}>
            <Typography as="h5" variant="h5">
              Recent Activity
            </Typography>
            <IconButton onClick={() => setActivityEl(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
                <path
                  fill="currentColor"
                  d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
              </svg>
            </IconButton>
          </Stack>
          <Page titleSection={false} recentActivity={recentActivity} more={false} company={true} />

          {recentActivity &&
            ((recentActivity.older && Object.keys(recentActivity.older).length > 0) ||
              (recentActivity.yesterday && recentActivity.yesterday.length > 0) ||
              (recentActivity.today && recentActivity.today.length > 0)) &&
            Object.values(recentActivity.older).flat().length +
              recentActivity.yesterday.length +
              recentActivity.today.length ==
              20 && (
              <Stack direction={'row'} justifyContent={'center'} alignItems={'center'} my={5}>
                <Link href="/settings/activity">
                  <Button variant="outlined" size="small" onClick={() => setActivityEl(false)}>
                    View more
                  </Button>
                </Link>
              </Stack>
            )}
        </ErrorBoundary>
      </MuiDrawer>
      <SwipeableDrawer
        anchor={'top'}
        open={searchBaropen}
        onClose={toggleDrawer(false)}
        onOpen={toggleDrawer(true)}>
        <Box
          sx={{
            padding: '1rem',
            minHeight: '100px',
            marginTop: '1rem',
            display: 'flex',
            flexDirection: 'row',
            gap: '10px'
          }}>
          <FormControl fullWidth sx={{ minWidth: '300px' }}>
            <CsTextField placeholder="Suchen" />
          </FormControl>
          <Box>
            <Button variant="contained" sx={{ height: '38px' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 24 24"
                style={{ color: '#fff' }}>
                <path
                  fill="none"
                  stroke="#fff"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.1}
                  d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0m18 11l-6-6"></path>
              </svg>
            </Button>
          </Box>
        </Box>
      </SwipeableDrawer>
    </>
  );
};

export default AppBarContent;
