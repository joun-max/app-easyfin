import * as React from 'react';
import { Tabs, Tab, Typography, Box, Stack, CircularProgress, useMediaQuery } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Imports from '@/views/pages/settings/Imports';
import Translations from '@/layouts/components/Translations';
import Page from '@/views/pages/activity/Page';
import DocumentSettings from '@/views/pages/settings/DocumentSettings';
import CompanySettings from '@/views/pages/settings/CompanySettings';
import {
  EurospaceIntigrationLists,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import Widget from '@/views/pages/profile/Widget';
import SmtpSettings from '@/views/pages/settings/SmtpSettings';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import CompanyTree from '@/views/pages/settings/CompanyTree';

function SettingsSlug() {
  const { user } = useAuth();
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState(null);
  const router = useRouter();
  const slug = router.query.slug;
  const tabs = ['integrations', 'activity', 'company', 'smtp', 'widgets', 'company-tree'];
  const downMd = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [loadingI, setLoadingI] = React.useState({ europace: true, pc24: true });
  const [integrations, setIntegration] = React.useState({
    europace: 0,
    pr24: 0
  });
  const handleChange = (event, newValue) => {
    setTab(newValue);
  };

  React.useEffect(() => {
    mapTab();
  }, [slug]);

  const mapTab = () => {
    let callBackFun = (element) => element === slug;
    let index = tabs.findIndex(callBackFun);
    setTab(index);
    setLoading(false);
  };

  const getEuropaceAccountList = () => {
    setTimeout(() => {
      EurospaceIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoadingI((prev) => ({ ...prev, europace: false }));
            let list = res.data?.integrations;
            setIntegration((prev) => ({
              ...prev,
              europace: list && Array.isArray(list) && list.length
            }));
          }
        })
        .catch(() => {
          setLoadingI((prev) => ({ ...prev, europace: false }));
        });
    }, 500);
  };

  const getPC24AccountList = () => {
    setTimeout(() => {
      PC24IntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoadingI((prev) => ({ ...prev, pc24: false }));

            let list = res.data?.integrations;
            setIntegration((prev) => ({
              ...prev,
              pc24: list && Array.isArray(list) && list.length
            }));
          }
        })
        .catch(() => {
          console.log('CATCH ERRORS');
          setLoadingI((prev) => ({ ...prev, pc24: false }));
        });
    }, 500);
  };

  React.useEffect(() => {
    getEuropaceAccountList();
    getPC24AccountList();
  }, []);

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
            sx={{ minWidth: '250px', alignItems: 'left', textAlign: 'left' }}>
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
                      borderBottom: tab === 1 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderRight: tab === 1 ? '2px solid #1976d2' : 'none',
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
                      borderBottom: tab === 2 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderRight: tab === 2 ? '2px solid #1976d2' : 'none',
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

          {/* <Box sx={{ flexGrow: 1, width: '100%' }}> */}
          <TabPanel value={tab} index={0}>
            <Intigrations loading={loadingI} integrations={integrations} />
          </TabPanel>

          <TabPanel value={tab} index={1}>
            <Page refresh={true} />
          </TabPanel>
          <TabPanel value={tab} index={2}>
            <CompanySettings />
          </TabPanel>
          <TabPanel value={tab} index={3}>
            <SmtpSettings />
          </TabPanel>
          {user?.role === UserRoleEnum.MAKLER && (
            <TabPanel value={tab} index={4}>
              <Widget />
            </TabPanel>
          )}
          {user?.role === UserRoleEnum.OWNER && (
            <TabPanel value={tab} index={5}>
              <CompanyTree />
            </TabPanel>
          )}
        </Box>
      ) : (
        // </Box>
        <Stack sx={{ minHeight: '80vh' }} justifyContent="center" alignItems="center">
          <CircularProgress />
        </Stack>
      )}
    </>
  );
}

export default SettingsSlug;

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      style={{ width: '100%' }}
      {...other}>
      {value === index && <Box sx={{ p: 3, width: '100%' }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`
  };
}
