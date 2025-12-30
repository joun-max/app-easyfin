import Translations from '@/layouts/components/Translations';
import ProCheckKeyForm from '@/views/components/molecules/ProCheckKeyForm';
import { Grid, Stack, Typography, Box, Paper, Skeleton } from '@mui/material';
import React, { useEffect } from 'react';
import BrandingSettings from '../dashboard/company/BrandingSettings';
import { getCompanySettings, getPartnerSettings } from '@/services/api/private/settings';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading, setSettings } from '@/redux/slices/settingSlice';

import { ToastContainer } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';

function CompanySettings() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { fetchLoading } = useSelector((state) => state.settings);
  const getSettings = async () => {
    dispatch(setFetchLoading(true));
    try {
      let res;
      if (user.role === UserRoleEnum.OWNER) {
        res = await getCompanySettings();
      } else if (UserRoleEnum.MAKLER === user?.role) {
        res = await getPartnerSettings();
      }
      if (res && res.success) {
        let settings = res?.data?.settings;
        dispatch(
          setSettings({
            procheck24Key: settings?.procheck24?.key,
            procheck24KeyStatus: settings?.procheck24?.status,
            smtp: settings?.smtp
          })
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        dispatch(setFetchLoading(false));
      }, 2000);
    }
  };

  useEffect(() => {
    getSettings();
  }, []);

  return (
    <Grid container spacing={3} flexWrap="wrap" mb={5}>
      <Grid item xs={12}>
        <Typography as="h6" variant="h6">
          <Translations text="COMMON.COMPANY" /> <Translations text="MENU.SETTINGS" />
        </Typography>
        <Box mt={6} component={Paper} p={4}>
          <BrandingSettings />
        </Box>
        <Box mt={6} component={Paper} p={4}>
          {fetchLoading ? (
            <Stack direction={'column'} gap={4}>
              <Skeleton width={'10%'} height={20} animation />
              <Skeleton width={'90%'} height={30} animation />
              <Stack direction={'row'} gap={5}>
                <Skeleton width={'20%'} height={20} animation />
                <Skeleton width={'20%'} height={20} animation />
              </Stack>
            </Stack>
          ) : (
            <ProCheckKeyForm />
          )}
        </Box>
      </Grid>
      <ToastContainer position="bottom-left" />
    </Grid>
  );
}

export default CompanySettings;
