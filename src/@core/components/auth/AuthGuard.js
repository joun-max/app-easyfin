// src/@core/components/auth/AuthGuard.js

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from 'src/hooks/useAuth';

const AuthGuard = ({ children, fallback }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady || loading) return;

    // Not logged in
    if (!user) {
      router.replace('/signin');
      return;
    }

    // Logged in but no role
    if (!user?.roleId) {
      router.replace('/companies');
    }
  }, [router.isReady, router.pathname, loading, user]);

  if (loading || !user) {
    return fallback;
  }

  return <>{children}</>;
};

export default AuthGuard;
