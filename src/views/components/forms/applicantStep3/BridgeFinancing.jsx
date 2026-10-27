import React, { useState } from 'react';
import {
  Box,
  Divider,
  Grid,
  Radio,
  RadioGroup,
  FormControlLabel,
  Stack,
  Typography,
  InputAdornment,
  MenuItem
} from '@mui/material';
import moment from '@/utils/momentWithLocale';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import { FormatNumber } from '@/utils/Formator';
import FieldWithTooltip from '../../FieldWithTooltip';

const euro = (value) => `${FormatNumber(Number(value) || 0)} €`;

function SectionHeader({ title, amount, tooltip }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      spacing={2}
      sx={{ mb: 1, flexWrap: 'wrap' }}>
      <Typography variant="label3" fontWeight={700}>
        {title}
      </Typography>

      {amount !== undefined && <Typography variant="body2">{amount}</Typography>}
    </Stack>
  );
}

function EuroField({ formik, name, label, onBlur, disabled = false }) {
  const value = name.split('.').reduce((obj, key) => obj?.[key], formik.values);

  return (
    <Box>
      {label && (
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      )}

      <CsTextFieldSM
        fullWidth
        type="number"
        name={name}
        value={value ?? ''}
        onChange={formik.handleChange}
        onBlur={onBlur}
        disabled={disabled}
        inputProps={{ min: 0 }}
        InputProps={{
          endAdornment: <InputAdornment position="end">€</InputAdornment>
        }}
      />
    </Box>
  );
}

function YesNoField({ formik, name, label }) {
  const value = name.split('.').reduce((obj, key) => obj?.[key], formik.values);

  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>

      <RadioGroup
        row
        name={name}
        value={value === true ? 'true' : value === false ? 'false' : ''}
        onChange={(event) => formik.setFieldValue(name, event.target.value === 'true')}>
        <FormControlLabel value="true" control={<Radio size="small" />} label="ja" />
        <FormControlLabel value="false" control={<Radio size="small" />} label="nein" />
      </RadioGroup>
    </Box>
  );
}

function FinancingPurpose({ formik }) {
  return (
    <Box sx={{ bgcolor: '#fff', p: 1, mb: 2 }}>
      <Typography variant="caption" color="text.secondary">
        Wofür soll das Darlehen verwendet werden?
      </Typography>

      <CsTextFieldSM
        select
        size="small"
        value={formik.values.finPurpose?.['@type'] || 'ANSCHLUSSFINANZIERUNG'}
        onChange={(event) => formik.setFieldValue('finPurpose.@type', event.target.value)}
        sx={{ maxWidth: 260, display: 'block' }}>
        <MenuItem value="ANSCHLUSSFINANZIERUNG">Anschlussfinanzierung</MenuItem>
      </CsTextFieldSM>
    </Box>
  );
}

