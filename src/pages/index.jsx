// ** React Imports
import { useEffect } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Spinner Import
import Spinner from 'src/@core/components/spinner';

// ** Hook Imports
import { useAuth } from 'src/hooks/useAuth';
import configs from '@/configs/config';

/**
 *  Set Home URL based on User Roles
 */
export const getHomeRoute = () => {
  return '/dashboard';
};

const Home = () => {
  // ** Hooks
  const auth = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (window.location.host !== configs.appHost) window.open('https://app.easyfin.io');
    if (auth.user) {
      const homeRoute = getHomeRoute();

      // Redirect user to Home URL
      router.replace(homeRoute);
    }
  }, []);

  return <Spinner sx={{ height: '100%' }} />;
};

export default Home;
