import React, { useEffect, useState } from 'react';
import BlankLayoutWithAppBar from '@/@core/layouts/BlankLayoutWithAppBar';
import {
  Button,
  CircularProgress,
  Container,
  Grid,
  Stack,
  Typography,
  Box,
  Backdrop
} from '@mui/material';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { toast, ToastContainer } from 'react-toastify';
import { newroleApi, rolesApi } from '@/services/api/private';
import RolesCard from '@/views/components/Cards/RolesCard';
import { StyledBox } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import NoReord from '@/images/NoRecord.jpg';
import Image from 'next/image';
import LocalServices from '@/services/LocalServices';

const Pools = () => {
  const { logout, user } = useAuth();
  const route = useRouter();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);

  const getOnboardings = async () => {
    try {
      let token =  LocalServices.getCookie('_easyfin24AuthId');
      if (token) {
        let res = await rolesApi();
        if (res && res.success) {
          setRoles(res.data.roles);
          setLoading(false);
        } else {
          toast.error('Failed to fetch pools');
        }
      } else {
        logout();
      }
    } catch (error) {
      console.error(error);
      toast.error('Somthing went wrong');
    }
  };

  useEffect(() => {
    getOnboardings();
  }, [reload]);

  const createNewRole = async () => {
    try {
      setBLoading(true);
      let res = await newroleApi();
      if (res && res.success) {
        setBLoading(false);
        toast.success('successfully created role. Please start onboarding.');
        route.push('/companies/onboarding');
      } else {
        setBLoading(false);
        if (
          !res?.data?.success &&
          res?.data?.error &&
          res?.data?.error.code === 'USER_PROFILE_EXISTS'
        ) {
          route.push('/companies/onboarding');
        } else {
          toast.error('Failed to fetch pools');
        }
      }
    } catch (error) {
      console.error(error);
      setBLoading(false);
      toast.error('Somthing went wrong');
    }
  };

  return (
    <Container maxWidth="lg">
      <Stack direction="row" justifyContent="space-between" alignItems={'center'}>
        <Typography as="h1" variant="h3" marginTop={'3rem'}>
          Pools
        </Typography>
        <Button variant="outlined" color="secondary" onClick={() => route.back()}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1.2em"
            height="1.2em"
            viewBox="0 0 512 512"
            style={{ marginRight: '8px' }}>
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="square"
              strokeMiterlimit={10}
              strokeWidth={48}
              d="M244 400L100 256l144-144M120 256h292"></path>
          </svg>
          <Translations text="COMMON.BACK" />
        </Button>
      </Stack>

      <Grid container spacing={10} mt={5} mb={4}>
        {loading && (
          <Grid item xs={12}>
            <Stack
              direction={'column'}
              justifyContent="center"
              alignItems={'center'}
              minHeight={'60vh'}>
              <CircularProgress />
            </Stack>
          </Grid>
        )}
        {!loading &&
          roles &&
          roles.length > 0 &&
          roles.map((role, i) => (
            <Grid item xs={12} sm={4} md={4} key={`role-${i}`}>
              <RolesCard reload={setReload} role={role} active={user?.roleId} />
            </Grid>
          ))}
        {roles.find((role) => role.role !== 'OWNER') && (
          <Grid item xs={12} sm={4} md={4}>
            <StyledBox sx={{ height: '440px' }}>
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="center"
                color="primary.main"
                sx={{ minHeight: 'inherit', height: '100%', gap: '2rem', marginTop: '-2rem' }}
                onClick={createNewRole}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="4em"
                    height="4em"
                    viewBox="0 0 1024 1024">
                    <path
                      fill="currentColor"
                      d="M512 0C229.232 0 0 229.232 0 512c0 282.784 229.232 512 512 512c282.784 0 512-229.216 512-512C1024 229.232 794.784 0 512 0m0 961.008c-247.024 0-448-201.984-448-449.01c0-247.024 200.976-448 448-448s448 200.977 448 448s-200.976 449.01-448 449.01M736 480H544V288c0-17.664-14.336-32-32-32s-32 14.336-32 32v192H288c-17.664 0-32 14.336-32 32s14.336 32 32 32h192v192c0 17.664 14.336 32 32 32s32-14.336 32-32V544h192c17.664 0 32-14.336 32-32s-14.336-32-32-32"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="h5" variant="h4" className="hover-text" textAlign="center">
                    Neuen Pool erstellen
                  </Typography>
                  <Typography
                    as="p"
                    className="hover-text"
                    variant="label2"
                    mt={4}
                    textAlign="center"
                    color="secondary">
                    Bauen Sie Ihr eigenes Unternehmen in Easyfin auf
                  </Typography>
                </Box>
              </Stack>
            </StyledBox>
          </Grid>
        )}

        {!loading && roles && roles.length === 0 && (
          <Grid item xs={12}>
            <Stack
              direction={'row'}
              sx={{ justifyContent: 'center', alignItems: 'center', margin: '4rem 0', gap: 5 }}>
              <Image src={NoReord} width={200} height={200} alt="No_record" />
              <Typography textAlign={'center'} variant="h6">
                {' '}
                <Translations text="COMPANIES.NO_POOLS" />
              </Typography>
            </Stack>
          </Grid>
        )}
      </Grid>
      <Backdrop open={bloading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </Container>
  );
};
Pools.getLayout = (page) => <BlankLayoutWithAppBar>{page}</BlankLayoutWithAppBar>;

Pools.guestGuard = true;
Pools.authGuard = false;
export default Pools;
