import { Box, Tab, Tabs } from '@mui/material';
import React from 'react';
import AllPartners from '@/views/pages/dashboard/partner/AllPartner';
import List from '@/views/pages/dashboard/partner/invites/List';
import RequestList from '@/views/pages/dashboard/partner/request/RequestList';
import Translations from '@/layouts/components/Translations';

function PartnerManagement() {
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="scrollable auto tabs example">
          <Tab label={'Partner'} {...a11yProps(0)} sx={{ textTransform: 'initial' }} />
          <Tab
            label={<Translations text="MENU.INVITES" />}
            {...a11yProps(1)}
            sx={{ textTransform: 'initial' }}
          />
          <Tab
            label={<Translations text="MENU.REQUEST_LIST" />}
            {...a11yProps(2)}
            sx={{ textTransform: 'initial' }}
          />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <AllPartners />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <List />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <RequestList />
      </CustomTabPanel>
    </Box>
  );
}

export default PartnerManagement;

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      tabIndex={0}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}
