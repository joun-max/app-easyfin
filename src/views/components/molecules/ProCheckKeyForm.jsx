import Translations from '@/layouts/components/Translations';
import { setActionLoading, setSettings } from '@/redux/slices/settingSlice';
import { updateCompanySettings } from '@/services/api/private/settings';
import {
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Select,
  Stack,
  TextField,
  Typography,
  Box,
  FormControl,
  MenuItem,
  FormHelperText,
  Chip,
  InputAdornment
} from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import MuiDrawer from '../Cards/MuiDrawer';
import CloseBtn from '../atom/CloseBtn';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { validatePr24Key } from '@/services/api/private/Intigrations';
function ProCheckKeyForm() {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const { actionLoading, settings } = useSelector((state) => state.settings);
  const saveProCheck24Api = async () => {
    try {
      dispatch(setActionLoading(true));
      let update = await updateCompanySettings({
        procheck24: { key: settings?.procheck24Key.trim(), status: settings?.procheck24KeyStatus }
      });
      if (update) {
        toast.success('Successfully updated procheck24 key');
      } else {
        toast.error('Failed to save key');
      }
    } catch (error) {
      console.log(error);
    } finally {
      dispatch(setActionLoading(false));
    }
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const resetProchec24Key = () => dispatch(setSettings({ procheck24Key: '' }));

  const validatePR24 = async (data) => {
    dispatch(setActionLoading(true));
    try {
      let res = await validatePr24Key({ key: settings?.procheck24Key, ...data });
      if (res && res.success && res.data.returncode === 0 && res?.data?.url) {
        dispatch(setSettings({ procheck24KeyStatus: true }));
        handleClose();
      } else {
        toast.error('Invalid Api key');
      }
    } catch (error) {
      console.log(error);
    } finally {
      dispatch(setActionLoading(false));
    }
  };

  const schema = yup.object({
    ssoType: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    ssoValue: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  //   const label = { slotProps: { input: { 'aria-label': 'Demo switch' } } };

  const formik = useFormik({
    initialValues: { name: 'PR001', ssoType: '', ssoValue: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      validatePR24(values);
    }
  });

  return (
    <>
      <Grid container spacing={5}>
        <Grid item xs={12}>
          <Typography as="p" variant="body1" fontWeight={500}>
            Procheck24 Key
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack direction={'row'} alignItems={'center'} gap={5}>
            <TextField
              size="small"
              value={settings?.procheck24Key || ''}
              onChange={(e) => dispatch(setSettings({ procheck24Key: e.target.value }))}
              placeholder="CCpUYy0wbkIZE4IxK4G4d1Sj-_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _"
              fullWidth
            />
            <Button
            size='small'
              variant="outlined"
              color={settings?.procheck24KeyStatus ? 'success' : 'primary'}
              onClick={handleOpen}
              disabled={!settings?.procheck24Key}>
              {settings?.procheck24KeyStatus ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={35}
                    height={35}
                    viewBox="0 0 24 24" style={{marginRight:"10px"}}>
                    <path
                      fill="currentColor"
                      d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8s8-3.59 8-8s-3.59-8-8-8m-2 13l-4-4l1.41-1.41L10 14.17l6.59-6.59L18 9z"
                      opacity={0.3}></path>
                    <path
                      fill="currentColor"
                      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8s8 3.59 8 8s-3.59 8-8 8m4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4l8-8z"></path>
                  </svg>
                  Validated
                </>
              ) : (
                'Validate'
              )}
            </Button>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack direction="row" alignItems={'center'} gap={2} justifyContent={'flex-start'}>
            <Button
              variant="contained"
              size="small"
              disabled={actionLoading || !settings?.procheck24KeyStatus}
              onClick={saveProCheck24Api}>
              <Translations text="COMMON.SAVE" />{' '}
              {actionLoading && <CircularProgress size={15} sx={{ ml: 2 }} />}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              onClick={resetProchec24Key}
              disabled={!settings?.procheck24KeyStatus}>
              <Translations text="COMMON.RESET" />
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <MuiDrawer open={open} onClose={handleClose}>
        <Stack
          direction="row"
          alignItems={'center'}
          justifyContent={'space-between'}
          gap={4}
          mb={6}>
          <Typography as="p" variant="h6">
            Validate
          </Typography>
          <CloseBtn close={handleClose} />
        </Stack>
        <form onSubmit={formik.handleSubmit}>
          <Box mt={2}>
            <FormControl
              size="small"
              error={formik.touched.ssoType && Boolean(formik.errors.ssoType)}
              fullWidth>
              <Typography as="label" variant="label2" className="required" mb={2}>
                Type
              </Typography>
              <Select
                displayEmpty
                name="ssoType"
                value={formik.values.ssoType}
                onChange={formik.handleChange}
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Typography as="span" color="#aaa">
                        <Translations text="COMMON.SELECT" /> *
                      </Typography>
                    );
                  }

                  return selected === 'EMAIL' ? 'E-mail' : 'Username';
                }}>
                <MenuItem value="EMAIL">Email</MenuItem>
                <MenuItem value="USERNAME">Username</MenuItem>
              </Select>
              <FormHelperText error>
                {formik.touched.ssoType && formik.errors.ssoType}
              </FormHelperText>
            </FormControl>
          </Box>
          <Box mt={6}>
            <FormControl size="small" fullWidth>
              <Typography as="label" variant="label2" className="required" mb={2}>
                Email/username
              </Typography>
              <TextField
                placeholder="Email/username *"
                name="ssoValue"
                value={formik.values.ssoValue}
                onChange={formik.handleChange}
                size="small"
                fullWidth
                error={formik.touched.ssoValue && Boolean(formik.errors.ssoValue)}
                helperText={formik.touched.ssoValue && formik.errors.ssoValue}
              />
            </FormControl>
          </Box>
          <Box textAlign="right" mt={5}>
            <Stack direction="row" justifyContent="flex-start" alignItems="center" gap={4} mt={8}>
              <Button variant="contained" size="small" type="submit" disabled={actionLoading}>
                <Translations text="COMMON.SAVE" />{' '}
                {actionLoading && <CircularProgress size={15} />}
              </Button>
            </Stack>
          </Box>
        </form>
      </MuiDrawer>
    </>
  );
}

export default ProCheckKeyForm;
