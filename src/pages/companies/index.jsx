import { useAuth } from '@/hooks/useAuth';
import Auth from '@/services/api/auth';
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import Link from 'next/link';
import { Router, useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

import { rolesApi, invitesApi, partnerOnboardingList } from '@/services/api/private/index';

function Companies() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [invites, setInvites] = useState([]);
  const [onboardings, setOnboardings] = useState([]);
  const route = useRouter();
  const query = route.query;

  useEffect(() => {
    preApis();
  }, []);

  const preApis = async () => {
    let token;
    setLoading(true);
    JSON.parse(localStorage.getItem('accessToken'));
    if (localStorage.getItem('accessToken')) {
      let rolesList = await rolesApi({ token });
      let inviteLists = await invitesApi({ token });
      let onbordingList = await partnerOnboardingList({ token });
      console.log(rolesList, onbordingList);
      if (rolesList && rolesList.success && rolesList.data.roles.length > 0) {
        setRoles(rolesList.data.roles);
      }

      if (onbordingList && onbordingList.success && onbordingList.data.onboardings.length > 0) {
        setOnboardings(onbordingList.data.onboardings);
      }
      if (inviteLists && inviteLists.success && inviteLists.data.invites.length > 0) {
        setInvites(onbordingList.data.invites);
      }
      setLoading(false);
    } else {
      route.push('/');
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Grid container spacing={4} mt={'2rem'} mb={5}>
        <Grid item xs={12}>
          {query?.onboarding === 'saved' && (
            <Box
              sx={{
                width: { xs: '100%', sm: '80%', md: '60%' },
                backgroundColor: '#dbeddb',
                borderRadius: '4px'
              }}
              p={4}
              m={'auto'}>
              <Typography as="h4" variant="h4" textAlign="center">
                Onboarding process in complete. your profile is in review mode.
              </Typography>
            </Box>
          )}
        </Grid>
        <Grid
          item
          xs={12}
          sm={6}
          sx={{ borderRight: '1px solid #222', borderBottom: '1px solid #222' }}>
          <Typography as="h2" variant="h2">
            Onboardings
          </Typography>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell as="th">S No.</TableCell>
                <TableCell as="th">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {onboardings.length > 0 && (
                <>
                  {onboardings.map((item, index) => {
                    return (
                      <TableRow key={index}>
                        <TableCell as="td">{index + 1}</TableCell>
                        <TableCell as="td">
                          <Link
                            href={`https://demo.easyfin.io/partner/onboarding/${item.profileId}/intro`}>
                            <Button variant="conatined">Start Onboarding</Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </>
              )}
            </TableBody>
          </Table>
        </Grid>
        <Grid item xs={12} sm={6} sx={{ borderBottom: '1px solid #222' }}>
          <Typography as="h2" variant="h2">
            Roles
          </Typography>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell as="th">S No.</TableCell>
                <TableCell as="th">Role</TableCell>
                <TableCell as="th">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roles.length > 0 && (
                <>
                  {roles.map((item, index) => {
                    return (
                      <TableRow key={index}>
                        <TableCell as="td">{index + 1}</TableCell>
                        <TableCell as="td">{item.role}</TableCell>
                        <TableCell as="td">
                          <Link href={'/dashboard/partner'}>
                            <Button variant="contained">start</Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </>
              )}
            </TableBody>
          </Table>
        </Grid>
        <Grid item xs={12} sm={6} sx={{ borderRight: '1px solid #222' }}>
          <Typography as="h2" variant="h2">
            Invites
          </Typography>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell as="th">S No.</TableCell>
                <TableCell as="th">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invites.length > 0 && (
                <>
                  {invites.map((item, index) => {
                    return (
                      <TableRow key={index}>
                        <TableCell as="td">{index + 1}</TableCell>
                        <TableCell as="td"></TableCell>
                      </TableRow>
                    );
                  })}
                </>
              )}
              {invites.length === 0 && (
                <TableRow>
                  <TableCell as="td" colSpan={2}>
                    <Typography as="p" textAlign={'center'}>
                      No Invites
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Grid>
        <Grid item xs={12} sm={6}></Grid>
      </Grid>
      <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop>
    </Container>
  );
}

export default Companies;
