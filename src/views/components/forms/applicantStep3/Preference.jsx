import { CsTextAreaSM, CsTextFieldXS } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import {
  CommitmentInterestFreeTimeReferenceEnum,
  ComponentsofFinPrefEnum,
  FixedInterestRateReferenceEnum,
  InstallmentReferenceEnum,
  RepaymentRateChangeReferenceEnum,
  SpecialRepaymentPreferenceEnum,
  TermReferenceEnum,
  TimeframeReferenceEnum
} from '@/utils/LoanAppEnums ';
import { Typography, Grid, Stack, Radio, RadioGroup, InputAdornment } from '@mui/material';
import { useFormik } from 'formik';
import React from 'react';

function Preference({ submitForms, setSubmitForms }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const initialState = {
    financingDetailsReferences: {
      fixedInterestRate: '',
      term: '',
      installmentAmount: '',
      repaymentRateChange: '',
      specialRepayment: '',
      interestFreePeriod: ''
    },
    componentsOfFinancing: {
      preference: '',
      comment: ''
    },
    protectionAndprovision: {
      preference: '',
      comment: ''
    },
    timeframe: {},
    currentAccount: {
      existingCurrentAccountsWithBanks: [],
      readyToChangeLender: ''
    },
    furtherReference: ''
  };

  const formik = useFormik({
    initialValues: applicantData?.financeRequirement?.preferences
      ? applicantData?.financeRequirement?.preferences
      : initialState,
    onSubmit: (values) => {
      console.log('values', values);
      if (submitForms) {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            preferences: values
          }
        }));
      }
    }
  });

  React.useEffect(() => {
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
    if (Object.keys(formik.errors).length === 0) {
      formik.submitForm();
    }
  };

  return (
    <form>
      <Typography as="p" variant="body1">
        <Translations text="PREFERENCE.FINANCING_DETAILS" />
      </Typography>
      <Grid container spacing={5}>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.FIXED_INTEREST_RATES" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.FIXED_INTEREST_RATES_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.FIXED_RATE_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            value={formik.values?.financingDetailsReferences?.fixedInterestRate?.['@type']}
            name="financingDetailsReferences.fixedInterestRate['@type']"
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label" variant="label1">
                <Radio
                  size="small"
                  value={FixedInterestRateReferenceEnum.ZINSBINDUNG_IN_JAHREN}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.FIXED_RATE_QUESTION.RADIO1" />

                  <CsTextFieldXS
                    type="number"
                    InputProps={{
                      min: 1990,
                      max: 2099,
                      step: 1
                    }}
                    name="financingDetailsReferences.fixedInterestRate.years"
                    value={formik.values?.financingDetailsReferences?.fixedInterestRate?.years}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                  <Translations text="PREFERENCE.YEARS" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={FixedInterestRateReferenceEnum.ZINSBINDUNGSSPANNE}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.BETWEEN" />

                  <CsTextFieldXS
                    type="number"
                    InputProps={{
                      min: 1990,
                      max: 2099,
                      step: 1
                    }}
                    name="financingDetailsReferences.fixedInterestRate.fromYears"
                    value={formik.values?.financingDetailsReferences?.fixedInterestRate?.fromYears}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                  <Translations text="PREFERENCE.TO" />

                  <CsTextFieldXS
                    type="number"
                    InputProps={{
                      min: 1990,
                      max: 2099,
                      step: 1
                    }}
                    name="financingDetailsReferences.fixedInterestRate.toYears"
                    value={formik.values?.financingDetailsReferences?.fixedInterestRate?.toYears}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={FixedInterestRateReferenceEnum.FLEXIBEL_KURZFRISTIG_HANDLUNGSFAEHIG}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.FIXED_RATE_QUESTION.RADIO2" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={FixedInterestRateReferenceEnum.LANGE_ZINSSICHERHEIT}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.FIXED_RATE_QUESTION.RADIO3" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={FixedInterestRateReferenceEnum.KEINE_ZINSBINDUNG_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              name="financingDetailsReferences.fixedInterestRate.comment"
              value={formik.values?.financingDetailsReferences?.fixedInterestRate?.comment}
              onChange={formik.handleChange}
              placeholder="comment"
              multiline
              rows={1.5}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.DURATION" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.DURATION_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.DURATION_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            value={formik.values?.financingDetailsReferences?.term?.['@type']}
            name="financingDetailsReferences.term['@type']"
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TermReferenceEnum.MOEGLICHST_SCHNELL}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.DURATION_QUESTION.RADIO1" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio size="small" sx={{ padding: '0px' }} value={TermReferenceEnum.IN_JAHREN} />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.IN" />
                  <CsTextFieldXS
                    type="number"
                    name="financingDetailsReferences.term.years"
                    onChange={formik.handleChange}
                    value={formik.values?.financingDetailsReferences?.term?.years}
                    className="c_input border_light"
                  />
                  <Translations text="PREFERENCE.YEARS" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TermReferenceEnum.BIS_ZUM_JAHR}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.DURATION_QUESTION.RADIO2" />
                </Typography>
                <CsTextFieldXS
                  type="number"
                  name="financingDetailsReferences.term.year"
                  value={formik.values?.financingDetailsReferences?.term?.year}
                  className="c_input border_light"
                />
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TermReferenceEnum.BIS_ZUR_RENTE_IM_JAHR}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.DURATION_QUESTION.RADIO3" />
                </Typography>
                <CsTextFieldXS
                  type="number"
                  name="financingDetailsReferences.term.year"
                  onChange={formik.handleChange}
                  value={formik.values?.financingDetailsReferences?.term?.year}
                  className="c_input border_light"
                  style={{
                    width: '100px',
                    textAlign: 'right'
                  }}
                />
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TermReferenceEnum.KEINE_LAUFZEIT_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              name="financingDetailsReferences.term.comment"
              onChange={formik.handleChange}
              value={formik.values?.financingDetailsReferences?.term?.comment}
              placeholder="comment"
              multiline
              rows={1.5}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.RATE_AMOUNT" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.RATE_AMOUNT_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.RATE__AMOUNT_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            value={formik.values?.financingDetailsReferences?.installmentAmount?.['@type']}
            name="financingDetailsReferences.installmentAmount['@type']"
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={InstallmentReferenceEnum.WARMMIETE_VON_HEUTE}
                  onChange={formik.handleChange}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.RATE__AMOUNT_QUESTION.RADIO1" />

                  <CsTextFieldXS
                    type="number"
                    name="financingDetailsReferences.installmentAmount.amount"
                    value={formik.values?.financingDetailsReferences?.installmentAmount?.amount}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={InstallmentReferenceEnum.RATE_ALS_BETRAG}
                  onChange={formik.handleChange}
                  sx={{ padding: '0px' }}
                  name="preferences.rateAmount.warnRent.content"
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.BETWEEN" />

                  <CsTextFieldXS
                    type="number"
                    name="financingDetailsReferences.installmentAmount.from"
                    value={formik.values?.financingDetailsReferences?.installmentAmountamount}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                  <Translations text="PREFERENCE.TO" />

                  <CsTextFieldXS
                    type="number"
                    name="financingDetailsReferences.installmentAmount.upto"
                    value={formik.values?.financingDetailsReferences?.installmentAmount?.upto}
                    className="c_input border_light"
                  />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={InstallmentReferenceEnum.RATENSPANNE}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.RATE__AMOUNT_QUESTION.RADIO2" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={InstallmentReferenceEnum.MOEGLICHST_NIEDRIGE_RATE}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.RATE__AMOUNT_QUESTION.RADIO3" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={InstallmentReferenceEnum.KEINE_RATE_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              placeholder="comment"
              multiline
              rows={1.5}
              name="financingDetailsReferences.installmentAmount.comment"
              onChange={formik.handleChange}
              value={formik.values?.financingDetailsReferences?.installmentAmount?.comment}
            />
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.REPAYMENT_RATE_CHANGE" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.REPAYMENT_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.REPAYMENT_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            value={formik.values?.financingDetailsReferences?.repaymentRateChange?.['@type']}
            name="financingDetailsReferences.repaymentRateChange['@type']"
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={RepaymentRateChangeReferenceEnum.MINDESTENS}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.REPAYMENT_QUESTION.RADIO3" />

                  <CsTextFieldXS
                    type="number"
                    name="financingDetailsReferences.repaymentRateChange.quantity"
                    value={formik.values?.financingDetailsReferences?.repaymentRateChange?.quantity}
                    onChange={formik.handleChange}
                    className="c_input border_light"
                  />
                  <Translations text="PREFERENCE.REPAYMENT_QUESTION.RADIO1" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={RepaymentRateChangeReferenceEnum.NICHT_EINGEPLANT_ODER_ABSEHBAR}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.REPAYMENT_QUESTION.RADIO2" />
                </Typography>
              </Typography>

              <Typography as="label">
                <Radio
                  size="small"
                  value={RepaymentRateChangeReferenceEnum.KEINE_TILGUNGSSATZWECHSEL_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              name="financingDetailsReferences.repaymentRateChange.comment"
              value={formik.values?.financingDetailsReferences?.repaymentRateChange?.comment}
              onChange={formik.handleChange}
              placeholder="comment"
              multiline
              rows={1.5}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.SPECIAL_REPAYMENT" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.SPECIAL_REPAYMENT_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.SPECIAL_REPAYMENT_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            name="financingDetailsReferences.specialRepayment['@type']"
            value={formik.values?.financingDetailsReferences?.specialRepayment?.['@type']}
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={SpecialRepaymentPreferenceEnum.EURO_JAEHRLICH}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Typography as="span" position="relative">
                    <CsTextFieldXS
                      type="number"
                      className="c_input border_light"
                      name="financingDetailsReferences.specialRepayment.amount"
                      value={formik.values?.financingDetailsReferences?.specialRepayment?.amount}
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">€</InputAdornment>
                      }}
                    />
                  </Typography>
                  <Translations text="PREFERENCE.YEARLY" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={SpecialRepaymentPreferenceEnum.PROZENT_JAEHRLICH}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Typography as="span" position="relative">
                    <CsTextFieldXS
                      type="number"
                      className="c_input border_light"
                      name="financingDetailsReferences.specialRepayment.percentage"
                      value={
                        formik.values?.financingDetailsReferences?.specialRepayment?.percentage
                      }
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">%</InputAdornment>
                      }}
                    />
                  </Typography>
                  <Translations text="PREFERENCE.UNIQUE" />
                </Typography>
              </Typography>

              <Typography as="label">
                <Radio
                  size="small"
                  value={SpecialRepaymentPreferenceEnum.EURO_EINMALIG}
                  onChange={formik.handleChange}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Typography as="span" position="relative">
                    <CsTextFieldXS
                      type="number"
                      className="c_input border_light"
                      name="financingDetailsReferences.specialRepayment.amount"
                      value={formik.values?.financingDetailsReferences?.specialRepayment?.amount}
                      onChange={formik.handleChange}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">€</InputAdornment>
                      }}
                    />
                  </Typography>
                  <Translations text="PREFERENCE.YEARLY" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={SpecialRepaymentPreferenceEnum.DERZEIT_NICHT_GEPLANT}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.SPECIAL_REPAYMENT_QUESTION.RADIO1" />
                </Typography>
              </Typography>

              <Typography as="label">
                <Radio
                  size="small"
                  value={SpecialRepaymentPreferenceEnum.KEINE_SONDERTILGUNG_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              name="financingDetailsReferences.specialRepayment.comment"
              value={formik.values?.financingDetailsReferences?.specialRepayment?.comment}
              onChange={formik.handleChange}
              placeholder="commet"
              multiline
              rows={1.5}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.COMMITMENT_INTEREST_FREE_PERIOD" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.COMMITMENT_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.COMMITMENT_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            name="financingDetailsReferences.interestFreePeriod['@type']"
            value={formik.values?.financingDetailsReferences?.interestFreePeriod?.['@type']}
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={
                    CommitmentInterestFreeTimeReferenceEnum.DARLEHENSBETRAG_BENOETIGT_KURZ_NACH_DARLEHENSVERTRAG
                  }
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMMITMENT_QUESTION.RADIO1" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={CommitmentInterestFreeTimeReferenceEnum.IN_MONATEN}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.IN" />

                  <CsTextFieldXS
                    type="number"
                    className="c_input border_light"
                    name="financingDetailsReferences.interestFreePeriod.months"
                    value={formik.values?.financingDetailsReferences?.interestFreePeriod?.months}
                    onChange={formik.handleChange}
                  />
                  <Translations text="PREFERENCE.MONTHS" />
                </Typography>
              </Typography>

              <Typography as="label">
                <Radio
                  size="small"
                  value={CommitmentInterestFreeTimeReferenceEnum.NOCH_NICHT_FESTGELEGT}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMMITMENT_QUESTION.RADIO2" />
                </Typography>
              </Typography>

              <Typography as="label">
                <Radio
                  size="small"
                  value={
                    CommitmentInterestFreeTimeReferenceEnum.KEINE_BEREITSTELLUNGSZINSFREIE_ZEIT_PRAEFERENZ
                  }
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              name="financingDetailsReferences.interestFreePeriod.comment"
              value={formik.values?.financingDetailsReferences?.interestFreePeriod?.comment}
              onChange={formik.handleChange}
              placeholder="commet"
              multiline
              rows={1.5}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" variant="body1">
            <Translations text="PREFERENCE.OVER_VIEW_FINANCING" />
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.COMPONENTS_FINANCING" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.COMPONENTS_FINANCING_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.COMPONENTS_FINANCING_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            name="componentsOfFinancing.preference"
            value={formik.values?.componentsOfFinancing?.preference}
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio size="small" value="" sx={{ padding: '0px' }} />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMPONENTS_FINANCING_QUESTION.RADIO1" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={ComponentsofFinPrefEnum.UNKOMPLIZIERTE_FINANZIERUNG}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMPONENTS_FINANCING_QUESTION.RADIO2" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={ComponentsofFinPrefEnum.WEITERE_PRODUKTE_WILLKOMMEN}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMPONENTS_FINANCING_QUESTION.RADIO3" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={ComponentsofFinPrefEnum.OEFFENTLICHE_FOERDERUNGEN}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.COMPONENTS_FINANCING_QUESTION.RADIO4" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={ComponentsofFinPrefEnum.KEINE_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              placeholder="commet"
              multiline
              rows={1.5}
              className="w_100"
              name="componentsOfFinancing.comment"
              value={formik.values?.componentsOfFinancing?.comment}
              onChange={formik.handleChange}
            />
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" variant="body1">
            <Translations text="PREFERENCE.OVERALL_VIEW_CONSULTATION" />
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.TIMEFRAME" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.TIMEFRATE_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.TIMEFRAME_QUESTION.QUESTION" />
          </Typography>
          <RadioGroup
            name="timeframe['@type']"
            value={formik.values?.timeframe?.['@type']}
            onChange={formik.handleChange}>
            <Stack ml={5} justifyContent={'center'} gap={1}>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TimeframeReferenceEnum.DEADLINE}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.TIMEFRAME_QUESTION.RADIO1" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TimeframeReferenceEnum.KEIN_ZEITDRUCK}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.TIMEFRAME_QUESTION.RADIO2" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TimeframeReferenceEnum.SO_SCHNELL_WIE_MOEGLICH}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.TIMEFRAME_QUESTION.RADIO3" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Radio
                  size="small"
                  value={TimeframeReferenceEnum.KEINE_ZEITLICHER_RAHMEN_PRAEFERENZ}
                  sx={{ padding: '0px' }}
                />
                <Typography as="span" variant="subtitle2">
                  <Translations text="PREFERENCE.NO_PREFERENCE" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
          <Typography mt={4}>
            <CsTextAreaSM
              placeholder="comment"
              multiline
              rows={1.5}
              name="timeframe.comment"
              value={formik.values?.timeframe?.comment}
              onChange={formik.handleChange}
              className="w_100"
            />
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Translations text="PREFERENCE.SPECIAL_CONDITIONS_CHECKING_AMOUNT" />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.EXISTING_CHECKING_DETAILS" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.EXISTING_CHECKING_DETAILS" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.EXISTING_CHECKING_QUESTION.QUESTION" />
          </Typography>
          <CsTextAreaSM
            fullWidth
            className="c_input border_light w_100"
            name="currentAccount.existingCurrentAccountsWithBanks"
            value={formik.values?.currentAccount.existingCurrentAccountsWithBanks?.[0]}
            onChange={(e) =>
              formik.setFieldValue('currentAccount.existingCurrentAccountsWithBanks', [
                e.target.value
              ])
            }
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="label1" my={3}>
            <Translations text="PREFERENCE.WILLINGNESS_CHANGE" />
          </Typography>
          <Typography as="p" variant="label2">
            <Translations text="PREFERENCE.WILLINGNESS_QUESTION" />
          </Typography>
          <Typography as="p" variant="label3" my={2}>
            <Translations text="PREFERENCE.QUESTION" />
          </Typography>
          <RadioGroup
            name="currentAccount.readyToChangeLender"
            value={formik.values?.currentAccount?.readyToChangeLender}
            onChange={formik.handleChange}>
            <Stack direction="row" gap={3}>
              <Typography as="label">
                <Typography as="span" variant="subtitle2">
                  <Radio size="small" sx={{ padding: '0px' }} value={true} />
                  <Translations text="COMMON.YES" />
                </Typography>
              </Typography>
              <Typography as="label">
                <Typography as="span" variant="subtitle2">
                  <Radio size="small" value={false} sx={{ padding: '0px' }} />
                  <Translations text="COMMON.NO" />
                </Typography>
              </Typography>
            </Stack>
          </RadioGroup>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="p" variant="body1" mb={2}>
            <Translations text="PREFERENCE.OTHER_PREFENCE" />
          </Typography>
          <CsTextAreaSM
            fullWidth
            placeholder="comment"
            multiline
            rows={1}
            name="furtherReference"
            value={formik.values?.furtherReference}
            onChange={formik.handleChange}
          />
        </Grid>
      </Grid>
    </form>
  );
}

export default Preference;
