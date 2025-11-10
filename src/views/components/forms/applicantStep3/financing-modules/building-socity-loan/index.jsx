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

function BuildingSocityLoan({ close, editKey = undefined, amount, fmodule, provision }) {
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
    '@type': 'BAUSPARDARLEHEN',
    customerreferenceIdsTheContractualPartner: [],
    closingFeeMode: '',
    use: '',
    rateList: [],
    desiredParameter: [],
    specialPayments: [],
    useOfRiesterAllowance: ''
  };

  React.useEffect(() => {
    formik.setFieldValue(
      'loanAmount',
      formik?.values?.loanAmount ? formik?.values?.loanAmount : Math.abs(amount)
    );
  }, [amount]);

  useEffect(() => {
    if (editKey !== undefined) {
      let finModule = applicantData?.financeRequirement?.financingModules?.[editKey];
      let id = finModule?.replacementProductId;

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

          return {
            ...prevState,
            financeRequirement: {
              ...financeRequirement,
              financingModules: [
                ...financeRequirement.financingModules,
                {
                  ...values
                }
              ],
              externalBuildingSavingsOffers: [
                ...(financeRequirement.externalBuildingSavingsOffers ?? []),
                { ...extraBuildingSaving, id: extraBuildingSaving?.id ?? {} }
              ]
            }
          };
        });
      }

      // Close the modal after updating state
      close();
    }
  });

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  const selectedValues =
    (formik.values.desiredParameter &&
      formik.values.desiredParameter.map((item) => item['@type'])) ||
    [];

  // Filter available options
  const availableOptions = BuildingSavingOption.filter(
    (option) => !selectedValues.includes(option.value)
  );

  const handleBuildingSavingChange = (event) => {
    const value = event.target.value;

    // Ensure desiredParameter is always an array
    const existingParameters = formik.values?.desiredParameter || [];

    formik.setFieldValue('desiredParameter', [...existingParameters, { '@type': value }]);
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
                value={formik.values?.desiredParameter?.[index]?.['@type']}
                onChange={formik.handleChange}
                name={`desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`desiredParameter[${index}].amount`}
                value={formik.values?.desiredParameter?.[index]?.amount}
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
                    `desiredParameter`,
                    formik.values?.desiredParameter.filter((item, i) => i !== index)
                  )
                }>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
                value={formik.values?.desiredParameter?.[index]?.['@type']}
                onChange={formik.handleChange}
                name={`desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`desiredParameter[${index}].amount`}
                value={formik.values?.desiredParameter?.[index]?.amount}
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
                    `desiredParameter`,
                    formik.values?.desiredParameter.filter((item, i) => i !== index)
                  )
                }>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
                value={formik.values?.desiredParameter?.[index]?.['@type']}
                onChange={formik.handleChange}
                name={`desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                type="date"
                name={`desiredParameter[${index}].startDate`}
                value={serverDateFormat(formik.values?.desiredParameter?.[index]?.startDate) || ''}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `desiredParameter`,
                    formik.values?.desiredParameter.filter((item, i) => i !== index)
                  )
                }>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
                value={formik.values?.desiredParameter?.[index]?.['@type']}
                onChange={formik.handleChange}
                name={`desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                type="date"
                name={`desiredParameter[${index}].allocationDate`}
                value={
                  serverDateFormat(formik.values?.desiredParameter?.[index]?.allocationDate) || ''
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={1} sx={{ alignSelf: 'end' }}>
              <IconButton
                size="small"
                onClick={() =>
                  formik.setFieldValue(
                    `desiredParameter`,
                    formik.values?.desiredParameter.filter((item, i) => i !== index)
                  )
                }>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
                value={formik.values?.desiredParameter?.[index]?.['@type']}
                onChange={formik.handleChange}
                name={`desiredParameter[${index}]['@type']`}
              />
            </Grid>
            <Grid item xs={4}>
              <Typography as="p" variant="label4">
                &nbsp;
              </Typography>
              <CsTextField
                name={`desiredParameter[${index}].amount`}
                value={formik.values?.desiredParameter?.[index]?.amount}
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
                    `desiredParameter`,
                    formik.values?.desiredParameter.filter((item, i) => i !== index)
                  )
                }>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="#f00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
          name={props.name}>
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
    const existingParameters = formik?.values?.specialPayments || [];
    formik.setFieldValue('specialPayments', [...existingParameters, newPayout]);
  };

  const removeSpecialPayment = (e, index) => {
    e.stopPropagation();
    let filterV = formik?.values?.specialPayments.filter((item, i) => i !== index);
    formik.setFieldValue('specialPayments', filterV);
  };

  const handleAccordianChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="p" variant="h5">
          <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BUILDING_SOCITY_LOAN" />
        </Typography>
        <IconButton onClick={close} size="small">
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} mt={3}>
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
                  fullWidth>
                  {formik.values?.rateList && formik.values?.rateList.length === 1
                    ? formik.values?.rateList[0].split('_').join(' ')
                    : formik.values?.rateList && formik.values?.rateList?.length > 1
                      ? 'mehrere '
                      : 'Automatisch '}
                </Button>
              </FormControl>
            </ClickAwayListener>
          </Grid>

          <Grid item xs={12}>
            <Typography as="p" variant="label4">
              Verwendungsart
            </Typography>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-row-radio-buttons-group-label"
                name={`use`}
                value={formik.values?.use}
                onChange={formik.handleChange}>
                <FormControlLabel
                  value={'FREI_BESPAREN'}
                  control={<Radio />}
                  label="frei besparen"
                />
                <FormControlLabel value={'ABTRETEN'} control={<Radio />} label="abtreten" />
              </RadioGroup>
            </FormControl>
          </Grid>

          {formik.values?.desiredParameter &&
            formik.values?.desiredParameter.map((parameter, index) => {
              return <>{homeSavingsWishForm(parameter, index)}</>;
            })}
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
                  formik.values?.desiredParameter && formik.values?.desiredParameter.length === 4
                }>
                <option value="0">Automatischer Vorschlag</option>
                {availableOptions.map((option) => (
                  <option value={option.value} key={option?.value}>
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
                name="customerreferenceIdsTheContractualPartner"
                onChange={formik.handleChange}
                value={formik?.values?.customerreferenceIdsTheContractualPartner || []}>
                <MenuItem
                  value={applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId}>
                  {
                    applicantData?.households?.['0']?.applicants?.firstApplicant?.personData?.person
                      ?.firstName
                  }
                </MenuItem>
                {applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
                  ?.firstName && (
                  <MenuItem
                    value={
                      applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId
                    }>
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
                name={`closingFeeMode`}
                value={formik.values?.closingFeeMode}
                onChange={formik.handleChange}>
                <FormControlLabel
                  value={'SOFORTZAHLUNG'}
                  control={<Radio />}
                  label="Sofortzahlung"
                />
                <FormControlLabel value={'VERRECHNUNG'} control={<Radio />} label="Verrechnung" />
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
              onClick={addspecialPayments}>
              <Icon icon="icons8:plus" width="24" height="24" style={{ marginRight: '10px' }} />
              Sonderzahlungen hinzufügen
            </Typography>
          </Grid>
          {formik.values?.specialPayments &&
            formik.values?.specialPayments.map((specialPayment, index) => {
              return (
                <Accordion
                  key={`specialPayments_hint_${index}`}
                  expanded={expanded === `specialPayments${index}`}
                  onChange={handleAccordianChange(`specialPayments${index}`)}>
                  <AccordionSummary
                    aria-controls={`specialPayments${index}d-content`}
                    id={`specialPayments${index}d-header`}>
                    <Stack
                      direction="row"
                      justifyContent={'space-between'}
                      alignItems={'center'}
                      sx={{ flex: 1 }}>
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
                        <IconButton size="small" onClick={(e) => removeSpecialPayment(e, index)}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={20}
                            height={20}
                            viewBox="0 0 24 24">
                            <path
                              fill="none"
                              stroke="#f00"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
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
                          name={`specialPayments[${index}].amount`}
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
                            name={`specialPayments[${index}].payable`}
                            value={specialPayment?.payable}
                            onChange={formik.handleChange}>
                            <option value={SpecialPaymentsEnum.EINMALIG}>einmalig</option>
                            <option value={SpecialPaymentsEnum.MONATLICH}>monatlich</option>
                            <option value={SpecialPaymentsEnum.HALBJAEHRLICH}>halbjährlich</option>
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
                            name={`specialPayments[${index}].term`}
                            value={
                              specialPayment?.term ? serverDateFormat(specialPayment?.term) : ''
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
                            name={`specialPayments[${index}].quantity`}
                            value={specialPayment?.quantity}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              );
            })}

          <Grid item xs={12}>
            <Box
              sx={{
                position: 'sticky',
                bottom: 0,
                right: 0,
                textAlign: 'right',
                marginTop: '1rem'
              }}>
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
          sx={{ zIndex: 9999999 }}>
          <Box
            sx={{
              border: 1,
              p: 3,

              borderRadius: 1,
              bgcolor: 'background.paper',
              maxHeight: '50vh',
              overflowY: 'auto'
            }}>
            <Typography as="p" color="primary.main" sx={{ cursor: 'pointer' }} mb={3}>
              Alle automatisch vorschlagen
            </Typography>
            <TraficList
              formik={formik}
              name="rateList"
              value={applicantData?.financeRequirement?.financingModules?.[editKey]}
            />
          </Box>
        </Popper>
      </form>
    </>
  );
}

export default BuildingSocityLoan;
