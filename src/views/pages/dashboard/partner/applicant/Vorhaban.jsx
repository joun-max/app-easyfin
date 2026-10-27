import { Box, FormControl, MenuItem, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';

import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import CostsNewBuilding from '@/views/components/forms/applicantStep3/CostsNewBuilding';
import CostsPurchase from '@/views/components/forms/applicantStep3/CostsPurchase';
import CostsPurchaseDeveloper from '@/views/components/forms/applicantStep3/CostsPurchaseDeveloper';
import CostsModernization from '@/views/components/forms/applicantStep3/CostsModernization';

import FinancingCost from '@/views/components/forms/applicantStep3/FinancingCost';

import Capital from '@/views/components/forms/applicantStep3/Capital';

import AssetsUsedHousehold from '@/views/components/forms/applicantStep3/AssetsUsedHousehold';

import ExternalLoans from '@/views/components/forms/applicantStep3/ExternalLoans';
import Preference from '@/views/components/forms/applicantStep3/Preference';
import FinanceRequest from '@/views/components/forms/applicantStep3/FinanceRequest';
import { CsSelectSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import ErrorBoundary from '@/services/ErrorBoundary';
import PropertyUsedHousehold from '@/views/components/forms/applicantStep3/PropertyUsedHousehold';
import { cities } from '@/data/cities';
import { zipCode } from '@/data/germanstate';
import PersonContribution from '@/views/components/forms/applicantStep3/PersonContribution';
import FollowUpFinance from '@/views/components/forms/applicantStep3/FollowUpFinance';
import ImmobileBlocks from '@/views/components/forms/applicantStep3/ImmobileBlocks';
import LiabilitiesBlock from '@/views/components/forms/applicantStep3/LiabilitiesBlock';
import { FormatNumber } from '@/utils/Formator';
import {
  FinancePurposeEnum,
  ModernizationCaptureEnum,
  ModernizationCostRecordEnum
} from '@/utils/LoanAppEnums';
import { newMerge } from '@/utils/hepler';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';
import { useRouter } from 'next/router';
import Offers from '@/views/components/offer/Offers';
import OffersData from '@/data/offer';
import BridgeFianacing from '@/views/components/forms/applicantStep3/BridgeFinancing';

function Vorhaban({ submitForms, setSubmitForms }) {
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    financialNeedsCalculation,
    calculationResults,
    setCaculationResults,
    getFianance,
    importData,
    provisionState,
    setProvisionState
  } = useAuth();
  const route = useRouter();
  let { caseid } = route.query;

  const [loanType, setLoanType] = useState('KAUF_NEUBAU_VOM_BAUTRAEGER');
  const [accordian, setAccordian] = useState({
    financialNeed: true,
    assets: false,
    preferences: false,
    financingRequest: false,
    offers: false
  });
  const [finAmount, setFinAmount] = useState(null);

  useEffect(() => {
    if (applicantData?.financeRequirement?.finPurpose?.['@type']) {
      setLoanType(applicantData?.financeRequirement?.finPurpose?.['@type']);
      formik.setFieldValue(
        'finPurpose["@type"]',
        applicantData?.financeRequirement?.finPurpose?.['@type']
      );
      financialNeedsCalculation(formik);
    }
  }, []);

  useEffect(() => {
    if (applicantData?.financeObject?.immobilie?.address?.plz) {
      let plz = applicantData?.financeObject?.immobilie?.address?.plz;
      let state = zipCode.find((zip) => zip.Plz == plz);
      if (state) {
        let rate = cities.find((city) => city.id === state.id);

        if (
          applicantData?.financeRequirement?.finPurpose?.['@type'] === 'NEUBAU' ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] === 'KAUF' ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] === 'KAUF_NEUBAU_VOM_BAUTRAEGER'
        ) {
          if (
            !applicantData?.financeRequirement?.finPurpose?.incidentalCosts?.realEstateTransferTax
              ?.worth
          ) {
            formik.setFieldValue(
              'finPurpose.incidentalCosts.realEstateTransferTax.worth',
              Number(rate.rate)
            );
            formik.setFieldValue(
              'finPurpose.incidentalCosts.realEstateTransferTax.unit',
              'PROZENT'
            );
            formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', 2);
            formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
            setApplicantData((prevData) => ({
              ...prevData,
              financeRequirement: {
                ...prevData?.financeRequirement,
                finPurpose: {
                  ...prevData?.financeRequirement?.finPurpose,
                  incidentalCosts: {
                    ...prevData?.financeRequirement?.finPurpose?.incidentalCosts,
                    realEstateTransferTax: {
                      ...prevData?.financeRequirement?.finPurpose?.incidentalCosts
                        ?.realEstateTransferTax,
                      worth: Number(rate.rate),
                      unit: 'PROZENT'
                    },
                    notaryFee: {
                      ...prevData?.financeRequirement?.finPurpose?.incidentalCosts?.notaryFee,
                      worth: 2,
                      unit: 'PROZENT'
                    }
                  }
                }
              }
            }));
          }
        }
      } else {
        if (
          !applicantData?.financeRequirement?.finPurpose?.incidentalCosts?.realEstateTransferTax
            ?.worth
        ) {
          formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', 6);
          formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'PROZENT');
          formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', 2);
          formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
          setApplicantData((prevData) => ({
            ...prevData,
            financeRequirement: {
              ...prevData?.financeRequirement,
              finPurpose: {
                ...prevData?.financeRequirement?.finPurpose,
                incidentalCosts: {
                  ...prevData?.financeRequirement?.finPurpose?.incidentalCosts,
                  realEstateTransferTax: {
                    ...prevData?.financeRequirement?.finPurpose?.incidentalCosts
                      ?.realEstateTransferTax,
                    worth: 6,
                    unit: 'PROZENT'
                  },
                  notaryFee: {
                    ...prevData?.financeRequirement?.finPurpose?.incidentalCosts?.notaryFee,
                    worth: 2,
                    unit: 'PROZENT'
                  }
                }
              }
            }
          }));
        }
      }
    }
  }, []);

  const initialState = {
    finPurpose: {
      '@type': ''
    },
    employerLoan: [],
    publicLoan: [],
    installmentLoan: [],
    buildingSavingsLoan: [],
    preferences: {}
  };
  const [personContribution, setPersonContribution] = useState({
    '@type': 'KEINE_EIGENLEISTUNG',
    ownContribution: ''
  });
  // const Schema = yup.object({
  //   amountSaved: yup.number().required("Field is required"),
  //   savingscontribution: yup.number().required("Field is required"),

  // })
  const formik = useFormik({
    initialValues:
      applicantData?.financeRequirement || importData?.financeRequirement
        ? caseid
          ? newMerge(applicantData?.financeRequirement, importData?.financeRequirement)
          : applicantData?.financeRequirement
        : initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            finPurpose: {
              ...prevState.financeRequirement?.finPurpose,
              ...values.finPurpose
            }
          }
        }));
      }
    }
  });

  useEffect(() => {
    let financingModules = applicantData?.financeRequirement?.financingModules;
    let sum =
      financingModules &&
      financingModules?.reduce((sum, loan) => {
        return sum + (loan?.loanAmount || 0);
      }, 0);
    // setCaculationResults((prev) => ({ ...prev, loanAmount: sum }));aa
    let finA = getFianance();

    const fin = parseFloat(finA);
    const total = parseFloat(sum);

    const diff = fin - total;

    setFinAmount(isNaN(diff) ? 0 : diff.toFixed(2));
  }, [calculationResults]);

  const loanTypeHandler = (e) => {
    let val = e;
    setLoanType(val);
    if (val !== FinancePurposeEnum.KAUF && val !== FinancePurposeEnum.KAUF_NEUBAU_VOM_BAUTRAEGER) {
      if (val === FinancePurposeEnum.NEUBAU) {
        formik.setFieldValue('finPurpose', {});
        formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', 6);
        formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'PROZENT');
        formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', 2);
        formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
      } else {
        formik.setFieldValue('finPurpose', {});
        formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.worth', 6);
        formik.setFieldValue('finPurpose.incidentalCosts.realEstateTransferTax.unit', 'PROZENT');
        formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.worth', 2);
        formik.setFieldValue('finPurpose.incidentalCosts.notaryFee.unit', 'PROZENT');
      }
    }
    formik.setFieldValue('finPurpose["@type"]', val);

    financialNeedsCalculation(formik, val);
  };

  const getLoanTypeForm = () => {
    switch (loanType) {
      case 'NEUBAU':
        return <CostsNewBuilding formik={formik} />;
      case 'KAUF':
        return <CostsPurchase formik={formik} />;
      case 'KAUF_NEUBAU_VOM_BAUTRAEGER':
        return <CostsPurchaseDeveloper formik={formik} />;
      case 'MODERNISIERUNG_UMBAU_ANBAU':
        return <CostsModernization formik={formik} />;
      case 'ANSCHLUSSFINANZIERUNG':
        return <BridgeFianacing formik={formik} />;
      case 'KAPITALBESCHAFFUNG':
        return <></>
        // return <BridgeFianacing formik={formik} />;

      default:
        break;
    }
  };
  useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };

  return (
    <>
      <Typography
        onClick={() => {
          setProvisionState((prev) => !prev);
        }}
        as="p"
        sx={{
          fontSize: '13px',
          fontWeight: 400,
          cursor: 'pointer',
          textAlign: 'right',
          '&:hover': { textDecoration: 'underline' }
        }}>
        <Translations
          text={!provisionState ? 'EASYBAUFI.FULL_DISPLAY' : 'EASYBAUFI.CONSULTING_DISPLAY'}
        />
      </Typography>
      <form>
        {/* Accrodian 1 */}
        <Box mt={4}>
          <Stack
            direction="row"
            gap={2}
            mb={4}
            alignItems="center"
            color="#fff"
            p={2}
            borderRadius={0.5}
            sx={{ backgroundColor: 'primary.light', cursor: 'pointer' }}
            onClick={() =>
              setAccordian((prevState) => ({
                ...prevState,
                financialNeed: !prevState.financialNeed
              }))
            }>
            <Box>
              <Icon
                icon="tabler:chevron-down"
                width={22}
                style={!accordian.financialNeed ? { rotate: '360deg' } : { rotate: '180deg' }}
              />
            </Box>
            <Box>
              <Typography as="p" color="#fff">
                <Translations text="PLAN_OBJECT_DATA.FINANCIAL_NEEDS" />
              </Typography>
            </Box>
            <Box marginLeft="auto">
              <Typography as="p" color="#fff">
                <ErrorBoundary>
                  <Translations text="PLAN_OBJECT_DATA.TOTAL_CAPITAL_REQUIREMENT" />:{' '}
                  {calculationResults.total
                    ? FormatNumber(
                        calculationResults.total +
                          calculationResults.immobileCost +
                          calculationResults.liabilityCost
                      )
                    : 0}{' '}
                  €
                </ErrorBoundary>
              </Typography>
            </Box>
          </Stack>
          <Box sx={accordian.financialNeed ? { display: 'block' } : { display: 'none' }}>
            <Box sx={{ background: '#fff', p: 3 }}>
              <ErrorBoundary>
                <FieldWithTooltip
                  maction={() =>
                    loanTypeHandler(importData?.financeRequirement?.finPurpose?.['@type'])
                  }
                  name=""
                  label={<Translations text="PLAN_OBJECT_DATA.WHAT_WILL_BE_LOAN_USED_FOR" />}
                  serverData={formik.values.finPurpose?.['@type']}
                  thirdPartyData={importData?.financeRequirement?.finPurpose?.['@type']}>
                  <FormControl sx={{ minWidth: '300px' }}>
                    <CsSelectSM
                      className="border_0"
                      value={formik.values.finPurpose?.['@type']}
                      onChange={(e) => loanTypeHandler(e.target.value)}>
                      <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
                      </MenuItem>
                      <MenuItem value="KAUF">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
                      </MenuItem>
                      <MenuItem value="NEUBAU">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
                      </MenuItem>
                      <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
                      </MenuItem>
                      <MenuItem value="ANSCHLUSSFINANZIERUNG">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
                      </MenuItem>
                      <MenuItem value="KAPITALBESCHAFFUNG">
                        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
                      </MenuItem>
                    </CsSelectSM>
                  </FormControl>
                </FieldWithTooltip>
              </ErrorBoundary>
            </Box>
            <Box mt={4}>
              <ErrorBoundary>{getLoanTypeForm()}</ErrorBoundary>
              {/* <FollowUpFinance formik={formik}/> */}
            </Box>

            <Box my={4}>
              <ErrorBoundary>
                <ImmobileBlocks
                  ubmitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  formik={formik}
                />
              </ErrorBoundary>
            </Box>
            <Box my={5}>
              <ErrorBoundary>
                <LiabilitiesBlock ubmitForms={submitForms} setSubmitForms={setSubmitForms} />
              </ErrorBoundary>
            </Box>

            {loanType === 'MODERNISIERUNG_UMBAU_ANBAU' ||
              (loanType === 'KAPITALBESCHAFFUNG' && (
                <Box mt={4}>
                  <ErrorBoundary>
                    <Capital formik={formik} />
                  </ErrorBoundary>
                </Box>
              ))}

            <Box mt={4}>{/* <LoanFinanceObject formik={formik} /> */}</Box>
            <Box mt={4}>
              <ErrorBoundary>
                <FinancingCost formik={formik} />
              </ErrorBoundary>
            </Box>
          </Box>
        </Box>
      </form>
      {/* Accrodian 2*/}

      <Box mt={4}>
        <Stack
          direction="row"
          gap={2}
          mb={4}
          alignItems="center"
          color="#fff"
          p={2}
          borderRadius={0.5}
          sx={{ backgroundColor: 'primary.light', cursor: 'pointer' }}
          onClick={() =>
            setAccordian((prevState) => ({ ...prevState, assets: !prevState.assets }))
          }>
          <Box>
            <Icon
              icon="tabler:chevron-down"
              width={22}
              style={!accordian.assets ? { rotate: '360deg' } : { rotate: '180deg' }}
            />
          </Box>
          <Box>
            <Typography as="p" color="#fff">
              <Translations text="PLAN_OBJECT_DATA.EQUITY_USED_THIRD_PATY_LOANS" />
            </Typography>
          </Box>
          <Box marginLeft="auto">
            <ErrorBoundary>
              <Typography as="p" color="#fff">
                <Translations text="PLAN_OBJECT_DATA.CAPITAL_EMPLOYED" />: €
                {FormatNumber(
                  calculationResults.assetUsed +
                    calculationResults.externalLoanTotal +
                    calculationResults.propertySell +
                    calculationResults.additional +
                    calculationResults.personalContribution
                )}
              </Typography>
            </ErrorBoundary>
          </Box>
        </Stack>
        <Box sx={accordian.assets ? { display: 'block' } : { display: 'none' }}>
          {[
            FinancePurposeEnum.KAUF_NEUBAU_VOM_BAUTRAEGER,
            FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU,
            FinancePurposeEnum.NEUBAU
          ].includes(formik.values.finPurpose?.['@type']) && (
            <Box mt={4}>
              <ErrorBoundary>
                <PersonContribution
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  formik={formik}
                  finPurposeType={formik.values.finPurpose?.['@type']}
                />
              </ErrorBoundary>
            </Box>
          )}
          {formik.values.finPurpose?.['@type'] === FinancePurposeEnum.KAUF &&
            formik.values?.finPurpose?.modernizationCostsCapture?.['@type'] ===
              ModernizationCostRecordEnum.VORHANDENE_MODERNISIERUNGSKOSTEN && (
              <Box mt={4}>
                <ErrorBoundary>
                  <PersonContribution
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                    formik={formik}
                    finPurposeType={formik.values.finPurpose?.['@type']}
                  />
                </ErrorBoundary>
              </Box>
            )}
          <Box mt={4}>
            <ErrorBoundary>
              <AssetsUsedHousehold submitForms={submitForms} setSubmitForms={setSubmitForms} />
            </ErrorBoundary>
          </Box>
          <Box mt={4}>
            <ErrorBoundary>
              <PropertyUsedHousehold submitForms={submitForms} setSubmitForms={setSubmitForms} />
            </ErrorBoundary>
          </Box>
          <Box mt={4}>
            <ErrorBoundary>
              <ExternalLoans submitForms={submitForms} setSubmitForms={setSubmitForms} />
            </ErrorBoundary>
          </Box>
        </Box>
      </Box>
      {/* Accrodian 3 */}

      <Box mt={4}>
        <Stack
          direction="row"
          gap={2}
          mb={4}
          alignItems="center"
          color="#fff"
          p={2}
          borderRadius={0.5}
          sx={{ backgroundColor: 'primary.light', cursor: 'pointer' }}
          onClick={() =>
            setAccordian((prevState) => ({ ...prevState, preferences: !prevState.preferences }))
          }>
          <Box>
            <Icon
              icon="tabler:chevron-down"
              width={22}
              style={!accordian.preferences ? { rotate: '360deg' } : { rotate: '180deg' }}
            />
          </Box>

          <Box>
            <Translations text="PREFERENCE.PREFERENCE" />
          </Box>
          <Box marginLeft="auto">0 of 10 </Box>
        </Stack>
        <Box
          marginLeft="auto"
          sx={accordian.preferences ? { display: 'block' } : { display: 'none' }}>
          <Preference submitForms={submitForms} setSubmitForms={setSubmitForms} />
        </Box>
      </Box>

      {/* Accrodian 4 */}

      <Box mt={4}>
        <ErrorBoundary>
          <Stack
            direction="row"
            gap={2}
            mb={4}
            alignItems="center"
            color="#fff"
            p={2}
            borderRadius={0.5}
            sx={{ backgroundColor: 'primary.light', cursor: 'pointer' }}
            onClick={() =>
              setAccordian((prevState) => ({
                ...prevState,
                financingRequest: !prevState.financingRequest
              }))
            }>
            <Box>
              <Icon
                icon="tabler:chevron-down"
                width={22}
                style={!accordian.financingRequest ? { rotate: '360deg' } : { rotate: '180deg' }}
              />
            </Box>
            <Box>
              <Translations text="PLAN_OBJECT_DATA.FINANCING_REQUEST" />
            </Box>
            <Box marginLeft="auto">
              {finAmount > 0 ? (
                <>
                  <Typography color="error.main">
                    <Translations text="PLAN_OBJECT_DATA.LOAN_STILL_NEEDED" />: €
                    {finAmount ? FormatNumber(finAmount) : 0}
                  </Typography>
                </>
              ) : (
                <Typography color="#fff">
                  <Translations text="PLAN_OBJECT_DATA.OVERFINANCING" />: €
                  {FormatNumber(Math.abs(finAmount ? finAmount : 0))}
                </Typography>
              )}
            </Box>
          </Stack>
        </ErrorBoundary>
        <Box sx={accordian.financingRequest ? { display: 'block' } : { display: 'none' }}>
          <ErrorBoundary>
            <FinanceRequest
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
              finAmount={finAmount > 0 ? Math.abs(finAmount ? finAmount : 0) : ''}
            />
          </ErrorBoundary>
        </Box>
      </Box>
    </>
  );
}

export default Vorhaban;
