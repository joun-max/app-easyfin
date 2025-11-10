// ** MUI Imports
import { useAuth } from '@/hooks/useAuth';
import { switchUser } from '@/services/api/private';
import { IconButton } from '@mui/material';
import Box from '@mui/material/Box';
import { useRouter } from 'next/router';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';

// ** Components
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler';
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';

const AppBarContent = (props) => {
  // ** Props
  const { settings, saveSettings } = props;
  const router = useRouter();
  const { impersonated, setLoading, setImpersonated, setUser } = useAuth();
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
          role: res?.data?.user?.roleData?.role || 'CUSTOMER'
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
      {/* <ModeToggler settings={settings} saveSettings={saveSettings} /> */}
      <UserDropdown settings={settings} />
    </Box>
  );
};

export default AppBarContent;
