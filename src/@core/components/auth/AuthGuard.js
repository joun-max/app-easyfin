// ** React Imports
import { useEffect } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Hooks Import
import { useAuth } from 'src/hooks/useAuth';

const AuthGuard = (props) => {
  const { children, fallback } = props;
  const auth = useAuth();
  const router = useRouter();
  const path = router.pathname;

  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (auth.user === null && !window.localStorage.getItem('userData')) {
      if (router.asPath !== '/') {
        router.replace({
          pathname: '/signin'
        });
      } else {
        router.replace('/signin');
      }
    }

    if (auth.user !== null && !JSON.parse(window.localStorage.getItem('userData'))?.roleId) {
      router.replace('/companies');
    }
  }, [router.route]);

  if (auth.loading || auth.user === null) {
    return fallback;
  }

  return <>{children}</>;
};

export default AuthGuard;
