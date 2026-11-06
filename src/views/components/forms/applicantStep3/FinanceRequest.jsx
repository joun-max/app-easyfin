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
  Grid,
  Tooltip
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import AnnuityLoan from './financing-modules/annuity-loan';
import ForwardLoan from './financing-modules/forward-loan';
import PersonalLoan from './financing-modules/personal-loan';
import VariableLoan from './financing-modules/variable-loan';
import { useAuth } from '@/hooks/useAuth';
// BridgeFinancingIntendedUseName / BuildingSocietyClosingFeeModeEnum /
// BuildingSocietyUseEnum werden nicht mehr gebraucht: diese Werte stehen jetzt
// als Inline-Selects in der Karte (Optionen im bausteinKatalog.js).
import { FinancingModulesEnum, KfwProgramEnum, RepaymentRequestEnum } from '@/utils/LoanAppEnums';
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
import BausteinInlineFelder from './financing-modules/BausteinInlineFelder';
import TilgungswunschPopover from './financing-modules/TilgungswunschPopover';
import {
  BAUSTEIN_KATALOG,
  MAX_BAUSTEINE,
  bausteinFelder
} from './financing-modules/bausteinKatalog';
import { schreibePfad } from '../../../../pro/native/feldWerkzeuge';

function FinanceRequest({ finAmount }) {
  const {
    applicantData,
    setApplicantData,
    calculationResults,
    setCaculationResults,
    importData,
    provisionState,
    setProvisionState,
    setFormDirty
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
    // Das Limit (Schema: maxItems 5, identisch in EP2) gilt nur beim ANLEGEN.
    // Vorher blockierte der Guard auch das Bearbeiten, sobald 5 Bausteine
    // existierten — der Stift war dann tot.
    if (
      mode === 'edit' ||
      !applicantData?.financeRequirement?.financingModules ||
      applicantData.financeRequirement.financingModules.length < MAX_BAUSTEINE
    ) {
      setSideBar(true);
      setActiveComponent(comp);
      setOpen(false);
      setFinance(modul);
    } else {
      toast.info(`Es können maximal ${MAX_BAUSTEINE} Finanzierungsbausteine erfasst werden`);
      setOpen(false);
    }
  };

  /**
   * Inline-Commit eines Baustein-Feldes. Nutzt exakt denselben Speicherweg wie
   * der Stift-Dialog (setApplicantData auf
   * financeRequirement.financingModules[index]), aber immutabel über
   * schreibePfad — die Dialoge mutieren das State-Array in-place, wodurch React
   * keine neue Referenz sieht.
   *
   * setFormDirty(true) ist zwingend: es löst das 1500-ms-Autosave in
   * src/pages/easybaufi/[id]/index.jsx aus. Ohne das gingen Inline-Eingaben
   * beim Tab-Wechsel verloren (die Baustein-Werte laufen nicht durch das
   * formik von Vorhaban.jsx).
   */
  const aendereBaustein = (index, relativerPfad, wert) => {
    setApplicantData((prev) =>
      schreibePfad(prev, `financeRequirement.financingModules.${index}.${relativerPfad}`, wert)
    );
    setFormDirty(true);
  };

  /**
   * Ein Eintrag im „+"-Menü. Backend-offene EP2-Typen (KONSTANTDARLEHEN,
   * REGIONAL_FOERDER_DARLEHEN, 10 der 16 KfW-Programme) werden ausgegraut mit
   * Hinweis angezeigt statt weggelassen — anlegen lassen wir sie NICHT, weil sie
   * beim PATCH /loan-applications/{id}/save still verloren gehen bzw. 400 werfen
   * würden. Freischalten, sobald Shiv die Schemas nachzieht (Liste im Katalog).
   */
  const bausteinMenuEintrag = (eintrag) => {
    const gesperrt = eintrag.backendOffen || !eintrag.editorKey;
    const knopf = (
      <Button
        variant="text"
        fullWidth
        disabled={gesperrt}
        sx={{
          justifyContent: 'start',
          textAlign: 'left',
          color: gesperrt ? '#9e9e9e' : '#222',
          padding: '2px 8px'
        }}
        onClick={gesperrt ? undefined : () => handleSideBar(eintrag.editorKey)}>
        <Icon
          icon={gesperrt ? 'carbon:information' : 'typcn:plus'}
          className="plus_icon"
          width={13}
          height={13}
          color={gesperrt ? '#9e9e9e' : '#222'}
          style={{ marginRight: '8px', flexShrink: 0 }}
        />
        {eintrag.label}
      </Button>
    );

    if (!gesperrt) return knopf;

    return (
      <Tooltip
        placement="right"
        title="backend-offen: In Europace 2 vorhanden, vom easyfin-Backend noch nicht akzeptiert — kann daher nicht gespeichert und nicht exportiert werden.">
        <span style={{ display: 'block' }}>{knopf}</span>
      </Tooltip>
    );
  };

  /** true, wenn der Tilgungswunsch als Prozentsatz erfasst wird (oder leer ist). */
  const istTilgungInProzent = (modul) => {
    const rr = modul?.annuityDetails?.repaymentRequest ?? modul?.repaymentRequest;
    const typ = rr?.['@type'];

    return !typ || typ === RepaymentRequestEnum.TILGUNG_IN_PROZENT;
  };

  /**
   * Inline editierbare Felder eines Bausteins. Der Tilgungssatz wird
   * ausgeblendet, wenn der Tilgungswunsch ein anderer Subtyp ist (Volltilger /
   * Rate / ausgesetzt) — dafür bleibt die Lese-Anzeige stehen und der
   * Stift-Dialog ist der Weg zur Änderung.
   */
  const inlineFelder = (modul) => {
    const felder = bausteinFelder(modul, { provision: !!provisionState });

    // Annuitätendarlehen: Der nackte Tilgungssatz weicht dem vollen
    // „Tilgungswunsch"-Popover (TilgungswunschPopover.jsx, Martin 18.08.) —
    // 1/2/3 %/Andere, Volltilger, Rate, Ausgesetzt ×2 und Tilgungsbeginn
    // direkt an der Zeile, ohne Umweg über den Stift-Dialog.
    if (modul?.['@type'] === FinancingModulesEnum.ANNUITAETENDARLEHEN) {
      return felder.filter((f) => !f.pfad.endsWith('RepaymentRateInPercent'));
    }

    return istTilgungInProzent(modul)
      ? felder
      : felder.filter((f) => !f.pfad.endsWith('RepaymentRateInPercent'));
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
                              gap={3}
                              justifyContent={'flex-start'}
                              flexWrap={'wrap'}
                              className={financingModule?.isNew ? 'diffrence' : ''}>
                              {/* Inline-Eingabe: Darlehensbetrag, Zinsbindung, Tilgungssatz,
                                  Sondertilgung, Auszahlungszeitpunkt, bereitstellungszinsfreie
                                  Zeit, Laufzeit, Provision — je Typ aus bausteinKatalog.js.
                                  Commit beim Verlassen des Feldes. */}
                              <BausteinInlineFelder
                                modul={financingModule}
                                felder={inlineFelder(financingModule)}
                                aendere={(pfad, wert) => aendereBaustein(index, pfad, wert)}
                              />

                              {/* Tilgungswunsch-Popover ersetzt beim Annuitäten-
                                  darlehen Inline-Satz UND Lese-Anzeige. */}
                              {financingModule?.['@type'] ===
                                FinancingModulesEnum.ANNUITAETENDARLEHEN && (
                                <TilgungswunschPopover
                                  modul={financingModule}
                                  aendere={(pfad, wert) => aendereBaustein(index, pfad, wert)}
                                />
                              )}

                              {!istTilgungInProzent(financingModule) &&
                                (financingModule?.['@type'] ===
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
                              {financingModule?.['@type'] === FinancingModulesEnum.KFW_DARLEHEN && (
                                <>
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
                                  {/* Abschlussgebührmodus und Verwendung stehen als
                                      Inline-Selects oben in der Karte (bausteinKatalog.js). */}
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

                              {/* Zwischenfinanzierung: Verwendungszweck, maximale Laufzeit und
                                  Details zur Verwendung stehen als Inline-Felder oben in der
                                  Karte (bausteinKatalog.js). */}

                              {/* Provision steht als Inline-Feld oben in der Karte
                                  (nur bei aktivem Provisions-Schalter, nicht bei KfW/Bauspar
                                  — siehe bausteinFelder() in bausteinKatalog.js). */}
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
                    {BAUSTEIN_KATALOG.filter((eintrag) => eintrag.gruppe !== 'KfW').map(
                      (eintrag) => (
                        <li key={eintrag.id} style={{ marginBottom: '8px' }}>
                          {bausteinMenuEintrag(eintrag)}
                        </li>
                      )
                    )}
                    <li style={{ marginBottom: '8px' }}>
                      <Typography as="p" variant="subtitle2">
                        KfW
                      </Typography>
                      <ul
                        className="no_styles"
                        style={{ listStyle: 'none', margin: '4px', padding: 0 }}>
                        {BAUSTEIN_KATALOG.filter((eintrag) => eintrag.gruppe === 'KfW').map(
                          (eintrag) => (
                            <li key={eintrag.id}>{bausteinMenuEintrag(eintrag)}</li>
                          )
                        )}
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
