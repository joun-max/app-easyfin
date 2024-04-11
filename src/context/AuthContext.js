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
  const [calculationResults, setCaculationResults] = useState({
    financialNeeds: 0
  });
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

  const financialNeedsCalculation = (formik, val = undefined) => {
    let loanType = val ? val : formik.values.finPurpose?.['@type'];
    let total = 0;
    switch (loanType) {
      case 'KAUF_NEUBAU_VOM_BAUTRAEGER': {
        const purchasePrice = formik.values?.finPurpose?.purchasePrice
          ? parseFloat(formik.values?.finPurpose?.purchasePrice)
          : 0;
        let furnitureCost = formik.values?.finPurpose?.otherCosts?.furnitureCosts
          ? parseFloat(formik.values?.finPurpose?.otherCosts?.furnitureCosts)
          : 0;
        let otherCosts = formik.values?.finPurpose?.otherCosts?.otherCosts?.amount
          ? parseFloat(formik.values?.finPurpose?.otherCosts?.otherCosts?.amount)
          : 0;

        total = purchasePrice + furnitureCost + otherCosts;

        console.log('CALCULATION RESULT', purchasePrice, furnitureCost, otherCosts, total);

        setCaculationResults((prevState) => ({
          ...prevState,
          financialNeeds: total
        }));
        break;
      }
      case 'KAUF':
        break;
      case 'NEUBAU':
        break;
      case 'MODERNISIERUNG_UMBAU_ANBAU':
        break;
      case 'ANSCHLUSSFINANZIERUNG':
        break;
      case 'KAPITALBESCHAFFUNG':
        break;

      default:
        break;
    }
  };

  const getPrice = (name, formik) => {
    if (formik.values?.finPurpose?.purchasePrice) {
      if (name === 'realEstateTransferTax_worthEuro') {
        if (formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth) {
          let rate =
            (parseFloat(formik.values?.finPurpose?.purchasePrice) *
              formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth) /
            100;

          return rate;
        } else {
          return '';
        }
      } else if (name === 'notaryFee_euro') {
        if (formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth) {
          let rate =
            (parseFloat(formik.values?.finPurpose?.purchasePrice) *
              formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth) /
            100;

          return rate;
        } else {
          return '';
        }
      } else if (name === 'brokerageFee_EURO') {
        if (formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth) {
          let rate =
            (parseFloat(formik.values?.finPurpose?.purchasePrice) *
              formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth) /
            100;

          return rate;
        } else {
          return '';
        }
      }
    } else {
      return '';
    }
  };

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
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('applicationData');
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
    register: handleRegister,
    calculationResults,
    setCaculationResults,
    financialNeedsCalculation,
    getPrice
  };

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
