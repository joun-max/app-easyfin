import { useAuth } from '@/hooks/useAuth';
import { Backdrop, CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

function verify({ id, token, data }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { setUser } = useAuth();
  useEffect(() => {
    localStorage.setItem('accessToken', JSON.stringify(token));
    localStorage.setItem('roleId', JSON.stringify(id));
    if (data.success) {
      setUser(data.data.user);
      router.push('/dashboard');
      setLoading(false);
    }
  }, []);

  return (
    <Backdrop open={loading}>
      {console.log('ACCOUNT_SWITCH', data)}
      <CircularProgress />
    </Backdrop>
  );
}

export default verify;

export async function getServerSideProps(context) {
  const res = await fetch(
    `https://api.app.dev.easyfin.io/v1/switch-dashboard/${context.query.id}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${context.query.token}`
      }
    }
  );
  const data = await res.json();
  console.log(context);

  return { props: { id: context.query.id, token: context.query.token, data: data } };
}
