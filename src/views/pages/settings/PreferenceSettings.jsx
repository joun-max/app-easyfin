import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { getPartnerSettings, updatePartnerSettings } from '@/services/api/private/settings';
import {
  Box,
  Button,
  Paper,
  Typography,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Skeleton,
  CircularProgress
} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

function PreferenceSettings() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [defaultLanguage, setDefaultLanguage] = useState('DE');
  const handleLangAlignment = (event, newAlignment) => {
    setDefaultLanguage(newAlignment);
  };
  const getSettings = async () => {
    setLoading(true);
    try {
      let res;

      res = await getPartnerSettings();

      if (res && res.success) {
        let settings = res?.data?.settings;

        setDefaultLanguage(settings?.defaultLanguage || 'DE');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    }
  };

  const saveSettings = async () => {
    try {
      setSaveLoading(true);
      let sentData = {
        defaultLanguage: defaultLanguage
      };
      let res = await updatePartnerSettings(user?.roleId, sentData);
      if (res && res.success) {
        toast.success('Permission saved successfully');
      } else {
        toast.error('Failed to save permissions');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSaveLoading(false);
    }
  };

  useEffect(() => {
    getSettings();
  }, []);

  return (
    <Box component={Paper} p={4}>
      <Typography as="p" variant="h6" mb={5}>
        <Translations text="MENU.PREFERENCES" />
      </Typography>

      <Box>
        <Stack direction={'row'} justifyContent="space-between" alignItems={'start'} mt={3} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="SETTINGS.DEFAULT_LANGUAGE" />
          </Typography>
          <Box>
            {!loading ? (
              <ToggleButtonGroup
                size="small"
                value={defaultLanguage}
                exclusive
                onChange={handleLangAlignment}
                aria-label="text addCompanyPermission">
                <ToggleButton
                  value={'DE'}
                  aria-label="left aligned"
                  sx={
                    defaultLanguage === 'DE'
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
                  }>
                  Deutsch
                </ToggleButton>
                <ToggleButton
                  value={'EN'}
                  aria-label="centered"
                  sx={
                    defaultLanguage === 'EN'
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
                  }>
                  English
                </ToggleButton>
              </ToggleButtonGroup>
            ) : (
              <Skeleton animation width={150} height={60} />
            )}
          </Box>
        </Stack>

        <Box mt={5}>
          <Button variant="contained" onClick={saveSettings} disabled={saveLoading}>
            <Translations text="COMMON.SAVE" />{' '}
            {saveLoading && <CircularProgress size={15} sx={{ marginLeft: '10px' }} />}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default PreferenceSettings;
