import 'react-rangeslider/lib/index.css';
import '@/styles/globals.css';
import '@/styles/app.scss';
// import "@/styles/scss/navbar.css";
import '@mantine/core/styles.css';
import { SwrProvider } from '@/libs/swrConfigs';
import '@mantine/tiptap/styles.css';
import { MantineProvider, ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import { mantineTheme } from 'mantineTheme';
// ** Next Imports
import Head from 'next/head';
import { Router, useRouter } from 'next/router';
// ** Loader Import
import NProgress from 'nprogress';

// ** Emotion Imports
import { CacheProvider } from '@emotion/react';

// ** Config Imports
import 'src/configs/i18n';
import { defaultACLObj } from 'src/configs/acl';
import themeConfig from 'src/configs/themeConfig';

// ** Fake-DB Import
// import 'src/@fake-db';

// ** Third Party Import
// import { Toaster } from 'react-hot-toast';

// ** Component Imports
import UserLayout from 'src/layouts/UserLayout';
import AclGuard from 'src/@core/components/auth/AclGuard';
import ThemeComponent from 'src/@core/theme/ThemeComponent';
import AuthGuard from 'src/@core/components/auth/AuthGuard';
import GuestGuard from 'src/@core/components/auth/GuestGuard';
import WindowWrapper from 'src/@core/components/window-wrapper';

// ** Spinner Import
import Spinner from 'src/@core/components/spinner';

// ** Contexts
import { AuthProvider } from '@/context/AuthContext';
import { SettingsConsumer, SettingsProvider } from 'src/@core/context/settingsContext';

// ** Styled Components
// import ReactHotToast from 'src/@core/styles/libs/react-hot-toast';

// ** Utils Imports
import { createEmotionCache } from 'src/@core/utils/create-emotion-cache';

// ** Prismjs Styles
import 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import Error from 'next/error';
// ** React Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css';
import 'src/iconify-bundle/icons-bundle-react';
// import BlankLayout from '@/@core/layouts/BlankLayout';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect, useState } from 'react';
import configs from '@/configs/config';
import { reduxWrapper } from '@/redux/Store';
import { Backdrop, CircularProgress } from '@mui/material';
import LayoutWrapper from '@/@core/layouts/components/LayoutWrapper';

const clientSideEmotionCache = createEmotionCache();

// ** Pace Loader
// if (themeConfig.routingLoader) {
//   Router.events.on('routeChangeStart', () => {
//     NProgress.start();
//   });
//   Router.events.on('routeChangeError', () => {
//     NProgress.done();
//   });
//   Router.events.on('routeChangeComplete', () => {
//     NProgress.done();
//   });
// }

const Guard = ({ children, authGuard, guestGuard }) => {
  if (guestGuard) {
    return <GuestGuard fallback={<Spinner />}>{children}</GuestGuard>;
  } else if (!guestGuard && !authGuard) {
    return <>{children}</>;
  } else {
    return <AuthGuard fallback={<Spinner />}>{children}</AuthGuard>;
  }
};

// ** Configure JSS & ClassName
const App = (props) => {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let path = router.pathname;
  useEffect(() => {
    // Show loader when route change starts
    let previousUrl = router.asPath;

    // Show loader when route change starts, excluding query-only changes
    const handleRouteChangeStart = (url) => {
      const currentPath = url.split('?')[0];
      const previousPath = previousUrl.split('?')[0];

      if (currentPath !== previousPath) {
        setLoading(true);
      }
    };
    // Hide loader when route change finishes
    const handleRouteChangeComplete = () => setLoading(false);
    const handleRouteChangeError = () => setLoading(false);

    // Add event listeners
    router.events.on('routeChangeStart', handleRouteChangeStart);
    router.events.on('routeChangeComplete', handleRouteChangeComplete);
    router.events.on('routeChangeError', handleRouteChangeError);

    // Cleanup listeners on unmount
    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
      router.events.off('routeChangeComplete', handleRouteChangeComplete);
      router.events.off('routeChangeError', handleRouteChangeError);
    };
  }, [router]);

  useEffect(() => {
    // Run only on client
    if (typeof window !== 'undefined') {
      if (window.location.host !== configs.appHost) {
        window.location.href = 'https://app.easyfin.io'; // redirect, don't open in new tab
      }

      const handleAppMessage = (event) => {
        if (event.origin === configs.publicURL) {
          localStorage.setItem('accessToken', JSON.stringify(event.data.accessToken));
          localStorage.setItem('userData', JSON.stringify(event.data.user));
        }
      };

      window.addEventListener('message', handleAppMessage);

      return () => {
        window.removeEventListener('message', handleAppMessage);
      };
    }
  }, []);

  // Check if the current page is a 404 page
  const is404Page = router.pathname === '/404' || pageProps.statusCode === 404;
  // Variables
  const contentHeightFixed = Component.contentHeightFixed ?? false;

  // const ComponentWithLayout = ({ page }) => {
  //   const contentHeightFixed = Component?.contentHeightFixed ?? false;
  //   const loading = false; // use real loading if needed

  //   const CustomLayout = Component.getLayout ?? null;

  //   if (CustomLayout) {
  //     return CustomLayout(page);
  //   }

  //   return (
  //     <LayoutWrapper contentHeightFixed={contentHeightFixed} loading={loading}>
  //       {page}
  //     </LayoutWrapper>
  //   );
  // };

  const getLayout =
    Component.getLayout ??
    ((page) => {
      return (
        <>
          {loading && (
            <Backdrop
              open={loading}
              sx={{ zIndex: 9999999, color: '#fff', background: 'rgba(255,255,255,.5)' }}>
              <CircularProgress sx={{ color: '#1A83CB' }} />
            </Backdrop>
          )}

          <LayoutWrapper contentHeightFixed={contentHeightFixed} loading={loading}>
            {page}
          </LayoutWrapper>
        </>
      );
    });

  const setConfig = Component.setConfig ?? undefined;
  const authGuard = router.pathname === '/companies' ? false : (Component.authGuard ?? true);
  const guestGuard = Component.guestGuard ?? false;
  const aclAbilities = Component.acl ?? defaultACLObj;

  return (
    <>
      {/* {path.includes('/dashboard') ? ( */}
      <CacheProvider value={emotionCache}>
        {console.log('aclAbilities', aclAbilities)}
        {console.log('guestGuard', guestGuard)}
        <Head>
          <title>EasyFin: Das All-in-One-Baufi-Tool</title>

          <meta name="viewport" content="initial-scale=1, width=device-width" />
        </Head>

        <AuthProvider>
          <SettingsProvider {...(setConfig ? { pageSettings: setConfig() } : {})}>
            <SettingsConsumer>
              {({ settings }) => {
                if (path.includes('/manage')) {
                  return (
                    <ThemeComponent settings={settings}>
                      <MantineProvider theme={mantineTheme}>
                        <WindowWrapper>
                          <Guard authGuard={authGuard} guestGuard={guestGuard}>
                            <AclGuard aclAbilities={aclAbilities} guestGuard={guestGuard}>
                              {/* Render 404 page without UserLayout */}
                              {is404Page ? (
                                <Component {...pageProps} />
                              ) : (
                                getLayout(<Component {...pageProps} />)
                              )}
                            </AclGuard>
                          </Guard>
                        </WindowWrapper>
                      </MantineProvider>
                    </ThemeComponent>
                  );
                } else {
                  return (
                    <ThemeComponent settings={settings}>
                      <WindowWrapper>
                        <Guard authGuard={authGuard} guestGuard={guestGuard}>
                          <AclGuard aclAbilities={aclAbilities} guestGuard={guestGuard}>
                            {/* Render 404 page without UserLayout */}
                            {is404Page ? (
                              <Component {...pageProps} />
                            ) : (
                              getLayout(<Component {...pageProps} />)
                            )}
                          </AclGuard>
                        </Guard>
                      </WindowWrapper>
                    </ThemeComponent>
                  );
                }
              }}
            </SettingsConsumer>
          </SettingsProvider>
        </AuthProvider>
      </CacheProvider>
    </>
  );
};

export default reduxWrapper.withRedux(App);
