import { forceValidateToken } from '@/services/api/private';
import { Backdrop, CircularProgress, Typography, Box } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ErrorBoundary from '@/services/ErrorBoundary';
import BlankLayout from '@/@core/layouts/BlankLayout';
import FallbackSpinner from '@/@core/components/spinner';
import { useAuth } from '@/hooks/useAuth';

const Verify = ({ token }) => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { setUser } = useAuth();
  useEffect(() => {
    setTimeout(() => {
      validateToken();
    }, 1500);
  }, []);

  const validateToken = () => {
    setLoading(true);
    forceValidateToken(token)
      .then((res) => {
        if (res && res.success) {
          localStorage.setItem('userData', JSON.stringify(res.data.user));
          localStorage.setItem('accessToken', JSON.stringify(token));

          setUser({
            ...res.data.user,
            accessToken: token,
            role: res?.data?.user?.roleData?.role || 'CUSTOMER'
          });
          if (!res.data.user?.roleId) router.push('/companies');
          router.push('/dashboard');
        } else {
          setLoading(false);
          router.push('/signin');
        }
      })
      .catch(() => toast.error('Somthing went wrong.'));
  };

  return (
    <ErrorBoundary>
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <FallbackSpinner />
        <Box sx={{ position: 'absolute', left: '20px', bottom: '20px', zIndex: 99 }}>
          <Typography as="p" color={'#fff'} fontWeight={600} fontSize={'18px'}>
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
  return { props: { token: context.query.token } };
}