function PropertyLoans({ formik }) {
  const loans = formik.values.financeObject?.loanListCapture?.loanList || [];

  return (
    <Box sx={{ mb: 2 }}>
      <SectionHeader
        title="Darlehen des Finanzierungsobjekts"
        amount={`Abzulösende Restschulden: ${euro(formik.values.calculation?.propertyPayoffTotal)}`}
      />

      {loans.map((loan, index) => (
        <Box
          key={loan.id || index}
          sx={{
            bgcolor: '#fff',
            p: 1.5,
            mb: 0.25
          }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={2}>
              <Typography variant="caption" color="text.secondary">
                {loan.type === 'BESTEHENDES_PRIVATDARLEHEN'
                  ? 'Privatdarlehen'
                  : 'Immobiliendarlehen'}
              </Typography>
            </Grid>

            <Grid item xs={6} sm={1.5}>
              <EuroField
                formik={formik}
                name={`financingObject.loanList.loans.${index}.monthlyRate`}
                label="Rate (monatlich)"
              />
            </Grid>

            <Grid item xs={6} sm={2}>
              <Typography variant="caption" color="text.secondary">
                Darlehensgeber
              </Typography>
              <Typography variant="body2">{loan.lender || '—'}</Typography>
            </Grid>

            <Grid item xs={6} sm={1.5}>
              <Typography variant="caption" color="text.secondary">
                Zinsbindung bis
              </Typography>
              <Typography variant="body2">
                {loan.fixedInterestUntil
                  ? moment(loan.fixedInterestUntil).format('DD.MM.YYYY')
                  : '—'}
              </Typography>
            </Grid>

            <Grid item xs={6} sm={1.25}>
              <YesNoField
                formik={formik}
                name={`financingObject.loanList.loans.${index}.payoff`}
                label="Ablösen?"
              />
            </Grid>

            <Grid item xs={6} sm={2}>
              <EuroField
                formik={formik}
                name={`financingObject.loanList.loans.${index}.payoffAmount`}
                label="Abzulösender Betrag"
              />
            </Grid>

            <Grid item xs={6} sm={1.75}>
              <EuroField
                formik={formik}
                name={`financingObject.loanList.loans.${index}.specialRepayment`}
                label="Sondertilgung"
              />
            </Grid>
          </Grid>
        </Box>
      ))}
    </Box>
  );
}

function ModernizationCosts({ formik, onRecalculate }) {
  const [detach, setDetach] = useState(
    formik.values?.finPurpose?.modernizationCostsCapture?.['@type'] ===
      'VORHANDENE_MODERNISIERUNGSKOSTEN'
  );

  const base = 'finPurpose.modernizationCostsCapture';
  const [costAlreadyPaid, setCostAlreadyPaid] = useState('');

  return (
    <Box sx={{ mb: 2 }}>
      <SectionHeader
        title="Kosten"
        amount={`Kosten: ${euro(
          formik.values.finPurpose?.modernizationCostsCapture
            ?.modernizationCostsIncludingOwnServices +
            formik.values.finPurpose?.modernizationCostsCapture?.renovationCosts -
            formik.values.finPurpose?.costsAlreadyPaid
        )}`}
      />

      <Box sx={{ bgcolor: '#fff', p: 1.5 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={2.25}>
            {/* <YesNoField
              formik={formik}
              name={`${base}.exists`}
              label="Entstehen Modernisierungskosten?"
            /> */}
            <Typography as="label" variant="label4" mb={1}>
              Entstehen Modernisierungskosten?
            </Typography>

            <RadioGroup
              size="small"
              row
              name="detach"
              value={
                formik.values?.finPurpose?.modernizationCostsCapture?.['@type'] ||
                'KEINE_MODERNISIERUNGSKOSTEN'
              }

              onChange={(e) => {
                const selectedValue = e.target.value;
                const hasModernizationCosts = selectedValue === 'VORHANDENE_MODERNISIERUNGSKOSTEN';

                setDetach(hasModernizationCosts);

                if (!hasModernizationCosts) {
                  const updatedValues = {
                    ...formik.values,
                    finPurpose: {
                      ...formik.values.finPurpose,
                      modernizationCostsCapture: {
                        ...formik.values.finPurpose?.modernizationCostsCapture,
                        '@type': selectedValue,
                        modernizationCostsIncludingOwnServices: '',
                        renovationCosts: ''
                      },
                      costsAlreadyPaid: ''
                    }
                  };

                  // formik.setValues(updatedValues).then(() => {
                    
                  //   onRecalculate?.(formik);
                  // });
                  formik.setValues(updatedValues).then(() => {
                    const updatedFormik = {
                      ...formik,
                      values: updatedValues
                    };

                    onRecalculate?.(updatedFormik);
                  });
                } else {
                  formik.setFieldValue(`${base}.@type`, selectedValue);
                }
              }}>
              <FormControlLabel
                value="VORHANDENE_MODERNISIERUNGSKOSTEN"
                sx={{ fontSize: '14px' }}
                control={<Radio size="small" />}
                label={<Translations text="COMMON.YES" />}
              />

              <FormControlLabel
                value="KEINE_MODERNISIERUNGSKOSTEN"
                sx={{ fontSize: '14px' }}
                control={<Radio size="small" />}
                label={<Translations text="COMMON.NO" />}
              />
            </RadioGroup>
          </Grid>
          {detach && (
            <>
              <Grid item xs={6} sm={2.25}>
                <EuroField
                  formik={formik}
                  name={`${base}.modernizationCostsIncludingOwnServices`}
                  label="Modernisierungskosten"
                  onBlur={() => onRecalculate(formik)}
                />
              </Grid>

              <Grid item xs={6} sm={2.25}>
                <EuroField
                  formik={formik}
                  name={`${base}.renovationCosts`}
                  label="Renovierungskosten"
                  onBlur={() => onRecalculate(formik)}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={6} sm={2.25}>
                <Typography variant="caption" color="text.secondary">
                  Gesamtkosten
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {euro(
                    formik.values.finPurpose?.modernizationCostsCapture
                      ?.modernizationCostsIncludingOwnServices +
                      formik.values.finPurpose?.modernizationCostsCapture?.renovationCosts
                  )}
                </Typography>
              </Grid>

              <Grid item xs={6} sm={2.75}>
                <EuroField
                  formik={formik}
                  name="finPurpose.costsAlreadyPaid"
                  label="Davon bereits beglichene Kosten"
                  onBlur={() => onRecalculate(formik)}
                />
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    </Box>
  );
}

function AdditionalCapital({ formik, onRecalculate }) {
  const base = 'finPurpose.capitalTobeRaisedCapture';
  const [capitalTobeRaied, setCapitalTobeRaied] = useState(
    formik.values?.finPurpose?.capitalTobeRaisedCapture?.['@type'] ===
      'VORHANDENES_ZU_BESCHAFFENDES_KAPITAL'
  );
  return (
    <Box sx={{ mb: 2 }}>
      <SectionHeader
        title="Kapitalbeschaffung"
        amount={`Kapitalbeschaffung: ${euro(formik.values?.finPurpose?.capitalTobeRaisedCapture?.capitalTobeRaised?.amount)}`}
      />

      <Box sx={{ bgcolor: '#fff', p: 1.5 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label4" mb={1}>
              Soll zusätzliches Kapital beschafft werden?
            </Typography>

            <RadioGroup
              size="small"
              row
              name={`${base}.@type`}
              value={
                formik.values?.finPurpose?.capitalTobeRaisedCapture?.['@type'] ||
                'KEIN_ZU_BESCHAFFENDES_KAPITAL'
              }
              onChange={(e) => {
                const selectedValue = e.target.value;
                const hasCapitalToRaise = selectedValue === 'VORHANDENES_ZU_BESCHAFFENDES_KAPITAL';

                setCapitalTobeRaied(hasCapitalToRaise);

                if (!hasCapitalToRaise) {
                  const updatedValues = {
                    ...formik.values,
                    finPurpose: {
                      ...formik.values.finPurpose,
                      capitalTobeRaisedCapture: {
                        ...formik.values.finPurpose?.capitalTobeRaisedCapture,
                        '@type': selectedValue,
                        capitalTobeRaised: {
                          ...formik.values.finPurpose?.capitalTobeRaisedCapture?.capitalTobeRaised,
                          amount: ''
                        }
                      }
                    }
                  };

                  formik.setValues(updatedValues).then(() => {
                    const updatedFormik = {
                      ...formik,
                      values: updatedValues
                    };

                    onRecalculate?.(updatedFormik);
                  });
                } else {
                  formik.setFieldValue(`${base}.@type`, selectedValue);
                }
              }}>
              <FormControlLabel
                value="VORHANDENES_ZU_BESCHAFFENDES_KAPITAL"
                sx={{ fontSize: '14px' }}
                control={<Radio size="small" />}
                label={<Translations text="COMMON.YES" />}
              />

              <FormControlLabel
                value="KEIN_ZU_BESCHAFFENDES_KAPITAL"
                sx={{ fontSize: '14px' }}
                control={<Radio size="small" />}
                label={<Translations text="COMMON.NO" />}
              />
            </RadioGroup>
          </Grid>

          <Grid item xs={8} sm={2.5}>
            {capitalTobeRaied && (
              <EuroField
                formik={formik}
                name={`${base}.capitalTobeRaised.amount`}
                label="Zusätzliches Kapital"
                onBlur={() => onRecalculate(formik)}
              />
            )}
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

function HouseholdLiabilities({ formik }) {
  const liabilities = [
    {
      title: 'Ratenkredit / Leasing',
      path: 'household.liabilities.installmentLoans.0'
    },
    {
      title: 'Privates Darlehen',
      path: 'household.liabilities.privateLoans.0'
    }
  ];

  return (
    <Box sx={{ mb: 2 }}>
      <SectionHeader
        title="Verbindlichkeiten Haushalt 1"
        amount={`Abzulösende Restschulden: ${euro(
          formik.values.calculation?.householdPayoffTotal
        )}`}
      />

      {liabilities.map((item) => (
        <Box key={item.title} sx={{ bgcolor: '#fff', p: 1.5, mb: 0.25 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={2}>
              <Typography variant="body2" fontWeight={600}>
                {item.title}
              </Typography>
            </Grid>

            <Grid item xs={6} sm={1.5}>
              <EuroField formik={formik} name={`${item.path}.monthlyRate`} label="Rate" />
            </Grid>

            <Grid item xs={6} sm={2}>
              <Typography variant="caption" color="text.secondary">
                Darlehensgeber
              </Typography>
              <Typography variant="body2">{formik.values[item.path]?.lender || '—'}</Typography>
            </Grid>

            <Grid item xs={6} sm={1.5}>
              <YesNoField formik={formik} name={`${item.path}.payoff`} label="Ablösen?" />
            </Grid>

            <Grid item xs={6} sm={2.5}>
              <EuroField formik={formik} name={`${item.path}.remainingDebt`} label="Restschuld" />
            </Grid>
          </Grid>
        </Box>
      ))}
    </Box>
  );
}

function FinancingFees({ formik, onRecalculate }) {
  return (
    <Box sx={{ mb: 2 }}>
      <SectionHeader
        title="Finanzierungskosten"
        amount={`Beratungshonorar: ${euro(formik.values.finPurpose?.consultingFee)}`}
      />

      <Box sx={{ bgcolor: '#fff', p: 1.5 }}>
        <Box sx={{ maxWidth: 220 }}>
          <EuroField
            formik={formik}
            name="finPurpose.consultingFee"
            label="Beratungshonorar"
             onBlur={() => onRecalculate(formik)}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default function Anschlussfinanzierung({ formik }) {
  const { financialNeedsCalculation } = useAuth();

  const recalculate = (f) => {
    financialNeedsCalculation(f ?? formik);
  };

  return (
    <Box>
      {/* <FinancingPurpose formik={formik} /> */}

      <ModernizationCosts formik={formik} onRecalculate={recalculate} />

      <AdditionalCapital formik={formik} onRecalculate={recalculate} />
    </Box>
  );
}
