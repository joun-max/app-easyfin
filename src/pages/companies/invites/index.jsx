import React, { useEffect, useState } from 'react';
import BlankLayoutWithAppBar from '@/@core/layouts/BlankLayoutWithAppBar';
import { Button, CircularProgress, Container, Grid, Stack, Typography } from '@mui/material';
import InviteCard from '@/views/components/Cards/InviteCard';
import { invitesApi } from '@/services/api/private';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import NoReord from '@/images/NoRecord.jpg';
import Image from 'next/image';
import LocalServices from '@/services/LocalServices';

const Invites = () => {
  const { logout } = useAuth();
  const route = useRouter();
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(false);
  const getInvites = async () => {
    let token =  LocalServices.getCookie('_easyfin24AuthId');
    if (token) {
      try {
        let res = await invitesApi();
        if (res && res.success) {
          setInvites(res.data.invites);
          setLoading(false);
        } else {
          setLoading(false);
          toast.error('Failed to fetch invites');
        }
      } catch (error) {
        setLoading(false);
        console.error(error);
        toast.error('somthing went wrong');
      }
    } else {
      logout();
    }
  };

  useEffect(() => {
    getInvites();
  }, [reload]);
  return (
    <Container maxWidth="lg">
      <Stack direction="row" justifyContent="space-between" alignItems={'center'}>
        <Typography as="h1" variant="h3" marginTop={'3rem'}>
          <Translations text="COMPANIES.INVITES" />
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

      <Grid container spacing={10} mt={5}>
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
          invites &&
          invites.length > 0 &&
          invites.map((invite, i) => (
            <Grid item xs={12} sm={4} md={4} key={`invites-${i}`}>
              <InviteCard invite={invite} reload={setReload} />
            </Grid>
          ))}
        {!loading && invites && invites.length === 0 && (
          <Grid item xs={12}>
            <Stack
              direction={'column'}
              sx={{ justifyContent: 'center', alignItems: 'center', margin: '4rem 0', gap: 5 }}>
              <Image src={NoReord} width={200} height={200} alt="No_record" />
              <Typography textAlign={'center'} variant="h6">
                {' '}
                <Translations text="COMPANIES.NO_INVITES" />
              </Typography>
            </Stack>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};
Invites.getLayout = (page) => <BlankLayoutWithAppBar>{page}</BlankLayoutWithAppBar>;
Invites.guestGuard = false;
Invites.authGuard = true;
export default Invites;
