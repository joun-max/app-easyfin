// ** MUI Imports
import { useAuth } from '@/hooks/useAuth';
import { logoutImpersonate, switchUser, validateToken } from '@/services/api/private';
import Page from '@/views/pages/activity/Page';
import { Button, Drawer, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import Box from '@mui/material/Box';
import { useRouter } from 'next/router';
import { useState } from 'react';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';

// ** Components
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler';
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import Translations from '../Translations';
import ErrorBoundary from '@/services/ErrorBoundary';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const AppBarContent = (props) => {
  // ** Props
  const { settings, saveSettings } = props;

  const [activityEl, setActivityEl] = useState(false);
  const router = useRouter();
  const { i18n } = useTranslation();
  const { impersonated, setLoading, setImpersonated, setUser, recentActivity } = useAuth();

  const handleClick = (event) => {
    setActivityEl(true);
  };
  const toggleDrawer = (open) => (event) => {
    if (event && event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setSearchBarOpen(open);
  };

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
    } catch (error) {
      console.log(error);
      setLoading(false);

      toast.error('Failed to switch account');
    } finally {
      setLoading(false);
    }
  };

  // const switchBack = async () => {
  //   setLoading(true);

  //   try {
  //     let ownerData = JSON.parse(localStorage.getItem('userParentData'));
  //     let ownerToken = JSON.parse(localStorage.getItem('userParentToken'));
  //     let res = await switchUser(ownerData.roleId, ownerData.id);
  //     if (res && res.success) {
  //       localStorage.removeItem('userParentData');
  //       localStorage.removeItem('userParentToken');
  //       localStorage.setItem('userData', JSON.stringify(res.data.user));

  //       localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));
  //       setImpersonated(false);
  //       setUser({
  //         ...res.data.user,
  //         accessToken: res.data.accessToken,
  //         role: res?.data?.user?.roleData?.role || 'CUSTOMER'
  //       });
  //       router.push('/dashboard');
  //       setTimeout(() => {
  //         router.reload();
  //       }, 1500);
  //     } else {
  //       setLoading(false);
  //       toast.error('Failed to switch account');
  //     }
  //   } catch (error) {
  //     console.log(error);
  //     setLoading(false);

  //     toast.error('Failed to switch account');
  //   }
  // };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      {impersonated && (
        <IconButton size="small" onClick={switchBack}>
          <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="1.5em" viewBox="0 0 24 24">
            <path
              fill="black"
              d="m16 8.41l-4.5-4.5L4.41 11H6v8h3v-6h5v6h3v-8h1.59L17 9.41V6h-1zM2 12l9.5-9.5L15 6V5h3v4l3 3h-3v8h-5v-6h-3v6H5v-8z"></path>
          </svg>
        </IconButton>
      )}
      <LanguageDropdown settings={settings} saveSettings={saveSettings} />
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
      {/* <ModeToggler settings={settings} saveSettings={saveSettings} /> */}
      <UserDropdown settings={settings} />

      <Drawer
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
              <Translations text="ACTIVITY.RECENT_ACTIVITY" />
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
          <Page
            titleSection={false}
            recentActivity={recentActivity}
            more={false}
            company={true}
            close={() => setActivityEl(false)}
          />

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
                    <Translations text="ACTIVITY.VIEW_NORE" />
                  </Button>
                </Link>
              </Stack>
            )}
        </ErrorBoundary>
      </Drawer>
    </Box>
  );
};

export default AppBarContent;
