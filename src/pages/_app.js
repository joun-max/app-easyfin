import Layout from '@/views/layouts/Layout';
import 'react-rangeslider/lib/index.css';
import '@/styles/globals.css';
import '@/styles/app.scss';
// import "@/styles/scss/navbar.css";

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

// ** React Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css';
import 'src/iconify-bundle/icons-bundle-react';
// import BlankLayout from '@/@core/layouts/BlankLayout';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect } from 'react';
import Script from 'next/script';
// ** Global css styles
// import '../../styles/globals.css'

const clientSideEmotionCache = createEmotionCache();

// ** Pace Loader
if (themeConfig.routingLoader) {
  Router.events.on('routeChangeStart', () => {
    NProgress.start();
  });
  Router.events.on('routeChangeError', () => {
    NProgress.done();
  });
  Router.events.on('routeChangeComplete', () => {
    NProgress.done();
  });
}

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
  const router = useRouter();

  useEffect(() => {
    const handleAppMessage = (event) => {
      if (event.origin === `${process.env.PUBLIC_URL}`) {
        localStorage.setItem('accessToken', JSON.stringify(event.data.accessToken));
        localStorage.setItem('userData', JSON.stringify(event.data.user));
        console.log('Received message from parent:', event.data);
      }
    };

    window.addEventListener('message', handleAppMessage);

    return () => {
      window.removeEventListener('message', handleAppMessage);
    };
  }, []);

  // Variables
  const contentHeightFixed = Component.contentHeightFixed ?? false;

  let path = router.pathname;
  const getLayout =
    Component.getLayout ??
    ((page) => {
      if (path.includes('/dashboard') || path.includes('/settings')) {
        return <UserLayout contentHeightFixed={contentHeightFixed}>{page}</UserLayout>;
      } else if (
        path.includes('/') ||
        path.includes('/login') ||
        path.includes('/forgot-password')
      ) {
        return <>{page}</>;
      } else {
        return <UserLayout contentHeightFixed={contentHeightFixed}>{page}</UserLayout>;

        // return <Layout>{page}</Layout>;
      }
    });
  const setConfig = Component.setConfig ?? undefined;
  const authGuard = Component.authGuard ?? true;
  const guestGuard = Component.guestGuard ?? false;
  const aclAbilities = Component.acl ?? defaultACLObj;

  return (
    <>
      {/* {path.includes('/dashboard') ? ( */}
      <CacheProvider value={emotionCache}>
        <Head>
          <title>EasyFin: Das All-in-One-Baufi-Tool</title>

          <meta name="viewport" content="initial-scale=1, width=device-width" />
        </Head>
        <AuthProvider>
          <SettingsProvider {...(setConfig ? { pageSettings: setConfig() } : {})}>
            <SettingsConsumer>
              {({ settings }) => {
                return (
                  <ThemeComponent settings={settings}>
                    <WindowWrapper>
                      <Guard authGuard={authGuard} guestGuard={guestGuard}>
                        <AclGuard aclAbilities={aclAbilities} guestGuard={guestGuard}>
                          {getLayout(<Component {...pageProps} />)}
                        </AclGuard>
                      </Guard>
                    </WindowWrapper>
                    {/* <ReactHotToast>
                      <Toaster
                        position={settings.toastPosition}
                        toastOptions={{ className: 'react-hot-toast', duration: 5000 }}
                      />
                    </ReactHotToast> */}
                  </ThemeComponent>
                );
              }}
            </SettingsConsumer>
          </SettingsProvider>
        </AuthProvider>
      </CacheProvider>
      {/* ) : (       
        <>
         <AuthProvider>{getLayout(<Component {...pageProps} />)}</AuthProvider>
        
      </>
      )} */}
    </>
  );
};

export default App;
