import Translations from '@/layouts/components/Translations';
import {
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  FormControl,
  Grid,
  Popper,
  Button,
  Box,
  Select,
  RadioGroup,
  Radio,
  FormControlLabel,
  Tooltip,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  ClickAwayListener,
  Divider
} from '@mui/material';
import { ObjectId } from 'bson';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { CsTextField, SmCheckbox } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import {
  BuildingSocietyClosingFeeModeEnum,
  BuildingSocietyLoanDesiredParametersEnum,
  ExtraBuildingSavingsBank,
  FinancingModulesEnum,
  RepaymentRequestEnum,
  SpecialPaymentsEnum
} from '@/utils/LoanAppEnums';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';
import * as yup from 'yup';

import { BuildingSavingOption, serverDateFormat } from '@/utils/hepler';
import TraficList from '../TraficList';

function AnnuityLoan({ close, editKey = undefined, amount, fmodule, provision }) {
  const [extraBuildingSaving, setExtraBuildingSaving] = useState(null);
  const [expanded, setExpanded] = React.useState('panel1');
  const [terifPoper, setTerifPoper] = useState(null);
  const poperRef = useRef(null);
  const {
    applicantData,
    setApplicantData,
    calculationResults,
    setCaculationResults,
    getFianance,
    importData
  } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [annutyOption, setAnnutyOption] = useState(null);
  const handlePoper = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen((previousOpen) => !previousOpen);
  };
  let finId = editKey ? applicantData?.financeRequirement?.financingModules?.[editKey]._id : null;
  const importDetails = finId
    ? importData?.financeRequirement?.financingModules.find((item) => item._id === finId)
    : null;
  const canBeOpen = open && Boolean(anchorEl);
  const id = canBeOpen ? 'transition-popper' : undefined;

  const terifhandleClick = (event) => {
    if (poperRef.current && poperRef.current.contains(event.target)) {
      return; // Ignore clicks inside Popper
    }
    setTerifPoper(terifPoper ? null : event.currentTarget);
  };
  const terifClickAway = (event) => {
    if (poperRef.current && poperRef.current.contains(event.target)) {
      return; // Ignore clicks inside Popper
    }
    setTerifPoper(null);
  };

  const terifopen = Boolean(terifPoper);
  const terifid = terifopen ? 'transition-popper' : undefined;

  const initialState = {
    referenceId: '',
    loanAmount: '',
    annuityDetails: {
      fixedInterestInyears: '',
      repaymentRequest: '',
      specialRepaymentAnnual: '',
      payoutDate: ''
    },
    interestFreePeriodInmonths: '',
    customerReferenceIdOfTheRiesterFundedPerson: '',
    provision: ''
  };
  useEffect(() => {
    if (editKey === undefined) formik.setFieldValue('loanAmount', Math.abs(amount));
  }, [amount]);

  useEffect(() => {
    if (editKey !== undefined) {
      let finModule = applicantData?.financeRequirement?.financingModules?.[editKey];
      let id = finModule?.annuityDetails?.repaymentRequest?.replacementProductId;

      if (id) {
        let extraSaving =
          applicantData?.financeRequirement?.externalBuildingSavingsOffers &&
          applicantData?.financeRequirement?.externalBuildingSavingsOffers.find(
            (item) => item?.id === id
          );

        setExtraBuildingSaving(extraSaving);
      }
    }
  }, []);

  const formik = useFormik({
    initialValues:
      editKey !== undefined
        ? applicantData?.financeRequirement?.financingModules?.[editKey]
        : initialState,
    validationSchema: yup.object().shape({
      annuityDetails: yup.object().shape({
        fixedInterestInyears: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      })
    }),
    onSubmit: (values) => {
      if (editKey !== undefined) {
        setApplicantData((prevState) => {
          const { financeRequirement } = prevState;

          // Create new copies for immutability
          const updatedModules = [...financeRequirement.financingModules];
          updatedModules[editKey] = { ...updatedModules[editKey], ...values };

          const updatedExtraSavings = [...(financeRequirement.externalBuildingSavingsOffers ?? [])];
          updatedExtraSavings[editKey] = {
            ...updatedExtraSavings[editKey],
            ...extraBuildingSaving
          };

          return {
            ...prevState,
            financeRequirement: {
              ...financeRequirement,
              financingModules: updatedModules,
              externalBuildingSavingsOffers: updatedExtraSavings
            }
          };
        });
      } else {
        setApplicantData((prevState) => {
          const { financeRequirement } = prevState;
          let objId = new ObjectId();
          if (
            values?.annuityDetails?.repaymentRequest?.['@type'] ===
              RepaymentRequestEnum.TILGUNG_AUSGESETZT &&
            !values?.annuityDetails?.repaymentRequest?.replacementProductId
          ) {
            values.annuityDetails.repaymentRequest.replacementProductId = objId;
          }
          return {
            ...prevState,
            financeRequirement: {
              ...financeRequirement,
              financingModules: [
                ...financeRequirement.financingModules,
                {
                  '@type': FinancingModulesEnum.ANNUITAETENDARLEHEN,
                  ...values
                }
              ],
              externalBuildingSavingsOffers: [
                ...(financeRequirement.externalBuildingSavingsOffers ?? []),
                { ...extraBuildingSaving, id: extraBuildingSaving?.id ?? objId }
              ]
            }
          };
        });
      }

      // Close the modal after updating state
      close();
    }
  });

  const paperValueShow = (value) => {
    if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FULL_PAYMENT" />;
    } else if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      return formik.values?.annuityDetails?.repaymentRequest?.rate;
    } else {
      return formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent;
    }
  };

  const poperUnitShow = () => {
    if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.VOLLTILGER
    ) {
      return '';
    } else if (
      formik.values?.annuityDetails?.repaymentRequest?.['@type'] === RepaymentRequestEnum.RATE
    ) {
      return 'Rate';
    } else {
      return '%';
    }
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  const selectedValues =
    (formik.values.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter &&
      formik.values.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.map(
        (item) => item['@type']
      )) ||
    [];

  // Filter available options
  const availableOptions = BuildingSavingOption.filter(
    (option) => !selectedValues.includes(option.value)
  );

  const handleBuildingSavingChange = (event) => {
    const value = event.target.value;

    // Ensure desiredParameter is always an array
    const existingParameters =
      formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter || [];

    formik.setFieldValue('annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter', [
      ...existingParameters,
      { '@type': value }
    ]);
  };

  const homeSavingsWishForm = (obj, index) => {
    switch (obj['@type']) {
      case BuildingSocietyLoanDesiredParametersEnum.BAUSPARSUMME:
        return (
          <>
            <Grid item xs={7}>
              <Typography as="p" variant="label4">
                Bausparwunsch anpassen (optional)
              </Typography>
              <DesiredParameterSelect
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.['@type']
                }
                onChange={formik.handleChange}
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}].amount`}
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.amount
                }
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter`,
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.filter(
                      (item, i) => i !== index
                    )
                  )
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  ></path>
                </svg>
              </IconButton>
            </Grid>
          </>
        );
      case BuildingSocietyLoanDesiredParametersEnum.MONATLICHER_SPARBEITRAG:
        return (
          <>
            <Grid item xs={7}>
              <Typography as="p" variant="label4">
                Weiterer Wunschparameter
              </Typography>
              <DesiredParameterSelect
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.['@type']
                }
                onChange={formik.handleChange}
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}].amount`}
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.amount
                }
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter`,
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.filter(
                      (item, i) => i !== index
                    )
                  )
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  ></path>
                </svg>
              </IconButton>
            </Grid>
          </>
        );
      case BuildingSocietyLoanDesiredParametersEnum.SPARBEGINN:
        return (
          <>
            <Grid item xs={7}>
              <Typography as="p" variant="label4">
                Weiterer Wunschparameter
              </Typography>
              <DesiredParameterSelect
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.['@type']
                }
                onChange={formik.handleChange}
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                type="date"
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}].startDate`}
                value={
                  serverDateFormat(
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                      ?.desiredParameter?.[index]?.startDate
                  ) || ''
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter`,
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.filter(
                      (item, i) => i !== index
                    )
                  )
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  ></path>
                </svg>
              </IconButton>
            </Grid>
          </>
        );
      case BuildingSocietyLoanDesiredParametersEnum.ZUTEILUNGSZEITPUNKT:
        return (
          <>
            <Grid item xs={7}>
              <Typography as="p" variant="label4">
                Bausparwunsch anpassen (optional)
              </Typography>
              <DesiredParameterSelect
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.['@type']
                }
                onChange={formik.handleChange}
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                type="date"
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}].allocationDate`}
                value={
                  serverDateFormat(
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                      ?.desiredParameter?.[index]?.allocationDate
                  ) || ''
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter`,
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.filter(
                      (item, i) => i !== index
                    )
                  )
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  ></path>
                </svg>
              </IconButton>
            </Grid>
          </>
        );
      case BuildingSocietyLoanDesiredParametersEnum.TILGUNGSRATE:
        return (
          <>
            <Grid item xs={7}>
              <Typography as="p" variant="label4">
                Weiterer Wunschparameter
              </Typography>
              <DesiredParameterSelect
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.['@type']
                }
                onChange={formik.handleChange}
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter[${index}].amount`}
                value={
                  formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                    ?.desiredParameter?.[index]?.amount
                }
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `annuityDetails.repaymentRequest.homeSavingsWish.desiredParameter`,
                    formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.filter(
                      (item, i) => i !== index
                    )
                  )
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  ></path>
                </svg>
              </IconButton>
            </Grid>
          </>
        );

      default:
        break;
    }
  };

  const DesiredParameterSelect = (props) => {
    return (
      <FormControl sx={{ minWidth: '300px' }}>
        <Select
          native
          size="small"
          value={props.value ?? ''}
          onChange={props.onChange}
          disabled
          name={props.name}
        >
          <option value="0">Automatischer Vorschlag</option>
          {BuildingSavingOption.map((option) => (
            <option value={option.value} key={option?.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormControl>
    );
  };

  const addspecialPayments = () => {
    let newPayout = {
      amount: '',
      payable: 'EINMALIG',
      term: '',
      quantity: ''
    };
    const existingParameters =
      formik?.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.specialPayments || [];
    formik.setFieldValue('annuityDetails.repaymentRequest.homeSavingsWish.specialPayments', [
      ...existingParameters,
      newPayout
    ]);
  };
  const addSpecialPaymentsExtra = () => {
    let newPayout = {
      amount: '',
      payable: 'EINMALIG',
      term: '',
      quantity: ''
    };

    setExtraBuildingSaving((prev) => ({
      ...prev,
      specialPayments: [...(prev?.specialPayments ?? []), newPayout]
    }));
  };

  const removeSpecialPayment = (e, index) => {
    e.stopPropagation();
    let filterV =
      formik?.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.specialPayments.filter(
        (item, i) => i !== index
      );
    formik.setFieldValue(
      'annuityDetails.repaymentRequest.homeSavingsWish.specialPayments',
      filterV
    );
  };
  const removeExtraSpecialPayment = (e, index) => {
    e.stopPropagation();
    let filterV = extraBuildingSaving?.specialPayments.filter((item, i) => i !== index);
    setExtraBuildingSaving((prev) => ({
      ...prev,
      specialPayments: filterV
    }));
  };

  const handleAccordianChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  useEffect(() => {
    if (editKey !== undefined) {
      let repaymentRequestType =
        applicantData?.financeRequirement?.financingModules?.[editKey]?.annuityDetails
          ?.repaymentRequest?.['@type'];

      if (
        repaymentRequestType === RepaymentRequestEnum.TILGUNG_AUSGESETZT &&
        applicantData?.financeRequirement?.financingModules?.[editKey]?.annuityDetails
          ?.repaymentRequest?.homeSavingsWish
      ) {
        setAnnutyOption('suspend1');
      } else if (repaymentRequestType === RepaymentRequestEnum.TILGUNG_AUSGESETZT) {
        setAnnutyOption('suspend2');
      }
    }
  }, []);

  const repaymentValue = () => {
    let val = formik.values?.annuityDetails?.repaymentRequest?.['@type'];
    switch (val) {
      case RepaymentRequestEnum.TILGUNG_IN_PROZENT:
        return formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent > 3
          ? 'other'
          : formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent;

      case RepaymentRequestEnum.RATE:
        return RepaymentRequestEnum.RATE;
      case RepaymentRequestEnum.VOLLTILGER:
        return RepaymentRequestEnum.VOLLTILGER;

      case RepaymentRequestEnum.TILGUNG_AUSGESETZT:
        if (formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish) {
          return 'suspend1';
        } else {
          return 'suspend2';
        }

      default:
        return '';
    }
  };

  const handleSpecialPaymentChange = (index, field, value) => {
    setExtraBuildingSaving((prev) => {
      if (!prev) return null; // Ensure state is initialized

      const updatedSpecialPayments = [...prev.specialPayments]; // Clone the array
      updatedSpecialPayments[index] = {
        ...updatedSpecialPayments[index], // Clone the object
        [field]: value // Update specific field
      };

      return {
        ...prev,
        specialPayments: updatedSpecialPayments
      };
    });
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="p" variant="h5">
          <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />
        </Typography>
        <IconButton onClick={close} size="small">
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} mt={3}>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="loanAmount"
                label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.LOAN_AMOUNT" />}
                serverData={formik.values?.loanAmount}
                thirdPartyData={fmodule?.thirdPartyData?.loanAmount}
              >
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                  name="loanAmount"
                  value={formik.values?.loanAmount}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          {/* Zinsbindung und Tilgungswunsch stehen nebeneinander (Martin
              18.08.2026) — sie werden gemeinsam entschieden. Auf schmalen
              Bildschirmen (xs) bleibt es untereinander. */}
          <Grid item xs={12} md={6}>
            <FormControl sx={{ minWidth: '300px', width: '100%' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="annuityDetails.fixedInterestInyears"
                label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FIXED_INTEREST_RATE" />}
                serverData={formik.values?.annuityDetails?.fixedInterestInyears}
                thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.fixedInterestInyears}
              >
                {/* Dropdown statt Freitext (Martin 31.07.2026) — gleiche
                    Werteliste wie die Inline-Karte (bausteinKatalog); ein
                    Bestandswert außerhalb der Liste bleibt wählbar. */}
                <CsTextField
                  select
                  fullWidth
                  name="annuityDetails.fixedInterestInyears"
                  value={formik.values?.annuityDetails?.fixedInterestInyears ?? ''}
                  onChange={formik.handleChange}
                  error={
                    formik.touched['annuityDetails']?.['fixedInterestInyears'] &&
                    Boolean(formik.errors['annuityDetails']?.['fixedInterestInyears'])
                  }
                  helperText={
                    formik.touched['annuityDetails']?.['fixedInterestInyears'] &&
                    formik.errors['annuityDetails']?.['fixedInterestInyears']
                  }
                >
                  {(() => {
                    const werte = [5, 8, 10, 12, 15, 20, 25, 30];
                    const bestand = formik.values?.annuityDetails?.fixedInterestInyears;
                    const extra =
                      bestand !== undefined &&
                      bestand !== null &&
                      bestand !== '' &&
                      !werte.some((w) => String(w) === String(bestand))
                        ? [bestand]
                        : [];

                    return [...extra, ...werte].map((j) => (
                      <MenuItem key={String(j)} value={j}>
                        {j} Jahre
                      </MenuItem>
                    ));
                  })()}
                </CsTextField>
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography as="p" variant="label4">
              Tilgungswunsch
            </Typography>
            <FormControl sx={{ minWidth: '300px', width: '100%' }}>
              <Select
                native
                size="small"
                name="annuityDetails.repaymentRequest['@type']"
                value={repaymentValue()}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val === 'other') {
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_IN_PROZENT
                    );
                    setAnnutyOption('other');
                  }
                  if (val === RepaymentRequestEnum.RATE) {
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.RATE
                    );
                    setAnnutyOption('rate');
                  }
                  if (val === 'suspend1') {
                    setAnnutyOption('suspend1');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_AUSGESETZT
                    );
                    formik.setFieldValue('annuityDetails.repaymentRequest.homeSavingsWish', {});
                  }
                  if (val === 'suspend2') {
                    formik.setFieldValue('annuityDetails.repaymentRequest', '');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_AUSGESETZT
                    );
                    setAnnutyOption('suspend2');
                  }
                  if (val === '1' || val === '2' || val === '3') {
                    setAnnutyOption(null);
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.TILGUNG_IN_PROZENT
                    );
                    formik.setFieldValue(
                      'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                      val
                    );
                  }
                  if (val === RepaymentRequestEnum.VOLLTILGER) {
                    setAnnutyOption(null);

                    formik.setFieldValue(
                      "annuityDetails.repaymentRequest['@type']",
                      RepaymentRequestEnum.VOLLTILGER
                    );
                    formik.setFieldValue(
                      'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                      undefined
                    );
                    formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                  }
                }}
              >
                <optgroup label="Anfängliche Tilgung">
                  <option value={1}>1%</option>
                  <option value={2}>2%</option>
                  <option value={3}>3%</option>
                  <option value="other">Other</option>
                </optgroup>
                <optgroup label="Alternativ">
                  <option value={RepaymentRequestEnum.VOLLTILGER}>Volltilger</option>
                  <option value={RepaymentRequestEnum.RATE}>Rate</option>
                  <option value={'suspend1'}>Ausgesetzt (berechnet)</option>
                  <option value={'suspend2'}>Ausgesetzt (eigenes Angebot)</option>
                </optgroup>
              </Select>

              {/* <Box
                onClick={handlePoper}
                sx={{
                  lineHeight: '1.4375em',
                  color: 'rgba(34, 34, 34, 1)',
                  padding: '14px',
                  width: '100%',
                  height: '40px',
                  fontSize: '14px',
                  borderRadius: '4px',
                  border: '1px solid rgba(34, 34, 34,.4)',
                  cursor: 'pointer'
                }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="start"
                  gap={4}
                  sx={{ marginTop: '-5px' }}>
                  <Box textAlign="right" alignSelf="flex-end" flex={1}>
                    
                    <Typography as="p" textAlign="right">
                      <Typography as="span">{paperValueShow(formik.values)}</Typography>
                      <Typography as="span" ml={1}>
                        {poperUnitShow()}
                      </Typography>
                    </Typography>
                  </Box>
                  <Box textAlign="right">
                    <Icon
                      icon="uil:angle-down"
                      width={20}
                      style={open ? { transform: 'rotate(180deg)' } : {}}
                    />
                  </Box>
                </Stack>
              </Box> */}

              {/* <Popper
                id={id}
                open={open}
                anchorEl={anchorEl}
                sx={{ zIndex: 9999999 }}
                placement="bottom-start">
                <FinanceRequestPopup formik={formik} close={handlePoper} />
              </Popper> */}
            </FormControl>
          </Grid>
          {annutyOption === 'other' && (
            <Grid item xs={12}>
              <Typography as="p" variant="label4">
                Other
              </Typography>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  focused
                  fullWidth
                  size="small"
                  name="annuityDetails.repaymentRequest.RepaymentRateInPercent"
                  value={formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                />
              </FormControl>
            </Grid>
          )}
          {annutyOption === 'rate' && (
            <Grid item xs={12}>
              <Typography as="p" variant="label4">
                Rate
              </Typography>
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  focused
                  fullWidth
                  size="small"
                  name="annuityDetails.repaymentRequest.rate"
                  value={formik.values?.annuityDetails?.repaymentRequest?.rate}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </Grid>
          )}
          <Grid item xs={12}>
            <FieldWithTooltip
              action={switchValueAction}
              name="annuityDetails.specialRepaymentAnnual"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.SPECIAL_REPAYMENT" />}
              serverData={formik.values?.annuityDetails?.specialRepaymentAnnual}
              thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.specialRepaymentAnnual}
            >
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                  name="annuityDetails.specialRepaymentAnnual"
                  value={formik.values?.annuityDetails?.specialRepaymentAnnual}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12}>
            <FieldWithTooltip
              action={switchValueAction}
              name="annuityDetails.payoutDate"
              label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.PAYOUT_TIME" />}
              serverData={formik.values?.annuityDetails?.payoutDate}
              thirdPartyData={fmodule?.thirdPartyData?.annuityDetails?.payoutDate}
            >
              <FormControl sx={{ minWidth: '300px' }}>
                <CsTextField
                  fullWidth
                  type="date"
                  name="annuityDetails.payoutDate"
                  value={formik.values?.annuityDetails?.payoutDate}
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="interestFreePeriodInmonths"
                label={
                  <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.COMMITMENT_INTEREST_FREE_PERIOD" />
                }
                serverData={formik.values?.interestFreePeriodInmonths}
                thirdPartyData={fmodule?.thirdPartyData?.interestFreePeriodInmonths}
              >
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.MONTHS" />
                      </InputAdornment>
                    )
                  }}
                  name="interestFreePeriodInmonths"
                  value={formik.values?.interestFreePeriodInmonths}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          {provision && (
            <Grid item xs={12}>
              <FormControl sx={{ minWidth: '300px' }}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="provision"
                  label={'Provision'}
                  serverData={formik.values?.provision}
                  thirdPartyData={fmodule?.thirdPartyData?.provision}
                >
                  <CsTextField
                    fullWidth
                    type="number"
                    InputProps={{
                      endAdornment: <InputAdornment position="end">%</InputAdornment>
                    }}
                    name="provision"
                    value={formik.values?.provision}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </FormControl>
            </Grid>
          )}

          {annutyOption === 'suspend1' && (
            <>
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#222', margin: '1rem 0' }} my={3} />
                <Typography as="p" variant="label3">
                  Tilgungsersatzprodukt
                  <br />
                  <Typography as="span" color={'#6b6b6b'} fontWeight={400} variant="label3">
                    (Bausparvertrag)
                  </Typography>
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Tarif
                </Typography>

                <ClickAwayListener onClickAway={terifClickAway}>
                  <FormControl sx={{ minWidth: '300px' }}>
                    <Button
                      variant="outlined"
                      color="secondary"
                      onClick={terifhandleClick}
                      sx={{ justifyContent: 'start', padding: '0.375rem .6rem' }}
                      fullWidth
                    >
                      {formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.rateList &&
                      formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.rateList
                        .length === 1
                        ? formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.rateList[0]
                            .split('_')
                            .join(' ')
                        : formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                              ?.rateList &&
                            formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                              ?.rateList?.length > 1
                          ? 'mehrere '
                          : 'Automatisch '}
                    </Button>
                  </FormControl>
                </ClickAwayListener>
              </Grid>

              {formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter &&
                formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.desiredParameter.map(
                  (parameter, index) => {
                    return <>{homeSavingsWishForm(parameter, index)}</>;
                  }
                )}
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Bausparwunsch anpassen (optional)
                </Typography>
                <FormControl sx={{ minWidth: '300px' }}>
                  <Select
                    native
                    size="small"
                    onChange={(e) => handleBuildingSavingChange(e)}
                    disabled={
                      formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                        ?.desiredParameter &&
                      formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                        ?.desiredParameter.length === 4
                    }
                  >
                    <option value="0">Automatischer Vorschlag</option>
                    {availableOptions.map((option) => (
                      <option value={option.value} key={`${option.value}_Vorschlag`}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Vertragspartner (Antragsteller)
                </Typography>
                <FormControl sx={{ minWidth: '300px' }}>
                  <Select
                    size="small"
                    multiple
                    name="annuityDetails.repaymentRequest.homeSavingsWish.customerreferenceIdsTheContractualPartner"
                    onChange={formik.handleChange}
                    value={
                      formik?.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                        ?.customerreferenceIdsTheContractualPartner || []
                    }
                  >
                    <MenuItem
                      value={
                        applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId
                      }
                    >
                      {
                        applicantData?.households?.['0']?.applicants?.firstApplicant?.personData
                          ?.person?.firstName
                      }
                    </MenuItem>
                    {applicantData?.households?.['0']?.applicants?.secondApplicant?.personData
                      ?.person?.firstName && (
                      <MenuItem
                        value={
                          applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId
                        }
                      >
                        {
                          applicantData?.households?.['0']?.applicants?.secondApplicant?.personData
                            ?.person?.firstName
                        }
                      </MenuItem>
                    )}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Abschlussgebühr
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    name={`annuityDetails.repaymentRequest.homeSavingsWish.closingFeeMode`}
                    value={
                      formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish
                        ?.closingFeeMode
                    }
                    onChange={formik.handleChange}
                  >
                    <FormControlLabel
                      value={BuildingSocietyClosingFeeModeEnum.SOFORTZAHLUNG}
                      control={<Radio />}
                      label="Sofortzahlung"
                    />
                    <FormControlLabel
                      value={BuildingSocietyClosingFeeModeEnum.VERRECHNUNG}
                      control={<Radio />}
                      label="Verrechnung"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Sonderzahlungen{' '}
                  <Tooltip title={``}>
                    <Icon icon="material-symbols:info-outline-rounded" width="24" height="24" />
                  </Tooltip>
                </Typography>

                <Typography
                  as="p"
                  variant="label1"
                  color={'primary.main'}
                  sx={{ cursor: 'pointer', mt: 1 }}
                  onClick={addspecialPayments}
                >
                  <Icon icon="icons8:plus" width="24" height="24" style={{ marginRight: '10px' }} />
                  Sonderzahlungen hinzufügen
                </Typography>
              </Grid>
              {formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.specialPayments &&
                formik.values?.annuityDetails?.repaymentRequest?.homeSavingsWish?.specialPayments.map(
                  (specialPayment, index) => {
                    return (
                      <Accordion
                        key={`specialPayments_${index}`}
                        expanded={expanded === `specialPayments${index}`}
                        onChange={handleAccordianChange(`specialPayments${index}`)}
                      >
                        <AccordionSummary
                          aria-controls={`specialPayments${index}d-content`}
                          id={`specialPayments${index}d-header`}
                        >
                          <Stack
                            direction="row"
                            justifyContent={'space-between'}
                            alignItems={'center'}
                            sx={{ flex: 1 }}
                          >
                            <Box>
                              <Icon
                                icon="tabler:chevron-down"
                                width={22}
                                style={
                                  expanded === `specialPayments${index}`
                                    ? { rotate: '360deg', marginRight: '8px' }
                                    : { rotate: '180deg', marginRight: '8px' }
                                }
                              />
                              <Typography as="span">Sonderzahlungen {index + 1}</Typography>
                            </Box>
                            <Box>
                              <IconButton
                                size="small"
                                onClick={(e) => removeSpecialPayment(e, index)}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width={20}
                                  height={20}
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    fill="none"
                                    stroke="#f00"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                  ></path>
                                </svg>
                              </IconButton>
                            </Box>
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Grid container spacing={2}>
                            <Grid item xs={6}>
                              <Typography as="p" variant="label4">
                                Betrag
                              </Typography>
                              <CsTextField
                                fullWidth
                                name={`annuityDetails.repaymentRequest.homeSavingsWish.specialPayments[${index}].amount`}
                                value={specialPayment?.amount}
                                onChange={formik.handleChange}
                              />
                            </Grid>
                            <Grid item xs={6}>
                              <Typography as="p" variant="label4">
                                Zahlweise
                              </Typography>
                              <FormControl size="small" fullWidth>
                                <Select
                                  native
                                  size="small"
                                  fullWidth
                                  name={`annuityDetails.repaymentRequest.homeSavingsWish.specialPayments[${index}].payable`}
                                  value={specialPayment?.payable}
                                  onChange={formik.handleChange}
                                >
                                  <option value={SpecialPaymentsEnum.EINMALIG}>einmalig</option>
                                  <option value={SpecialPaymentsEnum.MONATLICH}>monatlich</option>
                                  <option value={SpecialPaymentsEnum.HALBJAEHRLICH}>
                                    halbjährlich
                                  </option>
                                  <option value={SpecialPaymentsEnum.JAEHRLICH}>jährlich</option>
                                </Select>
                              </FormControl>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography as="p" variant="label4">
                                Termin
                              </Typography>
                              <FormControl size="small" fullWidth>
                                <CsTextField
                                  type="date"
                                  fullWidth
                                  name={`annuityDetails.repaymentRequest.homeSavingsWish.specialPayments[${index}].term`}
                                  value={
                                    specialPayment?.term
                                      ? serverDateFormat(specialPayment?.term)
                                      : ''
                                  }
                                  onChange={formik.handleChange}
                                />
                              </FormControl>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography as="p" variant="label4">
                                Anzahl der Zahlungen
                              </Typography>
                              <FormControl size="small" fullWidth>
                                <CsTextField
                                  type="number"
                                  fullWidth
                                  name={`annuityDetails.repaymentRequest.homeSavingsWish.specialPayments[${index}].quantity`}
                                  value={specialPayment?.quantity}
                                  onChange={formik.handleChange}
                                />
                              </FormControl>
                            </Grid>
                          </Grid>
                        </AccordionDetails>
                      </Accordion>
                    );
                  }
                )}
            </>
          )}

          {annutyOption === 'suspend2' && (
            <>
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#222', margin: '1rem 0' }} my={3} />
                <Typography as="p" variant="label3">
                  Tilgungsersatzprodukt
                  <br />
                  <Typography as="span" color={'#6b6b6b'} fontWeight={400} variant="label3">
                    (Neuer Bausparvertrag)
                  </Typography>
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Bausparkasse
                </Typography>
                <FormControl fullWidth>
                  <Select
                    native
                    size="small"
                    value={extraBuildingSaving?.buildingSociety || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        buildingSociety: e.target.value
                      }))
                    }
                  >
                    <option value="">Wähle bitte ...</option>
                    <option value={ExtraBuildingSavingsBank.AACHENER_BAUSPARKASSE}>
                      Aachener Bausparkasse
                    </option>
                    <option value={ExtraBuildingSavingsBank.ALTE_LEIPZIGER_BAUSPAR}>
                      Alte Leipziger Bauspar
                    </option>
                    <option value={ExtraBuildingSavingsBank.ALTE_LEIPZIGER_BAUSPAR_RATENKREDIT}>
                      Alte Leipziger Bauspar Ratenkredit
                    </option>
                    <option value={ExtraBuildingSavingsBank.BADENIA}>BKM</option>
                    <option value={ExtraBuildingSavingsBank.BAUSPARKASSE_SCHWAEBISCH_HALL}>
                      BSK Schwäbisch Hall
                    </option>
                    <option value={ExtraBuildingSavingsBank.BHW}>BHW Bausparkasse</option>
                    <option value={ExtraBuildingSavingsBank.DEBEKA_BAUSPARKASSE}>
                      Debeka Bausparkasse
                    </option>
                    <option value={ExtraBuildingSavingsBank.BSQ_BAUSPAR}>
                      BHW (für Deutsche Bank Wohndarlehen)
                    </option>
                    <option value={ExtraBuildingSavingsBank.BADENIA}>Badenia</option>
                    <option value={ExtraBuildingSavingsBank.BAUSPARKASSE_MAINZ}>
                      start:bausparkasse
                    </option>
                    <option value={ExtraBuildingSavingsBank.LBS_BAYERN}>
                      LBS Süd (Marktgebiet Bayern)
                    </option>
                    <option value={ExtraBuildingSavingsBank.LBS_NORD}>LBS NordWest</option>
                    <option value={ExtraBuildingSavingsBank.LBS_HESSEN_THUERINGEN}>
                      LBS Hessen-Thüringen
                    </option>

                    <option value={ExtraBuildingSavingsBank.LBS_RHEINLAND_PFALZ}>
                      LBS Rheinland-Pfalz
                    </option>
                    <option value={ExtraBuildingSavingsBank.LBS_WEST}>
                      LBS NordWest (MG West)
                    </option>
                    <option value={ExtraBuildingSavingsBank}>LBS NordOst</option>
                    <option value={ExtraBuildingSavingsBank.LBS_SAAR}>LBS Saar</option>
                    <option value={ExtraBuildingSavingsBank.LBS_SUEDWEST}>
                      LBS Süd (Marktgebiet Südwest)
                    </option>
                    <option value={ExtraBuildingSavingsBank.LBS_BADEN_WUERTTEMBERG}>
                      LBS Baden-Württemberg
                    </option>
                    <option value={ExtraBuildingSavingsBank.SIGNAL_IDUNA}>Signal Iduna</option>
                    <option value={ExtraBuildingSavingsBank.WUESTENROT}>
                      Bausparkasse Wüstenrot
                    </option>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Tarif
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    value={extraBuildingSaving?.tariff || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        tariff: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Bausparsumme
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    value={extraBuildingSaving?.buildingSavingsSum || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        buildingSavingsSum: e.target.value
                      }))
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Sparbeitrag
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    value={extraBuildingSaving?.savingsContributionMonthly || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        savingsContributionMonthly: e.target.value
                      }))
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              {/* <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Abschlussgebühr
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    value={extraBuildingSaving?.closingFee || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        closingFee: e.target.value
                      }))
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid> */}
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Jahresentgelt
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    value={extraBuildingSaving?.annualFee || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        annualFee: e.target.value
                      }))
                    }
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Abschlussgebühr
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-row-radio-buttons-group-label"
                    value={extraBuildingSaving?.closingFeesSettlement || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        closingFeesSettlement: e.target.value
                      }))
                    }
                  >
                    <FormControlLabel
                      value={BuildingSocietyClosingFeeModeEnum.SOFORTZAHLUNG}
                      control={<Radio />}
                      label="Sofortzahlung"
                    />
                    <FormControlLabel
                      value={BuildingSocietyClosingFeeModeEnum.VERRECHNUNG}
                      control={<Radio />}
                      label="Verrechnung"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Angebotshinweis für den Kunden
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    value={extraBuildingSaving?.offerNoteForTheCustomer || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        offerNoteForTheCustomer: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Sparbeginn
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    type="date"
                    value={extraBuildingSaving?.savingsStart || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        savingsStart: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography as="p" variant="label4">
                  Sonderzahlungen{' '}
                  <Tooltip title={``}>
                    <Icon icon="material-symbols:info-outline-rounded" width="24" height="24" />
                  </Tooltip>
                </Typography>

                <Typography
                  as="p"
                  variant="label1"
                  color={'primary.main'}
                  sx={{ cursor: 'pointer', mt: 1 }}
                  onClick={addSpecialPaymentsExtra}
                >
                  <Icon icon="icons8:plus" width="24" height="24" style={{ marginRight: '10px' }} />
                  Sonderzahlungen hinzufügen
                </Typography>
              </Grid>
              {extraBuildingSaving?.specialPayments &&
                extraBuildingSaving?.specialPayments.map((specialPayment, index) => {
                  return (
                    <Accordion
                      key={`specialPayments_k_${index}`}
                      expanded={expanded === `specialPayments${index}`}
                      onChange={handleAccordianChange(`specialPayments${index}`)}
                    >
                      <AccordionSummary
                        aria-controls={`specialPayments${index}d-content`}
                        id={`specialPayments${index}d-header`}
                      >
                        <Stack
                          direction="row"
                          justifyContent={'space-between'}
                          alignItems={'center'}
                          sx={{ flex: 1 }}
                        >
                          <Box>
                            <Icon
                              icon="tabler:chevron-down"
                              width={22}
                              style={
                                expanded === `specialPayments${index}`
                                  ? { rotate: '360deg', marginRight: '8px' }
                                  : { rotate: '180deg', marginRight: '8px' }
                              }
                            />
                            <Typography as="span">Sonderzahlungen {index + 1}</Typography>
                          </Box>
                          <Box>
                            <IconButton
                              size="small"
                              onClick={(e) => removeExtraSpecialPayment(e, index)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={20}
                                height={20}
                                viewBox="0 0 24 24"
                              >
                                <path
                                  fill="none"
                                  stroke="#f00"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                ></path>
                              </svg>
                            </IconButton>
                          </Box>
                        </Stack>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography as="p" variant="label4">
                              Betrag
                            </Typography>
                            <CsTextField
                              fullWidth
                              value={specialPayment?.amount}
                              onChange={(e) =>
                                handleSpecialPaymentChange(index, 'amount', e.target.value)
                              }
                            />
                          </Grid>
                          <Grid item xs={6}>
                            <Typography as="p" variant="label4">
                              Zahlweise
                            </Typography>
                            <FormControl size="small" fullWidth>
                              <Select
                                native
                                size="small"
                                fullWidth
                                value={specialPayment?.payable}
                                onChange={(e) =>
                                  handleSpecialPaymentChange(index, 'payable', e.target.value)
                                }
                              >
                                <option value={SpecialPaymentsEnum.EINMALIG}>einmalig</option>
                                <option value={SpecialPaymentsEnum.MONATLICH}>monatlich</option>
                                <option value={SpecialPaymentsEnum.HALBJAEHRLICH}>
                                  halbjährlich
                                </option>
                                <option value={SpecialPaymentsEnum.JAEHRLICH}>jährlich</option>
                              </Select>
                            </FormControl>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography as="p" variant="label4">
                              Termin
                            </Typography>
                            <FormControl size="small" fullWidth>
                              <CsTextField
                                type="date"
                                fullWidth
                                value={specialPayment?.term}
                                onChange={(e) =>
                                  handleSpecialPaymentChange(index, 'term', e.target.value)
                                }
                              />
                            </FormControl>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography as="p" variant="label4">
                              Anzahl der Zahlungen
                            </Typography>
                            <FormControl size="small" fullWidth>
                              <CsTextField
                                type="number"
                                fullWidth
                                value={specialPayment?.quantity}
                                onChange={(e) =>
                                  handleSpecialPaymentChange(index, 'quantity', e.target.value)
                                }
                              />
                            </FormControl>
                          </Grid>
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  );
                })}

              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Vertragsnummer
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    value={extraBuildingSaving?.contractNumber || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        contractNumber: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Vertragsbeginn
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    type="date"
                    value={extraBuildingSaving?.startContract || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        startContract: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4">
                  Zuteilungsdatum
                </Typography>
                <FormControl fullWidth>
                  <CsTextField
                    fullWidth
                    type="date"
                    value={extraBuildingSaving?.allocationDate || ''}
                    onChange={(e) =>
                      setExtraBuildingSaving((prev) => ({
                        ...prev,
                        allocationDate: e.target.value
                      }))
                    }
                  />
                </FormControl>
              </Grid>
            </>
          )}
          <Grid item xs={12}>
            <Box
              sx={{
                position: 'sticky',
                bottom: 0,
                right: 0,
                textAlign: 'right',
                marginTop: '1rem'
              }}
            >
              <Button variant="contained" type="submit">
                <Translations text="COMMON.SAVE" />
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Popper
          ref={poperRef}
          id={terifid}
          open={terifopen}
          anchorEl={terifPoper}
          sx={{ zIndex: 9999999 }}
        >
          <Box
            sx={{
              border: 1,
              p: 3,

              borderRadius: 1,
              bgcolor: 'background.paper',
              maxHeight: '50vh',
              overflowY: 'auto'
            }}
          >
            <Typography as="p" color="primary.main" sx={{ cursor: 'pointer' }} mb={3}>
              Alle automatisch vorschlagen
            </Typography>
            <TraficList
              formik={formik}
              value={applicantData?.financeRequirement?.financingModules?.[editKey]}
            />
          </Box>
        </Popper>
      </form>
    </>
  );
}

export default AnnuityLoan;
