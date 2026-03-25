import * as React from 'react';
import { Tabs, Tab, Typography, Box, Stack, CircularProgress, useMediaQuery } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Imports from '@/views/pages/settings/Imports';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';

function Layout({ children }) {
  const { user } = useAuth();
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState(null);
  const router = useRouter();
  const slug = router.query.slug;
  if (!user) return null;

  const downMd = useMediaQuery((theme) => theme.breakpoints.down('md'));

  React.useEffect(() => {
    if (!user) return;

    const path = router.asPath;

    if (path.includes('/settings/integrations')) setTab(0);
    else if (path.includes('/settings/activity')) setTab(1);
    else if (path.includes('/settings/company')) setTab(2);
    else if (path.includes('/settings/smtp')) setTab(3);
    else if (path.includes('/settings/widgets')) setTab(4);
    else if (path.includes('/settings/company-tree')) setTab(5);

    setLoading(false);
  }, [router.asPath, user]);

  const handleChange = (event, newValue) => {
    setTab(newValue);
  };

  return (
    <>
      {!loading ? (
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: downMd ? 'column' : 'row'
          }}>
          <Tabs
            orientation={downMd ? 'horizontal' : 'vertical'}
            variant="scrollable"
            value={tab}
            onChange={handleChange}
            aria-label={downMd ? 'Horizontal tabs example' : 'Vertical tabs example'}
            sx={
              downMd
                ? {
                    borderRight: 1,
                    borderColor: 'divider',
                    textAlign: 'left',
                    minWidth: '250px',
                    alignItems: 'left',
                    textAlign: 'left'
                  }
                : { minWidth: '250px', alignItems: 'left', textAlign: 'left' }
            }>
            <Tab
              label={<Translations text="INTEGRATIONS" />}
              component={Link}
              href="/settings/integrations"
              {...a11yProps(0)}
              sx={{ alignItems: 'start', textTransform: 'initial' }}
            />
            <Tab
              label={<Translations text="COMMON.ACTIVITY" />}
              component={Link}
              href="/settings/activity"
              {...a11yProps(1)}
              sx={
                downMd
                  ? {
                      borderRight: tab === 1 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderBottom: tab === 1 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
              }
            />
            <Tab
              label={<Translations text="COMMON.COMPANY" />}
              component={Link}
              href="/settings/company"
              {...a11yProps(2)}
              sx={
                downMd
                  ? {
                      borderRight: tab === 2 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderBottom: tab === 2 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
              }
            />

            <Tab
              label={<Translations text="SETTINGS.EMAIL_BOX" />}
              component={Link}
              href="/settings/smtp"
              {...a11yProps(3)}
              sx={
                downMd
                  ? {
                      borderBottom: tab === 3 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderRight: tab === 3 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
              }
            />
            {user?.role === UserRoleEnum.MAKLER && (
              <Tab
                label={'Widgets'}
                component={Link}
                href="/settings/widgets"
                {...a11yProps(4)}
                sx={
                  downMd
                    ? {
                        borderBottom: tab === 4 ? '2px solid #1976d2' : 'none',
                        alignItems: 'start',
                        textTransform: 'initial'
                      }
                    : {
                        borderRight: tab === 4 ? '2px solid #1976d2' : 'none',
                        alignItems: 'start',
                        textTransform: 'initial'
                      }
                }
              />
            )}
            {user?.role === UserRoleEnum.OWNER && (
              <Tab
                label={'Company Tree'}
                component={Link}
                href="/settings/company-tree"
                {...a11yProps(5)}
                sx={
                  downMd
                    ? {
                        borderBottom: tab === 5 ? '2px solid #1976d2' : 'none',
                        alignItems: 'start',
                        textTransform: 'initial'
                      }
                    : {
                        borderRight: tab === 5 ? '2px solid #1976d2' : 'none',
                        alignItems: 'start',
                        textTransform: 'initial'
                      }
                }
              />
            )}
          </Tabs>
          <Box sx={{ width: '100%', p: 3 }}>{children}</Box>
        </Box>
      ) : (
        <Stack sx={{ height: '80vh' }} justifyContent="center" alignItems="center">
          <CircularProgress />
        </Stack>
      )}
    </>
  );
}

export default Layout;

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`
  };
}
