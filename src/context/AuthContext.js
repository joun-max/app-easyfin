// ** React Imports
import { createContext, useEffect, useState } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Axios
import axios from 'axios';

// ** Config
import authConfig from 'src/configs/auth';
//import mock from 'src/@fake-db/mock'
import { saveLoanApplicationApi, validateToken } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
import configs from '@/configs/config';
import { ExistingImmobilienUseEnum } from '@/utils/LoanAppEnums';
import { toast } from 'react-toastify';
import { AccountType } from '@/utils/userRoleEnum';
import { useTranslation } from 'react-i18next';
import { authChannel } from '@/utils/authChannel';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import { logoutApi } from '@/services/api/auth';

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
  register: () => Promise.resolve(),
  importData: {},
  setImportData: () => null,
  customers: []
};
const AuthContext = createContext(defaultProvider);

const AuthProvider = ({ children }) => {
  // ** States
  const [recentActivity, setRecentActivity] = useState([]);
  const [customers, setCustomers] = useState(defaultProvider.customers);
  const [serverApplicantData, setServerApllicantData] = useState(
    defaultProvider.serverApplicantData
  );
  const [provisionState, setProvisionState] = useState(false);
  const [submitForms, setSubmitForms] = useState(false);
  const [formDirty, setFormDirty] = useState(defaultProvider.formDirty);
  const [applicantData, setApplicantData] = useState(defaultProvider.applicantData);
  const [importData, setImportData] = useState(defaultProvider.importData);
  const [user, setUser] = useState(defaultProvider.user);
  const [loading, setLoading] = useState(defaultProvider.loading);
  const [impersonated, setImpersonated] = useState(false);
  const [authChanged, setAuthChanged] = useState(false);
  const [calculationResults, setCaculationResults] = useState({
    total: 0,
    financialNeeds: 0,
    loanAmount: 0,
    financeAmount: 0,
    assetUsed: 0,
    externalLoanTotal: 0,
    propertySell: 0,
    additional: 0,
    liabilityCost: 0,
    immobileCost: 0,
    capitalRise: 0,
    capitalCost: 0,
    personalContribution: 0
  });
  const [caseDocTabReload, setCaseDocTabReload] = useState(false);
  // ** Hooks
  const router = useRouter();
  const path = router.pathname;
  const { i18n } = useTranslation();

  useEffect(() => {
    const channel = new BroadcastChannel('easyfin-auth');

    authChannel.onmessage = (event) => {
      if (event.data.type === 'AUTH_CHANGED') {
        setAuthChanged(true);
      }
    };

    // return () => authChannel?.close?.();
  }, []);
  useEffect(() => {
    const handleAppMessage = (event) => {
      if (event.origin === `${configs.publicURL}`) {
        // localStorage.setItem('accessToken', JSON.stringify(event.data.accessToken));
        localStorage.setItem('userData', JSON.stringify(event.data.user));
      }
    };

    window.addEventListener('message', handleAppMessage, false);

    let isMounted = true;

    const initAuth = async () => {
      try {
        const token = LocalServices.getCookie('_easyfin24AuthId');

        if (!token) {
          if (isMounted) {
            setUser(null);
            setLoading(false);
          }
          return;
        }

        const res = await validateToken(token);

        if (!isMounted) return;

        if (res?.success && res?.data?.user) {
          const validatedUser = res.data.user;

          if (
            validatedUser.accountType === AccountType.PARTNER ||
            validatedUser.accountType === AccountType.COMPANY_OWNER
          ) {
            const finalUser = {
              ...validatedUser,
              role: validatedUser?.roleData?.role || 'PARTNER'
            };

            if (validatedUser?.roleData?.preferedLanguage) {
              i18n.changeLanguage(validatedUser.roleData.preferedLanguage.toLowerCase());
            }

            setUser(finalUser);
            localStorage.setItem('userData', JSON.stringify(finalUser));
          } else {
            setUser(null);
            localStorage.clear();
          }
        } else {
          setUser(null);
          localStorage.clear();
        }
      } catch (err) {
        console.log(err);
        if (isMounted) {
          setUser(null);
          localStorage.clear();
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    setImpersonated(!!localStorage.getItem('impersonated'));
    initAuth();

    return () => {
      isMounted = false;
    };
    // setLoading(false);
    return () => {
      window.removeEventListener('message', handleAppMessage);
    };
  }, []);

  // useEffect(() => {
  //   let intervalId;

  //   if (formDirty) {
  //     setSubmitForms(true);

  //     intervalId = setInterval(() => {
  //       setSubmitForms((prev) => !prev);
  //     }, 5000);
  //   }

  //   return () => {
  //     clearInterval(intervalId);
  //   };
  // }, []);

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     autoSave();
  //   }, 30000);

  //   return () => clearTimeout(timer); // cleanup
  // }, [applicantData]);

  // const autoSave = async () => {
  //   try {
  //     const { id } = router.query;

  //     // toast.info('Saving...');
  //     let saveResponse = await saveLoanApplicationApi(id, applicantData);

  //     if (saveResponse && !saveResponse.success) {
  //       // toast.info('Failed to save loan application data');
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   } finally {
  //     setSubmitForms(false);
  //     setFormDirty(false);
  //   }
  // };

  const isOwner = () => {
    if (user) {
      return user.roleData.role === 'OWNER';
    } else {
      return false;
    }
  };

  const financialNeedsCalculation = (formik, val = undefined) => {
    let loanType = val ? val : formik.values.finPurpose?.['@type'];
    let total = 0;
    let gTotal = 0;
    let cTotal = 0;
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
        let settledCosts = formik.values?.finPurpose?.otherCosts?.settledCosts
          ? parseFloat(formik.values?.finPurpose?.otherCosts?.settledCosts)
          : 0;
        const realStateTax =
          formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
            ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
            : getPrice('realEstateTransferTax_worthEuro', formik);

        const notaryFee =
          formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
            ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
            : getPrice('notaryFee_euro', formik);

        const brokrageFee =
          formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
            ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
            : getPrice('brokerageFee_EURO', formik);
        const consultantFee = formik.values?.agentFee;
        total =
          purchasePrice +
          furnitureCost +
          otherCosts +
          Number(realStateTax) +
          Number(notaryFee) +
          Number(brokrageFee);
        cTotal = total - settledCosts;
        gTotal = Number(cTotal) + Number(consultantFee);

        setCaculationResults((prevState) => ({
          ...prevState,
          financialNeeds: parseFloat(total.toFixed(2)),
          total: parseFloat(gTotal.toFixed(2)),
          cTotal
        }));
        break;
      }
      case 'KAUF':
        {
          const purchasePrice = formik.values?.finPurpose?.purchasePrice
            ? parseFloat(formik.values?.finPurpose?.purchasePrice)
            : 0;
          let furnitureCost = formik.values?.finPurpose?.otherCosts?.furnitureCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.furnitureCosts)
            : 0;
          let otherCosts = formik.values?.finPurpose?.otherCosts?.otherCosts?.amount
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.otherCosts?.amount)
            : 0;
          let settledCosts = formik.values?.finPurpose?.otherCosts?.settledCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.settledCosts)
            : 0;
          let modernizationCosts = formik.values?.finPurpose?.modernizationCostsCapture
            ?.modernizationCostsIncludingOwnServices
            ? parseFloat(
                formik.values?.finPurpose?.modernizationCostsCapture
                  ?.modernizationCostsIncludingOwnServices
              )
            : 0;
          let renovationCosts = formik.values?.finPurpose?.modernizationCostsCapture
            ?.renovationCosts
            ? parseFloat(formik.values?.finPurpose?.modernizationCostsCapture?.renovationCosts)
            : 0;
          const realStateTax =
            formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
              ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
              : getPrice('realEstateTransferTax_worthEuro', formik);

          const notaryFee =
            formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
              ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
              : getPrice('notaryFee_euro', formik);

          const brokrageFee =
            formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
              ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
              : getPrice('brokerageFee_EURO', formik);
          const consultantFee = formik.values?.agentFee;
          total =
            purchasePrice +
            furnitureCost +
            otherCosts +
            Number(realStateTax) +
            Number(notaryFee) +
            Number(brokrageFee) +
            modernizationCosts +
            renovationCosts;
          cTotal = total - settledCosts;
          gTotal = Number(cTotal) + Number(consultantFee);

          setCaculationResults((prevState) => ({
            ...prevState,
            financialNeeds: parseFloat(total.toFixed(2)),
            total: parseFloat(gTotal.toFixed(2)),
            cTotal
          }));
        }
        break;
      case 'NEUBAU':
        {
          const purchasePrice = formik.values?.finPurpose?.propertyCosts?.landPurchasePrice
            ? parseFloat(formik.values?.finPurpose?.propertyCosts?.landPurchasePrice)
            : 0;
          const developmentCost = formik.values?.finPurpose?.propertyCosts?.developmentCosts
            ? parseFloat(formik.values?.finPurpose?.propertyCosts?.developmentCosts)
            : 0;
          const outdoorCost = formik.values?.finPurpose?.outdoorFacilities
            ? parseFloat(formik.values?.finPurpose?.outdoorFacilities)
            : 0;
          const productionCostsIncludingOwnServices = formik.values?.finPurpose
            ?.productionCostsIncludingOwnServices
            ? parseFloat(formik.values?.finPurpose?.productionCostsIncludingOwnServices)
            : 0;
          const incidentalConstructionCosts = formik.values?.finPurpose?.incidentalConstructionCosts
            ? parseFloat(formik.values?.finPurpose?.incidentalConstructionCosts)
            : 0;
          let furnitureCost = formik.values?.finPurpose?.otherCosts?.furnitureCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.furnitureCosts)
            : 0;
          let otherCosts = formik.values?.finPurpose?.otherCosts?.otherCosts?.amount
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.otherCosts?.amount)
            : 0;
          let settledCosts = formik.values?.finPurpose?.otherCosts?.settledCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.settledCosts)
            : 0;
          const realStateTax =
            formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
              ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
              : getPrice('realEstateTransferTax_worthEuro', formik);

          const notaryFee =
            formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
              ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
              : getPrice('notaryFee_euro', formik);

          const brokrageFee =
            formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
              ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
              : getPrice('brokerageFee_EURO', formik);
          const consultantFee = formik.values?.agentFee;
          total =
            purchasePrice +
            furnitureCost +
            otherCosts +
            developmentCost +
            outdoorCost +
            productionCostsIncludingOwnServices +
            incidentalConstructionCosts +
            Number(realStateTax) +
            Number(notaryFee) +
            Number(brokrageFee);
          cTotal = total - settledCosts;
          gTotal = Number(cTotal) + Number(consultantFee);

          setCaculationResults((prevState) => ({
            ...prevState,
            financialNeeds: parseFloat(total.toFixed(2)),
            total: parseFloat(gTotal.toFixed(2)),
            cTotal
          }));
        }
        break;
      case 'MODERNISIERUNG_UMBAU_ANBAU':
        {
          const purchasePrice = formik.values?.finPurpose?.propertyCosts?.landPurchasePrice
            ? parseFloat(formik.values?.finPurpose?.propertyCosts?.landPurchasePrice)
            : 0;

          let furnitureCost = formik.values?.finPurpose?.otherCosts?.furnitureCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.furnitureCosts)
            : 0;
          let otherCosts = formik.values?.finPurpose?.otherCosts?.otherCosts?.amount
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.otherCosts?.amount)
            : 0;
          let settledCosts = formik.values?.finPurpose?.otherCosts?.settledCosts
            ? parseFloat(formik.values?.finPurpose?.otherCosts?.settledCosts)
            : 0;
          let morderizationCost = formik.values?.finPurpose?.modernizationCosts
            ?.modernizationCostsIncludingOwnServices
            ? parseFloat(
                formik.values?.finPurpose?.modernizationCosts
                  ?.modernizationCostsIncludingOwnServices
              )
            : 0;
          let renovationCost = formik.values?.finPurpose?.modernizationCosts?.renovationCosts
            ? parseFloat(formik.values?.finPurpose?.modernizationCosts?.renovationCosts)
            : 0;
          // const realStateTax =
          //   formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.unit === 'EURO'
          //     ? formik.values.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth
          //     : getPrice('realEstateTransferTax_worthEuro', formik);

          // const notaryFee =
          //   formik.values?.finPurpose?.incidentalCosts?.notaryFee?.unit === 'EURO'
          //     ? formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth
          //     : getPrice('notaryFee_euro', formik);

          // const brokrageFee =
          //   formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.unit === 'EURO'
          //     ? formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth
          //     : getPrice('brokerageFee_EURO', formik);
          const consultantFee = formik.values?.agentFee;

          total = purchasePrice + furnitureCost + morderizationCost + renovationCost + otherCosts;

          // Number(realStateTax) +
          // Number(notaryFee) +
          // Number(brokrageFee);
          cTotal = total - settledCosts;
          gTotal = Number(cTotal) + Number(consultantFee);

          setCaculationResults((prevState) => ({
            ...prevState,
            financialNeeds: parseFloat(total.toFixed(2)),
            total: parseFloat(gTotal.toFixed(2)),
            cTotal
          }));
        }
        break;
      case 'ANSCHLUSSFINANZIERUNG':
        {
        
          const consultantFee = formik.values?.agentFee;
          const toNumber = (value) => {
            const number = Number(value);
            return Number.isFinite(number) ? number : 0;
          };

          const costan =
            toNumber(
              formik.values.finPurpose?.modernizationCostsCapture
                ?.modernizationCostsIncludingOwnServices
            ) +
            toNumber(formik.values.finPurpose?.modernizationCostsCapture?.renovationCosts) -
            toNumber(formik.values.finPurpose?.costsAlreadyPaid) +
            toNumber(
              formik.values?.finPurpose?.capitalTobeRaisedCapture?.capitalTobeRaised?.amount
            );
          total = total + costan;

          gTotal = Number(consultantFee) + costan;
        
          setCaculationResults((prevState) => {
          
            return {
              ...prevState,
              financialNeeds: parseFloat(total.toFixed(2)),
              total: parseFloat(gTotal.toFixed(2)),
              cTotal
            };
          });
        }
        break;
      case 'KAPITALBESCHAFFUNG':
        {
          const consultantFee = formik.values?.agentFee;
          gTotal = Number(consultantFee);

          setCaculationResults((prevState) => ({
            ...prevState,
            financialNeeds: parseFloat(total.toFixed(2)),
            total: parseFloat(gTotal.toFixed(2)),
            cTotal
          }));
        }
        break;

      default:
        break;
    }
  };

  const AssetsCapitalCalculation = (formik, val = undefined) => {
    const buildingSavingContracts =
      formik.values?.buildingSavingContracts &&
      formik.values?.buildingSavingContracts.reduce(
        (accumulator, currentValue) =>
          accumulator +
          (currentValue.usage?.maxAmountToBeDeposited
            ? currentValue.usage?.maxAmountToBeDeposited
            : 0),
        0
      );
    const lifeOrPensionInsurance =
      formik.values?.lifeOrPensionInsurance &&
      formik.values?.lifeOrPensionInsurance.reduce(
        (accumulator, currentValue) =>
          accumulator +
          (currentValue?.usage?.maxAmountToBeDeposited
            ? currentValue?.usage?.maxAmountToBeDeposited
            : 0),
        0
      );
    const totalBankAndSavingsBalance =
      formik.values.totalBankAndSavingsBalance?.usage?.maxAmountToBeDeposited ?? 0;
    const totalOtherAssets = formik.values.totalOtherAssets?.usage?.maxAmountToBeDeposited ?? 0;

    const totalPortfolioAssets =
      formik.values.totalPortfolioAssets?.usage?.maxAmountToBeDeposited ?? 0;

    const totalSavingsPlans = formik.values.totalSavingsPlans?.usage?.maxAmountToBeDeposited ?? 0;

    let total =
      buildingSavingContracts +
      lifeOrPensionInsurance +
      totalBankAndSavingsBalance +
      totalOtherAssets +
      totalPortfolioAssets +
      totalSavingsPlans;
    setCaculationResults((prevState) => ({
      ...prevState,
      assetUsed: total
    }));
  };

  const unSecuredLoanCalculation = (formik) => {
    let total = formik.values?.unsecuredExternalLoans.reduce(
      (accumulator, currentValue) =>
        accumulator + (currentValue?.amount ? currentValue?.amount : 0),
      0
    );
    setCaculationResults((prevState) => ({
      ...prevState,
      externalLoanTotal: total
    }));
  };

  const propertyUseCalculation = (formik) => {
    let total1 = 0;
    let total2 = 0;

    const getTotalMortgae = (loans) => {
      if (!loans) return 0;
      const totalMortgage = loans.reduce((sum, item) => {
        // Check if rentCapture and rentMonthly exist, if not return sum unchanged
        return sum + (item.mortgage || 0);
      }, 0);

      return totalMortgage;
    };

    if (formik.values.ExistingImmobilien.length > 0) {
      formik.values.ExistingImmobilien.map((property) => {
        if (property.use === ExistingImmobilienUseEnum.VERKAUFEN) {
          total1 =
            total1 +
            (property?.maxAmountToBePaidOnSale
              ? property?.maxAmountToBePaidOnSale
              : property.marketValue);
          //   -
          // getTotalMortgae(
          //   property?.loanListCapture?.['@type'] === 'VORHANDENE_BESTEHENDE_DARLEHEN'
          //     ? property?.loanListCapture?.loanList
          //     : []
          // );
        } else if (property.use === ExistingImmobilienUseEnum.ALS_ZUSATZSICHERHEIT) {
          total2 = total2 + property.marketValue;
        }
      });
    }

    setCaculationResults((prevState) => ({
      ...prevState,
      propertySell: total1,
      additional: total2
    }));
  };

  // const sumResidualDebt = (loansArray) => {
  //   return loansArray.reduce((sum, loan) => {
  //     return sum + (loan.isRemoved ? loan.residualDebt || 0 : 0);
  //   }, 0);
  // };

  function calculateTotalResidualDebt(data) {
    let totalResidualDebt = 0;
    let toRemove = 0;
    const addResidualDebt = (residualDebt, isRemoved) => {
      const debtValue = parseFloat(residualDebt) || 0; // Convert to number or default to 0
      if (isRemoved && debtValue > 0) {
        totalResidualDebt += debtValue;
      }
      if (isRemoved === false && debtValue > 0) {
        toRemove += debtValue;
      }
    };

    // Handle installmentLoans array
    if (Array.isArray(data?.installmentLoans)) {
      data.installmentLoans.forEach((loan) => {
        addResidualDebt(loan?.residualDebt, loan?.isRemoved);
      });
    }

    // Handle personalLoan array
    if (Array.isArray(data?.personalLoan)) {
      data.personalLoan.forEach((loan) => {
        addResidualDebt(loan?.residualDebt, loan?.isRemoved);
      });
    }

    // Handle otherLiabilities object
    if (data?.otherLiabilities) {
      addResidualDebt(data?.otherLiabilities?.residualDebt, data?.otherLiabilities?.isRemoved);
    }

    return { totalResidualDebt, toRemove };
  }

  const liabilityCostCalculation = (data) => {
    let LiabilityTotal = calculateTotalResidualDebt(
      data.households?.['0']?.financialSituation?.liabilities
    );

    setCaculationResults((prev) => {
      let t = prev.total + (LiabilityTotal.totalResidualDebt - LiabilityTotal.toRemove);

      return { ...prev, liabilityCost: LiabilityTotal.totalResidualDebt };
    });
  };

  const sumResidualDebt = (condition, loansArray) => {
    let totalResidualDebt = 0;
    const addResidualDebt = (residualDebt, isRemoved) => {
      const debtValue = parseFloat(residualDebt) || 0; // Convert to number or default to 0
      if (isRemoved && debtValue > 0) {
        totalResidualDebt += debtValue;
      }
    };
    if (Array.isArray(loansArray)) {
      loansArray.forEach((loan, index) => {
        addResidualDebt(loan?.loan?.residualDebt?.forTheReplacementDate, condition[index]);
      });
    }

    return totalResidualDebt;
  };
  const immobileCostCalculation = (detach, data) => {
    let total = sumResidualDebt(detach, data?.financeObject?.loanListCapture?.loanList);

    if (total >= 0) {
      setCaculationResults((prev) => ({
        ...prev,
        immobileCost: total
      }));
    }
  };

  const personalContricutionCost = (data) => {
    setCaculationResults((prev) => ({
      ...prev,
      personalContribution: parseFloat(data)
    }));
  };

  const getPrice = (name, formik) => {
    if (
      formik.values?.finPurpose?.purchasePrice ||
      formik.values?.finPurpose?.propertyCosts?.landPurchasePrice
    ) {
      if (name === 'realEstateTransferTax_worthEuro') {
        if (formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth) {
          let rate;
          if (
            formik.values?.finPurpose?.['@type'] === 'KAUF' ||
            formik.values?.finPurpose?.['@type'] === 'KAUF_NEUBAU_VOM_BAUTRAEGER'
          ) {
            rate =
              (parseFloat(formik.values?.finPurpose?.purchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth) /
              100;
          } else {
            rate =
              (parseFloat(formik.values?.finPurpose?.propertyCosts?.landPurchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax?.worth) /
              100;
          }

          return rate;
        } else {
          return '';
        }
      } else if (name === 'notaryFee_euro') {
        if (formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth) {
          let rate;
          if (
            formik.values?.finPurpose?.['@type'] === 'KAUF' ||
            formik.values?.finPurpose?.['@type'] === 'KAUF_NEUBAU_VOM_BAUTRAEGER'
          ) {
            rate =
              (parseFloat(formik.values?.finPurpose?.purchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth) /
              100;
          } else {
            rate =
              (parseFloat(formik.values?.finPurpose?.propertyCosts?.landPurchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.notaryFee?.worth) /
              100;
          }

          return rate;
        } else {
          return '';
        }
      } else if (name === 'brokerageFee_EURO') {
        if (formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth) {
          let rate;
          if (
            formik.values?.finPurpose?.['@type'] === 'KAUF' ||
            formik.values?.finPurpose?.['@type'] === 'KAUF_NEUBAU_VOM_BAUTRAEGER'
          ) {
            rate =
              (parseFloat(formik.values?.finPurpose?.purchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth) /
              100;
          } else {
            rate =
              (parseFloat(formik.values?.finPurpose?.propertyCosts?.landPurchasePrice) *
                formik.values?.finPurpose?.incidentalCosts?.brokerageFee?.worth) /
              100;
          }

          return rate;
        } else {
          return '';
        }
      }
    } else {
      return '';
    }
  };

  const getFianance = (loanAmount = 0) => {
    if (
      calculationResults.total -
        (calculationResults.assetUsed +
          calculationResults.externalLoanTotal +
          calculationResults.propertySell +
          calculationResults.loanAmount +
          calculationResults.personalContribution) <
      0
    ) {
      let subtractionPart =
        calculationResults.assetUsed +
        calculationResults.externalLoanTotal +
        calculationResults.propertySell +
        calculationResults.loanAmount +
        calculationResults.personalContribution;
      let result = calculationResults.total - subtractionPart + calculationResults.financeAmount;
      return result;
    } else {
      let subtractionPart =
        calculationResults.assetUsed +
        calculationResults.externalLoanTotal +
        calculationResults.propertySell +
        calculationResults.loanAmount +
        calculationResults.personalContribution;
      let result = calculationResults.total - subtractionPart - calculationResults.financeAmount;
      return result;
    }
  };

  const setFinanceAmount = (amount) => {
    // setCaculationResults(prev => ({...prev,financeAmount:prev.financeAmount + amount}))
  };

  const handleLogin = (params, errorCallback) => {
    //mock.restore()
    axios
      .post(`${configs.api}/auth/login`, params)
      .then((response) => {
        params.rememberMe
          ? localStorage.setItem(authConfig.storageTokenKeyName, response.data.accessToken)
          : null;

        setUser({ ...response.data.data, role: res?.data?.user?.roleData?.roleName || 'CUSTOMER' });

        localStorage.setItem(
          'userData',
          JSON.stringify({
            ...response.data.data,
            role: res?.data?.user?.roleData?.roleName || 'CUSTOMER'
          })
        );
        // localStorage.setItem('accessToken', response.data.accessToken);

        router.push('/partner');
      })
      .catch((err) => {
        if (errorCallback) errorCallback(err);
      });
  };

  const handleLogout = async () => {
    try {
      let res = await logoutApi();
      if (res && res.success) {
        toast.success('Logged out successfully', {
          position: 'bottom-left'
        });
      }
    } catch (error) {
      console.error('LOGOUT', error);
    } finally {
      document.cookie = '_easyfin24AuthId=;expires=Thu, 01 jan 1990 00:00:00 GMT;path=/;';
    }
    setUser(null);
    window.localStorage.removeItem('userData');
    // window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('applicationData');
    window.localStorage.removeItem('userParentData');
    window.localStorage.removeItem('userParentToken');
    window.localStorage.removeItem('LoanListFilters');
    window.localStorage.removeItem('impersonated');
    setImpersonated(false);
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

  const getRole = () => {
    return user?.roleData?.role;
  };

  const values = {
    isOwner,
    serverApplicantData,
    setServerApllicantData,
    formDirty,
    setFormDirty,
    submitForms,
    setSubmitForms,
    applicantData,
    setApplicantData,
    importData,
    setImportData,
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
    getPrice,
    AssetsCapitalCalculation,
    unSecuredLoanCalculation,
    propertyUseCalculation,
    getFianance,
    setFinanceAmount,
    liabilityCostCalculation,
    immobileCostCalculation,
    personalContricutionCost,
    impersonated,
    setImpersonated,
    getRole,
    customers,
    addAllCustomer: setCustomers,
    provisionState,
    setProvisionState,
    recentActivity,
    setRecentActivity,
    setCaseDocTabReload,
    caseDocTabReload
  };

  return (
    <AuthContext.Provider value={values}>
      {children}
      {/* <Snackbar
        open={authChanged}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}>
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => window.location.reload()}>
              Reload
            </Button>
          }>
          Your session changed in another tab.
        </Alert>
      </Snackbar> */}
      <Dialog open={authChanged}>
        <DialogTitle>
          <Translations text="COMMON.SESSION_UPDATED" />
        </DialogTitle>

        <DialogContent>
          <Translations text="COMMON.UPDATE_MESSAGE" />
        </DialogContent>

        <DialogActions>
          <Button variant="contained" onClick={() => window.location.reload()}>
            <Translations text="COMMON.RELOAD" />
          </Button>
        </DialogActions>
      </Dialog>
    </AuthContext.Provider>
  );
};

export { AuthContext, AuthProvider };
