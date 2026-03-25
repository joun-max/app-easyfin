// src/@core/components/auth/GuestGuard.js

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from 'src/hooks/useAuth';

const allowedCompanyRoutes = [
  '/companies',
  '/companies/onboarding',
  '/companies/invites',
  '/companies/pools'
];

const GuestGuard = ({ children, fallback }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady || loading) return;

    if (user?.roleId && !allowedCompanyRoutes.includes(router.pathname)) {
      router.replace('/');
    }
  }, [router.isReady, router.pathname, loading, user]);

  if (loading) {
    return fallback;
  }

  return <>{children}</>;
};

export default GuestGuard;
