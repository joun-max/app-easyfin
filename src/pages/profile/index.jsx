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
  Divider
} from '@mui/material';
import { Icon } from '@iconify/react';

import moment from 'moment';
import toast from 'react-hot-toast';
import BasicForm from '@/views/components/forms/profile/BasicForm';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';

function Profile() {
  const [loading, setLoading] = useState(false);
  const [formEdit, setFormEdit] = useState(null);
  const [showSideBar, setShowSideBar] = useState(false);
  const [data, setData] = useState({});
  const router = useRouter();

  const toggleSideBar = () => {
    setShowSideBar((prevState) => !prevState);
    if (!showSideBar) {
      setFormEdit(null);
    }
  };

  const getEditForm = () => {
    switch (formEdit) {
      case 'basicInfo':
        return (
          <BasicForm
            partnerOnboarding={data}
            setPartnerOnboarding={setData}
            toggleSideBar={toggleSideBar}
          />
        );

      default:
        return 'Nothing to edit';
    }
  };

  return (
    <Container>
      <>

        <Box position="relative">
          <Card sx={{ background: 'transparent', boxShadow: 'unset' }}>
            <CardHeader title={`Profile`} />
          </Card>

          <Card>
            
          </Card>

        </Box>
        
      </>

      <Drawer
        open={showSideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 480 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        {getEditForm()}
      </Drawer>
      <Backdrop open={loading} sx={{ zIndex: '99999999' }}>
        <CircularProgress />
      </Backdrop>
    </Container>
  );
}

export default Profile;
