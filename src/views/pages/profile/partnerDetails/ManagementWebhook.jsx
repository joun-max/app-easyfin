import Translations from '@/layouts/components/Translations';
import {
  Typography,
  Stack,
  Box,
  FormControl,
  Select,
  MenuItem,
  Button,
  Card,
  FormHelperText,
  CircularProgress
} from '@mui/material';
import { useFormik } from 'formik';
import React, { useState } from 'react';

function ManagementWebhook({ webhook, data }) {
  const [loading, setLoading] = useState(false);
  const formik = useFormik({
    initialValues: {
      webhook: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.webhook) {
        errors.webhook = t('ERRORS.FEILD_REQUIRED');
      }

      return errors;
    },
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = async (values) => {
    const url = values?.url;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      console.log('Success:', result);
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  if (!webhook || (Array.isArray(webhook) && webhook.length === 0)) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems={'center'}
        gap={5}>
        <Box>
          <svg xmlns="http://www.w3.org/2000/svg" width="70px" height="70px" viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              fill-rule="evenodd"
              d="M7.345 4.017a42.3 42.3 0 0 1 9.31 0c1.713.192 3.095 1.541 3.296 3.26a40.7 40.7 0 0 1 0 9.446c-.201 1.719-1.583 3.068-3.296 3.26a42.3 42.3 0 0 1-9.31 0c-1.713-.192-3.095-1.541-3.296-3.26a40.7 40.7 0 0 1 0-9.445a3.734 3.734 0 0 1 3.295-3.26M12 7.007a.75.75 0 0 1 .75.75v3.493h3.493a.75.75 0 1 1 0 1.5H12.75v3.493a.75.75 0 0 1-1.5 0V12.75H7.757a.75.75 0 0 1 0-1.5h3.493V7.757a.75.75 0 0 1 .75-.75"
              clip-rule="evenodd"
            />
          </svg>
        </Box>
        <Box>
          <Typography as="h3" variant="h4">
            Add Webhook
          </Typography>
        </Box>
      </Stack>
    );
  }

  return (
    <>
      <Typography as="h4" variant="h4" mb={'2rem'}>
        Webhook
      </Typography>
      <Card sx={{ width: { xs: '100%', sm: '100%', md: '500px' }, padding: '1rem' }}>
        <form onSubmit={formik.handleSubmit}>
          <FormControl sx={{ marginBottom: '1rem' }} fullWidth>
            <Select
              native
              name="webhook"
              size="small"
              value={formik.values.webhook}
              onChange={formik.handleChange}
              fullWidth>
              <option value="">
                <Translations text="COMMON.SELECT" />
              </option>
              {webhook &&
                Array.isArray(webhook) &&
                webhook.map((hook) => {
                  return (
                    <option key={hook?.url} value={hook?.url}>
                      {hook?.name}
                    </option>
                  );
                })}
            </Select>
            {formik.touched.webhook && Boolean(formik.errors.webhook) && (
              <FormHelperText error>{formik.errors.webhook}</FormHelperText>
            )}
          </FormControl>
          <FormControl>
            <Button variant="contained" fullWidth type="submit" disabled={loading}>
              {!loading ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20px"
                  height="20px"
                  viewBox="0 0 24 24"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h24v24H0z" fill="none" />
                  <g fill="none">
                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                    <path
                      fill="currentColor"
                      d="M20.25 3.532a1 1 0 0 1 1.183 1.329l-6 15.5a1 1 0 0 1-1.624.362l-3.382-3.235l-1.203 1.202c-.636.636-1.724.186-1.724-.714v-3.288L2.309 9.723a1 1 0 0 1 .442-1.691l17.5-4.5Zm-2.114 4.305l-7.998 6.607l3.97 3.798zm-1.578-1.29L4.991 9.52l3.692 3.53l7.875-6.505Z"
                    />
                  </g>
                </svg>
              ) : (
                <CircularProgress size={16} sx={{ marginRight: '8px' }} />
              )}

              <Translations text="COMMON.SUBMIT" />
            </Button>
          </FormControl>
        </form>
      </Card>
    </>
  );
}

export default ManagementWebhook;
