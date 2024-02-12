// ** React Imports
import { createContext, useEffect, useState } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Axios
import axios from 'axios';

// ** Config
import authConfig from 'src/configs/auth';
//import mock from 'src/@fake-db/mock'
import { validateToken } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
import configs from '@/configs/config';

// ** Defaults
const defaultProvider = {
  serverApplicantData: {},
  setServerApllicantData: () => null,
  setPartnerOnboarding: () => null,
  applicantData: {},
  formDirty: false,
  setFormDirty: () => null,
  setApplicantData: () => null,
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  register: () => Promise.resolve()
};
const AuthContext = createContext(defaultProvider);

const AuthProvider = ({ children }) => {
  // ** States
  const [serverApplicantData, setServerApllicantData] = useState(
    defaultProvider.serverApplicantData
  );
  const [formDirty, setFormDirty] = useState(defaultProvider.formDirty);
  const [applicantData, setApplicantData] = useState(defaultProvider.applicantData);
  const [user, setUser] = useState(defaultProvider.user);
  const [loading, setLoading] = useState(defaultProvider.loading);

  // ** Hooks
  const router = useRouter();
  const path = router.pathname;

  useEffect(() => {
    const handleAppMessage = (event) => {
      if (event.origin === `${configs.publicURL}`) {
        localStorage.setItem('accessToken', JSON.stringify(event.data.accessToken));
        localStorage.setItem('userData', JSON.stringify(event.data.user));
        console.log('Received message from parent:', event.data);
      }
    };

    window.addEventListener('message', handleAppMessage, false);

    const initAuth = async () => {
      const storedToken = window.localStorage.getItem('accessToken');
      if (storedToken) {
        setLoading(true);
        //mock.restore()
        validateToken(storedToken)
          .then((res) => {
            if (res.success) {
              if (res.data.user.accountType === 'PARTNER') {
                setLoading(false);
                setUser({ ...res.data.user, role: 'admin' });
                localStorage.setItem(
                  'userData',
                  JSON.stringify({ ...res.data.user, role: 'admin' })
                );
                if (!res.data.user.roleId) {
                  router.push('/companies');
                }
              } else {
                setLoading(false);
                setUser(null);
                window.localStorage.removeItem('userData');
                router.replace('/signin');
              }
            } else {
              setLoading(false);
              setUser(null);
              window.localStorage.removeItem('userData');
              router.replace('/signin');
            }
          })
          .catch(() => {
            setLoading(false);
            setUser(null);
            router.replace('/signin');
          });
      } else {
        setLoading(false);
        // setUser(null);
        // localStorage.removeItem('userData');
        // router.push('/');
      }
    };

    // if (path.includes('/dashboard') || path.includes('/companies')) {
    //   initAuth();
    // }
    initAuth();
    // setLoading(false);
    return () => {
      window.removeEventListener('message', handleAppMessage);
    };
  }, []);

  const handleLogin = (params, errorCallback) => {
    //mock.restore()
    axios
      .post(`${configs.api}/auth/login`, params)
      .then((response) => {
        params.rememberMe
          ? localStorage.setItem(authConfig.storageTokenKeyName, response.data.accessToken)
          : null;

        console.log(response.data.data);
        setUser({ ...response.data.data, role: 'admin' });
        console.log('here');
        localStorage.setItem('userData', JSON.stringify({ ...response.data.data, role: 'admin' }));
        localStorage.setItem('accessToken', response.data.accessToken);

        router.push('/dashboard/partner');
      })
      .catch((err) => {
        if (errorCallback) errorCallback(err);
      });
  };

  const handleLogout = () => {
    setUser(null);
    window.localStorage.removeItem('userData');
    window.localStorage.removeItem(authConfig.storageTokenKeyName);
    router.push('/signin');
  };

  const handleRegister = (params, errorCallback) => {
    axios
      .post(authConfig.registerEndpoint, params)
      .then((res) => {
        if (res.data.error) {
          if (errorCallback) errorCallback(res.data.error);
        } else {
          handleLogin({ email: params.email, password: params.password });
        }
      })
      .catch((err) => (errorCallback ? errorCallback(err) : null));
  };

  const values = {
    serverApplicantData,
    setServerApllicantData,
    formDirty,
    setFormDirty,
    applicantData,
    setApplicantData,
    user,
    loading,
    setUser,
    setLoading,
    login: handleLogin,
    logout: handleLogout,
    register: handleRegister
  };

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
