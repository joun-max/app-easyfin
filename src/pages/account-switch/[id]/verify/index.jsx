import { switchDashboard } from '@/services/api/private';
import { Backdrop, CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

function verify({ id }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    setTimeout(() => {
      accountSwitch();
    }, 1500);
  }, []);

  const accountSwitch = () => {
    setLoading(true);
    switchDashboard(id)
      .then((res) => {
        if (res && res.success) {
          setLoading(false);
          router.push('/dashboard');
        } else {
          setLoading(false);
          router.push('/companies');
        }
      })
      .catch(() => toast.error('Somthing went wrong.'));
  };

  return (
    <Backdrop open={loading} sx={{zIndex:9999}}>
      <CircularProgress />
    </Backdrop>
  );
}

export default verify;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
