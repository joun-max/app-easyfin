import React, { useState, useEffect } from 'react';
import {
  Backdrop,
  Box,
  Stack,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Drawer,
  Grid,
  Tooltip,
  Typography,
  Button,
  Divider,
  Tabs,
  Tab
} from '@mui/material';
import { Icon } from '@iconify/react';

import moment from '@/utils/momentWithLocale';
//import toast from 'react-hot-toast';
import BasicForm from '@/views/components/forms/profile/BasicForm';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import PersonalData from '@/views/pages/profile/PersonalData';
import AccordianComp from '@/views/components/AccordianComp';
import Logo from '@/views/pages/profile/Logo';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import CompanyDetails from '@/views/pages/profile/CompanyDetails';
import Widget from '@/views/pages/profile/Widget';
import PreferenceSettings from '@/views/pages/settings/PreferenceSettings';
import SocialLinks from '@/views/pages/settings/SocialLinks';
import { AclSubjectEnum } from '@/configs/acl';

function Profile({ role }) {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = React.useState(0);
  const tabs = [
    'personendaten',
    // 'vorlagen',
    // 'provision',
    // 'rechte',
    // 'handel',
    // 'informationen',
    'social-links',
    'preferences'
  ];
  const router = useRouter();
  const { slug } = router.query;

  const [expanded, setExpanded] = React.useState('panel1');

  const handleAccordianChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    mapTab();
  }, [slug]);

  const mapTab = () => {
    let callBackFun = tabs.includes(slug);
    let index = callBackFun && tabs.indexOf(slug);
    setValue(index);
    setLoading(false);
  };

  if (role === UserRoleEnum.OWNER) {
    return <CompanyDetails />;
  }

  return (
    <Container>
      <>
        <Box position="relative">
          <Card sx={{ background: 'transparent', boxShadow: 'unset' }}>
            <CardHeader title={`Profile`} />
          </Card>

          <Card>
            <Box sx={{ width: '100%' }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                  value={value}
                  onChange={handleChange}
                  indicatorColor="primary"
                  textColor="inherit"
                  variant="scrollable"
                  scrollButtons="auto"
                  aria-label="scrollable auto tabs example">
                  <Link href="/profile/personendaten">
                    <Tab sx={{ height: '60px' }} label="Personendaten" {...a11yProps(0)} />
                  </Link>
                  <Link href="/profile/social-links">
                    <Tab sx={{ height: '60px' }} label={'social links'} {...a11yProps(1)} />
                  </Link>
                  <Link href="/profile/preferences">
                    <Tab
                      sx={{ height: '60px' }}
                      label={<Translations text="MENU.PREFERENCES" />}
                      {...a11yProps(2)}
                    />
                  </Link>
                  {/* <Link href="/profile/vorlagen">
                    <Tab sx={{ height: '60px' }} label="Vorlagen" {...a11yProps(1)} />
                  </Link>
                  <Link href="/profile/provision">
                    <Tab sx={{ height: '60px' }} label="Provision" {...a11yProps(2)} />
                  </Link>
                  <Link href="/profile/rechte">
                    <Tab sx={{ height: '60px' }} label="Rechte" {...a11yProps(3)} />
                  </Link>
                  <Link href="/profile/handel">
                    <Tab sx={{ height: '60px' }} label="Handel" {...a11yProps(4)} />
                  </Link>
                  <Link href="/profile/informationen">
                    <Tab sx={{ height: '60px' }} label="Informationen" {...a11yProps(5)} />
                  </Link> */}
                  {/* <Link href="/profile/widgets">
                    <Tab sx={{ height: '60px' }} label="Widgets" {...a11yProps(1)} />
                  </Link> */}
                </Tabs>
              </Box>
              <CustomTabPanel value={value} index={0}>
                <PersonalData />
              </CustomTabPanel>
              <CustomTabPanel value={value} index={1}>
                <SocialLinks />
              </CustomTabPanel>
              <CustomTabPanel value={value} index={2}>
                <PreferenceSettings />
              </CustomTabPanel>

              {/* <CustomTabPanel value={value} index={1}>
                <AccordianComp
                  id="panel2"
                  header="Logo und Farbgebung"
                  expanded={expanded}
                  handleChange={handleAccordianChange}>
                  <Logo />
                </AccordianComp>
              </CustomTabPanel>
              <CustomTabPanel value={value} index={2}>
                <AccordianComp
                  id="panel3"
                  header="Provision"
                  expanded={expanded}
                  handleChange={handleAccordianChange}>
                  <Typography variant="h4"><Translations text="COMMON.COMING_SOON" /></Typography>
                </AccordianComp>
              </CustomTabPanel>
              <CustomTabPanel value={value} index={3}>
                <AccordianComp
                  id="panel4"
                  header="Rechte"
                  expanded={expanded}
                  handleChange={handleAccordianChange}>
                  <Typography variant="h4"><Translations text="COMMON.COMING_SOON" /></Typography>
                </AccordianComp>
              </CustomTabPanel>
              <CustomTabPanel value={value} index={4}>
                <AccordianComp
                  id="panel4"
                  header="Handel"
                  expanded={expanded}
                  handleChange={handleAccordianChange}>
                  <Typography variant="h4"><Translations text="COMMON.COMING_SOON" /></Typography>
                </AccordianComp>
              </CustomTabPanel>
              <CustomTabPanel value={value} index={5}>
                <AccordianComp
                  id="panel4"
                  header="Informationen"
                  expanded={expanded}
                  handleChange={handleAccordianChange}>
                  <Typography variant="h4"><Translations text="COMMON.COMING_SOON" /></Typography>
                </AccordianComp>
              </CustomTabPanel> */}
              {/* <CustomTabPanel value={value} index={1}>
                <Widget />
              </CustomTabPanel> */}
            </Box>
          </Card>
        </Box>
      </>

      <Backdrop open={loading} sx={{ zIndex: '99999999' }}>
        <CircularProgress />
      </Backdrop>
    </Container>
  );
}

Profile.acl = { action: 'manage', subject: AclSubjectEnum.PROFILE };

export default Profile;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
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
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

// export async function getServerSideProps(context) {
//   return { props: { id: context.query.slug } };
// }
