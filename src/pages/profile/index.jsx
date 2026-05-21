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
import Qualification from '@/views/pages/profile/Qualification';
import Logo from '@/views/pages/profile/Logo';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import PartnerProfile from '@/views/pages/profile/PartnerProfile';
import CompanyUserProfile from '@/views/pages/profile/CompanyUserProfile';
import { AclSubjectEnum } from '@/configs/acl';
import ManagementProfile from '@/views/pages/profile/managementProfile';

function Profile({ role }) {
  const [loading, setLoading] = useState(false);

  if (role === UserRoleEnum.OWNER) {
    return <CompanyUserProfile />;
  }
  if (role === UserRoleEnum.MANAGEMENT) {
    return <ManagementProfile />;
  }
  if (role === UserRoleEnum.MAKLER || role === UserRoleEnum.MAKLER) {
    return (
      <>
        <PartnerProfile role={role} />
      </>
    );
  }
  return (
    <Container>
      <h1>
        <Translations text="COMMON.COMING_SOON" />
      </h1>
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
