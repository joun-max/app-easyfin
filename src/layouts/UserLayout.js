import useMediaQuery from '@mui/material/useMediaQuery';

// ** Layout Imports
// !Do not remove this Layout import
import Layout from 'src/@core/layouts/Layout';

// ** Navigation Imports
import VerticalNavItems from 'src/navigation/vertical';
import ModernVerticalNavItems from 'src/navigation/vertical/modernMenu';
import HorizontalNavItems from 'src/navigation/horizontal';

// ** Component Import
// Uncomment the below line (according to the layout type) when using server-side menu
// import ServerSideVerticalNavItems from './components/vertical/ServerSideNavItems'
// import ServerSideHorizontalNavItems from './components/horizontal/ServerSideNavItems'

import VerticalAppBarContent from './components/vertical/AppBarContent';
import HorizontalAppBarContent from './components/horizontal/AppBarContent';

// ** Hook Import
import { useSettings } from 'src/@core/hooks/useSettings';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertTitle, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import CloseBtn from '@/views/components/atom/CloseBtn';
import { useRouter } from 'next/router';
import Translations from './components/Translations';
import ProfileCompletionCard from '@/views/components/templates/ProfileCompletionCard';

const UserLayout = ({ children, contentHeightFixed }) => {
  const router = useRouter();
  // ** Hooks
  const { settings, saveSettings } = useSettings();
  const [hideAlert, setHideAlert] = useState(false);
  // ** Vars for server side navigation
  // const { menuItems: verticalMenuItems } = ServerSideVerticalNavItems()
  // const { menuItems: horizontalMenuItems } = ServerSideHorizontalNavItems()
  /**
   *  The below variable will hide the current layout menu at given screen size.
   *  The menu will be accessible from the Hamburger icon only (Vertical Overlay Menu).
   *  You can change the screen size from which you want to hide the current layout menu.
   *  Please refer useMediaQuery() hook: https://mui.com/material-ui/react-use-media-query/,
   *  to know more about what values can be passed to this hook.
   *  ! Do not change this value unless you know what you are doing. It can break the template.
   */
  const { user } = useAuth();
  const hidden = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  if (hidden && settings.layout === 'horizontal') {
    settings.layout = 'vertical';
  }

  const routeProfile = () => {
    router.push('/partner/profile');
  };

  return (
    <Layout
      hidden={hidden}
      settings={settings}
      saveSettings={saveSettings}
      contentHeightFixed={contentHeightFixed}
      verticalLayoutProps={{
        navMenu: {
          // navItems: VerticalNavItems()
          navItems: ModernVerticalNavItems()

          // Uncomment the below line when using server-side menu in vertical layout and comment the above line
          // navItems: verticalMenuItems
        },
        appBar: {
          content: (props) => (
            <VerticalAppBarContent
              hidden={hidden}
              settings={settings}
              saveSettings={saveSettings}
              toggleNavVisibility={props.toggleNavVisibility}
            />
          )
        }
      }}
      {...(settings.layout === 'horizontal' && {
        horizontalLayoutProps: {
          navMenu: {
            navItems: HorizontalNavItems()

            // Uncomment the below line when using server-side menu in horizontal layout and comment the above line
            // navItems: horizontalMenuItems
          },
          appBar: {
            content: () => (
              <HorizontalAppBarContent settings={settings} saveSettings={saveSettings} />
            )
          }
        }
      })}>
      {user?.roleData?.onboardingStatus === 'SHORT' && !hideAlert && (
        <Box mb={2}>
          {/* <Alert
            variant="outlined"
            severity="warning"
            action={
              <Stack direction="row" spacing={1}>
                <Button color="inherit" variant="outlined" size="small" onClick={routeProfile}>
                  <Translations text="COMPLETE_ONBOARDING" />
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => setHideAlert(true)}
                  size="small">
                  <Translations text="DISMISS" />
                </Button>
              </Stack>
            }>
            <AlertTitle>
              <Translations text="ONBOARDING_PENDING" />
            </AlertTitle>
            <Translations text="ONBOARDING_SUMMARY" />
          </Alert> */}

          <ProfileCompletionCard
            progress={user?.roleData?.profileCompletion?.percentage}
            completed={user?.roleData?.profileCompletion?.filled}
            total={user?.roleData?.profileCompletion?.total}
            onCompleteProfile={routeProfile}
          />
        </Box>
      )}

      {children}
    </Layout>
  );
};

export default UserLayout;
