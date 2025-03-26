import { CsTextField } from '@/@core/components/styledComponents';
import {
  Button,
  FormControl,
  Box,
  Typography,
  IconButton,
  SwipeableDrawer,
  Tooltip
} from '@mui/material';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';
import useMediaQuery from '@mui/material/useMediaQuery';

// ** Components
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import { switchUser } from '@/services/api/private';
import { useRouter } from 'next/router';
import ShortCuts from '@/@core/layouts/components/shared-components/ShortCuts';

const AppBarContent = (props) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { impersonated, setLoading, loading, setImpersonated, setUser } = useAuth();
  const [searchBaropen, setSearchBarOpen] = useState(false);
  const router = useRouter();
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;
  const hiddenDmd = useMediaQuery((theme) => theme.breakpoints.down('md'));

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
      let ownerData = JSON.parse(localStorage.getItem('userParentData'));
      let ownerToken = JSON.parse(localStorage.getItem('userParentToken'));
      let res = await switchUser(ownerData.roleId, ownerData.id);
      if (res && res.success) {
        localStorage.removeItem('userParentData');
        localStorage.removeItem('userParentToken');
        localStorage.setItem('userData', JSON.stringify(res.data.user));

        localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));
        setImpersonated(false);
        setUser({
          ...res.data.user,
          accessToken: res.data.accessToken,
          role: 'admin'
        });
        router.push('/dashboard');
        setTimeout(() => {
          router.reload();
        }, 1500);
      } else {
        setLoading(false);
        toast.error('Failed to switch account');
      }
    } catch (error) {
      console.log(error);
      setLoading(false);

      toast.error('Failed to switch account');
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
          <ShortCuts settings={settings} />
          <UserDropdown settings={settings} isFullscreen={isFullscreen} toggleFullscreen={toggleFullscreen}/>
        </Box>
      </Box>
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
