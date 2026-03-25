import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Box, Grid, Typography, Stack, Button, CircularProgress } from '@mui/material';
import Image from 'next/image';
import React, { useState } from 'react';
import BlauDirect from '@/images/Logo-Ameise-Star.svg';
import { toast, ToastContainer } from 'react-toastify';
import { BlauDirektExport } from '@/services/api/private/Intigrations';
import Translations from '@/layouts/components/Translations';

function Index(props) {
  const [loading, setLoading] = useState(false);
  const exportCustomer = async () => {
    try {
      setLoading(true);
      let res = await BlauDirektExport(props.id);
      if (res && res.success) {
        toast.success('Successfully exported the customer data');
      } else {
        if (res && res.data?.error) {
          if (Array.isArray(res?.data?.error?.message)) {
            toast.error(res?.data?.error?.message.join(', '));
          } else {
            toast.error(res?.data?.error?.message);
          }
        } else {
          toast.error('Failed to export data');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <CustomerLayout id={props.id}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={'2rem'}>
          <Typography as="h5" variant="h5">
            <Translations text="INTEGRATION.TITLE" />
          </Typography>
        </Stack>
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '180px',
                border: '1px solid #bbb',
                borderRadius: '4px',
                padding: '1rem 1.5rem 1.5rem'
              }}>
              <Box mb={3}>
                <Typography as="p" variant="label1">
                  {' '}
                  Blau Direkt
                </Typography>
              </Box>
              <Box mb={5} textAlign={'center'} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Image src={BlauDirect} width={120} height={120} alt="baludirekt" />
              </Box>
              <Box>
                <Button variant="outlined" fullWidth disabled={loading} onClick={exportCustomer}>
                  <Translations text="INTEGRATION.EXPORT" />{' '}
                  {loading && <CircularProgress size={20} sx={{ marginLeft: '10px' }} />}
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
        <ToastContainer position="bottom-left" />
      </CustomerLayout>
    </>
  );
}

export default Index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
