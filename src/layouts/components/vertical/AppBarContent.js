import { CsTextField } from '@/@core/components/styledComponents';
import { Button, FormControl, Box, Typography, IconButton } from '@mui/material';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';

// ** Components
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import { switchUser } from '@/services/api/private';
import { useRouter } from 'next/router';

const AppBarContent = (props) => {
  const { impersonated, setLoading, loading, setImpersonated, setUser } = useAuth();
  const router = useRouter();
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;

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
          <FormControl fullWidth sx={{ minWidth: '400px' }}>
            <CsTextField placeholder="Suchen" />
          </FormControl>
        </Box>
        <Box marginLeft={'1.5rem'}>
          <Link href="/customers/new">
            <Button
              variant="contained"
              size="small"
              sx={{ height: '40px', fontWeight: 600, fontSize: '18px' }}>
              <Icon icon="tabler:plus" width={25} /> Neuer Kunde
            </Button>
          </Link>
        </Box>

        <Box
          className="actions-right"
          sx={{ display: 'flex', alignItems: 'center', marginLeft: 'auto' }}>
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
          <UserDropdown settings={settings} />
        </Box>
      </Box>
    </>
  );
};

export default AppBarContent;
