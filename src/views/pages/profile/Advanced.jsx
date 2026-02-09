import Translations from '@/layouts/components/Translations';
import { updatePartnerSettings } from '@/services/api/private/settings';
import {
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Box,
  CircularProgress,
  TextField,
  Button
} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';

function Advanced({ permissions, role }) {
  const [blauDirektPermission, setBlauDirektPermission] = React.useState(
    permissions?.blauDirekt || false
  );
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [idSaveLoading, setIdSaveLoading] = useState(false);
  const [blauDirektId, setBlauDirektId] = useState('');
  const router = useRouter();
  console.log('permissions?.blauDirekt', permissions?.blauDirekt);
  React.useEffect(() => {
    setBlauDirektPermission(permissions?.blauDirekt || false);
    setBlauDirektId(role?.blauDirektPartnerId);
  }, [permissions]);

  const handleBlauDirketPermission = (event, newAlignment) => {
    setBlauDirektPermission(newAlignment);
    saveSettings(newAlignment);
  };

  const saveSettings = async (st) => {
    try {
      setSaveLoading(true);
      let sentData = {
        blauDirekt: st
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

  const saveIDSettings = async () => {
    try {
      setIdSaveLoading(true);
      let sentData = {
        blauDirektPartnerId: blauDirektId
      };
      let res = await updatePartnerSettings(router?.query?.id, sentData);
      if (res && res.success) {
        toast.success('Blaudirekt partner id saved successfully');
      } else {
        toast.error('Failed to save ');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIdSaveLoading(false);
    }
  };
  return (
    <>
      <Typography as="h4" variant="h4" mb={5}>
        <Translations text="ADVANCED" />
      </Typography>

      {!permissions ? (
        <Stack direction={'column'} gap={5}>
          <Box>
            <Skeleton animation width={'20%'} height={20} />
            <Skeleton animation width={'50%'} height={60} />
          </Box>
          <Box>
            <Skeleton animation width={'20%'} height={20} />
            <Skeleton animation width={'50%'} height={60} />
          </Box>
        </Stack>
      ) : (
        <>
          <Box mt={8}>
            <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
              <Typography as="p" variant="label2" mb={1}>
                <Translations text="PARTNER.BALUDIRKET_PERMISSION" />
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, alignItems: 'center' }}>
                <ToggleButtonGroup
                  disabled={saveLoading}
                  size="small"
                  value={blauDirektPermission}
                  exclusive
                  onChange={handleBlauDirketPermission}
                  aria-label="text blauDirektPermission">
                  <ToggleButton
                    value={true}
                    aria-label="left aligned"
                    sx={
                      blauDirektPermission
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
                      !blauDirektPermission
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
                {saveLoading && <CircularProgress size={15} />}
              </Box>
            </Stack>
          </Box>

          <Box mt={10}>
            <Typography as="p" variant="label2" mb={2}>
              Blaudirekt Partner-Id
            </Typography>
            <Stack direction={'row'} gap={4} alignItems={'center'}>
              <TextField
                size="small"
                placeholder="11A75H_5WI3EI"
                value={blauDirektId}
                onChange={(e) => setBlauDirektId(e.target.value)}
              />
              <Button variant="contained" onClick={saveIDSettings} disabled={!blauDirektId}>
                <Translations text="COMMON.SAVE" />{' '}
                {idSaveLoading && <CircularProgress size={16} />}
              </Button>
            </Stack>
          </Box>
        </>
      )}
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default Advanced;
