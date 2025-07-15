import * as React from 'react';
import { Tabs, Tab, Typography, Box, Card, CardHeader, useMediaQuery } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';
import Page from '@/views/pages/activity/Page';
import DocumentSettings from '@/views/pages/settings/DocumentSettings';
import { useRouter } from 'next/router';

function Settings(props) {
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const downMd = useMediaQuery((theme) => theme.breakpoints.down('md'));

  return (
    <>
      <Box sx={{ flexGrow: 1, bgcolor: 'background.paper', display: 'flex' }}>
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
            label={<Translations text="DOCUMENT_SETTINGS" />}
            component={Link}
            href="/settings/documents"
            {...a11yProps(2)}
            // sx={
            //   downMd
            //     ? {
            //         borderRight: value === 2 ? '2px solid #1976d2' : 'none',
            //         alignItems: 'start',
            //         textTransform: 'initial'
            //       }
            //     : {
            //         borderBottom: value === 2 ? '2px solid #1976d2' : 'none',
            //         alignItems: 'start',
            //         textTransform: 'initial'
            //       }
            // }
          />
        </Tabs>
        <TabPanel value={value} index={0}>
          <Intigrations />
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Page refresh={true} />
        </TabPanel>
        <TabPanel value={value} index={2}>
          <DocumentSettings />
        </TabPanel>
      </Box>
    </>
  );
}

export default Settings;

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}>
      {value === index && (
        <Box sx={{ p: 3 }}>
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
