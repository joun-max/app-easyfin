import Translations from '@/layouts/components/Translations';
import ProCheckKeyForm from '@/views/components/molecules/ProCheckKeyForm';
import {
  Grid,
  Stack,
  Typography,
  Box,
  Paper,
  Skeleton,
  ToggleButtonGroup,
  ToggleButton,
  Button,
  CircularProgress
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import BrandingSettings from '../dashboard/company/BrandingSettings';
import {
  getCompanySettings,
  getPartnerSettings,
  updateCompanySettings
} from '@/services/api/private/settings';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading, setSettings } from '@/redux/slices/settingSlice';

import { toast, ToastContainer } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import AdditionalRoles from '../easyDocs/template/AdditionalRoles';
import EmailTemplateSettings from './EmailTemplateSettings';

function CompanySettings() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [autoWidgetEnable, setAutoWidgetEnable] = useState(false);
  const [defaultLanguage, setDefaultLanguage] = useState('DE');
  const [saveLoading, setSaveLoading] = useState(false);
  const { fetchLoading } = useSelector((state) => state.settings);

  const handleAlignment = (event, newAlignment) => {
    setAutoWidgetEnable(newAlignment);
  };
  const handleLangAlignment = (event, newAlignment) => {
    setDefaultLanguage(newAlignment);
  };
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
        setAutoWidgetEnable(settings?.autoEnableWidget);
        setDefaultLanguage(settings?.defaultLanguage);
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

  const saveSettings = async () => {
    try {
      setSaveLoading(true);
      let res = await updateCompanySettings({
        autoEnableWidget: autoWidgetEnable
      });
      if (res && res.success) {
        toast.success('settings saved successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setSaveLoading(false);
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

        <Box mt={6} component={Paper}>
          <EmailTemplateSettings />
        </Box>
        <Box mt={6} component={Paper}>
          <AdditionalRoles from="settings" />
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
        <Box mt={6} component={Paper} p={4}>
          <Stack
            direction={'row'}
            justifyContent="space-between"
            alignItems={'start'}
            // justifyContent={'flex-start'}
            gap={3}>
            <Typography as="p" variant="label2">
              <Translations text="SETTINGS.AUTO_GENERATE_WIDGET" />
            </Typography>
            <Box>
              <ToggleButtonGroup
                size="small"
                value={autoWidgetEnable}
                exclusive
                onChange={handleAlignment}
                aria-label="text addCompanyPermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    autoWidgetEnable
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.YES" />
                </ToggleButton>
                <ToggleButton
                  value={false}
                  aria-label="centered"
                  sx={
                    !autoWidgetEnable
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.NO" />
                </ToggleButton>
              </ToggleButtonGroup>
              {/* ) : (
                <Skeleton animation width={150} height={60} />
              )} */}
            </Box>
          </Stack>

          <Box mt={3}>
            <Button variant="contained" size="small" onClick={saveSettings} disabled={saveLoading}>
              <Translations text="COMMON.SAVE" />{' '}
              {saveLoading && <CircularProgress size={15} sx={{ marginLeft: '10px' }} />}
            </Button>
          </Box>
        </Box>
      </Grid>
      <ToastContainer position="bottom-left" />
    </Grid>
  );
}

export default CompanySettings;
