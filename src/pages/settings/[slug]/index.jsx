import * as React from 'react';
import { Tabs, Tab, Typography, Box, Stack, CircularProgress, useMediaQuery } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Imports from '@/views/pages/settings/Imports';
import Translations from '@/layouts/components/Translations';
import Page from '@/views/pages/activity/Page';

function SettingsSlug() {
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState(null);
  const router = useRouter();
  const slug = router.query.slug;
  const tabs = ['integrations', 'imports', 'activity'];
  const downMd = useMediaQuery((theme) => theme.breakpoints.down('md'));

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
          {console.log('SLUG VALUE', tab)}
          <Tabs
            orientation={downMd ? 'horizontal' : 'vertical'}
            variant="scrollable"
            value={tab}
            onChange={handleChange}
            aria-label={downMd ? 'Horizontal tabs example' : 'Vertical tabs example'}>
            <Tab
              label={<Translations text="INTEGRATIONS" />}
              component={Link}
              href="/settings/integrations"
              {...a11yProps(0)}
            />
            <Tab
              label={<Translations text="ACTIVITY" />}
              component={Link}
              href="/settings/activity"
              {...a11yProps(2)}
              sx={
                downMd
                  ? { borderBottom: tab === 2 ? '2px solid #1976d2' : 'none' }
                  : { borderRight: tab === 2 ? '2px solid #1976d2' : 'none' }
              }
            />
            {/* <Link href="/settings/imports">
              <Tab label="Import" {...a11yProps(1)} sx={{ alignItems: 'start' }} />
            </Link> */}
          </Tabs>

          <Box sx={{ flexGrow: 1, width: '100%' }}>
            <TabPanel value={tab} index={0}>
              <Intigrations />
            </TabPanel>
            <TabPanel value={tab} index={1}>
              <Imports />
            </TabPanel>
            <TabPanel value={tab} index={2}>
              <Page />
            </TabPanel>
          </Box>
        </Box>
      ) : (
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
