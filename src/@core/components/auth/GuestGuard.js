// ** React Imports
import { useEffect } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Hooks Import
import { useAuth } from 'src/hooks/useAuth';

const GuestGuard = (props) => {
  const { children, fallback } = props;
  const auth = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (
      window.localStorage.getItem('userData') &&
      JSON.parse(window.localStorage.getItem('userData'))?.roleId && 
      !['/companies', '/companies/onboarding', '/companies/invites', '/companies/pools'].includes(
        router.pathname
      )
    ) {
      router.replace('/');
    }
  }, [router.route]);

  if (
    window.localStorage.getItem('userData') &&
    JSON.parse(window.localStorage.getItem('userData'))?.roleId && 
    !['/companies', '/companies/onboarding', '/companies/invites', '/companies/pools'].includes(
      router.pathname
    )
  ) {
    router.replace('/');
  }
  if (
    auth.loading ||
    (!auth.loading &&
      auth.user !== null &&
      !['/companies', '/companies/onboarding', '/companies/invites', '/companies/pools'].includes(
        router.pathname
      ))
  ) {
    return fallback;
  }

  return <>{children}</>;
};

export default GuestGuard;
