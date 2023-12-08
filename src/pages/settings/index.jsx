import * as React from 'react';
import { Tabs, Tab, Typography, Box, Card, CardHeader } from '@mui/material';
import Intigrations from '@/views/pages/settings/Intigrations';

function Settings() {
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  return (
    <>
      {/* <Card sx={{ background: 'transparent', boxShadow: 'unset', padding: '1rem 0' }}>
        <CardHeader title="Settings" />
      </Card> */}
      <Box sx={{ flexGrow: 1, bgcolor: 'background.paper', display: 'flex', height: '80vh' }}>
        <Tabs
          orientation="vertical"
          variant="scrollable"
          value={value}
          onChange={handleChange}
          aria-label="Vertical tabs example"
          sx={{ borderRight: 1, borderColor: 'divider' }}>
          <Tab label="Intigrations" {...a11yProps(0)} />
        </Tabs>
        <TabPanel value={value} index={0}>
          <Intigrations />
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
