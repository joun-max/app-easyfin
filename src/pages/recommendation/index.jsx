import {
  Card,
  Stack,
  Box,
  Typography,
  CardContent,
  TextField,
  Grid,
  Button,
  CircularProgress
} from '@mui/material';
import React, { useState } from 'react';
import RecommendationImage from '@/images/12083703_Wavy_Bus-35_Single-01.svg';
import Image from 'next/image';
import { toast, ToastContainer } from 'react-toastify';
import { recommendationApi } from '@/services/api/private';
function Recommendation() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const sendInvite = async () => {
    try {
      if (email) {
        setLoading(true);
        let res = await recommendationApi({ email });
        if (res && res.success) {
          setLoading(false);
          toast.success('Invite sent successfully');
          setEmail('');
        } else {
          toast.error(res.message);
        }
      }
    } catch (error) {
      toast.error('Faild to send invite');
    }
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography as="h2" variant="h4">
            Recommend Easyfin
          </Typography>
        </Box>
      </Stack>
      <Card>
        <CardContent>
          <Grid container alignItems="center">
            <Grid item xs={6}>
              <Typography as="h4" variant="h6" fontWeight={600} mb={3}>
                Share Your Success! Invite Others to Recommend Easyfin with Just a Click!
              </Typography>
              <Typography>
                Explore Easyfin, your fast financing solution, and effortlessly invite others to
                endorse your skills and achievements. Our intuitive web app simplifies the process,
                allowing you to showcase your strengths and expertise with ease.
              </Typography>
              <Typography as="label" variant="label1" mb={3} mt={5}>
                E-mail
              </Typography>
              <TextField
                placeholder="Enter email"
                type="email"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Box mt={5} minWidth={300}>
                <Button
                  variant="contained"
                  mt={5}
                  sx={{ minWidth: '200px' }}
                  onClick={sendInvite}
                  disabled={loading}>
                  Send Inite {loading && <CircularProgress sx={{ marginLeft: '10px' }} size={20} />}
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Image
                src={RecommendationImage}
                width={400}
                height={300}
                alt="recommendation"
                style={{ width: '60%', margin: 'auto', height: 'auto' }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <ToastContainer />
    </>
  );
}

Recommendation.acl = { action: 'manage', subject: 'all' };

export default Recommendation;
