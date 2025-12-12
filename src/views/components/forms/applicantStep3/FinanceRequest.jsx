import React, { useEffect, useState } from 'react';

import { Icon } from '@iconify/react';
import {
  Box,
  Popper,
  Typography,
  Button,
  Fade,
  Drawer,
  Stack,
  IconButton,
  Divider,
  Grid
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import AnnuityLoan from './financing-modules/annuity-loan';
import ForwardLoan from './financing-modules/forward-loan';
import PersonalLoan from './financing-modules/personal-loan';
import VariableLoan from './financing-modules/variable-loan';
import { useAuth } from '@/hooks/useAuth';
import {
  BridgeFinancingIntendedUseName,
  BuildingSocietyClosingFeeModeEnum,
  BuildingSocietyUseEnum,
  FinancingModulesEnum,
  KfwProgramEnum,
  RepaymentRequestEnum
} from '@/utils/LoanAppEnums';
import KfwHomeOwnership from './financing-modules/kfw-home-ownership';
import KfwEnergy from './financing-modules/kfw-energy';
import Kfw297 from './financing-modules/kfw-297';
import Kfw298 from './financing-modules/kfw-298';
import Kfw300 from './financing-modules/kfw-300';
import Kfw159 from './financing-modules/kfw159';
import { toast } from 'react-toastify';
import { mergeArraysWithDiffrences, mergeImmobileWithDifferences } from '@/utils/hepler';
import WithoutToolTip from '../../WithoutToolTip';
import { useRouter } from 'next/router';
import BuildingSocityLoan from './financing-modules/building-socity-loan';
import ErrorBoundary from '@/services/ErrorBoundary';
import BridgeFinancing from './financing-modules/bridgeFinancing';
import { FormatNumber } from '@/utils/Formator';

function FinanceRequest({ finAmount }) {
  const {
    applicantData,
    setApplicantData,
    calculationResults,
    setCaculationResults,
    importData,
    provisionState,
    setProvisionState
  } = useAuth();
  const route = useRouter();
  let { caseid } = route.query;
  const [editKey, setEditKey] = useState(undefined);
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [sideBar, setSideBar] = React.useState(false);
  const [activeComponent, setActiveComponent] = React.useState(undefined);
  const [finance, setFinance] = useState();
  const components = [
    'AnnuityLoan',
    'ForwardLoan',
    'PersonalLoan',
    'VariableLoan',
    'Creating home ownership',
    'Energy-efficient construction and renovation',
    'Kfw-297',
    'Kfw-298',
    'Kfw-300',
    'Kfw-159',
    'BuildingSocityLoan',
    'BridgeFinancing'
  ];

  useEffect(() => {
    if (importData?.financeRequirement?.financingModules?.length > 0 && caseid) {
      let mergeData = mergeImmobileWithDifferences(
        applicantData?.financeRequirement?.financingModules,
        importData?.financeRequirement?.financingModules
      );

      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev.financeRequirement,
          financingModules: mergeData
        }
      }));
    }
  }, []);

  const handlePoper = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen((previousOpen) => !previousOpen);
  };

  // useEffect(() => {
  //   let fins =
  //     calculationResults.total -
  //     calculationResults.assetUsed -
  //     calculationResults.externalLoanTotal -
  //     calculationResults.propertySell -
  //     calculationResults.additional -
  //     calculationResults.loanAmount;

  //   setCaculationResults((prev) => ({ ...prev, financeAmount: fins }));
  // }, []);

  const canBeOpen = open && Boolean(anchorEl);
  const id = canBeOpen ? 'transition-popper' : undefined;

  const handleSideBar = (comp, mode = undefined, modul = undefined) => {
    if (
      !applicantData?.financeRequirement?.financingModules ||
      applicantData.financeRequirement.financingModules.length < 5
    ) {
      setSideBar(true);
      setActiveComponent(comp);
      setOpen(false);
      setFinance(modul);
    } else {
      toast.info('Only five item can be added');
      setOpen(false);
    }
  };

  const closeSideBar = () => {
    setActiveComponent(undefined);
    setSideBar(false);
    setEditKey(undefined);
  };

  const getComponent = () => {
    if (activeComponent === components[0]) {
      return (
        <AnnuityLoan
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
          provision={provisionState}
        />
      );
    } else if (activeComponent === components[1]) {
      return (
        <ForwardLoan
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
          provision={provisionState}
        />
      );
    } else if (activeComponent === components[2]) {
      return (
        <PersonalLoan
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
          provision={provisionState}
        />
      );
    } else if (activeComponent === components[3]) {
      return (
        <VariableLoan
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
          provision={provisionState}
        />
      );
    } else if (activeComponent === components[4]) {
      return (
        <KfwHomeOwnership
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
        />
      );
    } else if (activeComponent === components[5]) {
      return (
        <KfwEnergy close={closeSideBar} editKey={editKey} amount={finAmount} fmodule={finance} />
      );
    } else if (activeComponent === components[6]) {
      return <Kfw297 close={closeSideBar} editKey={editKey} amount={finAmount} fmodule={finance} />;
    } else if (activeComponent === components[7]) {
      return <Kfw298 close={closeSideBar} editKey={editKey} amount={finAmount} fmodule={finance} />;
    } else if (activeComponent === components[8]) {
      return <Kfw300 close={closeSideBar} editKey={editKey} amount={finAmount} fmodule={finance} />;
    } else if (activeComponent === components[9]) {
      return <Kfw159 close={closeSideBar} editKey={editKey} amount={finAmount} fmodule={finance} />;
    } else if (activeComponent === components[10]) {
      return (
        <BuildingSocityLoan
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
        />
      );
    } else if (activeComponent === components[11]) {
      return (
        <BridgeFinancing
          close={closeSideBar}
          editKey={editKey}
          amount={finAmount}
          fmodule={finance}
          provision={provisionState}
        />
      );
    }
  };

  const handleModulesEdit = (modul, i) => {
    setEditKey(i);
    if (modul?.['@type'] === FinancingModulesEnum.ANNUITAETENDARLEHEN) {
      handleSideBar(components[0], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.FORWARDDARLEHEN) {
      handleSideBar(components[1], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.PRIVATDARLEHEN) {
      handleSideBar(components[2], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.VARIABLES_DARLEHEN) {
      handleSideBar(components[3], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.BAUSPARDARLEHEN) {
      handleSideBar(components[10], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.ZWISCHENFINANZIERUNG) {
      handleSideBar(components[11], 'edit', modul);
    } else if (modul?.['@type'] === FinancingModulesEnum.KFW_DARLEHEN) {
      if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_124) {
        handleSideBar(components[4], 'edit', modul);
      } else if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_261_SANIERUNG) {
        handleSideBar(components[5], 'edit', modul);
      } else if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_297) {
        handleSideBar(components[6], 'edit', modul);
      } else if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_298) {
        handleSideBar(components[7], 'edit', modul);
      } else if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_300) {
        handleSideBar(components[8], 'edit', modul);
      } else if (modul?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_159) {
        handleSideBar(components[9], 'edit', modul);
      }
    }
  };

  const removeModules = (i) => {
    let rmv = applicantData?.financeRequirement.financingModules.filter(
      (item, index) => i !== index
    );
    let sel = applicantData?.financeRequirement.financingModules.find((item, index) => i === index);
    // console.log(sel);
    // setCaculationResults((prev) => ({
    //   ...prev,
    //   financeAmount: Number(prev.financeAmount) - Number(sel.loanAmount)
    // }));

    setApplicantData((prevState) => ({
      ...prevState,
      financeRequirement: {
        ...prevState.financeRequirement,
        financingModules: rmv
      }
    }));
  };

  const getTitle = (finModule) => {
    if (finModule?.['@type'] === FinancingModulesEnum.ANNUITAETENDARLEHEN) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.FORWARDDARLEHEN) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.FORWARD_LOAN" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.PRIVATDARLEHEN) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.PERSONAL_LOAN" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.VARIABLES_DARLEHEN) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.VARIABLE_LOAN" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.BAUSPARDARLEHEN) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BUILDING_SOCITY_LOAN" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.ZWISCHENFINANZIERUNG) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BRIDGE_FINANCE" />;
    } else if (finModule?.['@type'] === FinancingModulesEnum.KFW_DARLEHEN) {
      if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_124) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.CREATE_HOME_OWNERSHIP" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.CREATE_HOME_PROGRAM" />
            </Typography>
          </>
        );
      } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_261_SANIERUNG) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_PROGRAM" />
            </Typography>
          </>
        );
      } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_297) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_297" />
            </Typography>
          </>
        );
      } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_298) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_298" />
            </Typography>
          </>
        );
      } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_300) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_300" />
            </Typography>
          </>
        );
      } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_159) {
        return (
          <>
            <Translations text="PLAN_OBJECT_DATA.KFW.MODERNIZE_YOUR_LIVING" />
            <br />
            <Typography as="p" variant="subtitle2">
              <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_159" />
            </Typography>
          </>
        );
      }
    } else {
      return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />;
    }
  };

  const showRepaymentRequestValue = (finModule) => {
    if (
      finModule?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FULL_PAYMENT" />;
    } else if (
      finModule?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      return finModule?.annuityDetails?.repaymentRequest?.rate + ' Rate';
    } else if (
      finModule?.annuityDetails?.repaymentRequest?.['@type'] ===
        RepaymentRequestEnum.TILGUNG_AUSGESETZT &&
      finModule?.annuityDetails?.repaymentRequest?.homeSavingsWish
    ) {
      return 'Ausgesetzt (berechnet)';
    } else if (
      finModule?.annuityDetails?.repaymentRequest?.['@type'] ===
      RepaymentRequestEnum.TILGUNG_AUSGESETZT
    ) {
      return 'Ausgesetzt (eigenes Angebot)';
    }
    if (finModule?.['@type'] === 'VARIABLES_DARLEHEN') {
      if (
        finModule?.repaymentRequest?.['@type'] === RepaymentRequestEnum.TILGUNG_AUSGESETZT &&
        finModule?.repaymentRequest?.homeSavingsWish
      ) {
        return 'Ausgesetzt (berechnet)';
      }
      if (finModule?.repaymentRequest?.['@type'] === RepaymentRequestEnum.TILGUNG_AUSGESETZT) {
        return 'Ausgesetzt (eigenes Angebot)';
      }
      return finModule?.repaymentRequest?.RepaymentRateInPercent
        ? finModule?.repaymentRequest?.RepaymentRateInPercent + ' %'
        : '';
    } else {
      return finModule?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent
        ? finModule?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent + ' %'
        : '';
    }
  };

  return (
    <>
      <Box>
        <Box mb={5}>
          {applicantData?.financeRequirement?.financingModules.length > 0 && (
            <>
              {applicantData?.financeRequirement?.financingModules.map((financingModule, index) => {
                return (
                  <>
                    <Box key={index} className="bg_main">
                      <Typography as="h6" variant="h6" mb={3}>
                        {getTitle(financingModule)}
                      </Typography>

                      <ErrorBoundary>
                        <Grid container columnSpacing={2}>
                          <Grid item xs={11}>
                            <Stack
                              direction="row"
                              gap={8}
                              justifyContent={'space-between'}
                              flexWrap={'wrap'}
                              className={financingModule?.isNew ? 'diffrence' : ''}>
                              {financingModule?.['@type'] !==
                                FinancingModulesEnum.BAUSPARDARLEHEN && (
                                <Box>
                                  <WithoutToolTip
                                    isDiffrence={financingModule?.isDifferent}
                                    label={
                                      <Typography as="label" variant="label4" mb={1}>
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.LOAN_AMOUNT" />
                                      </Typography>
                                    }
                                    serverData={financingModule?.loanAmount}
                                    thirdPartyData={financingModule?.thirdPartyData?.loanAmount}>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {FormatNumber(financingModule?.loanAmount)}
                                    </Typography>
                                  </WithoutToolTip>
                                </Box>
                              )}

                              {financingModule?.['@type'] ===
                                FinancingModulesEnum.PRIVATDARLEHEN && (
                                <Box>
                                  <WithoutToolTip
                                    isDiffrence={financingModule?.isDifferent}
                                    label={
                                      <Typography as="label" variant="label4" mb={1}>
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.DURATION" />
                                      </Typography>
                                    }
                                    serverData={financingModule?.termInMonths}
                                    thirdPartyData={financingModule?.thirdPartyData?.termInMonths}>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.termInMonths}
                                    </Typography>
                                  </WithoutToolTip>
                                </Box>
                              )}
                              {(financingModule?.['@type'] ===
                                FinancingModulesEnum.ANNUITAETENDARLEHEN ||
                                financingModule?.['@type'] ===
                                  FinancingModulesEnum.FORWARDDARLEHEN) && (
                                <Box>
                                  <WithoutToolTip
                                    isDiffrence={financingModule?.isDifferent}
                                    label={
                                      <Typography as="label" variant="label4" mb={1}>
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FIXED_INTEREST_RATE" />
                                      </Typography>
                                    }
                                    serverData={
                                      financingModule?.annuityDetails?.fixedInterestInyears
                                    }
                                    thirdPartyData={
                                      financingModule?.thirdPartyData?.annuityDetails
                                        ?.fixedInterestInyears
                                    }>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.annuityDetails?.fixedInterestInyears}
                                      <Translations text="COMMON.YEARS" />
                                    </Typography>
                                  </WithoutToolTip>
                                </Box>
                              )}
                              {(financingModule?.['@type'] ===
                                FinancingModulesEnum.ANNUITAETENDARLEHEN ||
                                financingModule?.['@type'] ===
                                  FinancingModulesEnum.FORWARDDARLEHEN ||
                                financingModule?.['@type'] ===
                                  FinancingModulesEnum.VARIABLES_DARLEHEN) && (
                                <Box>
                                  <WithoutToolTip
                                    isDiffrence={financingModule?.isDifferent}
                                    label={
                                      <Typography as="label" variant="label4" mb={1}>
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.REPAYMENT_REQUEST" />
                                      </Typography>
                                    }
                                    serverData={
                                      financingModule?.annuityDetails?.fixedInterestInyears
                                    }
                                    thirdPartyData={
                                      financingModule?.thirdPartyData?.annuityDetails
                                        ?.fixedInterestInyears
                                    }>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {showRepaymentRequestValue(financingModule)}
                                    </Typography>
                                  </WithoutToolTip>
                                </Box>
                              )}
                              {(financingModule?.['@type'] ===
                                FinancingModulesEnum.ANNUITAETENDARLEHEN ||
                                financingModule?.['@type'] ===
                                  FinancingModulesEnum.FORWARDDARLEHEN) && (
                                <Box>
                                  <WithoutToolTip
                                    isDiffrence={financingModule?.isDifferent}
                                    label={
                                      <Typography as="label" variant="label4" mb={1}>
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.SPECIAL_REPAYMENT" />
                                      </Typography>
                                    }
                                    serverData={
                                      financingModule?.annuityDetails?.specialRepaymentAnnual
                                    }
                                    thirdPartyData={
                                      financingModule?.thirdPartyData?.annuityDetails
                                        ?.specialRepaymentAnnual
                                    }>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.annuityDetails?.specialRepaymentAnnual} %
                                    </Typography>
                                  </WithoutToolTip>
                                </Box>
                              )}
                              {(financingModule?.['@type'] ===
                                FinancingModulesEnum.ANNUITAETENDARLEHEN ||
                                financingModule?.['@type'] ===
                                  FinancingModulesEnum.FORWARDDARLEHEN) && (
                                <>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.PAYOUT_TIME" />
                                        </Typography>
                                      }
                                      serverData={financingModule?.annuityDetails?.payoutDate}
                                      thirdPartyData={
                                        financingModule?.thirdPartyData?.annuityDetails?.payoutDate
                                      }>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.annuityDetails?.payoutDate}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.COMMITMENT_INTEREST_FREE_PERIOD" />
                                        </Typography>
                                      }
                                      serverData={financingModule?.interestFreePeriodInmonths}
                                      thirdPartyData={
                                        financingModule?.thirdPartyData?.interestFreePeriodInmonths
                                      }>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.interestFreePeriodInmonths}{' '}
                                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.MONTHS" />
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                </>
                              )}

                              {financingModule?.['@type'] === FinancingModulesEnum.KFW_DARLEHEN && (
                                <>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.KFW.TERM_RATE_FIXATION" />
                                        </Typography>
                                      }
                                      serverData={financingModule?.provision}
                                      thirdPartyData={financingModule?.thirdPartyData?.provision}>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.program?.termInyears
                                          ? financingModule?.program?.termInyears + 'LZ /'
                                          : ''}
                                        {financingModule?.program?.fixedInterestInyears
                                          ? financingModule?.program?.fixedInterestInyears + 'ZB /'
                                          : ''}
                                        {financingModule?.program?.repaymentFreeStartupYears
                                          ? financingModule?.program?.repaymentFreeStartupYears +
                                            'TA'
                                          : ''}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                  {financingModule?.program?.['@type'] ===
                                    KfwProgramEnum.KFW_PROGRAMM_261_SANIERUNG && (
                                    <>
                                      <Box>
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENCY_HOUSE" />
                                        </Typography>
                                        <Typography as="p" variant="label2" mb={1}>
                                          {financingModule?.program?.kfwEnergyEfficiencyStandard}
                                        </Typography>
                                      </Box>
                                      <Box>
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.KFW.SERIAL_RENOVATION" />
                                        </Typography>
                                        <Typography as="p" variant="label2" mb={1}>
                                          {financingModule?.program?.kfwRenovationRoadmapAhead
                                            ? 'true'
                                            : 'false'}
                                        </Typography>
                                      </Box>
                                    </>
                                  )}

                                  {financingModule?.program?.['@type'] ===
                                    KfwProgramEnum.KFW_PROGRAMM_297 ||
                                    financingModule?.program?.['@type'] ===
                                      KfwProgramEnum.KFW_PROGRAMM_298 ||
                                    (financingModule?.program?.['@type'] ===
                                      KfwProgramEnum.KFW_PROGRAMM_300 && (
                                      <Box>
                                        <Typography as="label" variant="label4" mb={1}>
                                          <Translations text="PLAN_OBJECT_DATA.KFW.QNG_AVAILABLE" />
                                        </Typography>
                                        <Typography as="p" variant="label2" mb={1}>
                                          {financingModule?.program?.kfwEnergieEffizienzStandard
                                            ? 'KLIMAFREUNDLICH_QNG'
                                            : 'KLIMAFREUNDLICH_STANDARD'}
                                        </Typography>
                                      </Box>
                                    ))}
                                </>
                              )}

                              {financingModule?.['@type'] ===
                                FinancingModulesEnum.BAUSPARDARLEHEN && (
                                <>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          Tarif
                                        </Typography>
                                      }
                                      serverData={financingModule?.rateList}
                                      thirdPartyData={financingModule?.thirdPartyData?.rateList}>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {Array.isArray(financingModule?.rateList) &&
                                        financingModule?.rateList?.length > 0
                                          ? financingModule?.rateList?.length > 1
                                            ? 'mehrere'
                                            : financingModule?.rateList[0]
                                          : 'Automatisch'}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          Abschlussgebühr
                                        </Typography>
                                      }
                                      serverData={financingModule?.closingFeeMode}
                                      thirdPartyData={
                                        financingModule?.thirdPartyData?.closingFeeMode
                                      }>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.closingFeeMode
                                          ? BuildingSocietyClosingFeeModeEnum[
                                              financingModule?.closingFeeMode
                                            ]
                                          : ''}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          Abschlussgebühr
                                        </Typography>
                                      }
                                      serverData={financingModule?.use}
                                      thirdPartyData={financingModule?.thirdPartyData?.use}>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.use
                                          ? BuildingSocietyUseEnum[financingModule?.use]
                                          : ''}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          Vertragspartner (Antragsteller)
                                        </Typography>
                                      }
                                      serverData={
                                        financingModule?.customerreferenceIdsTheContractualPartner
                                      }
                                      thirdPartyData={
                                        financingModule?.thirdPartyData
                                          ?.customerreferenceIdsTheContractualPartner
                                      }>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {Array.isArray(
                                          financingModule?.customerreferenceIdsTheContractualPartner
                                        ) &&
                                        financingModule?.customerreferenceIdsTheContractualPartner
                                          .length === 1
                                          ? financingModule?.customerreferenceIdsTheContractualPartner.find(
                                              (item) =>
                                                item ===
                                                applicantData?.households?.['0']?.applicants
                                                  ?.firstApplicant?.referenceId
                                            )
                                            ? applicantData?.households?.['0']?.applicants
                                                ?.firstApplicant?.personData?.person?.firstName
                                            : applicantData?.households?.['0']?.applicants
                                                ?.secondApplicant?.personData?.person?.firstName
                                          : Array.isArray(
                                                financingModule?.customerreferenceIdsTheContractualPartner
                                              ) &&
                                              financingModule
                                                ?.customerreferenceIdsTheContractualPartner
                                                .length === 2
                                            ? `${
                                                applicantData?.households?.['0']?.applicants
                                                  ?.firstApplicant?.personData?.person?.firstName
                                              }, ${
                                                applicantData?.households?.['0']?.applicants
                                                  ?.secondApplicant?.personData?.person?.firstName
                                              }`
                                            : ''}
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                </>
                              )}

                              {financingModule?.['@type'] ===
                                FinancingModulesEnum.ZWISCHENFINANZIERUNG && (
                                <>
                                  <Box>
                                    <Typography as="label" variant="label4" mb={1}>
                                      Verwendungszweck
                                    </Typography>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.IntendedUse
                                        ? BridgeFinancingIntendedUseName[
                                            financingModule?.IntendedUse
                                          ]
                                        : ''}
                                    </Typography>
                                  </Box>
                                  <Box>
                                    <Typography as="label" variant="label4" mb={1}>
                                      Maximale Laufzeit
                                    </Typography>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.maximumRunningTimeinMonths
                                        ? financingModule?.maximumRunningTimeinMonths
                                        : ''}
                                    </Typography>
                                  </Box>
                                  <Box>
                                    <Typography as="label" variant="label4" mb={1}>
                                      Details zur Verwendung
                                    </Typography>
                                    <Typography as="p" variant="label2" mb={1}>
                                      {financingModule?.detailsUse
                                        ? financingModule?.detailsUse
                                        : ''}
                                    </Typography>
                                  </Box>
                                </>
                              )}

                              {financingModule?.['@type'] !== FinancingModulesEnum.KFW_DARLEHEN &&
                                financingModule?.['@type'] !==
                                  FinancingModulesEnum.BAUSPARDARLEHEN &&
                                provisionState && (
                                  <Box>
                                    <WithoutToolTip
                                      isDiffrence={financingModule?.isDifferent}
                                      label={
                                        <Typography as="label" variant="label4" mb={1}>
                                          Provision
                                        </Typography>
                                      }
                                      serverData={financingModule?.provision}
                                      thirdPartyData={financingModule?.thirdPartyData?.provision}>
                                      <Typography as="p" variant="label2" mb={1}>
                                        {financingModule?.provision} %
                                      </Typography>
                                    </WithoutToolTip>
                                  </Box>
                                )}
                            </Stack>
                          </Grid>
                          <Grid item xs={1}>
                            <Stack direction="row" alignItems="center" gap={1}>
                              <IconButton onClick={() => handleModulesEdit(financingModule, index)}>
                                <Icon icon="carbon:edit" />
                              </IconButton>
                              <IconButton onClick={() => removeModules(index)}>
                                <Icon icon="carbon:trash-can" />
                              </IconButton>
                            </Stack>
                          </Grid>
                        </Grid>
                      </ErrorBoundary>
                    </Box>
                    <Divider sx={{ borderColor: '#000' }} />
                  </>
                );
              })}
            </>
          )}
        </Box>
        <Box>
          <Button aria-describedby={id} variant="outlined" size="small" onClick={handlePoper}>
            <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE" />
            <Icon icon="uil:angle-down" width={25} />
          </Button>
          <Popper
            id={id}
            open={open}
            anchorEl={anchorEl}
            transition
            sx={{ zIndex: 999 }}
            placement="bottom-start">
            {({ TransitionProps }) => (
              <Fade {...TransitionProps} timeout={350}>
                <Box
                  sx={{
                    border: '1px solid #cbcbcb',
                    borderRadius: 1,
                    boxShadow: 8,
                    minWidth: '300px',
                    p: 1,
                    bgcolor: 'background.paper'
                  }}>
                  <ul
                    className="no_styles"
                    style={{ listStyle: 'none', margin: '4px', padding: 0 }}>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[0])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[1])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.FORWARD_LOAN" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[2])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.PERSONAL_LOAN" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[3])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.VARIABLE_LOAN" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[10])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BUILDING_SOCITY_LOAN" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Button
                        variant="text"
                        fullWidth
                        sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                        onClick={() => handleSideBar(components[11])}>
                        <Icon
                          icon="typcn:plus"
                          className="plus_icon"
                          width={13}
                          height={13}
                          color="#222"
                          style={{ marginRight: '8px' }}
                        />
                        <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BRIDGE_FINANCE" />
                      </Button>
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <Typography as="p" variant="subtitle2">
                        KWF
                      </Typography>
                      <ul
                        className="no_styles"
                        style={{ listStyle: 'none', margin: '4px', padding: 0 }}>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[4])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.CREATE_HOME_PROGRAM" />
                          </Button>
                        </li>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[5])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_PROGRAM" />
                          </Button>
                        </li>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[6])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_297" />
                          </Button>
                        </li>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[7])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_298" />
                          </Button>
                        </li>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[8])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_300" />
                          </Button>
                        </li>
                        <li>
                          <Button
                            variant="text"
                            fullWidth
                            sx={{ justifyContent: 'start', color: '#222', padding: '2px 8px' }}
                            onClick={() => handleSideBar(components[9])}>
                            <Icon
                              icon="typcn:plus"
                              className="plus_icon"
                              width={13}
                              height={13}
                              color="#222"
                              style={{ marginRight: '8px' }}
                            />

                            <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_159" />
                          </Button>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </Box>
              </Fade>
            )}
          </Popper>
        </Box>
      </Box>
      <Drawer
        open={sideBar}
        onClose={closeSideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 550 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        {activeComponent && getComponent()}
      </Drawer>
    </>
  );
}

export default FinanceRequest;
