import { forceValidateToken } from '@/services/api/private';
import { Backdrop, Typography, Box } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ErrorBoundary from '@/services/ErrorBoundary';
import BlankLayout from '@/@core/layouts/BlankLayout';
import FallbackSpinner from '@/@core/components/spinner';
import { useAuth } from '@/hooks/useAuth';

const Verify = ({ token }) => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { setUser } = useAuth();

  const validateToken = useCallback(async () => {
    try {
      const res = await forceValidateToken(token);

      if (!res?.success) {
        router.replace('/signin');
        return;
      }

      const { user } = res.data;

      localStorage.setItem('userData', JSON.stringify(user));
      localStorage.setItem('accessToken', JSON.stringify(token));

      setUser({
        ...user,
        accessToken: token,
        role: user?.roleData?.role || 'CUSTOMER'
      });

      router.replace(user?.roleId ? '/dashboard' : '/companies');
    } catch (error) {
      console.error('VERIFY_TOKEN_ERROR', error);

      toast.error('Something went wrong.');

      router.replace('/signin');
    } finally {
      setLoading(false);
    }
  }, [token, router, setUser]);

  useEffect(() => {
    if (token) {
      validateToken();
    } else {
      router.replace('/signin');
    }
  }, [token, validateToken, router]);

  return (
    <ErrorBoundary>
      <Backdrop open={true} sx={{ zIndex: 9999 }}>
        <FallbackSpinner />

        <Box
          sx={{
            position: 'absolute',
            left: 20,
            bottom: 20
          }}>
          <Typography color="#fff" fontWeight={600} fontSize="18px">
            Verifying user...
          </Typography>
        </Box>
      </Backdrop>
    </ErrorBoundary>
  );
};

Verify.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;

Verify.guestGuard = true;

export default Verify;

export async function getServerSideProps(context) {
  return {
    props: {
      token: context.query.token || null
    }
  };
}
