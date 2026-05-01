import { updatePartnerSettings, updateWidgetStatus } from '@/services/api/private/settings';
import {
  Stack,
  Typography,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  Button,
  Divider,
  CircularProgress,
  Backdrop,
  Skeleton
} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import WidgetGeneration from './WidgetGeneration';

function WidgetSettings({ permissions }) {
  const [widgetPermission, setWidgetPermission] = React.useState(
    permissions?.enableInvitePartner || null
  );
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [widgts, setWidgets] = useState(permissions?.widgets || []);
  React.useEffect(() => {
    setWidgetPermission(permissions?.enableWidget);
    setWidgets(permissions?.widgets || false);
  }, [permissions]);

  const router = useRouter();

  const handleWidgetPermission = (event, newAlignment) => {
    setWidgetPermission(newAlignment);
  };

  const saveSettings = async () => {
    try {
      setSaveLoading(true);
      let sentData = {
        enableWidget: widgetPermission
      };
      let res = await updatePartnerSettings(router?.query?.id, sentData);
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

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} mb={8}>
        <Typography as="h4" variant="h4" mb={5}>
          Widgets
        </Typography>
        <Box>
          <Button
            variant="contained"
            sx={{ minWidth: '150px' }}
            onClick={saveSettings}
            disabled={saveLoading}>
            <Translations text="COMMON.SAVE" /> {saveLoading && <CircularProgress size={15} />}
          </Button>
        </Box>
      </Stack>
      <Box py={4}>
        <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="PARTNER.WIDGET_PERMISSION" />
          </Typography>
          <Box>
            {widgetPermission !== null && widgetPermission !== undefined ? (
              <ToggleButtonGroup
                size="small"
                value={widgetPermission}
                exclusive
                onChange={handleWidgetPermission}
                aria-label="text widgetPermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    widgetPermission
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
                    !widgetPermission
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
            ) : (
              <Skeleton animation="wave" width={'100px'} height={'50px'} />
            )}
          </Box>
        </Stack>
      </Box>
      <Box py={4}>{<WidgetGeneration />}</Box>
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default WidgetSettings;
