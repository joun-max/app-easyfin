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
  useEffect(
    () => {
      if (!router.isReady) {
        return;
      }
      console.log('JSGHFG', auth.user, localStorage.getItem('userData'));
      if (
        auth.user === null &&
        !localStorage.getItem('userData') &&
        !path.includes('/account-switch') && 
        !path.includes('/forgot-password') 
      ) {
        if (router.asPath !== '/') {
          router.replace({
            pathname: '/',
            // query: { returnUrl: router.asPath }
          });
        } else {
          router.replace('/');
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router.route]
  );

  // if (auth.loading || auth.user === null) {
  //   return fallback;
  // }

  return <>{children}</>;
};

export default AuthGuard;
