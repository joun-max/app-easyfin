import FallbackSpinner from '@/@core/components/spinner';
import BlankLayout from '@/@core/layouts/BlankLayout';
import { EurospaceAccountCallBack } from '@/services/api/private/Intigrations';
import { Box, Button, Paper, Typography } from '@mui/material';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import Logo from '@/images/logo.svg';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';

function Callback(props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const router = useRouter();
  console.log('99999999999999999999');
  const getCallBack = () => {
    setLoading(true);
    setTimeout(() => {
      EurospaceAccountCallBack({ code: props?.code, state: props?.stet })
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            router.replace('/settings', undefined, { shallow: true });
          } else {
            if (res?.response?.data?.error) {
              setError(true);
              setErrorMessage(JSON.stringify(res?.response?.data?.error));
            } else {
              router.replace('/settings', undefined, { shallow: true });
            }
          }
        })
        .catch((err) => {
          setError(true);
          setErrorMessage(JSON.stringify(err));
        });
    }, 500);
  };

  useEffect(() => {
    if (props?.code && props?.stet) {
      getCallBack();
    }
  }, [props]);

  if (loading && error) {
    return (
      <Box
        as={Paper}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          boxShadow: 15,
          padding: '2rem'
        }}>
        <Box sx={{ position: 'relative' }} mb={5} className="main_logo">
          <Image src={Logo} alt="Logo" width={300} height={70} className="header_logo" />
        </Box>
        <Typography as="h4" variant="h4" mb={4} textAlign="center">
          <Translations text="INTEGRATIONS_FAILED" />
        </Typography>
        <Box sx={{ border: '1px solid #f00', maxWidth: { sm: '100%', md: '500px' } }} p={3}>
          <Typography as="p" color="#f00" lineHeight={1.8}>
            Deine Datenfreigabeanfrage wurde weitergeleitet. Bitte führe den Prozess innerhalb von
            24h erneut durch. Herzlichen Dank dein Easyfin Team
          </Typography>
        </Box>
        <Box textAlign="right" mt={5}>
          <Link href="/settings">
            <Button variant="text">
              <Translations text="COMMON.BACK" /> to <Translations text="INTEGRATIONS" />
            </Button>
          </Link>
        </Box>
      </Box>
    );
  }

  return <FallbackSpinner />;
}

Callback.guestGuard = false;
Callback.authGuard = true;
Callback.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;
Callback.acl = { action: 'manage', subject: 'all' };
export default Callback;

export async function getServerSideProps(context) {
  if (context?.query?.code) {
    return { props: { code: context?.query?.code, stet: context?.query?.state } };
  } else {
    return { props: {} };
  }
}
