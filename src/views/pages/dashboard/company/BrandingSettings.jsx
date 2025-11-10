import configs from '@/configs/config';
import { getCompanyDetails } from '@/services/api/private/settings';
import { Box, Divider, Grid, Typography, Skeleton, Stack } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

function BrandingSettings() {
  const [companyDetails, setCompanyDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCompnayDetails();
  }, []);

  const getCompnayDetails = async () => {
    try {
      setLoading(true);
      let res = await getCompanyDetails();
      if (res && res.success) {
        setCompanyDetails(res?.data?.companyDetails);
      } else {
        toast.error('Failed to get company Details');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !companyDetails) {
    return (
      <Stack direction={'column'} gap={4}>
        <Skeleton width={'10%'} height={20} animation />
        <Skeleton width={'90%'} height={30} animation />
        <Stack direction={'row'} gap={5}>
          <Skeleton width={'20%'} height={20} animation />
          <Skeleton width={'20%'} height={20} animation />
        </Stack>
      </Stack>
    );
  }

  if (!loading && !companyDetails) {
    return (
      <Typography as="h4" variant="h6">
        No company found
      </Typography>
    );
  }

  return (
    <Box as="section">
      <Typography as="h6" mb={5} fontWeight={500}>
        Branding
      </Typography>
      <Box>
        <Grid container>
          <Grid item xs={12} sm={12}>
            <Typography variant="body1">Company ID</Typography>
            <Divider sx={{ marginBottom: '10px', marginTop: '5px', borderColor: '#bbb' }} />
          </Grid>
          <Grid item xs={12} sm={12} mb={5}>
            <Typography variant="body1" fontWeight={600}>
              {companyDetails?.cId || 'N/A'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12}>
            <Divider sx={{ marginBottom: '10px', marginTop: '5px', borderColor: '#222' }} />
          </Grid>
          <Grid item xs={12} sm={12}>
            <Typography variant="body1">Company Login URL</Typography>
            <Divider sx={{ marginBottom: '10px', marginTop: '5px', borderColor: '#bbb' }} />
          </Grid>
          <Grid item xs={12} sm={12}>
            <Typography variant="body1" fontWeight={600}>
              {companyDetails?.cId
                ? `${configs.publicURL}/company/${companyDetails?.cId}/signin`
                : `N/A`}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={4}></Grid>
          <Grid item xs={12} sm={12} md={6}></Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default BrandingSettings;
