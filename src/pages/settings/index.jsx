import * as React from 'react';
import { Tabs, Tab, Typography, Box, Card, CardHeader, useMediaQuery } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';
import Page from '@/views/pages/activity/Page';
import DocumentSettings from '@/views/pages/settings/DocumentSettings';
import { useRouter } from 'next/router';
import {
  EurospaceIntigrationLists,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import { AclSubjectEnum } from '@/configs/acl';
import CompanySettings from '@/views/pages/settings/CompanySettings'; 
import Widget from '@/views/pages/profile/Widget';
import SmtpSettings from '@/views/pages/settings/SmtpSettings';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import CompanyTree from '@/views/pages/settings/CompanyTree';

function Settings(props) {
  const { user } = useAuth();
  const [value, setValue] = React.useState(0);
  const [loading, setLoading] = React.useState({ europace: true, pc24: true });
  const [integrations, setIntegration] = React.useState({
    europace: 0,
    pr24: 0
  });
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const downMd = useMediaQuery((theme) => theme.breakpoints.down('md'));

  const getEuropaceAccountList = () => {
    setTimeout(() => {
      EurospaceIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading((prev) => ({ ...prev, europace: false }));
            let list = res.data?.integrations;
            setIntegration((prev) => ({
              ...prev,
              europace: list && Array.isArray(list) && list.length
            }));
          }
        })
        .catch(() => {
          setLoading((prev) => ({ ...prev, europace: false }));
        });
    }, 500);
  };

  const getPC24AccountList = () => {
    setTimeout(() => {
      PC24IntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading((prev) => ({ ...prev, pc24: false }));

            let list = res.data?.integrations;
            setIntegration((prev) => ({
              ...prev,
              pc24: list && Array.isArray(list) && list.length
            }));
          }
        })
        .catch(() => {
          console.log('CATCH ERRORS');
          setLoading((prev) => ({ ...prev, pc24: false }));
        });
    }, 500);
  };

  React.useEffect(() => {
    getEuropaceAccountList();
    getPC24AccountList();
  }, []);

  return (
    <>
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
          value={value}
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
                    borderRight: value === 1 ? '2px solid #1976d2' : 'none',
                    alignItems: 'start',
                    textTransform: 'initial'
                  }
                : {
                    borderBottom: value === 1 ? '2px solid #1976d2' : 'none',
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
                    borderRight: value === 2 ? '2px solid #1976d2' : 'none',
                    alignItems: 'start',
                    textTransform: 'initial'
                  }
                : {
                    borderBottom: value === 2 ? '2px solid #1976d2' : 'none',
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
                    borderRight: value === 3 ? '2px solid #1976d2' : 'none',
                    alignItems: 'start',
                    textTransform: 'initial'
                  }
                : {
                    borderBottom: value === 3 ? '2px solid #1976d2' : 'none',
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
                      borderRight: value === 4 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderBottom: value === 4 ? '2px solid #1976d2' : 'none',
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
                      borderBottom: value === 5 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
                  : {
                      borderRight: value === 5 ? '2px solid #1976d2' : 'none',
                      alignItems: 'start',
                      textTransform: 'initial'
                    }
              }
            />
          )}
        </Tabs>
        <TabPanel value={value} index={0}>
          <Intigrations loading={loading} integrations={integrations} />
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Page refresh={true} />
        </TabPanel>
        <TabPanel value={value} index={2}>
          <CompanySettings />
        </TabPanel>
        <TabPanel value={value} index={3}>
          <SmtpSettings />
        </TabPanel>
        {user?.role === UserRoleEnum.MAKLER && (
          <TabPanel value={value} index={4}>
            <Widget />
          </TabPanel>
        )}

        {user?.role === UserRoleEnum.OWNER && (
          <TabPanel value={value} index={5}>
            <CompanyTree />
          </TabPanel>
        )}
      </Box>
    </>
  );
}
Settings.acl = { action: 'manage', subject: AclSubjectEnum.SETTINGS };

export default Settings;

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
      {value === index && (
        <Box sx={{ p: 3, width: '100%' }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`
  };
}
